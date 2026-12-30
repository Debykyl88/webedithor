import { t } from '../i18n/index.js';
import { createNode, findParent } from '../core/tree.js';
import { getState, mutate } from '../core/store.js';
import { escalaDe } from '../render/escala.js';

// Solo dos hermanos consecutivos. La guía ocupa el hueco real de la columna.
export function destinoFila(el) {
  const { page, viewMode } = getState();
  if (viewMode !== 'desktop') return;
  const anterior = el.previousElementSibling;
  const siguiente = el.nextElementSibling;
  const invertir = !['heading', 'text', 'button'].includes(anterior?.dataset.type) && siguiente?.dataset.type === 'button';
  const vecino = invertir ? siguiente : anterior;
  const botones = vecino?.dataset.type === 'button';
  if (!botones && !['heading', 'text'].includes(vecino?.dataset.type)) return;
  const gap = botones ? 12 : 16;
  const padre = findParent(page, el.dataset.id);
  if (!padre || padre.animation || padre.content.reserva || padre.styles.base.apilar === 'si') return;
  const i = padre.children.findIndex(n => n.id === el.dataset.id);
  if (padre.children[i + (invertir ? 1 : -1)]?.id !== vecino.dataset.id) return;
  const col = getComputedStyle(el.parentElement);
  if (col.flexDirection !== 'column' || !['stretch', 'normal', 'flex-start', 'start'].includes(col.alignItems)) return;
  if (!botones && (!['start', 'left'].includes(getComputedStyle(vecino).textAlign)
    || (vecino.style.width && vecino.style.width !== 'auto'))) return;
  if ([vecino, el].some(n => {
    const s = getComputedStyle(n);
    return s.position === 'absolute' || s.order !== '0' || s.margin !== '0px' || n.style.margin.includes('auto');
  })) return;
  const k = escalaDe(el);
  const r = vecino.getBoundingClientRect(), b = el.getBoundingClientRect();
  const caja = el.parentElement;
  const fin = caja.getBoundingClientRect().left + (caja.clientLeft + caja.clientWidth - parseFloat(col.paddingRight)) * k;
  let ancho = r.width;
  if (!botones) {
    const antes = vecino.style.cssText;
    vecino.style.width = 'max-content';
    ancho = vecino.getBoundingClientRect().width;
    vecino.style.cssText = antes;
  }
  const inicio = r.left + ancho + gap * k;
  if (!ancho || inicio + b.width > fin || !b.width || !b.height || !r.height) return;
  const arriba = r.top + (r.height - b.height) / 2;
  const guia = document.createElement('div');
  guia.className = 'guia-fila';
  guia.textContent = t('lienzo.junto');
  Object.assign(guia.style, { left: inicio + 'px', top: arriba + 'px', width: b.width + 'px', height: b.height + 'px' });
  return {
    guia,
    encima(x, y) {
      if (!guia.isConnected) document.body.append(guia);
      const dentro = x >= inicio && x <= inicio + b.width && y >= arriba && y <= arriba + b.height;
      guia.classList.toggle('activa', dentro);
      return dentro;
    },
    agrupar() {
      mutate(copia => {
        const hijos = findParent(copia, el.dataset.id).children;
        const fila = createNode('container', {
          name: t(botones ? 'lienzo.botones' : 'lienzo.fila'),
          styles: { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: gap + 'px' },
          mobile: botones ? {} : { flexDirection: 'column', alignItems: 'flex-start', flexWrap: 'nowrap' },
          children: [hijos[invertir ? i + 1 : i - 1], hijos[i]],
        });
        hijos.splice(invertir ? i : i - 1, 2, fila);
      });
    },
  };
}
