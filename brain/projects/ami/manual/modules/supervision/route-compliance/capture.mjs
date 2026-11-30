/**
 * Genera las capturas de Supervisión > Cumplimiento de Ruta para el manual de usuario.
 *
 * Uso:
 *   node <runner> run flows/supervision/route-compliance/capture.mjs --salida <carpeta> --token <token>
 *        [--base http://localhost:5180] [--companyName "Empresa Demo"] [--companyId 0]
 *        [--centro "BOG2- PA2"] [--turno "Turno 1"]
 *        [--viewport 800x1280] [--tema dark|light]
 *        [--solo filtros|lista|tarjeta|tripulacion|detalle|ubicacion|viajes|completa]
 *
 * Es una consulta en línea: no importa nada a la base local. Necesita el dev server y el backend
 * local con despachos de hoy del centro y el turno indicados (ver README.md). Con --viewport se
 * revisa el diseño en otros tamaños (tablet); las capturas del manual van con el tamaño por omisión.
 */

import {
	clearHighlights,
	click,
	clickByText,
	connectPage,
	evaluate,
	highlight,
	launchChrome,
	screenshot,
	setGeolocation,
	setViewport,
	wait,
	waitForSelector,
	waitUntil,
} from "../../../lib/browser.mjs";
import { DEFAULT_BASE, VIEWPORT, testCredentials } from "../../../lib/session.mjs";

const args = process.argv.slice(2);
const arg = (name, fallback) => {
	const index = args.indexOf(`--${name}`);
	return index >= 0 ? args[index + 1] : fallback;
};

const base = arg("base", DEFAULT_BASE);
const outputDir = arg("salida", "./capturas");
const token = arg("token", process.env.API_TOKEN ?? "");
const only = arg("solo", null);
const companyName = arg("companyName", "Empresa Demo");
const companyId = Number(arg("companyId", 0));
const centerName = arg("centro", "BOG2- PA2");
const shiftName = arg("turno", "Turno 1");
const theme = arg("tema", "dark");

if (!token) {
	console.error("Falta --token: sácalo con `node lib/api.mjs token`.");
	process.exit(1);
}

const viewport = (() => {
	const size = arg("viewport", null);
	if (!size) return VIEWPORT;

	const [width, height] = size.split("x").map(Number);

	return { width, height, mobile: true };
})();

const credentials = testCredentials({ email: arg("email"), password: arg("password") });

const AUTH_USER = {
	id: Number(arg("userId", 1)),
	document: 1,
	first_name: "Admin",
	last_name: "TI",
	username: "admin.ti1",
	email: credentials.email,
	password: credentials.password,
	expires_password: "2026-12-31",
	phone_number: "",
	address: "",
	token,
	current: 1,
	biometric: 0,
	company_id: companyId,
	municipalitie_id: null,
	company_name: companyName,
	menus: [],
};

/** Ubicación simulada del supervisor: cerca de la ruta de prueba, en Chapinero. */
const SUPERVISOR_LOCATION = { latitude: 4.6435, longitude: -74.0735 };

/** Botones del mapa, en su orden: expandir y ubicación. */
const EXPAND_ACTION = 0;
const LOCATE_ACTION = 1;

/**
 * Corre una fase si no se pidió otra con --solo.
 *
 * @param {string} name - Nombre de la fase.
 * @param {() => Promise<void>} run - Lo que hace.
 * @return {Promise<void>}
 */
async function phase(name, run) {
	if (only && only !== name) return;

	console.log(`\n== ${name}`);
	await run();
}

/**
 * Lleva un elemento a la vista dentro del `ion-content` que lo contiene.
 *
 * @param {object} cdp - Conexión devuelta por `connectPage`.
 * @param {string} selector - Elemento.
 * @param {number} [index=0] - Cuál, si hay varios.
 * @return {Promise<void>}
 */
async function scrollTo(cdp, selector, index = 0) {
	await evaluate(
		cdp,
		`(() => { const e = document.querySelectorAll(${JSON.stringify(selector)})[${index}];
      if (e) e.scrollIntoView({ block: 'start' }); return !!e; })()`,
	);
	await wait(800);
}

/**
 * Abre la pantalla con la sesión en la cookie. Queda vacía hasta elegir centro y turno.
 *
 * @param {object} cdp - Conexión devuelta por `connectPage`.
 * @return {Promise<void>}
 */
async function openPage(cdp) {
	const cookie = Buffer.from(JSON.stringify(AUTH_USER)).toString("base64");

	await cdp.send("Network.setCookie", { name: "authUser", value: cookie, url: base, path: "/" });
	await cdp.send("Page.navigate", { url: `${base}/supervision/route-compliance` });
	await waitForSelector(cdp, "ion-card ion-select", { timeout: 120000 });
	await waitForLoading(cdp);
	await acceptLocationNotice(cdp);
}

/**
 * Espera a que se quite el aviso «Procesando» de la pantalla (carga de los filtros o de la lista).
 *
 * @param {object} cdp - Conexión devuelta por `connectPage`.
 * @return {Promise<void>}
 * @throws {Error} Si sigue después de 60 s.
 */
async function waitForLoading(cdp) {
	await wait(800);
	await waitUntil(cdp, `!document.body.innerText.includes('Procesando')`, { timeout: 60000, what: "fin de la carga" });
	await wait(700);
}

/**
 * Acepta el aviso obligatorio de ubicación: en navegador sale aunque la preferencia esté guardada,
 * unos segundos después de cargar, y tapa la pantalla.
 *
 * @param {object} cdp - Conexión devuelta por `connectPage`.
 * @return {Promise<void>} - Si en 8 s no aparece, sigue sin él.
 */
async function acceptLocationNotice(cdp) {
	for (let attempt = 0; attempt < 16; attempt++) {
		if (await clickByText(cdp, "ion-button, button", "Permitir")) {
			await wait(1500);

			return;
		}

		await wait(500);
	}
}

/**
 * Elige una opción de un filtro en su lista de opciones (action-sheet).
 *
 * @param {object} cdp - Conexión devuelta por `connectPage`.
 * @param {number} index - Filtro: 0 centro operativo, 1 turno.
 * @param {string} option - Texto de la opción.
 * @return {Promise<void>}
 * @throws {Error} Si la opción no está en la lista.
 */
async function chooseFilter(cdp, index, option) {
	await click(cdp, "ion-card ion-select", { index });
	await waitForSelector(cdp, "ion-action-sheet .action-sheet-button", { text: option, timeout: 15000 });

	if (!(await clickByText(cdp, "ion-action-sheet .action-sheet-button", option))) {
		throw new Error(`No está la opción «${option}» en el filtro ${index}`);
	}

	await waitForLoading(cdp);
}

/**
 * Elige centro y turno y espera la primera tarjeta.
 *
 * @param {object} cdp - Conexión devuelta por `connectPage`.
 * @return {Promise<void>}
 */
async function selectFilters(cdp) {
	await chooseFilter(cdp, 0, centerName);
	await chooseFilter(cdp, 1, shiftName);
	await waitForSelector(cdp, ".rc-card", { timeout: 60000 });
	await wait(1500);
}

/**
 * Abre el detalle de la primera tarjeta y espera el mapa con sus capas.
 *
 * @param {object} cdp - Conexión devuelta por `connectPage`.
 * @return {Promise<void>}
 */
async function openDetail(cdp) {
	await click(cdp, ".rc-card", { index: 0 });
	await waitForSelector(cdp, "ion-modal .leaflet-container", { timeout: 60000 });
	await wait(3500);
}

const { process: chromeProcess, port } = await launchChrome({ port: 9334 });
const cdp = await connectPage(port);

try {
	await setViewport(cdp, viewport);
	await cdp.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: theme }] });
	await setGeolocation(cdp, { origin: base, ...SUPERVISOR_LOCATION });
	await cdp.send("Page.addScriptToEvaluateOnNewDocument", {
		source: `localStorage.setItem('authUserMenus', btoa(JSON.stringify([])));
      localStorage.setItem('CapacitorStorage.BACKGROUND_LOCATION_PERMISSION', '1');`,
	});
	await openPage(cdp);

	await phase("filtros", async () => {
		await highlight(cdp, "ion-card ion-select", { index: 0, label: "1" });
		await highlight(cdp, "ion-card ion-select", { index: 1, label: "2" });
		await highlight(cdp, "ion-card ion-input", { index: 0, label: "3" });
		await highlight(cdp, ".reload-button", { label: "4" });
		await screenshot(cdp, `${outputDir}/filtros.png`);
		await clearHighlights(cdp);
		console.log("filtros.png");
	});

	await selectFilters(cdp);

	await phase("lista", async () => {
		await screenshot(cdp, `${outputDir}/lista.png`);
		console.log("lista.png");
	});

	await phase("tarjeta", async () => {
		await scrollTo(cdp, ".rc-card", 0);
		await screenshot(cdp, `${outputDir}/tarjeta.png`, { selector: ".rc-card", margin: 12 });
		console.log("tarjeta.png");
	});

	await phase("tripulacion", async () => {
		const found = await evaluate(
			cdp,
			`(() => { const c = [...document.querySelectorAll('.rc-card')].find((card) => card.querySelector('.rc-crew__more'));
        if (!c) return false; c.setAttribute('data-manual', 'crew'); c.scrollIntoView({ block: 'start' }); return true; })()`,
		);
		if (!found) throw new Error("Ninguna tarjeta tiene «Ver n más»: hace falta un despacho con más de tres personas.");
		await wait(800);
		await click(cdp, ".rc-card[data-manual='crew'] .rc-crew__more");
		await wait(800);
		await screenshot(cdp, `${outputDir}/tripulacion.png`, { selector: ".rc-card[data-manual='crew']", margin: 12 });
		console.log("tripulacion.png");
		await scrollTo(cdp, ".rc-card", 0);
	});

	await phase("detalle", async () => {
		await openDetail(cdp);
		await screenshot(cdp, `${outputDir}/detalle.png`);
		console.log("detalle.png");
	});

	await phase("ubicacion", async () => {
		if (only) await openDetail(cdp);
		await click(cdp, ".map-expandable__action", { index: LOCATE_ACTION });
		// Encuadra de nuevo con el punto: las teselas de la vista nueva tardan en llegar.
		await wait(6000);
		await highlight(cdp, ".map-expandable__action", { index: LOCATE_ACTION, label: "1" });
		await screenshot(cdp, `${outputDir}/ubicacion.png`);
		await clearHighlights(cdp);
		console.log("ubicacion.png");
		await click(cdp, ".map-expandable__action", { index: LOCATE_ACTION });
		await wait(1500);
	});

	await phase("viajes", async () => {
		if (only) await openDetail(cdp);
		await scrollTo(cdp, "ion-modal .trips");
		await click(cdp, "ion-modal .trip", { index: 0 });
		await wait(1500);
		await scrollTo(cdp, "ion-modal .legend");
		await screenshot(cdp, `${outputDir}/viajes.png`);
		console.log("viajes.png");
		await click(cdp, "ion-modal .trip", { index: 0 });
		await wait(800);
	});

	await phase("completa", async () => {
		if (only) await openDetail(cdp);
		await scrollTo(cdp, "ion-modal .map-wrapper");
		await click(cdp, ".map-expandable__action", { index: EXPAND_ACTION });
		await wait(2500);
		await screenshot(cdp, `${outputDir}/completa.png`);
		console.log("completa.png");
	});

	console.log("\nlisto");
} finally {
	chromeProcess.kill();
}
