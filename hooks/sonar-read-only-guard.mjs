#!/usr/bin/env node
/**
 * PreToolUse sobre Bash: Claude nunca publica un analisis ni cambia nada en el servidor de SonarQube. Niega los
 * escaneres y las peticiones que escriben hacia `SONAR_URL` o su API; las consultas van por sonar-check/lib/server.mjs.
 */
import { readFileSync } from "node:fs";
import { secret } from "../brain/lib/secrets.mjs";

/** Start of a command: line start, after a separator, or after `npx`, `exec`, `sudo` or `env`, with optional path. */
const COMMAND_START = String.raw`(?:^|[;&|(\n]\s*|\b(?:npx|exec|sudo|env)\s+)(?:\S*\/)?`;

/** Ways of running a scanner that publishes to the server. */
const SCANNERS = [
	new RegExp(String.raw`${COMMAND_START}(?:sonar-scanner(?:-cli)?|sonarqube-scanner|@sonar\/scan)\b`),
	/\bdocker\s+(?:container\s+)?run\b[^;&|\n]*sonar-scanner/,
	/\bmvnw?\b[^;&|\n]*\bsonar:sonar\b/,
	/\bgradlew?\b[^;&|\n]*\bsonar(?:qube)?\b/,
	/\bdotnet\s+sonarscanner\b/i,
];

/** SonarQube API routes that identify the server even when the host is not configured. */
const SONAR_API = /\/api\/(?:qualityprofiles|qualitygates|permissions|projects|project_branches|project_links|project_tags|project_analyses|users|user_groups|user_tokens|settings|issues|hotspots|rules|ce|webhooks|alm_settings|alm_integrations|applications|views|favorites|notifications|plugins|system|new_code_periods|duplications|sources|measures|components)\//;

/** Signs of a writing request: method, body or upload, in curl, wget, httpie, fetch or requests. */
const WRITES = [
	/\s(?:-X|--request)\s*['"]?(?:POST|PUT|PATCH|DELETE)\b/i,
	/\s(?:-d|--data(?:-\w+)?|-F|--form(?:-string)?|-T|--upload-file|--json)(?:\s|=)/,
	/\s--(?:post-data|post-file|method|body-data|body-file)(?:\s|=)/,
	/\bhttps?\s+(?:POST|PUT|PATCH|DELETE)\b/,
	/method\s*[:=]\s*['"](?:POST|PUT|PATCH|DELETE)['"]/i,
	/\brequests\.(?:post|put|patch|delete)\s*\(/,
];

/** Host of the SonarQube server, or `null` if it is not configured. */
function sonarHost() {
	try {
		return new URL(secret("SONAR_URL") ?? "").hostname || null;
	}
	catch {
		return null;
	}
}

/** Reason to deny the command, or `null` if it does not write to SonarQube. */
export function denialReason(command) {
	if (SCANNERS.some(pattern => pattern.test(command)))
		return "SonarQube es de solo lectura para Claude: un escaner publica un analisis en el servidor. Para revisar alertas usa la skill sonar-check (analyze.mjs analiza sin red).";

	const host = sonarHost();
	const targetsSonar = (host && command.includes(host)) || /\$\{?SONAR_URL\b/.test(command) || SONAR_API.test(command);

	if (targetsSonar && WRITES.some(pattern => pattern.test(command)))
		return "SonarQube es de solo lectura para Claude: esta peticion escribe en el servidor. Las consultas van por skills/sonar-check/lib/server.mjs, que solo hace GET.";

	return null;
}

/** Hook event, or `{}` if none arrives. */
function readEvent() {
	try {
		return JSON.parse(readFileSync(0, "utf8") || "{}");
	}
	catch {
		return {};
	}
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
	const event = readEvent();
	const reason = event.tool_name === "Bash" ? denialReason(String(event.tool_input?.command ?? "")) : null;

	if (reason) {
		process.stdout.write(JSON.stringify({
			hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: reason },
		}));
	}
}
