/**
 * Capturas de Var. Tecnicas APS y del periodo de Var. Comerciales, solo lectura: no guarda ni elimina.
 */

import { mkdirSync } from "node:fs";
import { openSession, usarNombrePublicado, DEFAULT_BASE } from "../../lib/session.mjs";
import { evaluate, closeBrowser, wait, screenshot, waitForSelector, waitUntil } from "../../lib/browser.mjs";

const args = process.argv.slice(2);
const opcion = (nombre, pordefecto) => {
  const i = args.indexOf(`--${nombre}`);
  return i >= 0 ? args[i + 1] : pordefecto;
};

const salida = opcion("salida");
const empresa = opcion("empresa", "SERVICIOS AMBIENTALES");
const area = opcion("area", "GIRARDOT");
const empresaHistorico = opcion("empresa-historico", "PROMOAMBIENTAL DISTRITO");
const transaccionHistorico = Number(opcion("transaccion-historico", "22838"));
const areaHistorico = opcion("area-historico", "BOGOTA");
const base = opcion("base", DEFAULT_BASE);

if (!salida) {
  console.error("Falta --salida <carpeta>.");
  process.exit(1);
}

mkdirSync(salida, { recursive: true });

const RUTA_APS = "/Gestor-variables-tecnicas-certificacion/aps";
const RUTA_COMERCIALES = "/Gestor-variables-comerciales";
const POPUP_REGISTRO = "[...document.querySelectorAll('.modal-captura .vs-popup')].find(p => p.offsetParent && /registrar variables/i.test(p.innerText))";
const POPUP_ELIMINAR = "[...document.querySelectorAll('.modal-captura .vs-popup')].find(p => p.offsetParent && /eliminar variables/i.test(p.innerText))";
const TARJETA_FILTRO = "(() => { let e = [...document.querySelectorAll('body *')].find(h => h.offsetParent && h.children.length === 0 && /^registro (de )?variables/i.test(h.textContent.trim())); while (e && !e.querySelector('.v-select')) e = e.parentElement; return e; })()";
const estado = { filtrarRegistradas: false };

let cdp, chrome;

try {
  ({ cdp, chrome } = await openSession({ base, company: empresa, height: 1100 }));
  await evaluate(cdp, `localStorage.setItem('temaStatus', 'light')`);
  await soloLectura(cdp, area);

  await abrirPantalla(cdp, RUTA_APS, empresa);
  await foto(cdp, "aps-filtro.png", { expresion: TARJETA_FILTRO });
  await foto(cdp, "aps-encabezado.png", { selector: ".vista-resumen" });
  await capturarAps(cdp);
  await capturarEliminar(cdp);
  await capturarCargue(cdp);
  await capturarRegistro(cdp);
  await capturarHistorico(cdp);
  await capturarComerciales(cdp);

  console.log("Capturas en", salida);
} catch (error) {
  if (cdp) await screenshot(cdp, `${salida}/_fallo.png`).catch(() => {});
  console.error("Fallo:", error.message);
  process.exitCode = 1;
} finally {
  if (cdp) await closeBrowser(cdp, chrome);
}

/**
 * Corta guardar y eliminar, y, cuando se pide, quita el area de la lista de registradas del API.
 *
 * @param {object} cdp Conexion CDP
 * @param {string} nombre Area que debe quedar disponible en Agregar
 * @returns {Promise<void>}
 */
async function soloLectura(cdp, nombre) {
  await cdp.send("Fetch.enable", {
    patterns: [
      { urlPattern: "*variables-tecnicas-aps/index/*", requestStage: "Response" },
      { urlPattern: "*variables-tecnicas-aps/store*", requestStage: "Request" },
      { urlPattern: "*variables-tecnicas-aps/destroy*", requestStage: "Request" },
    ],
  });
  cdp.on("Fetch.requestPaused", async (e) => {
    if (e.responseStatusCode === undefined) {
      await cdp.send("Fetch.failRequest", { requestId: e.requestId, errorReason: "Aborted" }).catch(() => {});
      return;
    }
    const cuerpo = await cdp.send("Fetch.getResponseBody", { requestId: e.requestId });
    const texto = cuerpo.base64Encoded ? Buffer.from(cuerpo.body, "base64").toString() : cuerpo.body;
    let respuesta = texto;
    if (estado.filtrarRegistradas && texto.trim().startsWith("{")) {
      const j = JSON.parse(texto);
      j.data = (j.data || []).filter((r) => !String(r.nombreaps || "").toUpperCase().includes(nombre.toUpperCase()));
      respuesta = JSON.stringify(j);
    }
    await cdp.send("Fetch.fulfillRequest", {
      requestId: e.requestId,
      responseCode: e.responseStatusCode,
      responseHeaders: e.responseHeaders,
      body: Buffer.from(respuesta).toString("base64"),
    });
  });
}

/**
 * Abre una pantalla de certificacion y, si se indica, elige la empresa.
 *
 * @param {object} cdp Conexion CDP
 * @param {string} ruta Ruta de la pantalla
 * @param {string|null} nombre Empresa; null para no elegirla
 * @returns {Promise<void>}
 */
async function abrirPantalla(cdp, ruta, nombre) {
  await cdp.send("Page.navigate", { url: `${base}${ruta}` });
  await waitForSelector(cdp, ".v-select", { timeout: 60000 });
  await wait(3000);
  if (nombre) {
    const ok = await elegir(cdp, 0, nombre);
    if (ok !== true) throw new Error(`No se pudo elegir "${nombre}": ${JSON.stringify(ok)}`);
    await wait(10000);
  }
  await evaluate(cdp, `document.activeElement && document.activeElement.blur()`);
}

/**
 * Pestaña APS de la vista resumen con el area elegida.
 *
 * @param {object} cdp Conexion CDP
 * @returns {Promise<void>}
 */
async function capturarAps(cdp) {
  await evaluate(cdp, `document.getElementById('resumen-vista-T').click()`);
  await wait(2500);
  const idx = await evaluate(cdp, `[...document.querySelectorAll('.v-select')].indexOf(document.querySelector('.vista-resumen .v-select'))`);
  await elegir(cdp, idx, area);
  await wait(6000);
  await evaluate(cdp, `document.activeElement && document.activeElement.blur()`);
  await foto(cdp, "aps-resumen-area.png", { selector: ".vista-resumen" });
  await evaluate(cdp, `document.getElementById('resumen-vista-R').click()`);
  await wait(2000);
}

/**
 * Ventana de Eliminar con la lista abierta y su confirmacion; se cancela sin borrar.
 *
 * @param {object} cdp Conexion CDP
 * @returns {Promise<void>}
 */
async function capturarEliminar(cdp) {
  await pulsar(cdp, "document", "Eliminar");
  await wait(2500);
  await evaluate(cdp, `${POPUP_ELIMINAR}.querySelector('.vs__dropdown-toggle').dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))`);
  await wait(800);
  await evaluate(cdp, `(() => { const o = [...document.querySelectorAll('.vs__dropdown-option')].find(x => x.innerText.includes(${JSON.stringify(area)})); o.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); o.click(); })()`);
  await wait(600);
  await cerrarMenus(cdp);
  await foto(cdp, "aps-eliminar-ventana.png", { expresion: POPUP_ELIMINAR });
  await pulsar(cdp, POPUP_ELIMINAR, "Eliminar");
  await waitUntil(cdp, `[...document.querySelectorAll('.vs-dialog')].some(d => d.getBoundingClientRect().width > 100)`, { what: "el dialogo de confirmacion" });
  await wait(800);
  await cerrarMenus(cdp);
  await foto(cdp, "aps-eliminar-confirmar.png", { expresion: "[...document.querySelectorAll('.vs-dialog')].find(d => d.getBoundingClientRect().width > 100)" });
  await evaluate(cdp, `[...document.querySelectorAll('.vs-dialog button')].find(b => b.offsetParent && b.innerText.trim().toLowerCase() === 'cancelar').click()`);
  await waitUntil(cdp, `Boolean(${POPUP_ELIMINAR})`, { what: "la ventana de Eliminar despues de cancelar" });
  await wait(800);
  await pulsar(cdp, POPUP_ELIMINAR, "Cancelar");
  await wait(1200);
}

/**
 * Cierra los menus de los v-select abiertos; el de Empresas puede quedar desplegado sobre un dialogo.
 *
 * @param {object} cdp Conexion CDP
 * @returns {Promise<void>}
 */
async function cerrarMenus(cdp) {
  await evaluate(cdp, `document.querySelectorAll('.vs__search').forEach(s => { s.dispatchEvent(new Event('blur', { bubbles: true })); s.blur(); })`);
  await wait(500);
}

/**
 * Ventana de Cargar archivo, sin subir nada.
 *
 * @param {object} cdp Conexion CDP
 * @returns {Promise<void>}
 */
async function capturarCargue(cdp) {
  await pulsar(cdp, "document", "Cargar archivo");
  await wait(2500);
  const popup = "[...document.querySelectorAll('.vs-popup')].find(p => p.offsetParent && /archivo/i.test(p.innerText) && !/registrar variables|eliminar variables/i.test(p.innerText))";
  await foto(cdp, "aps-cargar-archivo.png", { expresion: popup });
  await evaluate(cdp, `(() => { const p = ${popup}; const x = p && p.querySelector('.vs-popup--close'); if (x) x.click(); })()`);
  await wait(1500);
}

/**
 * Los tres pasos de Registrar Variables Tecnicas APS con el area elegida, sin guardar.
 *
 * @param {object} cdp Conexion CDP
 * @returns {Promise<void>}
 */
async function capturarRegistro(cdp) {
  estado.filtrarRegistradas = true;
  await abrirPantalla(cdp, RUTA_APS, empresa);
  await pulsar(cdp, "document", "Agregar");
  await wait(2500);
  await foto(cdp, "aps-registrar-vacio.png", { expresion: POPUP_REGISTRO });
  const nSel = await evaluate(cdp, `[...document.querySelectorAll('.v-select')].indexOf(${POPUP_REGISTRO}.querySelector('.v-select'))`);
  const ok = await elegir(cdp, nSel, area);
  if (ok !== true) throw new Error(`El area ${area} no se pudo elegir en Agregar: ${JSON.stringify(ok)}`);
  await wait(7000);
  await evaluate(cdp, `document.activeElement && document.activeElement.blur()`);
  await foto(cdp, "aps-registrar-paso1.png", { expresion: POPUP_REGISTRO });

  await evaluate(cdp, `${POPUP_REGISTRO}.querySelectorAll('.pasos-formulario__boton')[1].click()`);
  await wait(1200);
  await foto(cdp, "aps-registrar-paso2.png", { expresion: POPUP_REGISTRO });

  await evaluate(cdp, `${POPUP_REGISTRO}.querySelectorAll('.pasos-formulario__boton')[2].click()`);
  await wait(1000);
  for (const [id, valor] of [["aps-m2ccj", "12400"], ["aps-m2lav", "3150"], ["aps-klpj-km", "5"], ["aps-klpj-m2", "200"], ["aps-cp", "1"], ["aps-va-crt-abc", "0"], ["aps-va-crt", "0"]]) {
    await evaluate(cdp, `(() => { const i = document.getElementById('${id}'); i.focus(); i.value = '${valor}'; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); })()`);
    await wait(300);
  }
  await evaluate(cdp, `document.activeElement && document.activeElement.blur()`);
  await wait(2500);
  await foto(cdp, "aps-registrar-paso3.png", { expresion: POPUP_REGISTRO });
  await evaluate(cdp, `(() => { const x = ${POPUP_REGISTRO}.querySelector('.vs-popup--close'); if (x) x.click(); })()`);
  await wait(1500);
  estado.filtrarRegistradas = false;
}

/**
 * Periodo procesado abierto desde el historico, pestaña APS: solo consulta y Exportar.
 *
 * @param {object} cdp Conexion CDP
 * @returns {Promise<void>}
 */
async function capturarHistorico(cdp) {
  await abrirPantalla(cdp, RUTA_APS, empresaHistorico);
  await evaluate(cdp, `(() => {
    const vistos = [];
    const recorrer = (v) => { vistos.push(v); v.$children.forEach(recorrer); };
    recorrer(document.querySelector('#app').__vue__);
    vistos.find(v => typeof v.fnConsultarHistorico === 'function').fnConsultarHistorico(${transaccionHistorico});
  })()`);
  await wait(10000);
  await evaluate(cdp, `document.getElementById('resumen-vista-T').click()`);
  await wait(2000);
  const idx = await evaluate(cdp, `[...document.querySelectorAll('.v-select')].indexOf(document.querySelector('.vista-resumen .v-select'))`);
  await elegir(cdp, idx, areaHistorico);
  await wait(6000);
  await evaluate(cdp, `document.activeElement && document.activeElement.blur()`);
  await foto(cdp, "aps-historico.png", { selector: ".vista-resumen" });
}

/**
 * Var. Comerciales al abrir: el periodo se ve antes de elegir la empresa.
 *
 * @param {object} cdp Conexion CDP
 * @returns {Promise<void>}
 */
async function capturarComerciales(cdp) {
  await abrirPantalla(cdp, RUTA_COMERCIALES, null);
  await foto(cdp, "comerciales-filtro.png", { expresion: TARJETA_FILTRO });
}

/**
 * Captura recortada a un selector o al elemento que devuelve una expresion.
 *
 * @param {object} cdp Conexion CDP
 * @param {string} nombre Archivo de salida
 * @param {{selector?: string, expresion?: string}} recorte Selector CSS o expresion JS del elemento
 * @returns {Promise<void>}
 */
async function foto(cdp, nombre, { selector, expresion }) {
  const destino = expresion ? "#captura-actual" : selector;
  if (expresion) {
    const ok = await evaluate(cdp, `(() => { const el = ${expresion}; if (!el) return false; el.id = 'captura-actual'; return true; })()`);
    if (!ok) throw new Error(`No se encontro el elemento para ${nombre}.`);
  }
  await evaluate(cdp, `window.scrollTo(0, 0)`);
  await wait(500);
  await usarNombrePublicado(cdp);
  await screenshot(cdp, `${salida}/${nombre}`, { selector: destino });
  await evaluate(cdp, `document.querySelectorAll('#captura-actual').forEach(e => e.removeAttribute('id'))`);
}

/**
 * Elige en el v-select numero `indice` la primera opcion habilitada que contiene el texto.
 *
 * @param {object} cdp Conexion CDP
 * @param {number} indice Posicion del v-select en la pagina
 * @param {string} texto Texto de la opcion
 * @returns {Promise<true|string[]>} true, o las opciones vistas si no la encontro
 */
async function elegir(cdp, indice, texto) {
  for (let intento = 0; intento < 5; intento++) {
    await evaluate(cdp, `(() => { const s = document.querySelectorAll('.v-select')[${indice}].querySelector('.vs__search'); s.focus(); s.dispatchEvent(new Event('focus', { bubbles: true })); })()`);
    await wait(700);
    if (await evaluate(cdp, `document.querySelectorAll('.vs__dropdown-menu li').length > 0`)) break;
  }
  return evaluate(cdp, `(() => {
    const buscado = ${JSON.stringify(texto)}.toLowerCase();
    const ops = [...document.querySelectorAll('.vs__dropdown-menu li')].filter(o => !o.classList.contains('vs__dropdown-option--disabled'));
    const op = ops.find(o => o.textContent.trim().toLowerCase().includes(buscado));
    if (!op) return ops.map(o => o.textContent.trim()).slice(0, 20);
    op.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); op.click(); return true;
  })()`);
}

/**
 * Pulsa el ultimo boton visible con ese texto exacto dentro del ambito.
 *
 * @param {object} cdp Conexion CDP
 * @param {string} ambito Expresion del contenedor (`document` o la de un popup)
 * @param {string} texto Texto del boton
 * @returns {Promise<void>}
 */
async function pulsar(cdp, ambito, texto) {
  const ok = await evaluate(cdp, `(() => { const raiz = ${ambito}; const b = [...raiz.querySelectorAll('button')].filter(x => x.offsetParent && x.innerText.trim() === ${JSON.stringify(texto)}); if (!b.length) return false; b[b.length - 1].click(); return true; })()`);
  if (!ok) throw new Error(`No se encontro el boton "${texto}".`);
}
