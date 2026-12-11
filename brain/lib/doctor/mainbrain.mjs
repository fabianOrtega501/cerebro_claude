/** Doctor, modulo main-brain: piezas propias que duplican un plugin, registro, versiones y referencias viejas. */
import { join } from "node:path";
import { finding, gitIn, list, read } from "./context.mjs";

const AREA = "main-brain";
const MARKETPLACE = "main-brain";

/**
 * Contenido JSON de un archivo, o el valor por defecto si no existe o no se puede leer.
 * @param {string} path - Ruta del archivo
 * @param {object} fallback - Valor si falla
 * @returns {object}
 */
function readJson(path, fallback) {
	try {
		return JSON.parse(read(path) ?? "");
	}
	catch {
		return fallback;
	}
}

/**
 * Rutas existentes de una pieza del cerebro; admite un `*` por segmento.
 * @param {string} root - Raiz del cerebro
 * @param {string} piece - Ruta relativa, por ejemplo `brain/projects/*\/standards/rules.json`
 * @returns {string[]}
 */
function expandPiece(root, piece) {
	let paths = [root];

	for (const segment of piece.split("/")) {
		paths = segment === "*"
			? paths.flatMap(p => list(p).map(name => join(p, name)))
			: paths.map(p => join(p, segment));
	}

	return paths.filter(p => read(p) !== null || list(p).length > 0);
}

/**
 * Si la version `a` es menor que la `b`, comparando numero por numero.
 * @param {string} a - Version instalada
 * @param {string} b - Version de referencia
 * @returns {boolean}
 */
function isBehind(a, b) {
	const pa = a.split(".").map(Number);
	const pb = b.split(".").map(Number);

	for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
		if ((pa[i] ?? 0) !== (pb[i] ?? 0))
			return (pa[i] ?? 0) < (pb[i] ?? 0);
	}

	return false;
}

/**
 * Version de un plugin en la rama vigilada del clon de main-brain, sin hacer fetch.
 * @param {string} clone - Ruta del clon
 * @param {string} ref - Rama vigilada, por ejemplo `origin/qa`
 * @param {string} plugin - Nombre del plugin
 * @returns {string|null}
 */
function upstreamVersion(clone, ref, plugin) {
	const manifest = gitIn(clone, ["show", `${ref}:plugins/${plugin}/.claude-plugin/plugin.json`]);

	try {
		return manifest === null ? null : JSON.parse(manifest).version ?? null;
	}
	catch {
		return null;
	}
}

/**
 * Hallazgos de piezas propias que siguen en disco aunque su plugin ya este instalado.
 * @param {object} ctx - Contexto de Doctor
 * @param {object} registry - Contenido de brain/main-brain.json
 * @param {Set<string>} installed - Plugins instalados para el usuario
 * @returns {object[]}
 */
function duplicateFindings(ctx, registry, installed) {
	const kept = new Set(Object.keys(registry.kept ?? {}));
	const out = [];

	for (const [key, pieces] of Object.entries(registry.equivalents ?? {})) {
		if (!installed.has(key.split(":")[0]))
			continue;

		const alive = pieces.filter(p => !kept.has(p) && expandPiece(ctx.root, p).length);

		if (alive.length)
			out.push(finding("aviso", AREA, `${alive.join(", ")} duplica ${key}, que ya esta instalado.`,
				"Aporta lo que falte y retirala, o anotala en kept de main-brain.json si se queda."));
	}

	return out;
}

/**
 * Hallazgos del registro `installed` y de las versiones instaladas frente a la rama vigilada.
 * @param {object} ctx - Contexto de Doctor
 * @param {object} registry - Contenido de brain/main-brain.json
 * @param {object} plugins - Entradas de plugins/installed_plugins.json del marketplace
 * @returns {object[]}
 */
function versionFindings(ctx, registry, plugins) {
	const out = [];
	const userInstalled = Object.entries(plugins)
		.flatMap(([id, entries]) => entries.filter(e => e.scope === "user").map(e => `${id.split("@")[0]}@${e.version}`))
		.sort((a, b) => a.localeCompare(b));
	const recorded = [...(registry.installed ?? [])].sort((a, b) => a.localeCompare(b));

	if (JSON.stringify(userInstalled) !== JSON.stringify(recorded))
		out.push(finding("aviso", AREA, `installed de main-brain.json dice [${recorded.join(", ")}], pero estan instalados ${userInstalled.join(", ")}.`,
			"Actualiza installed en brain/main-brain.json."));

	const project = ctx.projects[MARKETPLACE];
	const clone = project?.repos?.[0];
	const ref = project?.upstream?.ref ?? "origin/qa";

	if (!clone || !ctx.exists(clone))
		return out;

	for (const [id, entries] of Object.entries(plugins)) {
		const name = id.split("@")[0];
		const latest = upstreamVersion(clone, ref, name);

		for (const e of entries.filter(e => latest && isBehind(e.version, latest))) {
			const where = e.scope === "user" ? "para el usuario" : `en el proyecto ${e.projectPath}`;
			out.push(finding("aviso", AREA, `${name} ${e.version} instalado ${where}; ${ref} ya tiene la ${latest}.`,
				"Actualizalo con /plugin desde una sesion en ese alcance."));
		}
	}

	return out;
}

/**
 * Hallazgos de documentos del cerebro que nombran una skill propia ya retirada.
 * @param {object} ctx - Contexto de Doctor
 * @param {object} registry - Contenido de brain/main-brain.json
 * @returns {object[]}
 */
function staleReferenceFindings(ctx, registry) {
	const retired = Object.entries(registry.equivalents ?? {}).flatMap(([key, pieces]) => pieces
		.filter(p => /^skills\/[\w-]+$/.test(p) && !ctx.exists(join(ctx.root, p)))
		.map(p => ({ name: p.split("/")[1], key })));
	const skills = list(join(ctx.root, "skills")).map(s => join(ctx.root, "skills", s, "SKILL.md"));
	const documents = [join(ctx.root, "CLAUDE.md"), ...skills].filter(path => ctx.isFile(path));
	const out = [];

	for (const doc of documents) {
		const text = read(doc) ?? "";
		const named = retired.filter(r => text.includes(`\`${r.name}\``) || text.includes(`skills/${r.name}/`));
		const labels = [...new Set(named.map(r => r.name))]
			.map(name => `${name} (ahora ${named.filter(r => r.name === name).map(r => r.key).join(" o ")})`);

		if (labels.length)
			out.push(finding("aviso", AREA, `${doc.replace(ctx.root, "~/.claude")} nombra skills retiradas: ${labels.join(", ")}.`,
				"Cambia la referencia por la skill del plugin."));
	}

	return out;
}

/**
 * Hallazgos del modulo.
 * @param {object} ctx - Contexto de Doctor
 * @returns {object[]}
 */
export function run(ctx) {
	const registry = readJson(join(ctx.root, "brain", "main-brain.json"), null);

	if (!registry)
		return [finding("error", AREA, "brain/main-brain.json no existe o no es JSON valido.")];

	const all = readJson(join(ctx.root, "plugins", "installed_plugins.json"), {}).plugins ?? {};
	const plugins = Object.fromEntries(Object.entries(all).filter(([id]) => id.endsWith(`@${MARKETPLACE}`)));
	const installed = new Set(Object.entries(plugins)
		.filter(([, entries]) => entries.some(e => e.scope === "user"))
		.map(([id]) => id.split("@")[0]));

	return [
		...duplicateFindings(ctx, registry, installed),
		...versionFindings(ctx, registry, plugins),
		...staleReferenceFindings(ctx, registry),
	];
}
