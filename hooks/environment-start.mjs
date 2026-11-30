#!/usr/bin/env node
/**
 * SessionStart: cada sesion tiene su ambiente (una nueva arranca en local y al reanudar vuelve el
 * suyo); si arranca fuera de local, el usuario lo ve de inmediato. Borra los estados viejos.
 */
import { readFileSync } from "node:fs";
import { cleanOldStates, describeState, isProduction, readRegistry, readState } from "../brain/lib/environments.mjs";

/** Hook event, or `{}` if none arrives. */
function readEvent() {
	try {
		return JSON.parse(readFileSync(0, "utf8") || "{}");
	}
	catch {
		return {};
	}
}

const event = readEvent();

cleanOldStates();

const state = readState(event.session_id);
const text = describeState(state);
const out = {
	hookSpecificOutput: {
		hookEventName: "SessionStart",
		additionalContext: `Ambiente activo: ${text}. Antes de iniciar un desarrollo nuevo, recuerdale al usuario en que ambiente estamos.`,
	},
};

if (state.environment !== "local") {
	const prod = isProduction(readRegistry(), state.environment) ? " PRODUCCION: cada operacion te pedira aprobacion." : "";

	out.systemMessage = `La sesion arranca con el ambiente ${text} activo.${prod} Para volver a local: /ambiente local`;
}

process.stdout.write(JSON.stringify(out));
