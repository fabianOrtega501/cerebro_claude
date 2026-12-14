/** Doctor, modulo standards: the reuse inventories of each project still cite files that exist. */
import { finding, read } from "./context.mjs";
import { join } from "node:path";

const AREA = "standards";

/** Repo-relative file paths written between backticks, e.g. `app/Services/X.php`. */
const PATH = /`((?:app|src|routes|database|resources|config|docs|tests|docker)\/[^`\s]+\.[a-z]{2,4})`/g;

/** Hallazgos del modulo. */
export function run(ctx) {
	const out = [];

	for (const [key, project] of Object.entries(ctx.projects)) {
		const repos = (project.repos ?? []).filter(repo => ctx.exists(repo));
		const inventory = read(join(ctx.root, "brain", "projects", key, "standards", "reuse.md"));

		if (inventory === null)
			continue;

		const missing = [...new Set([...inventory.matchAll(PATH)].map(m => m[1]))]
			.filter(path => !repos.some(repo => ctx.exists(join(repo, path))));

		if (missing.length)
			out.push(finding("aviso", AREA, `El inventario de ${key} cita ${missing.length} ruta(s) que ya no existen: ${missing.slice(0, 5).join(", ")}${missing.length > 5 ? "…" : ""}.`,
				`Corrige brain/projects/${key}/standards/reuse.md: la pieza se movió o se borró.`));
	}

	return out;
}
