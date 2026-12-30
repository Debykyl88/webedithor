// Previsualizar en el nodo del lienzo. Solo al soltar se escribe en el árbol (un Deshacer).
import { t } from '../i18n/index.js';
import { escalaDe, rectDiseno } from '../render/escala.js';
import { destinoFila } from './fila-lienzo.js';
import { getState, moveBy, setEstilosGesto } from '../core/store.js';
import { toast } from './plania.js';
import { effectiveStyles, vwDeLienzo } from '../render/renderer.js';
import { alCambiarTiradores, tiradoresEncendidos } from './tiradores-pref.js';
import { partidaEspacio, valoresEspacio } from './cruceta.js';
import { aplicarValor, tokensPosicion } from './espaciado.js';
import '../styles/gestos-lienzo.css';

// Conservar el alto relativo de las portadas sin anidar un calc por cada gesto.
function ajustarAlto(original, px, delta) {
  if (!delta) return original;
  if (!/vh|vw|%|rem|em|calc\(|clamp\(/i.test(original)) return Math.max(0, px + delta) + 'px';
  const previo = /^calc\(([^ ]+|calc\(.+\)|clamp\(.+\)) ([+-]) (\d+)px\)$/.exec(original);
  const base = previo ? previo[1] : original;
  const d = delta + (previo ? Number(previo[2] + previo[3]) : 0);
  return d ? `calc(${base} ${d < 0 ? '-' : '+'} ${Math.abs(d)}px)` : base;
}

function seccion(n, el) {
  const est = effectiveStyles(n, getState().viewMode);
  const cs = getComputedStyle(el);
  const alto = el.offsetHeight;
  const minimo = parseFloat(cs.minHeight) || 0;
  const fijo = est.height && est.height !== 'auto';
  const natural = !fijo && alto > minimo + 1;
  const espacio = partidaEspacio(n, 'padding');
  const fondo = espacio.px[2];
  // Medir el contenido real una sola vez, incluso en flex con alineación al centro o al final.
  const antes = el.style.cssText;
  Object.assign(el.style, { height: 'auto', minHeight: '0px', paddingBottom: '0px' });
  const piso = el.offsetHeight;
  el.style.cssText = antes;
  return (_, dy, ctrl) => {
    if (!dy) return;
    const objetivo = Math.max(piso, ctrl ? Math.round((alto + dy) / 8) * 8 : alto + dy);
    if (objetivo === alto) return;
    // En una caja automática variar solo el espacio inferior. Así el texto puede crecer en móvil.
    const inferior = natural || (!fijo && !minimo) ? objetivo - piso : Math.min(fondo, objetivo - piso);
    const cambio = inferior === fondo ? { valores: {}, borrar: [] }
      : valoresEspacio(n, 'padding', aplicarValor(espacio.tokens, espacio.px, [2], inferior));
    if (fijo) cambio.valores.height = ajustarAlto(est.height, alto, objetivo - alto);
    if (minimo && ((!fijo && !natural) || objetivo < minimo)) {
      // offsetHeight ya está redondeado. Redondear también el origen evita perder 1 px con 50vh en ventanas impares.
      cambio.valores.minHeight = ajustarAlto(est.minHeight, minimo, objetivo - Math.round(minimo));
    }
    return cambio;
  };
}

// El mismo vocabulario de Mover: alinear en la columna o fila, sin sacar el botón del flujo.
function boton(n, el, inicio) {
  const padre = el.parentElement, cs = getComputedStyle(padre);
  const fila = cs.flexDirection === 'row';
  const a = rectDiseno(el), b = rectDiseno(padre);
  const x = a.left - b.left - padre.clientLeft - parseFloat(cs.paddingLeft);
  const y = a.top - b.top - padre.clientTop - parseFloat(cs.paddingTop);
  const ancho = padre.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - a.width;
  const alto = padre.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - a.height;
  const { tokens, px } = partidaEspacio(n, 'margin');
  const punto = (v, espacio) => Math.min(2, Math.max(0, Math.round(2 * v / espacio)));
  return (dx, dy) => {
    if (fila && padre.childElementCount > 1) {
      const vecino = dx > 0 ? el.nextElementSibling : el.previousElementSibling;
      if (vecino?.dataset.type === 'button') {
        const r = rectDiseno(vecino);
        if (inicio + dx >= r.left && inicio + dx <= r.right && a.top + dy < r.bottom && a.bottom + dy > r.top) {
          return { vecino, paso: Math.sign(dx) };
        }
      }
    }
    if (Math.abs(dx) > Math.abs(dy)) {
      if (ancho < 2 || (fila && padre.childElementCount > 1)) return;
      const pos = punto(x + dx, ancho);
      if (pos === punto(x, ancho)) return;
      return valoresEspacio(n, 'margin', tokensPosicion(aplicarValor(tokens, px, [], 0), pos));
    }
    if (fila) {
      if (alto < 2 || punto(y + dy, alto) === punto(y, alto)) return;
      return { valores: { alignSelf: ['flex-start', 'center', 'flex-end'][punto(y + dy, alto)] }, borrar: [] };
    }
    const arriba = Math.max(0, Math.round(px[0] + dy));
    if (arriba !== Math.round(px[0])) return valoresEspacio(n, 'margin', aplicarValor(tokens, px, [0], arriba));
  };
}

// Medir una vez el espacio disponible en la columna o celda y la palabra más larga.
function dimension(n, el, lado) {
  const foto = n.type === 'image';
  const inicial = el.offsetWidth, alto = el.offsetHeight;
  const antes = el.style.cssText;
  el.style.width = '100%';
  const topeFoto = foto ? el.offsetWidth : Infinity;
  el.style.maxWidth = 'none';
  const disponible = el.offsetWidth;
  const limite = Math.min(topeFoto, disponible);
  if (!foto) el.style.width = 'min-content';
  const minimo = foto ? 16 : el.offsetWidth;
  el.style.cssText = antes;
  const factor = lado === 'izq' ? -1 : lado === 'centro' ? 2 : 1;
  const pendiente = foto ? alto / inicial : 0;
  return (dx, dy, ctrl) => {
    // En fotos proyectar el movimiento sobre la diagonal de la esquina.
    const delta = (dx * factor + dy * pendiente) / (1 + pendiente ** 2);
    const paso = ctrl ? 8 : 1;
    const px = Math.max(Math.min(minimo, inicial), Math.min(limite, Math.round((inicial + delta) / paso) * paso));
    if (px === inicial || !limite) return;
    const valores = foto ? { width: (Math.round(px / disponible * 10000) / 100) + '%' } : { maxWidth: px + 'px' };
    return { valores, borrar: [] };
  };
}

export function iniciarGestos(stage, alto, ancho, nodoActual, colocar) {
  const host = stage.closest('#preview');
  let gesto;
  function terminar(guardar, esperarSoltar = false) {
    if (!gesto) return;
    const { el, antes, cambio, id, vista, control, puntero, fila } = gesto;
    fila?.guia.remove();
    gesto = null;
    cambio?.vecino?.classList.remove('destino-intercambio');
    // Con Esc, conservar la captura hasta pointerup evita un clic en el padre al soltar.
    if (!esperarSoltar && control.hasPointerCapture(puntero)) control.releasePointerCapture(puntero);
    el.style.cssText = antes;
    alto.textContent = t('tiradores.alto');
    ancho.removeAttribute('data-medida');
    if (guardar && cambio && el.isConnected && nodoActual()?.id === id && getState().viewMode === vista) {
      if (cambio.agrupar) cambio.agrupar();
      else if (cambio.vecino) {
        moveBy(id, cambio.paso);
        if (vista === 'mobile') toast(t('mover.ordenMovil'));
      } else setEstilosGesto(id, cambio.valores, cambio.borrar, null);
    }
    colocar();
  }
  function comenzar(e) {
    if (gesto || !tiradoresEncendidos() || e.button !== 0 || !e.isPrimary) return;
    const n = nodoActual();
    if (!n) return;
    const altura = e.currentTarget === alto;
    const dimensionar = e.currentTarget === ancho;
    const el = stage.querySelector('.sel[data-id]');
    if (!el || el.dataset.id !== n.id || el.isContentEditable) return;
    if (!altura && !dimensionar && (e.pointerType !== 'mouse' || !el.classList.contains('movible') || !el.contains(e.target))) return;
    e.preventDefault();
    const control = dimensionar ? ancho : altura ? alto : el;
    control.setPointerCapture(e.pointerId);
    gesto = { control, el, id: n.id, puntero: e.pointerId, vista: getState().viewMode,
      fila: control === el ? destinoFila(el) : null,
      x: e.clientX + host.scrollLeft, y: e.clientY + host.scrollTop, antes: el.style.cssText,
      calcular: dimensionar ? dimension(n, el, ancho.dataset.lado) : altura ? seccion(n, el) : boton(n, el, e.clientX / escalaDe(stage)) };
  }
  alto.addEventListener('pointerdown', comenzar);
  ancho.addEventListener('pointerdown', comenzar);
  stage.addEventListener('pointerdown', comenzar);
  document.addEventListener('pointermove', e => {
    const g = gesto;
    if (!g || e.pointerId !== g.puntero) return;
    const k = escalaDe(stage);
    const dx = e.clientX + host.scrollLeft - g.x, dy = e.clientY + host.scrollTop - g.y;
    g.cambio?.vecino?.classList.remove('destino-intercambio');
    g.el.style.cssText = g.antes;
    if (Math.hypot(dx, dy) < 4) {
      g.fila?.guia.remove();
      g.cambio = null;
    } else if (g.fila?.encima(e.clientX, e.clientY)) g.cambio = g.fila;
    else g.cambio = g.calcular(Math.round(dx / k), Math.round(dy / k), e.ctrlKey);
    if (g.cambio?.vecino) g.cambio.vecino.classList.add('destino-intercambio');
    if (g.cambio?.valores) for (const [k, v] of Object.entries(g.cambio.valores)) g.el.style[k] = vwDeLienzo(v);
    if (g.control === alto) alto.textContent = g.el.offsetHeight + ' px';
    if (g.control === ancho) ancho.dataset.medida = g.el.offsetWidth + ' px';
    colocar();
  });
  for (const tipo of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    document.addEventListener(tipo, e => { if (gesto?.puntero === e.pointerId) terminar(tipo === 'pointerup'); });
  }
  document.addEventListener('keydown', e => {
    if (gesto && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); terminar(false, true); }
  }, true);
  window.addEventListener('blur', () => terminar(false));
  host.addEventListener('scroll', () => { if (gesto?.fila) terminar(false); });
  stage.addEventListener('escala', () => { if (gesto?.fila) terminar(false); });
  alCambiarTiradores(() => terminar(false));
}
