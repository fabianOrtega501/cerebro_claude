/**
 * Captura de la campana de notificaciones con un aviso en cada estado (En Proceso, Listo, Con errores, Falló, informativo).
 *
 * Siembra las notificaciones para el usuario de pruebas, las captura y las borra al terminar.
 *
 * Uso:
 *   node modules/settings/notifications-bell/capture.mjs --salida <carpeta> [--empresa "Empresa Demo"] [--modulo Operaciones]
 */

import { closeBrowser, screenshot, wait, waitForSelector, click } from "../../../lib/browser.mjs";
import { DEFAULT_BASE, openSession, testCredentials } from "../../../lib/session.mjs";
import { runSql } from "../../../../../../../skills/update-manual/lib/seed.mjs";

const args = process.argv.slice(2);
const arg = (name, fallback) => {
	const index = args.indexOf(`--${name}`);

	return index >= 0 ? args[index + 1] : fallback;
};

const base = arg("base", DEFAULT_BASE);
const outputDir = arg("salida", "./capturas");
const port = Number(arg("puerto", 9222));

const { email, password } = testCredentials();
const sql = (query) => runSql(query, { tuplesOnly: true, fromDir: "/datos/proyectos/AIO/aio-app" });
const userId = Number(await sql(`select id from public.users where lower(email) = lower('${email.replaceAll("'", "''")}')`));

const rows = [
	["Liquidación mensual - mes 11 del año 2026", "La liquidación del mes 11 del año 2026 no se pudo completar. Comuníquese con el administrador del sistema.", null, "failed", "5 minutes"],
	["Autorización de fidelización del cliente", "El acuerdo de fidelización #128 fue autorizado por la Dirección Comercial.", null, "info", "4 minutes"],
	["Generación masiva de actas de censo", "Se generaron 18 de 20 documentos; 2 no se pudieron generar.", "/storage/pdfs/Visit/massive_certifications/zips/Censo.zip", "completed_with_errors", "3 minutes"],
	["Upfile clientes.csv", "El upfile 'clientes.csv' tiene registros con errores y no se cargó ninguno. Revise el log.", "/storage/exports/log_errores_upfile.csv", "completed_with_errors", "2 minutes"],
	["Clientes_2026-11-27", "El archivo Clientes_2026-11-27.xlsx se ha generado con exito.", "/storage/exports/Clientes_2026-11-27.xlsx", "completed", "1 minute"],
	["Despachos_noviembre", "El reporte Despachos_noviembre se está generando...", null, "processing", "0 minutes"],
];
const values = rows.map(([subject, message, link, status, ago]) => `(${userId}, ${sqlText(subject)}, ${sqlText(message)}, ${link ? sqlText("http://localhost:8085" + link) : "null"}, '${status}', false, ${userId}, ${userId}, true, now() - interval '${ago}', now())`);

/**
 * Literal SQL de un texto.
 *
 * @param {string} value Texto.
 * @returns {string}
 */
function sqlText(value) {
	return `'${value.replaceAll("'", "''")}'`;
}

const seededIds = (await sql(`insert into public.notifications (user_id, subject, message, link, status, read, created_by, updated_by, active, created_at, updated_at)
values ${values.join(",\n")} returning id`)).split("\n").map(Number).filter(Number.isInteger);

const { cdp, chrome } = await openSession({ base, email, password, company: arg("empresa", "Empresa Demo"), module: arg("modulo", "Operaciones"), port });

try {
	await waitForSelector(cdp, "#notification-btn", { timeout: 60000 });
	await click(cdp, "#notification-btn");
	await waitForSelector(cdp, ".notification-list", { timeout: 30000 });
	await wait(1500);
	await screenshot(cdp, `${outputDir}/estados.png`, { selector: ".create-app-dialog" });
} finally {
	await closeBrowser(cdp, chrome);
	await sql(`delete from public.notifications where id in (${seededIds.join(",")})`);
}
