/** Tests of sonar-read-only-guard.mjs. Run: node --test <this file>. */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { denialReason } from "./sonar-read-only-guard.mjs";

describe("sonar-read-only-guard", () => {
	it("denies scanners that publish an analysis", () => {
		assert.ok(denialReason("sonar-scanner -Dsonar.projectKey=aio"));
		assert.ok(denialReason("npx sonarqube-scanner"));
		assert.ok(denialReason("./mvnw clean verify sonar:sonar"));
		assert.ok(denialReason("docker run --rm sonarsource/sonar-scanner-cli"));
	});

	it("denies writing requests to the SonarQube API", () => {
		assert.ok(denialReason("curl -X POST https://sonar.local/api/qualityprofiles/activate_rule"));
		assert.ok(denialReason(`curl -d "name=x" "$SONAR_URL/api/projects/create"`));
	});

	it("allows reads and the local analysis", () => {
		assert.equal(denialReason("curl https://sonar.local/api/rules/search?q=x"), null);
		assert.equal(denialReason("node ~/.claude/skills/sonar-check/lib/analyze.mjs src/App.vue"), null);
		assert.equal(denialReason("grep -rn sonar.projectKey ."), null);
	});
});
