/** Tests of secrets-guard.mjs. Run: node --test <this file>. */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { checkBash, checkFileTool } from "./secrets-guard.mjs";

const PROD = `PGPASSWORD="$(grep ^DB_PROD_PASSWORD= ~/.claude/secrets.env | cut -d= -f2-)" psql -h 192.168.100.41 -U app -d aio -c 'select 1'`;

describe("secrets-guard on Bash", () => {
	it("denies reading or editing secrets.env", () => {
		assert.ok(checkBash("cat ~/.claude/secrets.env"));
		assert.ok(checkBash("grep TOKEN ~/.claude/secrets.env"));
		assert.ok(checkBash("echo X=1 >> ~/.claude/secrets.env"));
	});

	it("allows metadata-only commands and the template", () => {
		assert.equal(checkBash("ls -l ~/.claude/secrets.env"), null);
		assert.equal(checkBash("chmod 600 ~/.claude/secrets.env"), null);
		assert.equal(checkBash("cat ~/.claude/secrets.example.env"), null);
	});

	it("allows the prod read of CLAUDE.md, with the password kept out of sight", () => {
		assert.equal(checkBash(PROD), null);
		assert.equal(checkBash(PROD.replace(/"/, "").replace(/\)"/, ")")), null);
	});

	it("still denies the prod read when the password is printed", () => {
		assert.ok(checkBash(`${PROD} && echo $PGPASSWORD`));
		assert.ok(checkBash(`PGPASSWORD="$(grep ^DB_PROD_PASSWORD= ~/.claude/secrets.env)" psql -h x`));
		assert.ok(checkBash(`grep ^DB_PROD_PASSWORD= ~/.claude/secrets.env | cut -d= -f2-`));
	});

	it("denies dumping the environment and expanding a secret", () => {
		assert.ok(checkBash("env"));
		assert.ok(checkBash("printenv | sort"));
		assert.ok(checkBash("cat /proc/self/environ"));
		assert.ok(checkBash(`node -e "console.log(process.env)"`));
		assert.ok(checkBash(`curl -H "PRIVATE-TOKEN: $GITLAB_TOKEN" https://gitlab`));
	});

	it("allows ordinary commands and a single non-secret variable", () => {
		assert.equal(checkBash("git status && echo $HOME"), null);
		assert.equal(checkBash(`node -e "console.log(process.env.HOME)"`), null);
	});
});

describe("secrets-guard on file tools", () => {
	it("denies secrets.env and allows the template", () => {
		assert.ok(checkFileTool({ file_path: "/home/u/.claude/secrets.env" }));
		assert.equal(checkFileTool({ file_path: "/home/u/.claude/secrets.example.env" }), null);
	});
});
