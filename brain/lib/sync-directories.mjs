/**
 * Reescribe `permissions.additionalDirectories` de `settings.json` con los repos de `projects.json`.
 *
 * Sin esto la lista vive en dos sitios: `projects.json`, que es donde se registran los proyectos,
 * y `settings.json`, que es lo que el harness lee para dejar entrar a un directorio sin
 * preguntar. Agregar un proyecto en uno y olvidar el otro no falla con un error: simplemente
 * vuelve a pedir aprobacion en cada salida de directorio, y nadie relaciona una cosa con la otra.
 *
 * Las rutas van absolutas porque `additionalDirectories` no expande variables de entorno.
 *
 * Uso:
 *   node sync-directories.mjs           reescribe si hace falta
 *   node sync-directories.mjs --check   no escribe; sale 1 si esta desincronizado
 */

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { BRAIN_DIR } from "./upstream.mjs";

const SETTINGS = join(BRAIN_DIR, "..", "settings.json");
const PLUGIN_PROJECTS = join(BRAIN_DIR, "..", "projects.json");
const NOT_APPS = new Set(["main-brain", "infra", "manuales"]);
const PLUGIN_ROLES = { back: "api" };

/** Repos de todos los proyectos registrados, en el orden en que estan declarados. */
export function declaredRepos() {
	const registry = JSON.parse(readFileSync(join(BRAIN_DIR, "projects.json"), "utf8")).projects;

	return Object.values(registry).flatMap(project => project.repos);
}

/**
 * Deja `settings.json` al dia. Devuelve que cambio, sin escribir si `check` es `true`.
 * `changed` es `false` cuando ya estaba sincronizado.
 */
export function syncDirectories({ check = false } = {}) {
	const settings = JSON.parse(readFileSync(SETTINGS, "utf8"));
	const current = settings.permissions?.additionalDirectories ?? [];
	const wanted = declaredRepos();

	const added = wanted.filter(r => !current.includes(r));
	const removed = current.filter(r => !wanted.includes(r));
	const changed = added.length > 0 || removed.length > 0 || current.join("\n") !== wanted.join("\n");

	if (changed && !check) {
		settings.permissions ??= {};
		settings.permissions.additionalDirectories = wanted;
		writeFileSync(SETTINGS, `${JSON.stringify(settings, null, 2)}\n`);
	}

	return { changed, added, removed, total: wanted.length };
}

/**
 * Repos del proyecto por lado, con los que comparte segun su `stack.json`; sin el, por nombre de carpeta.
 * @param {string} key - Clave del proyecto en `projects.json`
 * @param {string[]} repos - Rutas de sus repos
 * @return {Object<string, string>}
 */
function projectPaths(key, repos) {
	const stackFile = join(BRAIN_DIR, "projects", key, "stack", "stack.json");
	const roles = existsSync(stackFile) ? JSON.parse(readFileSync(stackFile, "utf8")).repos : [];
	const all = [...new Set([...repos, ...roles.map(item => item.path)])];

	return Object.fromEntries(all.map(repo => {
		const role = roles.find(item => item.path === repo)?.role;

		return [PLUGIN_ROLES[role] ?? role ?? basename(repo), repo];
	}));
}

/**
 * Escribe `~/.claude/projects.json`, el mapa de proyectos de los plugins, desde `brain/projects.json`.
 * @return {{changed: boolean, file: string}}
 */
export function syncPluginProjects() {
	const registry = JSON.parse(readFileSync(join(BRAIN_DIR, "projects.json"), "utf8")).projects;
	const apps = Object.entries(registry).filter(([key]) => !NOT_APPS.has(key));
	const proyectos = Object.fromEntries(apps.map(([key, project]) => {
		const paths = projectPaths(key, project.repos);

		return [key, { label: project.label, components: Object.keys(paths), paths }];
	}));
	const manuales = Object.fromEntries((registry.manuales?.repos ?? []).map(repo => [basename(repo), repo]));
	const content = `${JSON.stringify({ $comment: "Generado por brain/lib/sync-directories.mjs desde brain/projects.json; no se edita a mano.", manuales, proyectos }, null, 2)}\n`;
	const changed = !existsSync(PLUGIN_PROJECTS) || readFileSync(PLUGIN_PROJECTS, "utf8") !== content;

	if (changed)
		writeFileSync(PLUGIN_PROJECTS, content);

	return { changed, file: PLUGIN_PROJECTS };
}

// Como script suelto reporta; importado desde `plug.mjs` solo devuelve el resultado.
if (import.meta.url === `file://${process.argv[1]}`) {
	const check = process.argv.includes("--check");
	const result = syncDirectories({ check });

	if (!check) {
		const projects = syncPluginProjects();

		console.log(`${projects.file}: ${projects.changed ? "actualizado" : "al dia"}.`);
	}

	if (!result.changed) console.log(`additionalDirectories al dia (${result.total} repos).`);
	else if (check) console.log(`DESINCRONIZADO: sobran ${result.removed.length}, faltan ${result.added.length}. Corre sync-directories.mjs.`);
	else console.log(`settings.json actualizado: ${result.total} repos (+${result.added.length} / -${result.removed.length}).`);

	process.exit(check && result.changed ? 1 : 0);
}
