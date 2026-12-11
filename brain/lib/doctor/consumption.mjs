/** Doctor, modulo consumo: tokens leidos por sesion segun las transcripciones; solo corre con --only consumo. */
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { finding, list } from "./context.mjs";

const AREA = "consumo";
export const OPT_IN = true;

const DEFAULT_DAYS = 14;
const LARGE_CONTEXT = 400_000;
const LARGE_SHARE_LIMIT = 0.3;
const INITIAL_CONTEXT_LIMIT = 100_000;
const COMPACTIONS_LIMIT = 3;

/**
 * Mediana de una lista de numeros; 0 si esta vacia.
 * @param {number[]} values - Numeros a resumir
 * @returns {number}
 */
function median(values) {
	const sorted = [...values].sort((a, b) => a - b);

	return sorted.length ? sorted[Math.floor(sorted.length / 2)] : 0;
}

/**
 * Entrada de la transcripcion si la linea puede aportar cifras; `null` si no interesa o no es JSON.
 * @param {string} line - Linea del .jsonl
 * @returns {object|null}
 */
function relevantEntry(line) {
	if (!line.includes('"usage"') && !line.includes("compact_boundary") && !line.includes("hook_blocking_error"))
		return null;

	try {
		return JSON.parse(line);
	}
	catch {
		return null;
	}
}

/**
 * Suma una entrada a las cifras de la sesion.
 * @param {object} stats - Cifras acumuladas
 * @param {object} entry - Entrada de la transcripcion
 */
function addEntry(stats, entry) {
	const usage = entry.type === "assistant" && !entry.isSidechain ? entry.message?.usage : null;

	if (usage)
		stats.contexts.push((usage.input_tokens ?? 0) + (usage.cache_creation_input_tokens ?? 0) + (usage.cache_read_input_tokens ?? 0));

	if (entry.type === "system" && entry.subtype === "compact_boundary")
		stats.compactions++;

	const hook = entry.attachment;

	if (hook?.type === "hook_blocking_error" && String(hook.hookEvent ?? hook.hookName ?? "").includes("Stop"))
		stats.blocks.push(/hooks\/([\w-]+)\.mjs/.exec(JSON.stringify(hook))?.[1] ?? "desconocido");
}

/**
 * Cifras de una transcripcion: contexto de cada llamada, compactaciones y bloqueos de los hooks de cierre.
 * @param {string} path - Ruta del .jsonl de la sesion
 * @returns {{contexts: number[], compactions: number, blocks: string[]}}
 */
export function sessionStats(path) {
	const stats = { contexts: [], compactions: 0, blocks: [] };

	for (const line of readFileSync(path, "utf8").split("\n")) {
		const entry = relevantEntry(line);

		if (entry)
			addEntry(stats, entry);
	}

	return stats;
}

/**
 * Sesiones principales modificadas en los ultimos dias, agrupadas por carpeta de proyecto.
 * @param {string} root - Raiz del cerebro
 * @param {number} days - Ventana en dias
 * @returns {{project: string, stats: object}[]}
 */
function recentSessions(root, days) {
	const base = join(root, "projects");
	const since = Date.now() - days * 86_400_000;

	return list(base).flatMap(project => list(join(base, project))
		.filter(file => file.endsWith(".jsonl"))
		.map(file => join(base, project, file))
		.filter(path => statSync(path).mtimeMs >= since)
		.map(path => ({ project: project.replace(/^-/, ""), stats: sessionStats(path) }))
		.filter(s => s.stats.contexts.length));
}

/**
 * Hallazgos del contexto inicial mediano por proyecto.
 * @param {{project: string, stats: object}[]} sessions - Sesiones con sus cifras
 * @returns {object[]}
 */
function initialContextFindings(sessions) {
	const byProject = Map.groupBy(sessions, s => s.project);
	const out = [];

	for (const [project, group] of byProject) {
		const initial = median(group.map(s => s.stats.contexts[0]));

		if (initial > INITIAL_CONTEXT_LIMIT)
			out.push(finding("aviso", AREA, `${project}: sus ${group.length} sesion(es) arrancan con ~${Math.round(initial / 1000)} mil tokens de contexto (mediana).`,
				"Revisa con --only contexto que carga su CLAUDE.md."));
	}

	return out;
}

/**
 * Hallazgos del modulo.
 * @param {object} ctx - Contexto de Doctor
 * @returns {object[]}
 */
export function run(ctx) {
	const args = ctx.args ?? [];
	const days = args.includes("--days") ? Number(args[args.indexOf("--days") + 1]) || DEFAULT_DAYS : DEFAULT_DAYS;
	const sessions = recentSessions(ctx.root, days);

	if (!sessions.length)
		return [finding("info", AREA, `No hay sesiones en los ultimos ${days} dias.`)];

	const contexts = sessions.flatMap(s => s.stats.contexts);
	const total = contexts.reduce((a, b) => a + b, 0);
	const large = contexts.filter(c => c > LARGE_CONTEXT).reduce((a, b) => a + b, 0);
	const share = large / total;
	const out = [finding("info", AREA,
		`${sessions.length} sesiones en ${days} dias: ${(total / 1e9).toFixed(2)} mil millones de tokens leidos en ${contexts.length} llamadas.`)];

	if (share > LARGE_SHARE_LIMIT)
		out.push(finding("aviso", AREA,
			`El ${Math.round(share * 100)} % de los tokens se leyo en llamadas con mas de ${LARGE_CONTEXT / 1000} mil tokens de contexto.`,
			"Una sesion por tarea: /clear o sesion nueva al cambiar de tema, y retomar desde el estado escrito del ticket."));

	out.push(...initialContextFindings(sessions));

	const compacted = sessions.filter(s => s.stats.compactions >= COMPACTIONS_LIMIT);

	if (compacted.length)
		out.push(finding("info", AREA, `${compacted.length} sesion(es) con ${COMPACTIONS_LIMIT} o mas compactaciones; cada una resume y pierde detalle.`));

	const blocks = Object.entries(Object.groupBy(sessions.flatMap(s => s.stats.blocks), name => name))
		.map(([name, list]) => `${name} ${list.length}`);

	if (blocks.length)
		out.push(finding("info", AREA, `Bloqueos de hooks de cierre (cada uno fuerza otra vuelta con todo el contexto): ${blocks.join(", ")}.`));

	return out;
}
