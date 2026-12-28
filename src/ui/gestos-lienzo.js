// Previsualizar en el nodo del lienzo. Solo al soltar se escribe en el árbol (un Deshacer).
import { t } from '../i18n/index.js';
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
  const a = el.getBoundingClientRect(), b = padre.getBoundingClientRect();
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
        const r = vecino.getBoundingClientRect();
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

export function iniciarGestos(stage, alto, nodoActual, colocar) {
  let gesto;
  function terminar(guardar) {
    if (!gesto) return;
    const { el, antes, cambio, id, vista, control, puntero } = gesto;
    gesto = null;
    cambio?.vecino?.classList.remove('destino-intercambio');
    if (control.hasPointerCapture(puntero)) control.releasePointerCapture(puntero);
    el.style.cssText = antes;
    alto.textContent = t('tiradores.alto');
    if (guardar && cambio && el.isConnected && nodoActual()?.id === id && getState().viewMode === vista) {
      if (cambio.vecino) {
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
    const el = stage.querySelector('.sel[data-id]');
    if (!el || el.dataset.id !== n.id || el.isContentEditable) return;
    if (!altura && (e.pointerType !== 'mouse' || !el.classList.contains('movible') || !el.contains(e.target))) return;
    e.preventDefault();
    const control = altura ? alto : el;
    control.setPointerCapture(e.pointerId);
    gesto = { control, el, id: n.id, puntero: e.pointerId, vista: getState().viewMode,
      x: e.clientX, y: e.clientY + stage.parentElement.scrollTop, antes: el.style.cssText, calcular: (altura ? seccion : boton)(n, el, e.clientX) };
  }
  alto.addEventListener('pointerdown', comenzar);
  stage.addEventListener('pointerdown', comenzar);
  document.addEventListener('pointermove', e => {
    const g = gesto;
    if (!g || e.pointerId !== g.puntero) return;
    const dx = Math.round(e.clientX - g.x), dy = Math.round(e.clientY + stage.parentElement.scrollTop - g.y);
    g.cambio?.vecino?.classList.remove('destino-intercambio');
    g.cambio = Math.hypot(dx, dy) < 4 ? null : g.calcular(dx, dy, e.ctrlKey);
    g.el.style.cssText = g.antes;
    if (g.cambio?.vecino) g.cambio.vecino.classList.add('destino-intercambio');
    if (g.cambio?.valores) for (const [k, v] of Object.entries(g.cambio.valores)) g.el.style[k] = vwDeLienzo(v);
    if (g.control === alto) alto.textContent = g.el.offsetHeight + ' px';
    colocar();
  });
  for (const tipo of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    document.addEventListener(tipo, e => { if (gesto?.puntero === e.pointerId) terminar(tipo === 'pointerup'); });
  }
  document.addEventListener('keydown', e => {
    if (gesto && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); terminar(false); }
  }, true);
  window.addEventListener('blur', () => terminar(false));
  alCambiarTiradores(() => terminar(false));
}
