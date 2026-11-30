#!/usr/bin/env node
/**
 * PreToolUse (Bash): commits in work repos carry a short title and a body. Denies a `git commit` whose message has
 * more than five words after the project prefix, or no body. The brain and main-brain keep their own convention.
 */
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { isAbsolute, join, resolve } from "node:path";

const MAX_TITLE_WORDS = 5;
const EXEMPT_PROJECTS = new Set(["main-brain"]);
const GIT_OPTIONS = String.raw`(?:\s+(?:-C|-c)\s+(?:"[^"]*"|'[^']*'|\S+)|\s+--?[\w-]+(?:=\S+)?)*`;
const COMMIT = new RegExp(String.raw`\bgit(${GIT_OPTIONS})\s+commit\b([^;&|\n]*)`);

/** Hook event from stdin, or `{}` if missing or not JSON. */
function readEvent() {
	try {
		return JSON.parse(readFileSync(0, "utf8") || "{}");
	}
	catch {
		return {};
	}
}

/** Path written in the command, unquoted and with `~` expanded, resolved against `base`. */
function realPath(path, base) {
	const clean = path.replace(/^["']|["']$/g, "").replace(/^~(?=[\\/]|$)/, homedir());

	return isAbsolute(clean) ? clean : resolve(base, clean);
}

/** Folder the commit runs in: `-C`, else the last `cd`, else the working directory. */
export function commitDir(command, cwd) {
	const commit = COMMIT.exec(command);
	const withC = /-C\s+("[^"]*"|'[^']*'|\S+)/.exec(commit?.[1] ?? "");

	if (withC) return realPath(withC[1], cwd);

	const cds = [...command.matchAll(/(?:^|[;&|]\s*)cd\s+("[^"]*"|'[^']*'|[^\s;&|]+)/g)];

	return cds.length ? realPath(cds.at(-1)[1], cwd) : cwd;
}

/** Work repos of `projects.json`, without the exempt projects. Empty if the file cannot be read. */
function workRepos() {
	try {
		const { projects } = JSON.parse(readFileSync(join(homedir(), ".claude", "brain", "projects.json"), "utf8"));

		return Object.entries(projects)
			.filter(([key]) => !EXEMPT_PROJECTS.has(key))
			.flatMap(([, project]) => project.repos ?? []);
	}
	catch {
		return [];
	}
}

/** True if `dir` is inside a work repo. */
export function isWorkRepo(dir, repos = workRepos()) {
	return repos.some(repo => dir === repo || dir.startsWith(`${repo}/`));
}

/** Message the commit writes, or `null` if it comes from the editor, `--no-edit` or a file that cannot be read. */
export function commitMessage(command, cwd) {
	const heredoc = /-F\s*-\s*<<-?\s*['"]?(\w+)['"]?\s*\n([\s\S]*?)\n\1\s*(?:\n|$)/.exec(command);

	if (heredoc) return heredoc[2];

	const file = /(?:\s-F\s*|\s--file[=\s])("[^"]*"|'[^']*'|[^\s;&|]+)/.exec(command);

	if (file) {
		const path = realPath(file[1], commitDir(command, cwd));

		return existsSync(path) ? readFileSync(path, "utf8") : null;
	}

	const parts = [...command.matchAll(/(?:\s-m\s*|\s--message[=\s])("(?:[^"\\]|\\.)*"|'[^']*')/g)]
		.map(match => match[1].slice(1, -1));

	return parts.length ? parts.join("\n\n") : null;
}

/** Reason to deny the message: title over five words after the prefix, or no body. `null` if it complies. */
export function checkMessage(message) {
	const [title = "", ...rest] = message.replace(/\r/g, "").split("\n");
	const words = title.slice(title.lastIndexOf(":") + 1).trim().split(/\s+/).filter(Boolean);
	const body = rest.join("\n").trim();
	const reasons = [];

	if (words.length > MAX_TITLE_WORDS)
		reasons.push(`el titulo tiene ${words.length} palabras despues del prefijo (maximo ${MAX_TITLE_WORDS})`);

	if (!body)
		reasons.push("no trae cuerpo: despues del titulo va una linea en blanco y la descripcion de que cambia y sus piezas principales");

	return reasons.length ? `Mensaje de commit fuera del formato: ${reasons.join("; ")}.` : null;
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
	const event = readEvent();
	const command = String(event.tool_input?.command ?? "");
	const cwd = event.cwd ?? process.cwd();

	if (event.tool_name === "Bash" && COMMIT.test(command) && isWorkRepo(commitDir(command, cwd))) {
		const message = commitMessage(command, cwd);
		const reason = message === null ? null : checkMessage(message);

		if (reason) {
			process.stdout.write(JSON.stringify({
				hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: reason },
			}));
		}
	}
}
