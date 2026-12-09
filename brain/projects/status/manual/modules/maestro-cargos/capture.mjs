/**
 * Capturas del Maestro de cargos y de su ventana de responsables, sobre el escenario de seed.sql.
 * Uso: node modules/maestro-cargos/capture.mjs --salida <carpeta>
 */

import { mkdirSync } from "node:fs";
import {
  openSession,
  pulsarBoton,
  esperarTexto,
  describeScreen,
  usarNombrePublicado,
  type,
  DEFAULT_BASE,
} from "../../lib/session.mjs";
import { evaluate, closeBrowser, wait, screenshot } from "../../lib/browser.mjs";

const args = process.argv.slice(2);
const opcion = (nombre, pordefecto) => {
  const i = args.indexOf(`--${nombre}`);
  return i >= 0 ? args[i + 1] : pordefecto;
};

const salida = opcion("salida");
const base = opcion("base", DEFAULT_BASE);

if (!salida) {
  console.error("Falta --salida <carpeta>.");
  process.exit(1);
}

mkdirSync(salida, { recursive: true });

const RUTA = "/Gestor/Mt/Cargos/main";
const CARGO = "Coordinador De Calidad";
const POPUP = ".con-vs-popup[data-visible] .vs-popup";
const ANCHO = 1486;
const ALTO = 795;

let cdp, chrome;

/**
 * Marca la ventana visible para poder recortarla.
 *
 * @returns {Promise<boolean>}
 */
const marcarVentana = () =>
  evaluate(
    cdp,
    `(() => {
      document.querySelectorAll('[data-visible]').forEach(p => p.removeAttribute('data-visible'));
      const v = [...document.querySelectorAll('.con-vs-popup')].find(p => getComputedStyle(p).display !== 'none');
      if (v) v.setAttribute('data-visible', '1');
      return Boolean(v);
    })()`
  );

/**
 * Captura con el nombre publicado del producto en la barra.
 *
 * @param {string} nombre Archivo dentro de la carpeta de salida
 * @param {object} [opciones] Opciones de `screenshot`
 * @returns {Promise<void>}
 */
async function capturar(nombre, opciones) {
  await usarNombrePublicado(cdp);
  await screenshot(cdp, `${salida}/${nombre}`, opciones);
}

/**
 * Pulsa el boton con el `title` indicado en la fila que contiene el texto.
 *
 * @param {string} ambito Selector que contiene la tabla
 * @param {string} title Titulo del boton
 * @param {string} textoFila Texto de la fila
 * @returns {Promise<void>}
 */
async function pulsarEnFila(ambito, title, textoFila) {
  const ok = await evaluate(
    cdp,
    `(() => {
      const filas = [...document.querySelectorAll(${JSON.stringify(ambito)} + ' .tabla-listado tbody tr')];
      const fila = filas.find(f => f.innerText.includes(${JSON.stringify(textoFila)}));
      const b = fila && [...fila.querySelectorAll('button')].find(x => x.title === ${JSON.stringify(title)});
      if (b) b.click();
      return Boolean(b);
    })()`
  );
  if (!ok) throw new Error(`No hay boton "${title}" en la fila "${textoFila}".`);
}

/**
 * Pulsa un boton del dialogo de confirmacion visible.
 *
 * @param {string} texto Texto del boton
 * @returns {Promise<boolean>}
 */
const pulsarEnDialogo = (texto) =>
  evaluate(
    cdp,
    `(() => {
      const d = [...document.querySelectorAll('.vs-dialog')].find(x => getComputedStyle(x.closest('.con-vs-dialog') || x).display !== 'none');
      const b = d && [...d.querySelectorAll('button')].find(x => x.innerText.trim() === ${JSON.stringify(texto)});
      if (b) b.click();
      return Boolean(b);
    })()`
  );

/**
 * Quita los avisos en pantalla, como el del SGH que no responde en local.
 *
 * @returns {Promise<void>}
 */
const quitarAvisos = () => evaluate(cdp, `document.querySelectorAll('.vs-notifications').forEach(n => n.remove())`);

/**
 * Cierra la ventana visible con su X.
 *
 * @returns {Promise<void>}
 */
async function cerrarVentana() {
  await evaluate(cdp, `document.querySelector('${POPUP} .vs-popup--close').click()`);
  await wait(800);
}

try {
  ({ cdp, chrome } = await openSession({ base, width: ANCHO, height: ALTO }));

  await cdp.send("Page.navigate", { url: `${base}${RUTA}` });
  await esperarTexto(cdp, "MAESTRO DE CARGOS");
  await wait(3000);
  await capturar("listado.png");

  await pulsarBoton(cdp, "Agregar", ".vx-card .encabezado");
  await wait(1500);
  await marcarVentana();
  await type(cdp, `${POPUP} input[id$="-nombre"]`, "Analista De Calidad");
  await type(cdp, `${POPUP} input[id$="-clasificacion"]`, "Gestion De Calidad");
  await quitarAvisos();
  await wait(500);
  await capturar("registrar-cargo.png", { selector: POPUP });
  await cerrarVentana();

  await type(cdp, ".vx-card .tabla-listado__buscar input", CARGO);
  await wait(800);
  await pulsarEnFila(".vx-card", "Editar", CARGO);
  await wait(1500);
  await marcarVentana();
  await quitarAvisos();
  await capturar("editar-cargo.png", { selector: POPUP });
  await cerrarVentana();

  await pulsarEnFila(".vx-card", "Eliminar", CARGO);
  await wait(800);
  await capturar("eliminar-cargo.png");
  await pulsarEnDialogo("Cancelar");
  await wait(800);

  await pulsarEnFila(".vx-card", "Responsables", CARGO);
  await wait(2000);
  await marcarVentana();
  await capturar("responsables.png", { selector: POPUP });

  await pulsarBoton(cdp, "Agregar", POPUP);
  await wait(800);
  await capturar("agregar-responsable.png", { selector: POPUP });

  await evaluate(cdp, `(() => { const i = document.querySelector('${POPUP} input.vs__search'); i.focus(); i.dispatchEvent(new Event('focus', { bubbles: true })); })()`);
  await type(cdp, `${POPUP} input.vs__search`, "Méndez R");
  await wait(2000);
  const opciones = await evaluate(cdp, `[...document.querySelectorAll('.vs__dropdown-menu .vs__dropdown-option')].map(l => l.innerText.trim())`);
  if (opciones.length !== 1 || opciones[0] !== "Laura Méndez Ríos") {
    throw new Error(`La busqueda trae personas que no son del escenario: ${JSON.stringify(opciones)}`);
  }
  await capturar("buscar-usuario.png");
  await evaluate(
    cdp,
    `(() => {
      const li = [...document.querySelectorAll('.vs__dropdown-menu .vs__dropdown-option')].find(l => l.innerText.trim() === 'Laura Méndez Ríos');
      li.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      li.click();
    })()`
  );
  await wait(800);
  await capturar("usuario-elegido.png", { selector: POPUP });
  await pulsarBoton(cdp, "Cancelar", POPUP);
  await wait(800);

  await pulsarEnFila(POPUP, "Inactivar", "Carlos");
  await wait(1000);
  await capturar("inactivar-responsable.png");
  await pulsarEnDialogo("Cancelar");
  await wait(1000);

  console.log("Capturas en", salida);
} catch (error) {
  if (cdp) {
    await screenshot(cdp, `${salida}/_fallo.png`).catch(() => {});
    console.error("Pantalla al fallar:\n" + (await describeScreen(cdp).catch(() => "sin diagnostico")));
  }
  console.error("Fallo:", error.message);
  process.exitCode = 1;
} finally {
  if (cdp) await closeBrowser(cdp, chrome);
}
