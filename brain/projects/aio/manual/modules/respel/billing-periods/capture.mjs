/**
 * Capturas del maestro Periodos Facturación; no guarda nada y requiere aplicar antes `seed.sql`.
 * Uso: node modules/respel/billing-periods/capture.mjs --salida <carpeta> [--empresa "PACARIBE S.A.S E.S.P."]
 */

import { clearHighlights, closeBrowser, evaluate, highlight, screenshot, wait, waitForSelector } from "../../../lib/browser.mjs";
import { DEFAULT_BASE, describeScreen, goTo, openSession, testCredentials, type } from "../../../lib/session.mjs";

const args = process.argv.slice(2);
const arg = (name, fallback) => {
	const index = args.indexOf(`--${name}`);

	return index >= 0 ? args[index + 1] : fallback;
};

const base = arg("base", DEFAULT_BASE);
const outputDir = arg("salida", "./capturas");
const company = arg("empresa", "PACARIBE S.A.S E.S.P.");

const DIALOG_CARD = ".v-overlay--active .v-card";
const STORE_BUTTON = `[...document.querySelectorAll('.v-overlay--active button[id^="store"]')].find(b => b.offsetParent !== null)?.click()`;

const clickButton = (cdp, text, scope = "") =>
	evaluate(cdp, `(() => { const b = [...document.querySelectorAll('${scope} button')].reverse().find(b => b.innerText.trim() === ${JSON.stringify(text)} && b.offsetParent !== null); if (!b) return false; b.click(); return true; })()`);

const clearToasts = (cdp) => evaluate(cdp, `document.querySelectorAll('.Toastify__toast').forEach(t => t.remove())`);

/** Espera a que la tabla tenga filas con acciones: la fila vacía también es un `tr`. */
async function waitForRows(cdp, timeout = 40000) {
	const deadline = Date.now() + timeout;
	while (Date.now() < deadline) {
		if (await evaluate(cdp, `document.querySelectorAll('.v-data-table tbody tr .tabler-eye').length`) > 0) return;
		await wait(1000);
	}
	throw new Error(`La tabla no cargó filas: ¿se aplicó seed.sql?\n${await describeScreen(cdp)}`);
}

/** Espera a que abra un diálogo con su contenido montado. */
async function waitForDialog(cdp) {
	await waitForSelector(cdp, DIALOG_CARD, { timeout: 20000 });
	await wait(2500);
}

/** Hace clic en el ícono visible de la fila cuyo texto contiene `text`. Lanza si no está. */
async function clickRowIcon(cdp, text, icon) {
	const ok = await evaluate(cdp, `(() => {
    const row = [...document.querySelectorAll('.v-data-table tbody tr')].find(r => r.innerText.includes(${JSON.stringify(text)}));
    const button = row && [...row.querySelectorAll('.${icon}')].map(i => i.closest('button')).find(b => b && b.getBoundingClientRect().width > 0);
    if (!button) return false; button.click(); return true; })()`);
	if (!ok) throw new Error(`No se encontró ${icon} en la fila "${text}"`);
}

/** Abre un grupo del menú lateral por su texto. */
const openMenuGroup = (cdp, text) =>
	evaluate(cdp, `[...document.querySelectorAll('.layout-vertical-nav *')].find(e => e.children.length === 0 && e.innerText?.trim() === ${JSON.stringify(text)})?.click()`);

/** Marca con `data-manual` el padre del botón Agregar, que es la barra de botones de la tabla. */
const markToolbar = (cdp) =>
	evaluate(cdp, `(() => { const b = [...document.querySelectorAll('button')].find(b => b.innerText.trim() === 'Agregar' && b.offsetParent !== null); const p = b?.parentElement; if (!p) return false; p.setAttribute('data-manual', 'toolbar'); return true; })()`);

/** Llena el formulario abierto con una vigencia que se cruza con OCTUBRE/26 y la intenta guardar. */
async function tryOverlap(cdp) {
	await type(cdp, '.v-overlay--active [id^="app-text-field-cycle_name-"]', "OCTUBRE/26 ADICIONAL");
	await evaluate(cdp, `(() => { const p = [...document.querySelectorAll('.v-overlay--active input')].map(i => i._flatpickr).filter(Boolean); p[0].setDate('2026-10-15', true); p[1].setDate('2026-11-14', true); p[2].setDate('2026-11-24', true); })()`);
	await wait(800);
	await clearToasts(cdp);
	await evaluate(cdp, STORE_BUTTON);
	await wait(3500);

	return evaluate(cdp, `[...document.querySelectorAll('.Toastify__toast')].some(t => t.innerText.includes('se cruza'))`);
}

const { cdp, chrome } = await openSession({ base, ...testCredentials(), company, module: "Green" });

try {
	await goTo(cdp, base, "/respel/billing-periods");
	await waitForRows(cdp);
	await clearToasts(cdp);

	const menuOpen = await evaluate(cdp, `[...document.querySelectorAll('.layout-vertical-nav a')].some(a => a.innerText.trim() === 'Periodos Facturación' && a.offsetParent !== null)`);
	if (!menuOpen) {
		await openMenuGroup(cdp, "Maestros");
		await wait(1200);
		await openMenuGroup(cdp, "General");
		await wait(1200);
	}
	await evaluate(cdp, "document.activeElement?.blur()");
	await highlight(cdp, '.layout-vertical-nav a[href*="/respel/billing-periods"]', { padding: 4 });
	await screenshot(cdp, `${outputDir}/menu.png`);
	await clearHighlights(cdp);

	if (!(await markToolbar(cdp))) throw new Error("No se encontró la barra de botones de la tabla");
	await highlight(cdp, '[data-manual="toolbar"]', { padding: 6 });
	await screenshot(cdp, `${outputDir}/botones.png`);
	await clearHighlights(cdp);

	await screenshot(cdp, `${outputDir}/listado.png`);

	await clickButton(cdp, "Agregar");
	await waitForDialog(cdp);
	await screenshot(cdp, `${outputDir}/agregar.png`);

	await evaluate(cdp, STORE_BUTTON);
	await wait(1500);
	const required = await evaluate(cdp, `document.querySelectorAll('.v-overlay--active .v-messages__message').length`);
	if (required === 0) throw new Error("Guardar sin datos no marcó ningún campo obligatorio");
	await screenshot(cdp, `${outputDir}/obligatorios.png`);

	if (!(await tryOverlap(cdp))) throw new Error("No apareció el aviso de cruce");
	await screenshot(cdp, `${outputDir}/cruce.png`);
	await clearToasts(cdp);
	await clickButton(cdp, "Cerrar", ".v-overlay--active");
	await wait(1500);

	await clickButton(cdp, "Buscar");
	await waitForDialog(cdp);
	await screenshot(cdp, `${outputDir}/buscar.png`);
	await clickButton(cdp, "Cerrar", ".v-overlay--active");
	await wait(1500);

	await clickButton(cdp, "Exportar");
	await waitForDialog(cdp);
	await screenshot(cdp, `${outputDir}/exportar.png`);
	await clickButton(cdp, "Cerrar", ".v-overlay--active");
	await wait(1500);

	await evaluate(cdp, "document.activeElement?.blur()");
	await highlight(cdp, ".v-data-table tbody tr:first-child td:first-child", { padding: 4 });
	await screenshot(cdp, `${outputDir}/acciones.png`);
	await clearHighlights(cdp);

	await clickRowIcon(cdp, "OCTUBRE/26", "tabler-eye");
	await waitForDialog(cdp);
	await screenshot(cdp, `${outputDir}/ver.png`);
	await clickButton(cdp, "Cerrar", ".v-overlay--active");
	await wait(1500);

	await clickRowIcon(cdp, "OCTUBRE/26", "tabler-edit");
	await waitForDialog(cdp);
	const switchFound = await evaluate(cdp, `(() => { const s = document.querySelector('.v-overlay--active .v-switch'); if (!s) return false; s.setAttribute('data-manual', 'estado'); return true; })()`);
	if (switchFound) await highlight(cdp, '[data-manual="estado"]', { padding: 6 });
	await screenshot(cdp, `${outputDir}/editar.png`);
	await clearHighlights(cdp);
	await clickButton(cdp, "Cerrar", ".v-overlay--active");
	await wait(1500);

	console.log("Capturas listas en", outputDir);
} catch (error) {
	console.log("FALLO:", error.message);
	await screenshot(cdp, `${outputDir}/_fallo.png`).catch(() => {});
	console.log(await describeScreen(cdp).catch(() => ""));
	process.exitCode = 1;
} finally {
	await closeBrowser(cdp, chrome);
}
