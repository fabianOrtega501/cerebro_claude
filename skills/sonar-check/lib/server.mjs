#!/usr/bin/env node
/**
 * Cliente de solo lectura del servidor de SonarQube: solo GET y solo a las rutas de `ALLOWED_ROUTES`; cualquier otra
 * ruta se rechaza antes de salir del equipo. Toma `SONAR_URL` y `SONAR_TOKEN` de `~/.claude/secrets.env`,
 * así que el token nunca pasa por la línea de comandos ni se imprime.
 *
 * Uso: node server.mjs verify [<proyecto>…]
 *   Muestra el usuario del token, sus permisos globales y los perfiles de cada proyecto (por defecto, el del
 *   `sonar-project.properties` del repo actual). Sale con 0 si el token es de solo lectura, 1 si tiene algún permiso
 *   de escritura y 2 si no se pudo consultar (configuración, red o credenciales).
 */

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { SECRETS_PATH, secret as setting } from "../../../brain/lib/secrets.mjs";

/** Rutas de la API que se pueden consultar; todas son de lectura. */
export const ALLOWED_ROUTES = new Set([
	"api/server/version",
	"api/authentication/validate",
	"api/users/current",
	"api/user_tokens/search",
	"api/components/show",
	"api/qualityprofiles/search",
	"api/rules/search",
]);

/** Permisos globales que dejan cambiar algo en el servidor o publicar un análisis. */
export const WRITE_PERMISSIONS = new Set(["admin", "profileadmin", "gateadmin", "scan", "provisioning", "applicationcreator", "portfoliocreator"]);

/** Espera máxima de cada consulta. */
const TIMEOUT_MS = 15000;

/** Reglas por página al leer un perfil. */
const PAGE_SIZE = 500;

/**
 * Consulta GET a una ruta permitida de la API de SonarQube.
 * @param {string} route - Ruta sin barra inicial, por ejemplo `api/users/current`.
 * @param {Record<string, string|number>} [params] - Parámetros de la consulta.
 * @returns {Promise<any>} JSON de la respuesta, o el texto si no es JSON.
 * @throws {Error} Si la ruta no está permitida, falta la configuración o el servidor responde con error (`status`).
 */
export async function query(route, params = {}) {
	if (!ALLOWED_ROUTES.has(route)) throw new Error(`Ruta no permitida para solo lectura: ${route}`);

	const base = setting("SONAR_URL");
	const token = setting("SONAR_TOKEN");
	if (!base || !token) throw new Error(`falta SONAR_URL o SONAR_TOKEN en ${SECRETS_PATH}`);

	const url = new URL(`${base.replace(/\/+$/, "")}/${route}`);
	for (const [key, value] of Object.entries(params)) url.searchParams.set(key, String(value));

	const response = await fetch(url, {
		method: "GET",
		headers: { Authorization: `Basic ${Buffer.from(`${token}:`).toString("base64")}`, Accept: "application/json" },
		signal: AbortSignal.timeout(TIMEOUT_MS),
	});
	const text = await response.text();
	if (!response.ok) throw Object.assign(new Error(`${route} respondió ${response.status}`), { status: response.status });

	try {
		return JSON.parse(text);
	}
	catch {
		return text;
	}
}

/**
 * Perfiles de calidad con que el servidor analiza un proyecto, uno por lenguaje.
 * @param {string} project - Clave del proyecto en SonarQube.
 * @returns {Promise<Array<{key: string, name: string, language: string}>>}
 */
export async function projectProfiles(project) {
	const { profiles = [] } = await query("api/qualityprofiles/search", { project });

	return profiles.map(({ key, name, language }) => ({ key, name, language }));
}

/**
 * Perfiles por defecto del servidor, uno por lenguaje: los que recibe un proyecto nuevo en su primer análisis.
 * @returns {Promise<Array<{key: string, name: string, language: string}>>}
 */
export async function defaultProfiles() {
	const { profiles = [] } = await query("api/qualityprofiles/search", { defaults: "true" });

	return profiles.map(({ key, name, language }) => ({ key, name, language }));
}

/**
 * Reglas activas de un perfil con los parámetros que les fija el perfil.
 * @param {string} profile - Clave del perfil.
 * @returns {Promise<Record<string, Record<string, string>>>} Regla (`php:S107`) y sus parámetros.
 */
export async function profileRules(profile) {
	const rules = {};
	for (let page = 1; ; page++) {
		const response = await query("api/rules/search", { qprofile: profile, activation: "true", f: "actives", ps: PAGE_SIZE, p: page });
		for (const rule of response.rules ?? []) {
			const activation = (response.actives?.[rule.key] ?? []).find((active) => active.qProfile === profile);
			rules[rule.key] = Object.fromEntries((activation?.params ?? []).map(({ key, value }) => [key, value]));
		}
		if (page * PAGE_SIZE >= (response.total ?? response.paging?.total ?? 0)) return rules;
	}
}

/**
 * Clave del proyecto en SonarQube según el `sonar-project.properties` del repo.
 * @param {string} repo - Raíz del repo.
 * @returns {string|null}
 */
export function projectKey(repo) {
	const properties = join(repo, "sonar-project.properties");
	if (!existsSync(properties)) return null;

	return /^\s*sonar\.projectKey\s*=\s*(\S+)/m.exec(readFileSync(properties, "utf8"))?.[1] ?? null;
}

/** Clave del proyecto del repo de la carpeta actual, o null. */
function currentProject() {
	try {
		return projectKey(execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim());
	}
	catch {
		return null;
	}
}

/**
 * Líneas del informe de un proyecto: si el token lo ve y con qué perfiles se analiza.
 * @param {string} project - Clave del proyecto.
 * @returns {Promise<string[]>}
 */
async function projectReport(project) {
	try {
		await query("api/components/show", { component: project });
	}
	catch (error) {
		return [`  ${project}: sin acceso (${error.message})`];
	}

	const { profiles = [] } = await query("api/qualityprofiles/search", { project });
	const lines = [`  ${project}: lectura correcta`];
	for (const profile of profiles) {
		const { total = 0, paging } = await query("api/rules/search", { qprofile: profile.key, activation: "true", ps: 1 });
		lines.push(`    ${profile.languageName}: «${profile.name}», ${paging?.total ?? total} reglas`);
	}

	return lines;
}

/**
 * Verifica el token: válido, de quién es, que no tenga permisos de escritura y qué proyectos ve.
 * @param {string[]} projects - Claves de proyecto; vacío, el del repo actual.
 * @returns {Promise<number>} Código de salida.
 */
async function verify(projects) {
	const version = await query("api/server/version");
	const { valid } = await query("api/authentication/validate");
	if (!valid) {
		console.log("Token no válido o vencido.");
		return 2;
	}

	const user = await query("api/users/current");
	const global = user.permissions?.global ?? [];
	const writes = global.filter((permission) => WRITE_PERMISSIONS.has(permission));
	console.log(`SonarQube ${version}`);
	console.log(`Usuario del token: ${user.login}`);
	console.log(`Permisos globales: ${global.join(", ") || "ninguno"}`);

	try {
		const { userTokens = [] } = await query("api/user_tokens/search");
		for (const token of userTokens) console.log(`Token «${token.name}» (${token.type ?? "sin tipo"}): vence ${token.expirationDate?.slice(0, 10) ?? "nunca"}`);
	}
	catch (error) {
		console.log(`Tokens: no se pudieron listar (${error.message})`);
	}

	const keys = projects.length ? projects : [currentProject()].filter(Boolean);
	if (keys.length) console.log("Proyectos:");
	for (const project of keys) console.log((await projectReport(project)).join("\n"));

	if (writes.length) {
		console.log(`ATENCIÓN: el token tiene permisos de escritura (${writes.join(", ")}). Usa el token de un usuario sin permisos globales.`);
		return 1;
	}

	console.log("Solo lectura: sin permisos globales de escritura.");
	return 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	const [command, ...projects] = process.argv.slice(2);
	if (command !== "verify") {
		console.error("Uso: node server.mjs verify [<proyecto>…]");
		process.exit(2);
	}
	verify(projects)
		.then((code) => process.exit(code))
		.catch((error) => {
			console.error(`No se pudo consultar SonarQube: ${error.cause?.code ?? error.message}`);
			process.exit(2);
		});
}
