/** Pruebas de la lectura de @imports del modulo contexto. Correr: node --test brain/lib/doctor/weight.test.mjs */
import { after, describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { importsOf, loadedWeight } from "./weight.mjs";

const ROOT = mkdtempSync(join(tmpdir(), "weight-test-"));

after(() => rmSync(ROOT, { recursive: true, force: true }));

describe("importsOf", () => {
	it("resuelve rutas relativas y del home", () => {
		const found = importsOf("Ver @docs/a.md y @~/notas/b.md.", "/repo");

		assert.deepEqual(found, ["/repo/docs/a.md", join(homedir(), "notas/b.md")]);
	});

	it("reconoce el import dentro de una tabla o entre parentesis", () => {
		const found = importsOf("| @docs/a.md | algo |\n(ver @docs/b.md)", "/r");

		assert.deepEqual(found, ["/r/docs/a.md", "/r/docs/b.md"]);
	});

	it("ignora bloques de codigo, spans de codigo y correos", () => {
		const text = "```\n@docs/en-bloque.md\n```\n`@docs/en-span.md`\nescribe a ana@empresa.md\n@docs/real.md";

		assert.deepEqual(importsOf(text, "/r"), ["/r/docs/real.md"]);
	});
});

describe("loadedWeight", () => {
	it("suma los imports anidados sin repetir y salta los que no existen", () => {
		mkdirSync(join(ROOT, "docs"));
		writeFileSync(join(ROOT, "CLAUDE.md"), "raiz @docs/a.md @docs/a.md @docs/falta.md");
		writeFileSync(join(ROOT, "docs", "a.md"), "aaaa @b.md");
		writeFileSync(join(ROOT, "docs", "b.md"), "bb @a.md");

		const { bytes, imports } = loadedWeight(join(ROOT, "CLAUDE.md"));

		assert.equal(imports.length, 2);
		assert.equal(bytes, Buffer.byteLength("raiz @docs/a.md @docs/a.md @docs/falta.md") + 10 + 8);
	});
});
