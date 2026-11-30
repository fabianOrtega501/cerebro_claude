/**
 * Genera las capturas del aviso de actualización de app-movil para el manual de usuario.
 *
 * Uso:
 *   node <runner> run flows/app-update/capture.mjs --salida <carpeta> --token <token>
 *        [--base http://localhost:5180] [--companyName "<empresa>"]
 *        [--solo aviso|contando|borradores|envio|actualizacion|resultado]
 *
 * Requiere el dev server de app-movil arriba. No necesita datos en el backend: todo lo que
 * cuenta el aviso sale de la base local, que este flujo siembra.
 *
 * En navegador la tienda nunca ofrece actualización, así que el aviso se apoya en la otra vía
 * que tiene: la bandera `current` de la tabla local `versions`. Por eso el flujo la pone en cero
 * y simula la consulta de versión, que si no la revive en cada arranque.
 */

import {
	click,
	connectPage,
	evaluate,
	launchChrome,
	screenshot,
	setViewport,
	wait,
	waitForSelector,
} from "../../lib/browser.mjs";
import { selectRows, sql, waitForLocalDatabase, waitForTable } from "../../lib/localdb.mjs";
import { DEFAULT_BASE, VIEWPORT, testCredentials } from "../../lib/session.mjs";

const args = process.argv.slice(2);
const arg = (name, fallback) => {
	const index = args.indexOf(`--${name}`);
	return index >= 0 ? args[index + 1] : fallback;
};

const base = arg("base", DEFAULT_BASE);
const outputDir = arg("salida", "./capturas");
const token = arg("token", process.env.API_TOKEN ?? "");
const only = arg("solo", null); // aviso | contando | borradores | envio | actualizacion | resultado
const companyName = arg("companyName", "Empresa Demo");

const credentials = testCredentials({ email: arg("email"), password: arg("password") });

const AUTH_USER = {
	id: Number(arg("userId", 1)),
	document: 1,
	first_name: "John",
	last_name: "Sotfware",
	username: "john.sotfware1",
	email: credentials.email,
	password: credentials.password,
	expires_password: "2026-12-31",
	phone_number: "",
	address: "",
	token,
	current: 1,
	biometric: 0,
	company_id: Number(arg("companyId", 0)),
	municipalitie_id: null,
	company_name: companyName,
	menus: [],
};

/**
 * Cuántos registros pendientes deja por módulo.
 *
 * Son pocos a propósito: el aviso lista un módulo por línea y con los quince flujos llenos la
 * captura sale ilegible. Lo que documenta la imagen es la forma del aviso, no el volumen.
 */
const PENDING = { census: 8, provisionServices: 5, landfill: 3 };

/** Formularios a medias que se siembran, con la clave que busca DraftService. */
const DRAFTS = ["newCensoData", "provision-service"];

/**
 * Instala en cada documento lo necesario para que el aviso pueda salir:
 *
 * - authUserMenus y la preferencia de ubicación, igual que en los demás módulos.
 * - Un fetch parcheado que responde la consulta de versión sin fila: así la app no puede volver
 *   a marcar la versión instalada como vigente y manda la bandera local.
 * - El mismo parche permite retrasar o tumbar los envíos, que es como se consiguen las capturas
 *   del progreso y del fallo.
 */
async function prepareDocument(cdp) {
	await cdp.send("Page.addScriptToEvaluateOnNewDocument", {
		source: `
      localStorage.setItem('authUserMenus', btoa(JSON.stringify([])));
      localStorage.setItem('CapacitorStorage.BACKGROUND_LOCATION_PERMISSION', '1');

      window.__sendConfig = window.__sendConfig || { mode: 'success', delayMs: 0, failPattern: null };

      if (!window.__originalFetch) {
        window.__originalFetch = window.fetch;
        window.fetch = async (resource, options) => {
          const url = typeof resource === 'string' ? resource : resource.url;

          if (url.includes('/users/v0/select-user-company/')) {
            return new Response(JSON.stringify({
              status: 'success', message: 'ok',
              data: [{ id: ${AUTH_USER.company_id}, name: ${JSON.stringify(companyName)} }]
            }), { status: 200, headers: { 'Content-Type': 'application/json' } });
          }

          // Sin fila de versión, la app se queda con la bandera local, que es la que interesa.
          if (url.includes('/app-versions/')) {
            return new Response(JSON.stringify({ status: 'success', message: 'ok', data: [] }),
              { status: 200, headers: { 'Content-Type': 'application/json' } });
          }

          if (url.includes('store-mobile-data') || url.includes('store-data')) {
            const config = window.__sendConfig;

            if (config.delayMs) await new Promise(resolve => setTimeout(resolve, config.delayMs));

            if (config.failPattern && url.includes(config.failPattern)) {
              return new Response(JSON.stringify({ message: 'Error del servidor' }),
                { status: 500, headers: { 'Content-Type': 'application/json' } });
            }

            // Se devuelven como procesados los ids del lote, igual que el backend.
            let ids = [];
            try {
              const body = JSON.parse(options.body);
              ids = Array.isArray(body) ? body.map(item => item.id) : [];
            } catch (error) { ids = []; }

            return new Response(JSON.stringify({ status: 'success', message: 'ok', data: ids }),
              { status: 200, headers: { 'Content-Type': 'application/json' } });
          }

          return window.__originalFetch(resource, options);
        };
      }
    `,
	});
}

/**
 * Define cómo responden los envíos en el siguiente intento.
 *
 * @param {object} cdp - Conexión devuelta por `connectPage`.
 * @param {object} options - `delayMs` retrasa cada envío; `failPattern` tumba los que lo contengan.
 * @return {Promise<void>}
 */
async function configureSend(cdp, { delayMs = 0, failPattern = null } = {}) {
	await evaluate(
		cdp,
		`(() => { window.__sendConfig = { delayMs: ${delayMs},
      failPattern: ${JSON.stringify(failPattern)} }; return true; })()`,
	);
}

/**
 * Navega a /login, donde la app no consulta la base y se puede sembrar sin pelear por la conexión.
 *
 * @param {object} cdp - Conexión devuelta por `connectPage`.
 * @return {Promise<void>}
 */
async function goToNeutral(cdp) {
	await cdp.send("Page.navigate", { url: `${base}/login` });

	// LoginPage corre las migraciones al montarse. Tocar la base mientras tanto le cierra la
	// conexión a medias, así que la señal de que ya se puede sembrar es que se vaya el spinner.
	for (let intento = 0; intento < 40; intento++) {
		await wait(1500);

		const ocupada = await evaluate(cdp, `!!document.querySelector('#box-spinner')`);

		if (!ocupada) {
			break;
		}
	}

	await wait(2000);
}

/**
 * Deja la base local con la empresa de la sesión, la versión marcada como no vigente y los
 * registros pendientes de tres módulos.
 *
 * @param {object} cdp - Conexión devuelta por `connectPage`.
 * @param {object} options - `skipProvisionServices` deja fuera el CPS. En navegador sus filas
 *        sembradas cuentan como pendientes pero el envío no las recoge, así que el módulo queda
 *        en rojo; para la captura de la descarga hacen falta todos los módulos completos.
 * @return {Promise<void>}
 */
async function prepareDatabase(cdp, { skipProvisionServices = false } = {}) {
	await waitForLocalDatabase(cdp);

	// Las migraciones del arranque van creando tablas mientras tanto: hay que esperar todas las
	// que se van a sembrar, no solo la primera, o la siembra se adelanta a alguna.
	for (const table of ["versions", "companies", "visits", "provision_services", "landfill_weight_controls"]) {
		await waitForTable(cdp, table);
	}

	await sql(cdp, "INSERT OR IGNORE INTO companies (id, name) VALUES (?, ?);", [
		AUTH_USER.company_id,
		companyName,
	]);

	await sql(cdp, "DELETE FROM versions;");
	await sql(
		cdp,
		`INSERT INTO versions (identifier, name, model, platform, os_version, date, app_version, current)
     VALUES ('manual', 'AIO', 'web', 'web', '1', datetime('now'), '1.0.0', 0);`,
	);

	await sql(cdp, "DELETE FROM visits;");
	await sql(cdp, "DELETE FROM provision_services;");
	await sql(cdp, "DELETE FROM landfill_weight_controls;");

	for (let index = 0; index < PENDING.census; index++) {
		await sql(
			cdp,
			`INSERT INTO visits
        (account_contract, name, address, phone_number, email, company_id, date_visit, user_id, sync,
         data_policy, active, type_activity, is_completed, is_new, execution_date, latitude, longitude,
         visit_type_id)
       VALUES (?,?,?,?,?,?,date('now'),?,0,0,1,'Residencial',1,1,datetime('now'),'3.4516','-76.5320',1);`,
			[
				910000 + index,
				`CLIENTE NUEVO ${index + 1}`,
				`CALLE ${10 + index} # 5-20`,
				`30${2000000 + index}`,
				`nuevo${index}@prueba.local`,
				AUTH_USER.company_id,
				AUTH_USER.id,
			],
		);
	}

	for (let index = 0; index < (skipProvisionServices ? 0 : PENDING.provisionServices); index++) {
		await sql(
			cdp,
			`INSERT INTO provision_services
        (type_service_id, type_observation_id, user_id, company_id, customer_id, plate, vehicle_code,
         observations, execution_date, data_policy, latitude, longitude, address)
       VALUES (1,1,?,?,?,?,?,?,datetime('now'),0,'3.4516','-76.5320',?);`,
			[
				AUTH_USER.id,
				AUTH_USER.company_id,
				1000 + index,
				"JCP123",
				`VH-${index + 1}`,
				`Observación de ejemplo ${index + 1}`,
				`CARRERA ${5 + index} # 20-10`,
			],
		);
	}

	for (let index = 0; index < PENDING.landfill; index++) {
		await sql(
			cdp,
			`INSERT INTO landfill_weight_controls
        (company_id, download_location_id, service_id, type_vehicle_id, route, code, plate,
         entry_weight, net_weight, exit_weight, external, closed, latitude, length)
       VALUES (?,1,1,1,'Norte',?,?,?,?,?,0,1,3.4516,-76.5320);`,
			[AUTH_USER.company_id, `BAS-${index + 1}`, "JCP123", 12000 + index, 4000 + index, 8000 + index],
		);
	}
}

/**
 * Siembra o retira los formularios a medias.
 *
 * Importa para cada captura: mientras haya alguno el aviso no deja actualizar, así que las fases
 * que siguen adelante tienen que partir sin ninguno.
 *
 * @param {object} cdp - Conexión devuelta por `connectPage`.
 * @param {object} options - `present` en false los retira.
 * @return {Promise<void>}
 */
async function prepareDrafts(cdp, { present = true } = {}) {
	await evaluate(
		cdp,
		`(() => {
      const claves = ${JSON.stringify(DRAFTS)};
      for (const clave of claves) {
        ${JSON.stringify(present)}
          ? localStorage.setItem(clave, btoa(JSON.stringify({ name: 'Formulario a medias' })))
          : localStorage.removeItem(clave);
      }
      return true;
    })()`,
	);
}

/**
 * Entra a la aplicación con la cookie de sesión y espera a que el aviso aparezca.
 *
 * @param {object} cdp - Conexión devuelta por `connectPage`.
 * @return {Promise<void>}
 */
async function openNotice(cdp, { waitForCounts = true } = {}) {
	const cookie = Buffer.from(JSON.stringify(AUTH_USER)).toString("base64");

	await cdp.send("Network.setCookie", { name: "authUser", value: cookie, url: base, path: "/" });
	await cdp.send("Page.navigate", { url: `${base}/home` });
	await waitForSelector(cdp, ".update-overlay", { timeout: 90000 });

	if (!waitForCounts) {
		return;
	}

	// El aviso aparece antes que los conteos: hay que dejar que terminen o salen los esqueletos.
	for (let intento = 0; intento < 40; intento++) {
		await wait(1000);

		const contando = await evaluate(cdp, `!!document.querySelector('.update-skeleton')`);

		if (!contando) {
			break;
		}
	}

	await wait(1500);
}


/**
 * Pone el aviso en el estado de descarga, con el avance que se quiera.
 *
 * En navegador la descarga no ocurre: `AppUpdateService.update()` se corta al ver que no es
 * plataforma nativa y el aviso pasa de largo hasta cerrarse. Como lo que hay que documentar es
 * la pantalla y no el mecanismo, se escribe directamente el estado del aviso, que es de donde
 * lee el componente. La interfaz capturada es la de verdad; simulada está la descarga.
 *
 * @param {object} cdp - Conexión devuelta por `connectPage`.
 * @param {number} progress - Avance a mostrar, entre 0 y 1.
 * @param {string} version - Versión instalada, que el aviso muestra en el pie. Hay que devolverla
 *        porque al terminar el envío el aviso reinicia su estado y la pierde.
 * @return {Promise<void>}
 * @throws {Error} Si no se alcanza el estado del aviso desde la aplicación montada.
 */
async function fakeStoreUpdate(cdp, progress = 0.6, version = "") {
	const applied = await evaluate(
		cdp,
		`(() => {
      const app = document.querySelector('#app')?.__vue_app__;
      const pinia = app?.config?.globalProperties?.$pinia;
      const estado = pinia?.state?.value?.appUpdate;

      if (!estado) return false;

      estado.status = 'downloading';
      estado.downloadProgress = ${progress};
      estado.version = estado.version || ${JSON.stringify(version)};

      return true;
    })()`,
	);

	if (!applied) {
		throw new Error("no se pudo alcanzar el estado del aviso para simular la descarga");
	}
}

/**
 * Deja el aviso mostrando que está contando lo pendiente.
 *
 * El estado existe de verdad —es lo que se ve mientras se recorren los módulos— pero con la poca
 * data del entorno de captura dura milisegundos. Se fija escribiendo el estado del aviso, igual
 * que la descarga.
 *
 * @param {object} cdp - Conexión devuelta por `connectPage`.
 * @return {Promise<void>}
 * @throws {Error} Si no se alcanza el estado del aviso desde la aplicación montada.
 */
async function fakeCounting(cdp) {
	const applied = await evaluate(
		cdp,
		`(() => {
      const estado = document.querySelector('#app')?.__vue_app__?.config?.globalProperties
        ?.$pinia?.state?.value?.appUpdate;

      if (!estado) return false;

      estado.status = 'notice';
      estado.modules = [];
      estado.countingPending = true;

      return true;
    })()`,
	);

	if (!applied) {
		throw new Error("no se pudo alcanzar el estado del aviso para simular el conteo");
	}
}

/**
 * Lee la versión instalada que el aviso muestra en el pie.
 *
 * @param {object} cdp - Conexión devuelta por `connectPage`.
 * @return {Promise<string>} - La versión tal como la trae el estado del aviso; vacío si no la hay.
 */
async function readNoticeVersion(cdp) {
	return (
		(await evaluate(
			cdp,
			`document.querySelector('#app')?.__vue_app__?.config?.globalProperties?.$pinia
        ?.state?.value?.appUpdate?.version ?? ''`,
		)) ?? ""
	);
}

/**
 * Lee la tabla de errores de la base local, para saber por qué un módulo no completó.
 *
 * @param {object} cdp - Conexión devuelta por `connectPage`.
 * @return {Promise<string[]>} - Los mensajes registrados, del más reciente al más antiguo.
 */
async function readErrors(cdp) {
	const rows = await selectRows(cdp, "SELECT message FROM log_errors ORDER BY id DESC LIMIT 10;");

	return rows.map((row) => row.message);
}

/**
 * Corre una fase si no se limitó la corrida con --solo.
 *
 * @param {string} name - Nombre de la fase.
 * @param {() => Promise<void>} run - Trabajo de la fase.
 * @return {Promise<void>}
 */
async function phase(name, run) {
	if (only && only !== name) {
		return;
	}

	console.log(`\n== ${name}`);
	await run();
}

const { process: chromeProcess, port } = await launchChrome({ port: 9333 });
const cdp = await connectPage(port);

try {
	await setViewport(cdp, VIEWPORT);
	await prepareDocument(cdp);
	await goToNeutral(cdp);
	await prepareDatabase(cdp);
	await prepareDrafts(cdp);

	await phase("aviso", async () => {
		// El caso corriente: sin formularios a medias, con el botón disponible.
		await prepareDrafts(cdp, { present: false });
		await openNotice(cdp);
		await screenshot(cdp, `${outputDir}/aviso.png`);
		console.log("aviso.png");
	});

	await phase("contando", async () => {
		await openNotice(cdp);
		await fakeCounting(cdp);
		await wait(1200);
		await screenshot(cdp, `${outputDir}/contando.png`);
		console.log("contando.png");
	});

	await phase("borradores", async () => {
		// El caso que bloquea: con formularios a medias el botón no responde.
		await prepareDrafts(cdp);
		await openNotice(cdp);
		await screenshot(cdp, `${outputDir}/borradores.png`);
		console.log("borradores.png");
	});

	await phase("envio", async () => {
		await prepareDrafts(cdp, { present: false });
		await openNotice(cdp);
		// El retraso es lo que da tiempo a capturar las barras a medio llenar: sin él el envío
		// termina antes de la captura y sale el estado final.
		await configureSend(cdp, { delayMs: 7000 });
		await click(cdp, ".update-action");
		await wait(3500);
		await screenshot(cdp, `${outputDir}/envio.png`);
		console.log("envio.png");
		await wait(6000);
		console.log("errores registrados:", await readErrors(cdp));
	});

	await phase("actualizacion", async () => {
		await goToNeutral(cdp);
		await prepareDatabase(cdp, { skipProvisionServices: true });
		await prepareDrafts(cdp, { present: false });
		await openNotice(cdp);

		const version = await readNoticeVersion(cdp);

		await click(cdp, ".update-action");

		// Se espera a que el envío termine: la descarga solo llega después, y así la captura
		// refleja el orden real del proceso.
		for (let intento = 0; intento < 40; intento++) {
			await wait(1000);

			const titulo = await evaluate(cdp, `document.querySelector('.update-title')?.textContent?.trim() ?? ''`);

			if (titulo && !/Enviando/i.test(titulo)) {
				break;
			}
		}

		await fakeStoreUpdate(cdp, 0.6, version);
		await wait(1200);
		await screenshot(cdp, `${outputDir}/actualizacion.png`);
		console.log("actualizacion.png");
	});

	await phase("resultado", async () => {
		await goToNeutral(cdp);
		await prepareDatabase(cdp);
		await prepareDrafts(cdp, { present: false });
		await openNotice(cdp);
		// Solo cae el censo: el resto entra, que es el caso que hay que saber leer.
		await configureSend(cdp, { failPattern: "visits/v0/store-mobile-data" });
		await click(cdp, ".update-action");
		await waitForSelector(cdp, ".update-card-failed", { timeout: 60000 });

		// El desenlace es el título: mientras diga que está enviando, la pantalla sigue cambiando.
		for (let intento = 0; intento < 40; intento++) {
			await wait(1500);

			const titulo = await evaluate(cdp, `document.querySelector('.update-title')?.textContent?.trim() ?? ''`);

			if (titulo && !/Enviando/i.test(titulo)) {
				break;
			}
		}

		await wait(1500);
		await screenshot(cdp, `${outputDir}/resultado.png`);
		console.log("resultado.png");
	});

	console.log("\nlisto");
} finally {
	chromeProcess.kill();
}
