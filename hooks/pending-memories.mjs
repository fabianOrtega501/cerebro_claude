#!/usr/bin/env node
/**
 * Hook temporal: copia las memorias de `brain/pending-memories/<repo>/` al repo cuando este pasa a una rama nueva.
 * Se retira cuando no quede ningún repo pendiente; corre en SessionStart y en PostToolUse de Bash.
 */
import { execFileSync } from "node:child_process";
import { appendFileSync, copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const PENDING = join(homedir(), ".claude", "brain", "pending-memories");
const STATE = join(PENDING, "state.json");
const INDEX_LINES = "index-lines.md";
const MEMORY_HEADER = `# Memoria del repositorio

Hechos de este repo que no se deducen leyendo el codigo y que cuesta descubrir dos veces: como se
corre una herramienta, que trampa tiene el entorno, que convencion sigue el equipo.

**Cada archivo es un hecho**, con un encabezado que dice de que trata. Claude Code los lee solos si
trabajas con el; a mano se leen igual de bien.

**Que va aqui:** lo que sigue siendo cierto en la maquina de cualquiera del equipo. **Que NO va:**
lo que solo pasa en tu clon o en tu maquina, y tus preferencias personales de trabajo. Tampoco
credenciales, ni nombres de clientes.

Al agregar uno, sumar su linea aqui.

`;

/**
 * Ejecuta git en el repo y devuelve la salida sin espacios; null si el comando falla.
 * @param {string} repo
 * @param {string[]} args
 * @returns {string|null}
 */
function git(repo, args) {
	try {
		return execFileSync("/usr/bin/git", ["-C", repo, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
	}
	catch {
		return null;
	}
}

/**
 * Segundos Unix en que se creó la rama según su reflog; null si el reflog no dice que se creó.
 * @param {string} repo
 * @param {string} branch
 * @returns {number|null}
 */
function branchCreatedAt(repo, branch) {
	const oldest = git(repo, ["reflog", "show", "--date=unix", "--format=%gd %gs", `refs/heads/${branch}`])?.split("\n").at(-1) ?? "";
	const match = /@\{(\d+)\} branch: Created/.exec(oldest);

	return match ? Number(match[1]) : null;
}

/**
 * Dice si el repo está en una rama creada después de instalar el hook, distinta a la de partida y sin upstream.
 * @param {{path: string, baseline: string}} entry
 * @param {number} since
 * @returns {string|null} El nombre de la rama, o null si no es nueva
 */
function newBranchOf(entry, since) {
	const branch = git(entry.path, ["branch", "--show-current"]);

	if (!branch || branch === entry.baseline || git(entry.path, ["rev-parse", "--abbrev-ref", "@{u}"]))
		return null;

	const created = branchCreatedAt(entry.path, branch);

	return created !== null && created >= since ? branch : null;
}

/**
 * Copia las memorias que el repo aún no tiene y suma sus líneas al MEMORY.md, creándolo si falta.
 * @param {string} source
 * @param {string} repo
 * @returns {string[]} Los archivos copiados
 */
function applyMemories(source, repo) {
	const target = join(repo, ".claude", "memory");
	const index = join(target, "MEMORY.md");
	const files = readdirSync(source).filter(file => file.endsWith(".md") && file !== INDEX_LINES && !existsSync(join(target, file)));

	mkdirSync(target, { recursive: true });
	files.forEach(file => copyFileSync(join(source, file), join(target, file)));

	if (!existsSync(index))
		writeFileSync(index, MEMORY_HEADER);

	const current = readFileSync(index, "utf8");
	const lines = readFileSync(join(source, INDEX_LINES), "utf8").split("\n").filter(line => line.trim() && !current.includes(line.match(/\]\(([^)]+)\)/)?.[1] ?? line));

	if (lines.length)
		appendFileSync(index, (current.endsWith("\n") ? "" : "\n") + lines.join("\n") + "\n");

	return files;
}

/**
 * Lee el evento de stdin; para PostToolUse solo sigue si el comando tocó ramas.
 * @returns {string|null} El nombre del evento, o null si no hay nada que revisar
 */
function relevantEvent() {
	let event = {};

	try {
		event = JSON.parse(readFileSync(0, "utf8") || "{}");
	}
	catch {
		return null;
	}

	if (event.hook_event_name === "PostToolUse" && !/\b(git|create-branch|branch-starter)\b/.test(event.tool_input?.command ?? ""))
		return null;

	return event.hook_event_name ?? null;
}

/**
 * Revisa cada repo pendiente, aplica las memorias donde haya rama nueva y arma el aviso.
 * @param {string} eventName
 * @returns {string[]} Las líneas del aviso
 */
function processPending(eventName) {
	const state = JSON.parse(readFileSync(STATE, "utf8"));
	const since = Math.floor(new Date(`${state.created}T00:00:00-05:00`).getTime() / 1000);
	const notes = [];

	for (const [key, entry] of Object.entries(state.repos)) {
		const branch = newBranchOf(entry, since);

		if (!branch)
			continue;

		const files = applyMemories(join(PENDING, key), entry.path);

		rmSync(join(PENDING, key), { recursive: true, force: true });
		delete state.repos[key];
		notes.push(`- ${key} (rama ${branch}): ${files.length} memorias copiadas a .claude/memory/ y su MEMORY.md al día, sin commitear. Entran con el primer commit del ticket.`);
	}

	writeFileSync(STATE, JSON.stringify(state, null, "\t") + "\n");

	if (!Object.keys(state.repos).length && (notes.length || eventName === "SessionStart"))
		notes.push("- Ya no quedan memorias pendientes: proponerle a Fabian retirar el hook pending-memories (archivo, registro en settings.json y brain/pending-memories/).");

	return notes;
}

const eventName = relevantEvent();

if (!eventName || !existsSync(STATE))
	process.exit(0);

try {
	const notes = processPending(eventName);

	if (notes.length)
		process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: eventName, additionalContext: `Memorias pendientes de estándares (hook temporal pending-memories):\n${notes.join("\n")}\nDecírselo a Fabian en una línea por repo.` } }));
}
catch {
	process.exit(0);
}
