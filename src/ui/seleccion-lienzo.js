import { t } from '../i18n/index.js';
import { findNode } from '../core/tree.js';
import { getState, subscribe } from '../core/store.js';

// Incluye las capas superpuestas y sus ancestros, en el orden que devuelve el navegador.
export function iniciarSeleccion(stage, elegir) {
  const lista = document.createElement('div');
  lista.className = 'elegir-capa';
  // Firefox dispara contextmenu al pulsar y cerraría un popover automático al soltar.
  lista.popover = 'manual';
  lista.setAttribute('role', 'group');
  lista.setAttribute('aria-label', t('lienzo.elegir'));
  document.body.append(lista);
  const limpiar = () => stage.querySelector('.candidata')?.classList.remove('candidata');
  const cerrar = () => { limpiar(); lista.hidePopover(); };
  document.addEventListener('pointerdown', e => { if (!lista.contains(e.target)) salir(); }, true);
  document.addEventListener('focusin', e => { if (!lista.contains(e.target)) salir(); });
  window.addEventListener('blur', salir);
  lista.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.key === 'Escape') cerrar();
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const sig = e.key === 'ArrowDown' ? e.target.nextElementSibling : e.target.previousElementSibling;
      sig?.focus();
    }
  });
  stage.addEventListener('contextmenu', e => {
    if (e.target.isContentEditable || e.shiftKey) return;
    const { page, selectedId } = getState();
    const capas = new Set();
    for (const hit of document.elementsFromPoint(e.clientX, e.clientY)) {
      if (!stage.contains(hit)) continue;
      const el = hit.closest('[data-id]');
      if (el && el.dataset.type !== 'page') capas.add(el);
    }
    // Añadir al final los padres que quedaron fuera del punto por desbordamiento.
    for (const el of capas) {
      const padre = el.parentElement.closest('[data-id]');
      if (padre && padre.dataset.type !== 'page') capas.add(padre);
    }
    if (!capas.size) return;
    e.preventDefault();
    cerrar();
    stage.querySelector('.hov')?.classList.remove('hov');
    lista.replaceChildren();
    for (const el of capas) {
      const n = findNode(page, el.dataset.id);
      if (!n) continue;
      const b = document.createElement('button');
      b.type = 'button';
      const tipo = t('validar.tipo.' + n.type);
      b.textContent = n.name || tipo;
      if (n.name && n.name !== tipo) {
        const detalle = document.createElement('small');
        detalle.textContent = tipo;
        b.append(detalle);
      }
      b.setAttribute('aria-pressed', String(n.id === selectedId));
      const resaltar = () => { limpiar(); el.classList.add('candidata'); };
      b.addEventListener('mouseenter', resaltar);
      b.addEventListener('focus', resaltar);
      b.addEventListener('click', () => { cerrar(); elegir(el); });
      lista.append(b);
    }
    lista.showPopover();
    lista.style.left = Math.max(4, Math.min(e.clientX + 4, innerWidth - lista.offsetWidth - 4)) + 'px';
    lista.style.top = Math.max(4, Math.min(e.clientY + 4, innerHeight - lista.offsetHeight - 4)) + 'px';
    lista.firstElementChild?.focus({ preventScroll: true });
  });
  function salir() { if (lista.matches(':popover-open')) cerrar(); }
  subscribe(salir);
  stage.closest('#preview').addEventListener('scroll', salir);
  stage.addEventListener('escala', salir);
}
