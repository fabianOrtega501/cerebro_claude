/** Doctor, modulo contexto: lo que cada sesion carga antes de empezar (CLAUDE.md con sus @imports y skills). */
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { finding, list, read } from "./context.mjs";

const AREA = "contexto";
const CLAUDE_MD_LIMIT = 40_000;
const SKILL_BODY_LIMIT = 20_000;
const IMPORT_DEPTH = 5;

/**
 * Ruta absoluta de un `@import`, relativa al archivo que lo cita o al home si empieza con `~/`.
 * @param {string} path - Ruta tal como aparece despues de la `@`
 * @param {string} baseDir - Carpeta del archivo que la cita
 * @returns {string}
 */
function resolveImport(path, baseDir) {
	return path.startsWith("~/") ? join(homedir(), path.slice(2)) : resolve(baseDir, path);
}

/**
 * Rutas absolutas de los `@imports` de un markdown; ignora los que estan en bloques o spans de codigo.
 * @param {string} text - Contenido del markdown
 * @param {string} baseDir - Carpeta del archivo, para resolver rutas relativas
 * @returns {string[]}
 */
export function importsOf(text, baseDir) {
	const found = new Set();
	let fenced = false;

	for (const line of text.split("\n")) {
		if (/^\s*(```|~~~)/.test(line)) {
			fenced = !fenced;
			continue;
		}

		if (fenced)
			continue;

		const visible = line.replace(/`[^`]*`/g, "");

		for (const m of visible.matchAll(/(?:^|[\s(|])@(~?[\w./-]+\.md)\b/g))
			found.add(resolveImport(m[1], baseDir));
	}

	return [...found];
}

/**
 * Peso del archivo mas el de todos sus imports, sin repetir ninguno y hasta la profundidad de Claude Code.
 * @param {string} path - Ruta absoluta del CLAUDE.md
 * @returns {{bytes: number, imports: {path: string, bytes: number}[]}}
 */
export function loadedWeight(path) {
	const seen = new Set([path]);
	const imports = [];
	const pending = [{ path, depth: 0 }];
	let bytes = 0;

	while (pending.length) {
		const item = pending.shift();
		const text = read(item.path);

		if (text === null)
			continue;

		const size = Buffer.byteLength(text);
		bytes += size;

		if (item.depth > 0)
			imports.push({ path: item.path, bytes: size });

		const children = item.depth < IMPORT_DEPTH ? importsOf(text, dirname(item.path)) : [];

		for (const child of children.filter(c => !seen.has(c))) {
			seen.add(child);
			pending.push({ path: child, depth: item.depth + 1 });
		}
	}

	return { bytes, imports };
}

/**
 * Descripcion del frontmatter de un SKILL.md, tambien cuando es un bloque de varias lineas.
 * @param {string} text - Contenido del SKILL.md
 * @returns {string}
 */
function skillDescription(text) {
	const lines = text.startsWith("---\n") ? text.slice(4).split("\n") : [];
	const end = lines.indexOf("---");
	const header = end >= 0 ? lines.slice(0, end) : [];
	const start = header.findIndex(l => l.startsWith("description:"));

	if (start < 0)
		return "";

	const rest = header.slice(start + 1);
	const stop = rest.findIndex(l => /^[\w-]+:/.test(l));
	const body = [header[start].slice("description:".length), ...(stop < 0 ? rest : rest.slice(0, stop))];

	return body.join(" ").trim();
}

/**
 * Carpetas de skills que se cargan en una sesion: las propias y las de los plugins instalados para el usuario.
 * @param {object} ctx - Contexto de Doctor
 * @returns {string[]}
 */
function skillDirs(ctx) {
	const own = list(join(ctx.root, "skills")).map(s => join(ctx.root, "skills", s));
	const installed = JSON.parse(read(join(ctx.root, "plugins", "installed_plugins.json")) ?? "{}").plugins ?? {};
	const fromPlugins = Object.values(installed)
		.flatMap(entries => entries.filter(e => e.scope === "user" && e.installPath))
		.flatMap(e => list(join(e.installPath, "skills")).map(s => join(e.installPath, "skills", s)));

	return [...own, ...fromPlugins].filter(dir => ctx.isFile(join(dir, "SKILL.md")));
}

/**
 * Nombre de una skill como se invoca: `plugin:skill` si viene de un plugin, o solo el nombre si es propia.
 * @param {string} dir - Carpeta de la skill
 * @returns {string}
 */
function skillLabel(dir) {
	const plugin = /\/plugins\/cache\/[^/]+\/([^/]+)\//.exec(dir)?.[1];
	const name = dir.split("/").at(-1);

	return plugin ? `${plugin}:${name}` : name;
}

/**
 * Hallazgos de un CLAUDE.md que pasa del limite, con sus imports mas pesados.
 * @param {string} path - Ruta del CLAUDE.md
 * @returns {object[]}
 */
function claudeMdFindings(path) {
	const { bytes, imports } = loadedWeight(path);

	if (bytes <= CLAUDE_MD_LIMIT)
		return [];

	const heaviest = [...imports].sort((a, b) => b.bytes - a.bytes).slice(0, 3)
		.map(i => `${i.path.split("/").slice(-2).join("/")} (${Math.round(i.bytes / 1000)} KB)`);
	const detail = imports.length ? ` en ${imports.length} @import(s); los mas pesados: ${heaviest.join(", ")}` : "";

	return [finding("aviso", AREA,
		`${path} carga ${Math.round(bytes / 1000)} KB (~${Math.round(bytes / 4000)} mil tokens) en cada sesion${detail}.`,
		"Cambia los @ por enlaces normales y deja @ solo para lo que toda sesion necesita.")];
}

/**
 * Hallazgos del modulo.
 * @param {object} ctx - Contexto de Doctor
 * @returns {object[]}
 */
export function run(ctx) {
	const repos = Object.values(ctx.projects).flatMap(p => p.repos ?? []);
	const files = [join(ctx.root, "CLAUDE.md"), ...repos.map(r => join(r, "CLAUDE.md"))].filter(path => ctx.isFile(path));
	const out = files.flatMap(claudeMdFindings);

	const skills = skillDirs(ctx).map(dir => ({ dir, text: read(join(dir, "SKILL.md")) ?? "" }));
	const descriptions = skills.reduce((sum, s) => sum + skillDescription(s.text).length, 0);

	out.push(finding("info", AREA,
		`${skills.length} skills (propias y de plugins) suman ${Math.round(descriptions / 1000)} mil caracteres de descripcion en cada turno.`));

	const heavy = skills.filter(s => s.text.length > SKILL_BODY_LIMIT)
		.sort((a, b) => b.text.length - a.text.length)
		.map(s => `${skillLabel(s.dir)} (${Math.round(s.text.length / 1000)} mil)`);

	if (heavy.length)
		out.push(finding("info", AREA,
			`SKILL.md de mas de ${SKILL_BODY_LIMIT / 1000} mil caracteres, que se reinyectan completos al compactar: ${heavy.join(", ")}.`,
			"Deja el flujo en el SKILL.md y pasa el detalle de cada fase a references/."));

	return out;
}
