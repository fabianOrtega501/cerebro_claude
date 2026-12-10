/**
 * Captures the technician row with its times and AMI tag, and the activity photos dialog (read only).
 * Run: node capture-ami-execution.mjs --salida <dir> [--orden 912071] [--actividad "Cambio aceite"].
 */

import { closeBrowser, evaluate, screenshot, wait, waitForRequestsIdle, waitUntil } from "../../../lib/browser.mjs";
import { clickChecked, dialogCount, waitForDialogAbove } from "../../../lib/dialogs.mjs";
import { DEFAULT_BASE, goTo, openSession, testCredentials, waitForTableSettled } from "../../../lib/session.mjs";

const args = process.argv.slice(2);
const arg = (name, fallback) => {
	const index = args.indexOf(`--${name}`);

	return index >= 0 ? args[index + 1] : fallback;
};

const base = arg("base", DEFAULT_BASE);
const outputDir = arg("salida", "./capturas");
const company = arg("empresa", "Empresa Demo");
const orderNumber = arg("orden", "912071");
const activity = arg("actividad", "Cambio aceite");

const TOP_CARD = `(() => { const d = [...document.querySelectorAll('.v-dialog .v-overlay__content > .v-card')]; return d[d.length - 1]; })()`;

/** Marks the element returned by `expr` with `data-cap` and scrolls it into view; false if missing. */
const mark = (cdp, expr, tag) =>
	evaluate(cdp, `(() => { document.querySelectorAll('[data-cap="${tag}"]').forEach(e => e.removeAttribute('data-cap'));
    const e = ${expr}; if (!e) return false; e.setAttribute('data-cap', ${JSON.stringify(tag)}); e.scrollIntoView({ block: 'center' }); return true; })()`);

/** Activity card of the panel (outside any dialog) whose title is `name`. */
const panelCard = (name) =>
	String.raw`[...document.querySelectorAll('.v-list-item')].find(li => !li.closest('.v-dialog') && li.querySelector('.v-list-item') && li.innerText.split('\n').some(l => l.trim() === ${JSON.stringify(name)}))`;

const settle = async (cdp) => {
	await wait(700);
	await waitForRequestsIdle(cdp, { timeout: 30000 }).catch(() => {});
	await wait(500);
};

/** Screenshot of the marked element with a small margin. */
const shotMarked = async (cdp, tag, file) => {
	const clip = await evaluate(cdp, `(() => { const r = document.querySelector('[data-cap="${tag}"]').getBoundingClientRect();
    return { x: Math.max(0, r.x + window.scrollX - 10), y: Math.max(0, r.y + window.scrollY - 10), width: r.width + 20, height: r.height + 20, scale: 1 }; })()`);
	await screenshot(cdp, `${outputDir}/${file}`, { clip });
	console.log(`  ${file}`);
};

const main = async () => {
	const { cdp, chrome } = await openSession({ base, ...testCredentials({ email: arg("email"), password: arg("password") }), company, module: "Mantenimien" });

	try {
		await goTo(cdp, base, "/maintenance/work-orders", { selector: ".v-data-table" });
		await waitForTableSettled(cdp).catch(() => {});

		const opened = await mark(cdp, `[...document.querySelectorAll('tbody tr')]
      .filter(tr => [...tr.querySelectorAll('td')].some(td => td.textContent.trim() === ${JSON.stringify(orderNumber)}))
      .map(tr => [...tr.querySelectorAll('.v-update, .v-view, .v-show')].find(b => b.getBoundingClientRect().width > 0)).find(Boolean)`, "open");
		if (!opened)
			throw new Error(`No se encontró la orden ${orderNumber} en la primera página.`);
		await clickChecked(cdp, '[data-cap="open"]', { what: `abrir la orden ${orderNumber}` });
		await waitUntil(cdp, `(${panelCard(activity)}) != null`, { timeout: 60000, what: `actividad ${activity}` });
		await settle(cdp);

		await mark(cdp, panelCard(activity), "card");
		await wait(600);
		await shotMarked(cdp, "card", "actividad-ami.png");

		const before = await dialogCount(cdp);
		if (!await mark(cdp, `[...document.querySelector('[data-cap="card"]').querySelectorAll('.v-btn')].find(b => /ver fotos/i.test(b.textContent))`, "photos"))
			throw new Error("La actividad no tiene el botón «Ver fotos».");
		await clickChecked(cdp, '[data-cap="photos"]', { what: "Ver fotos" });
		await waitForDialogAbove(cdp, before, { timeout: 30000 });
		await waitUntil(cdp, `[...${TOP_CARD}.querySelectorAll('img')].some(i => i.complete && i.naturalWidth > 0)`, { timeout: 30000, what: "fotos cargadas" });
		await settle(cdp);
		await mark(cdp, TOP_CARD, "dialog");
		await screenshot(cdp, `${outputDir}/fotos-actividad.png`, { selector: '[data-cap="dialog"]' });
		console.log("  fotos-actividad.png");
	}
	catch (error) {
		console.error(`Falló: ${error.message}`);
		await screenshot(cdp, `${outputDir}/_fallo.png`).catch(() => {});
		process.exitCode = 1;
	}
	finally {
		await closeBrowser(cdp, chrome);
	}
};

await main();
