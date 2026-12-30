/** Doctor, modulo consumo: tokens leidos por sesion segun las transcripciones; solo corre con --only consumo. */
import { closeSync, openSync, readSync, statSync } from "node:fs";
import { join } from "node:path";
import { StringDecoder } from "node:string_decoder";
import { finding, list } from "./context.mjs";

const AREA = "consumo";
export const OPT_IN = true;

const DEFAULT_DAYS = 14;
const LARGE_CONTEXT = 400_000;
const LARGE_SHARE_LIMIT = 0.3;
const INITIAL_CONTEXT_LIMIT = 100_000;
const COMPACTIONS_LIMIT = 3;
const CHUNK_BYTES = 8 * 1024 * 1024;

/**
 * Renglones de un archivo leido por bloques: una transcripcion puede pasar del tamano maximo de un texto en Node.
 * @param {string} path - Ruta del archivo
 * @param {number} [chunkBytes] - Tamano de cada bloque
 * @returns {Generator<string>}
 */
export function* linesOf(path, chunkBytes = CHUNK_BYTES) {
	const file = openSync(path, "r");
	const buffer = Buffer.alloc(chunkBytes);
	const decoder = new StringDecoder("utf8");
	let rest = "";

	try {
		for (let size = readSync(file, buffer); size > 0; size = readSync(file, buffer)) {
			const lines = (rest + decoder.write(buffer.subarray(0, size))).split("\n");

			rest = lines.pop();
			yield* lines;
		}

		if (rest)
			yield rest;
	}
	finally {
		closeSync(file);
	}
}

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
 * Tokens de contexto que leyo la llamada de una entrada; `null` si no es una respuesta de la sesion principal.
 * @param {object} entry - Entrada de la transcripcion
 * @returns {number|null}
 */
function contextOf(entry) {
	const usage = entry.type === "assistant" && !entry.isSidechain ? entry.message?.usage : null;

	return usage ? (usage.input_tokens ?? 0) + (usage.cache_creation_input_tokens ?? 0) + (usage.cache_read_input_tokens ?? 0) : null;
}

/**
 * Suma una entrada a las cifras de la sesion; los renglones de una misma respuesta cuentan una vez.
 * @param {object} stats - Cifras acumuladas
 * @param {object} entry - Entrada de la transcripcion
 */
function addEntry(stats, entry) {
	const context = contextOf(entry);

	if (context !== null)
		stats.calls.set(entry.message.id ?? entry.uuid, context);

	if (entry.type === "system" && entry.subtype === "compact_boundary")
		stats.compactions++;

	const hook = entry.attachment;

	if (hook?.type === "hook_blocking_error" && String(hook.hookEvent ?? hook.hookName ?? "").includes("Stop"))
		stats.blocks.push(/hooks\/([\w-]+)\.mjs/.exec(JSON.stringify(hook))?.[1] ?? "desconocido");
}

/**
 * Cifras de una transcripcion: contexto de cada llamada, compactaciones y bloqueos de los hooks de cierre.
 * @param {string} path - Ruta del .jsonl de la sesion
 * @param {number} [since] - Momento en milisegundos desde el que se cuentan las entradas; `initial` es siempre el de la primera
 * @returns {{initial: number|null, contexts: number[], compactions: number, blocks: string[]}}
 */
export function sessionStats(path, since = 0) {
	const stats = { calls: new Map(), compactions: 0, blocks: [] };
	let initial = null;

	for (const line of linesOf(path)) {
		const entry = relevantEntry(line);

		if (!entry)
			continue;

		initial ??= contextOf(entry);

		const at = Date.parse(entry.timestamp);

		if (Number.isNaN(at) || at >= since)
			addEntry(stats, entry);
	}

	return { initial, contexts: [...stats.calls.values()], compactions: stats.compactions, blocks: stats.blocks };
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
		.map(path => ({ project: project.replace(/^-/, ""), stats: sessionStats(path, since) }))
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
		const initial = median(group.map(s => s.stats.initial));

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
