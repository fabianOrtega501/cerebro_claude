/** Tests of commit-message-guard.mjs. Run: node --test <this file>. */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { checkMessage, commitDir, commitMessage, isWorkRepo } from "./commit-message-guard.mjs";

const REPOS = ["/datos/proyectos/app-movil", "/datos/proyectos/AIO/aio-backend"];
const BODY = "\n\nQue cambia y sus piezas principales.";

describe("checkMessage", () => {
	it("allows a title of five words after the prefix with a body", () => {
		assert.equal(checkMessage(`0011687: SOFTWARE - AMI: Rastreo de ruta sin sesión${BODY}`), null);
		assert.equal(checkMessage(`SOFTWARE - AIO: Lectura de id encriptado${BODY}`), null);
	});

	it("denies a message without body", () => {
		assert.match(checkMessage("0011687: SOFTWARE - AMI: Rastreo de ruta sin sesión"), /cuerpo/);
		assert.match(checkMessage("0011687: SOFTWARE - AMI: Rastreo de ruta sin sesión\n\n   "), /cuerpo/);
	});

	it("denies a title over five words after the prefix", () => {
		assert.match(checkMessage(`0011955: SOFTWARE - AMI: Reabre el recorrido finalizado cuando AIO agrega${BODY}`), /7 palabras/);
	});
});

describe("commitMessage", () => {
	it("joins several -m as paragraphs", () => {
		assert.equal(commitMessage(`git commit -m "Titulo corto" -m "Cuerpo"`, "/tmp"), "Titulo corto\n\nCuerpo");
	});

	it("reads a heredoc given with -F -", () => {
		const command = "git commit -q -F - <<'EOF'\nTitulo\n\nCuerpo\nEOF\ngit log -1";

		assert.equal(commitMessage(command, "/tmp"), "Titulo\n\nCuerpo");
	});

	it("returns null when the message is not in the command", () => {
		assert.equal(commitMessage("git commit --no-edit", "/tmp"), null);
		assert.equal(commitMessage("git commit -F /no/existe.txt", "/tmp"), null);
	});
});

describe("scope", () => {
	it("checks only commits run inside a work repo", () => {
		assert.ok(isWorkRepo(commitDir("cd /datos/proyectos/app-movil && git commit -m x", "/tmp"), REPOS));
		assert.ok(isWorkRepo(commitDir("git -C /datos/proyectos/AIO/aio-backend commit -m x", "/tmp"), REPOS));
		assert.equal(isWorkRepo(commitDir("git -C ~/.claude commit -m x", "/datos/proyectos/app-movil"), REPOS), false);
		assert.equal(isWorkRepo("/datos/proyectos/app-movil-copia", REPOS), false);
	});
});
