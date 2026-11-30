#!/usr/bin/env node
/**
 * PreToolUse: las credenciales de `secrets.env` no llegan a la conversacion. Niega leerlo o editarlo, volcar el
 * entorno y expandir una variable secreta; los scripts del cerebro lo siguen leyendo (credentials.mjs, brain_secrets.py).
 */
import { readFileSync } from "node:fs";

/** The credentials file; the `secrets.example.env` template does not count. */
const SECRETS_FILE = /(?:^|[\\/\s'"=:])secrets\.env\b/;

/** Commands that only look at or fix the file's permissions, without reading it. */
const METADATA_ONLY = /^\s*(?:ls|stat|chmod)\b[^|;&<>`$]*$/;

/** The prod read that CLAUDE.md asks for: one key into PGPASSWORD or PGUSER, never printed. */
const PROD_PASSWORD_READ = /\b(PGPASSWORD|PGUSER)=(["']?)\$\(\s*grep\s+(?:-m\s*1\s+)?(["']?)\^[A-Z][A-Z0-9_]*=\3\s+\S*secrets\.env\s*\|\s*cut\s+-d\s*["']?=["']?\s+-f\s*2-\s*\)\2(?=\s)/g;

/** Commands that dump the whole environment, where credentials may be. */
const ENV_DUMPS = [
	/(?:^|[;&|(`]\s*|\$\(\s*)(?:export\s+-p|declare\s+-[a-z]*[xp]|typeset\s+-[a-z]*x)\b/m,
	/(?:^|[;&|(`]\s*|\$\(\s*)(?:env|set|printenv)\s*(?:$|[;&|)>`])/m,
	/\bprintenv\s+[^;&|\n]*\b[A-Z_]*(?:TOKEN|PASSWORD|PASS|SECRET|_KEY)\b/,
	/\/proc\/[^/\s]+\/environ\b/,
	/(?<!\.\.\.)process\.env\b(?!\s*(?:\.|\[|\?\.))/,
	/(?<!\*\*)os\.environ\b(?!\s*(?:\.get|\[))/,
];

/** A secret variable expanded in the command (`$GITLAB_TOKEN`, `${DB_PASSWORD}`). */
const SECRET_EXPANSION = /\$\{?[A-Z_][A-Z0-9_]*(?:TOKEN|PASSWORD|PASS|SECRET|_KEY)\b/;

/** Tools that read or write a file by its path. */
const FILE_TOOLS = new Set(["Read", "Grep", "Edit", "Write", "MultiEdit", "NotebookEdit"]);

/** Hook event, or `{}` if none arrives. */
function readEvent() {
	try {
		return JSON.parse(readFileSync(0, "utf8") || "{}");
	}
	catch {
		return {};
	}
}

/** Reason to deny a Bash command, or `null`. The prod password read is taken out before checking. */
export function checkBash(command) {
	const rest = command.replace(PROD_PASSWORD_READ, "$1=");

	if (SECRETS_FILE.test(rest) && !METADATA_ONLY.test(rest))
		return "secrets.env no se lee ni se modifica desde la conversacion: lo leen los scripts del cerebro y lo edita Fabian a mano. La unica excepcion es la lectura de prod en PGPASSWORD que describe CLAUDE.md.";

	if (ENV_DUMPS.some(pattern => pattern.test(rest)))
		return "No se vuelca el entorno: puede traer credenciales. Consulta la variable puntual que no sea secreta.";

	return SECRET_EXPANSION.test(rest)
		? "No se expande una variable secreta en el comando: el script la lee con credentials.mjs o brain_secrets.py."
		: null;
}

/** Reason to deny a file tool, or `null`. */
export function checkFileTool(input) {
	const paths = [input.file_path, input.notebook_path, input.path, input.glob].filter(Boolean).join(" ");

	return SECRETS_FILE.test(` ${paths}`)
		? "secrets.env no se lee ni se modifica desde la conversacion. Lo edita Fabian a mano; si falta una clave, se le dice cual."
		: null;
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
	const event = readEvent();
	const input = event.tool_input ?? {};
	let reason = null;

	if (event.tool_name === "Bash")
		reason = checkBash(String(input.command ?? ""));
	else if (FILE_TOOLS.has(event.tool_name))
		reason = checkFileTool(input);

	if (reason) {
		process.stdout.write(JSON.stringify({
			hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: reason },
		}));
	}
}
