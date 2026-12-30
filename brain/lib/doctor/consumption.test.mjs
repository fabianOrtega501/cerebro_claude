/** Pruebas del modulo consumo. Correr: node --test brain/lib/doctor/consumption.test.mjs */
import { after, describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { linesOf, sessionStats } from "./consumption.mjs";

const ROOT = mkdtempSync(join(tmpdir(), "consumption-test-"));

after(() => rmSync(ROOT, { recursive: true, force: true }));

/** Transcripcion temporal con las entradas dadas, una por renglon. */
function transcript(name, entries) {
	const path = join(ROOT, name);
	writeFileSync(path, entries.map(entry => JSON.stringify(entry)).join("\n"));

	return path;
}

/** Renglon de una respuesta del asistente con su id de mensaje y su contexto. */
function reply(id, tokens, timestamp = "2026-12-30T10:00:00Z") {
	return { type: "assistant", timestamp, message: { id, usage: { input_tokens: 1, cache_read_input_tokens: tokens - 1 } } };
}

describe("linesOf", () => {
	it("une los renglones y las tildes partidos entre bloques", () => {
		const path = join(ROOT, "tildes.txt");
		writeFileSync(path, "sesión uno\nñandú dos\nfin");

		for (const chunk of [1, 3, 7, 1024])
			assert.deepEqual([...linesOf(path, chunk)], ["sesión uno", "ñandú dos", "fin"]);
	});
});

describe("sessionStats", () => {
	it("cuenta una vez la llamada que ocupa varios renglones", () => {
		const path = transcript("repetida.jsonl", [reply("a", 100), reply("a", 100), reply("a", 100), reply("b", 200)]);

		assert.deepEqual(sessionStats(path).contexts, [100, 200]);
	});

	it("deja por fuera lo anterior a la ventana, salvo el contexto con que arranco", () => {
		const path = transcript("vieja.jsonl", [reply("a", 100, "2026-11-01T10:00:00Z"), reply("b", 200)]);
		const stats = sessionStats(path, Date.parse("2026-12-20T00:00:00Z"));

		assert.deepEqual(stats.contexts, [200]);
		assert.equal(stats.initial, 100);
	});
});
