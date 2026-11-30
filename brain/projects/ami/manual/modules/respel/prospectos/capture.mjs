/**
 * Genera la captura del paso 1 de Green → Prospectos de app-movil para el manual de usuario.
 *
 * Uso:
 *   node <runner> run flows/respel/prospectos/capture.mjs --salida <carpeta>
 *        [--base http://localhost:5180] [--companyName "LA FABRICA DE SOFTWARE S.A.S"]
 *
 * Requiere solo el dev server de app-movil. No usa backend ni red externa: siembra la base local,
 * simula la ubicación del celular y responde Nominatim con una respuesta fija.
 */

import { closeBrowser, connectPage, evaluate, launchChrome, screenshot, setGeolocation, setViewport, wait, waitForSelector } from "../../../lib/browser.mjs";
import { ensureCurrentVersion, sql, waitForLocalDatabase, waitForTable } from "../../../lib/localdb.mjs";
import { DEFAULT_BASE, VIEWPORT } from "../../../lib/session.mjs";

const args = process.argv.slice(2);

/**
 * Lee un argumento `--nombre valor` de la línea de comandos.
 *
 * @param {string} name - Nombre sin los guiones
 * @param {string} fallback - Valor cuando no se pasó
 * @returns {string} El valor pasado o el de respaldo
 */
const arg = (name, fallback) => {
	const index = args.indexOf(`--${name}`);
	return index >= 0 ? args[index + 1] : fallback;
};

const base = arg("base", DEFAULT_BASE);
const outputDir = arg("salida", "./capturas");
const companyName = arg("companyName", "LA FABRICA DE SOFTWARE S.A.S");

/**
 * Punto del barrio San Pedro, en el centro de Cali (comuna 3), que es el que "devuelve" Nominatim.
 */
const LOCATION = { latitude: 3.4505, longitude: -76.532 };

/**
 * Respuesta fija de Nominatim para ese punto, tal como la devuelve el servicio real. Con ella la
 * captura no depende de la red ni de que el mapa de OpenStreetMap cambie.
 */
const NOMINATIM_RESPONSE = {
	display_name: "11-48, Carrera 6, San Pedro, Comuna 3, Cali ciudad, Cali, Sur, Valle del Cauca, RAP Pacífico, 760044, Colombia",
	address: {
		house_number: "11-48",
		road: "Carrera 6",
		neighbourhood: "San Pedro",
		city_district: "Comuna 3",
		city: "Cali ciudad",
		county: "Cali",
		state: "Valle del Cauca",
		postcode: "760044",
		country: "Colombia",
		country_code: "co",
	},
};

/**
 * Usuario ficticio de la sesión. El token no es válido a propósito: nada de la captura llama al
 * backend, y las consultas que la app hace por su cuenta se simulan en `prepareDocument`.
 */
const AUTH_USER = {
	id: 1,
	document: 1,
	first_name: "Usuario",
	last_name: "Demostración",
	username: "usuario.demo",
	email: "usuario.demo@example.com",
	password: "",
	expires_password: "2099-12-31",
	phone_number: "",
	address: "",
	token: "token-de-demostracion",
	current: 1,
	biometric: 0,
	company_id: 1,
	municipalitie_id: null,
	company_name: companyName,
	menus: [],
};

/**
 * Instala, antes de que arranque la app en cada navegación, lo que necesita para capturar sin red:
 *
 * - `authUserMenus` y la preferencia de ubicación en segundo plano, sin la cual App.vue muestra una
 *   alerta que tapa la pantalla.
 * - Un `fetch` parcheado: una sola empresa (así la barra superior muestra su nombre y no el selector),
 *   la consulta de versión vacía (con el token falso daría 401 y cerraría la sesión) y la respuesta
 *   fija de Nominatim. Cualquier otra URL pasa al `fetch` real.
 *
 * @param {object} cdp - Conexión devuelta por `connectPage`
 * @returns {Promise<void>}
 */
async function prepareDocument(cdp) {
	await cdp.send("Page.addScriptToEvaluateOnNewDocument", {
		source: `
      localStorage.setItem('authUserMenus', btoa(JSON.stringify([])));
      localStorage.setItem('CapacitorStorage.BACKGROUND_LOCATION_PERMISSION', '1');

      window.__nominatimCalls = 0;
      if (!window.__originalFetch) {
        window.__originalFetch = window.fetch;
        const json = (body) => new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });

        window.fetch = async (resource, options) => {
          const url = typeof resource === 'string' ? resource : resource.url;

          if (url.includes('/users/v0/select-user-company/')) {
            return json({ status: 'success', message: 'ok', data: [{ id: ${AUTH_USER.company_id}, name: ${JSON.stringify(companyName)} }] });
          }
          if (url.includes('/app-versions/v0/')) return json({ status: 'success', message: 'ok', data: [] });
          if (url.includes('nominatim.openstreetmap.org')) {
            window.__nominatimCalls++;
            return json(${JSON.stringify(NOMINATIM_RESPONSE)});
          }
          return window.__originalFetch(resource, options);
        };
      }
    `,
	});
}

/**
 * Deja la base local lista para abrir el paso 1: esquema, empresa, versión vigente y los catálogos
 * con nombres como los de producción. Hay dos comunas 3 y dos San Pedro a propósito, para que la
 * captura solo salga bien si el cruce respeta municipio y comuna.
 *
 * Se llama desde `/login`, donde la app no consulta la base: `DatabaseService` abre y cierra la
 * conexión en cada consulta y dos accesos a la vez se pisan.
 *
 * @param {object} cdp - Conexión devuelta por `connectPage`
 * @returns {Promise<void>}
 */
async function seedDatabase(cdp) {
	await waitForLocalDatabase(cdp);
	for (const table of ["versions", "companies", "client_companies", "masters_details", "municipalities", "communes", "neighborhoods"]) {
		await waitForTable(cdp, table);
	}

	await ensureCurrentVersion(cdp);
	await sql(cdp, "INSERT OR REPLACE INTO companies (id, name) VALUES (?, ?);", [AUTH_USER.company_id, companyName]);

	for (const table of ["client_companies", "masters_details", "municipalities", "communes", "neighborhoods"]) {
		await sql(cdp, `DELETE FROM ${table};`);
	}

	await sql(cdp, "INSERT INTO client_companies (company_id, name) VALUES (?, ?);", [AUTH_USER.company_id, companyName]);

	const masters = [
		["MT-PSOURCE", [[11, "Página web"], [12, "Referido"]]],
		["MT-PSTAGE", [[21, "Contacto inicial"], [22, "Propuesta"]]],
		["MT-PSTATUS", [[31, "Activo"], [32, "Inactivo"]]],
	];
	for (const [code, rows] of masters) {
		for (const [id, name] of rows) {
			await sql(cdp, "INSERT INTO masters_details (masters_details_id, name, master_id, code) VALUES (?, ?, ?, ?);", [id, name, 1, code]);
		}
	}

	await sql(cdp, "INSERT INTO municipalities (municipality_id, name) VALUES (1, 'CALI'), (2, 'JAMUNDI'), (3, 'YUMBO');");
	await sql(
		cdp,
		`INSERT INTO communes (commune_id, municipality_id, name) VALUES
      (101, 1, 'COMUNA 1'), (102, 1, 'COMUNA 2'), (103, 1, 'COMUNA 3'), (201, 2, 'COMUNA 3'), (202, 2, 'COMUNA 4');`,
	);
	await sql(
		cdp,
		`INSERT INTO neighborhoods (neighborhood_id, commune_id, name) VALUES
      (1001, 102, 'SAN PEDRO'), (1031, 103, 'SAN PEDRO'), (1032, 103, 'SAN NICOLAS'), (1033, 103, 'EL PEÑON'), (2011, 201, 'EL CORTIJO');`,
	);
}

/**
 * Espera a que el formulario del paso 1 esté montado y el autollenado haya terminado.
 *
 * @param {object} cdp - Conexión devuelta por `connectPage`
 * @returns {Promise<void>}
 * @throws {Error} Si el formulario no aparece o el aviso de ubicación no llega en 30 s
 */
async function waitForFilledForm(cdp) {
	const deadline = Date.now() + 30000;
	while (Date.now() < deadline) {
		const ready = await evaluate(
			cdp,
			`!!document.querySelector('.location-note') && [...document.querySelectorAll('ion-input')].some(e => e.label === 'Barrio' && e.value)`,
		);
		if (ready) return;
		await wait(500);
	}
	throw new Error("El paso 1 no se autollenó: falta el aviso de ubicación o el barrio");
}

/**
 * Abre el paso 1 con sesión, espera al autollenado y toma `pros_4.png`.
 *
 * @param {object} cdp - Conexión devuelta por `connectPage`
 * @returns {Promise<void>}
 * @throws {Error} Si la pantalla no es el formulario «Datos Generales» o los campos no quedaron
 *         llenos; así una corrida fallida no deja una captura equivocada
 */
async function capturePageOne(cdp) {
	const cookie = Buffer.from(JSON.stringify(AUTH_USER)).toString("base64");
	await cdp.send("Network.setCookie", { name: "authUser", value: cookie, url: base, path: "/" });
	await cdp.send("Page.navigate", { url: `${base}/respel/prospectos` });
	await waitForSelector(cdp, "ion-card", { timeout: 90000 });
	await waitForFilledForm(cdp);
	await wait(1000);

	const state = await evaluate(
		cdp,
		`(() => { const value = (label) => [...document.querySelectorAll('ion-input')].find(e => e.label === label)?.value;
      return { title: document.body.innerText.includes('Datos Generales'), municipality: value('Municipio'), commune: value('Comuna / Localidad'),
        neighborhood: value('Barrio'), address: value('Dirección'), note: document.querySelector('.location-note')?.textContent.trim(),
        alerts: document.querySelectorAll('ion-alert').length, nominatim: window.__nominatimCalls }; })()`,
	);
	console.log("  estado:", JSON.stringify(state));

	const valid = state.title && state.municipality === "CALI" && state.commune === "COMUNA 3" && state.neighborhood === "SAN PEDRO" && state.note && state.alerts === 0;
	if (!valid) throw new Error("El paso 1 no quedó como se espera para la captura");

	await screenshot(cdp, `${outputDir}/pros_4.png`);
	console.log(`  OK   pros_4 -> ${outputDir}/pros_4.png`);
}

const { process: chromeProcess, port } = await launchChrome();
const cdp = await connectPage(port);

await cdp.send("Page.enable");
await cdp.send("Runtime.enable");
await cdp.send("Network.enable");
await setViewport(cdp, VIEWPORT);

/**
 * Modo oscuro: la app define su tema oscuro con `prefers-color-scheme`, así que basta con emularlo.
 */
await cdp.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: "dark" }] });
await setGeolocation(cdp, { origin: base, ...LOCATION });
await prepareDocument(cdp);

cdp.on("Runtime.exceptionThrown", (params) => {
	const description = params.exceptionDetails?.exception?.description ?? params.exceptionDetails?.text ?? "";
	if (description) console.log("  [excepción en la página] " + description.split("\n")[0]);
});

try {
	const cookie = Buffer.from(JSON.stringify(AUTH_USER)).toString("base64");
	await cdp.send("Network.setCookie", { name: "authUser", value: cookie, url: base, path: "/" });
	await cdp.send("Page.navigate", { url: `${base}/login` });
	await wait(15000);
	await seedDatabase(cdp);
	await capturePageOne(cdp);
} catch (error) {
	console.log(`  FALLA -> ${error.message.split("\n")[0]}`);
	process.exitCode = 1;
} finally {
	await closeBrowser(cdp, { process: chromeProcess });
}
