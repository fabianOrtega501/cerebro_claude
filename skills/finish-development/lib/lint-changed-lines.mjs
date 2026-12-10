#!/usr/bin/env node
/**
 * Errores de ESLint solo en las líneas que agregó o cambió la rama, incluido lo no commiteado.
 * Uso: node lint-changed-lines.mjs --repo <ruta> --base origin/<rama base> [--ext js,vue,ts]. Sale con 1 si hay alguno.
 */

import { execFileSync, execSync } from "node:child_process";
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { analyze } from "../../sonar-check/lib/changed-lines.mjs";

const ESCAPED_QUOTE = String.raw`'\''`;

/**
 * Salida de git en el repo, o cadena vacía si falla.
 * @param {string} repo
 * @param {string[]} args
 * @returns {string}
 */
function git(repo, args) {
	try {
		return execFileSync("git", ["-C", repo, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 64 * 1024 * 1024 }).trim();
	}
	catch {
		return "";
	}
}

/**
 * Archivos de la rama con las extensiones pedidas: cambiados contra la base y nuevos sin seguir.
 * @param {string} repo
 * @param {string} base
 * @param {string[]} extensions
 * @returns {string[]} Rutas relativas al repo que existen en disco.
 */
function branchFiles(repo, base, extensions) {
	const forkPoint = git(repo, ["merge-base", "HEAD", base]);
	const changed = forkPoint ? git(repo, ["diff", "--name-only", "--diff-filter=ACMR", forkPoint]) : "";
	const untracked = git(repo, ["ls-files", "--others", "--exclude-standard"]);
	const all = new Set(`${changed}\n${untracked}`.split("\n").filter(Boolean));

	return [...all].filter((file) => extensions.some((ext) => file.endsWith(`.${ext}`)) && existsSync(join(repo, file)));
}

/**
 * Corre el ESLint del repo en formato JSON, con la versión de Node de su `.nvmrc` si la tiene.
 * @param {string} repo
 * @param {string[]} files
 * @returns {Array<{filePath: string, messages: object[]}>}
 */
function runEslint(repo, files) {
	const quoted = files.map((file) => `'${file.replaceAll("'", ESCAPED_QUOTE)}'`).join(" ");
	const nvm = join(process.env.NVM_DIR ?? join(homedir(), ".nvm"), "nvm.sh");
	const useNvm = existsSync(join(repo, ".nvmrc")) && existsSync(nvm);
	const prefix = useNvm ? `. "${nvm}"; nvm use >/dev/null 2>&1; ` : "";
	const command = `${prefix}node_modules/.bin/eslint --no-fix -f json ${quoted}`;
	let output;

	try {
		output = execSync(command, { cwd: repo, shell: "/bin/bash", encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 64 * 1024 * 1024 });
	}
	catch (error) {
		output = (error.stdout ?? "").toString();
		if (!output.trim().startsWith("[")) throw new Error(`ESLint no corrió: ${(error.stderr ?? "").toString().trim().split("\n").slice(0, 3).join(" ")}`);
	}

	return JSON.parse(output);
}

/**
 * Errores (severidad 2) que caen en las líneas propias de la rama.
 * @param {object[]} results Salida JSON de ESLint.
 * @param {string} base
 * @returns {Array<{file: string, line: number, rule: string, message: string}>}
 */
function errorsOnBranchLines(results, base) {
	const errors = [];

	for (const result of results) {
		const { ranges } = analyze(result.filePath, base);

		for (const message of result.messages) {
			const own = ranges === "all" || (Array.isArray(ranges) && ranges.some(([start, end]) => message.line >= start && message.line <= end));
			if (message.severity === 2 && own) errors.push({ file: result.filePath, line: message.line, rule: message.ruleId, message: message.message });
		}
	}

	return errors;
}

/** Lee los argumentos, revisa la rama e imprime el resultado en JSON. */
function main() {
	const args = process.argv.slice(2);
	const option = (name, fallback) => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : fallback);
	const repo = resolve(option("repo", process.cwd()));
	const base = option("base", null);
	const extensions = option("ext", "js,vue,ts").split(",");

	if (!base) {
		process.stderr.write("Uso: node lint-changed-lines.mjs --repo <ruta> --base origin/<rama base> [--ext js,vue,ts]\n");
		process.exit(2);
	}

	if (!existsSync(join(repo, "node_modules/.bin/eslint"))) {
		console.log(JSON.stringify({ repo, base, skipped: "El repo no tiene ESLint en node_modules." }, null, 2));
		process.exit(2);
	}

	const files = branchFiles(repo, base, extensions);
	const errors = files.length ? errorsOnBranchLines(runEslint(repo, files), base) : [];
	const relative = errors.map((error) => ({ ...error, file: error.file.replace(`${repo}/`, "") }));

	console.log(JSON.stringify({ repo, base, files: files.length, errors: relative, ok: relative.length === 0 }, null, 2));
	process.exit(relative.length ? 1 : 0);
}

main();
