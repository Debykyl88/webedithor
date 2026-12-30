// Los controles viven fuera de la escala. El árbol y el inspector siempre usan píxeles de diseño.
export function escalaDe(el) {
  return Number(el.closest('.stage')?.dataset.escala) || 1;
}

export function rectDiseno(el) {
  const r = el.getBoundingClientRect(), k = escalaDe(el);
  if (k === 1) return r;
  return new DOMRect(r.left / k, r.top / k, r.width / k, r.height / k);
}
