// Solo se extraen efectos de entrada conocidos. Nunca insertamos el HTML en el documento.
import { walk } from './tree.js';
import { normalizarAnimacion } from '../animations/normalizar.js';

const efectos = new Map([
  ['fadeIn', 'fade'], ['fadeInLeft', 'left'], ['fadeInRight', 'right'],
  ['fadeInDown', 'down'], ['fadeInUp', 'up'],
  // AOS nombra el sentido del movimiento horizontal, WebEdiThor el lado de origen.
  ['fade', 'fade'], ['fade-left', 'right'], ['fade-right', 'left'],
  ['fade-up', 'up'], ['fade-down', 'down'],
]);
const clave = (texto) => texto.normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase();

function segundos(ms, defecto) {
  if (!/^\d+(?:\.\d+)?$/.test(ms ?? '') || Number(ms) > 60000) return defecto;
  return Math.round(Number(ms) / 100) / 10;
}

function entrada(el) {
  const d = el.dataset;
  const nombre = (d.animation || d.aos || '').replace(/^lazyAnimation-/, '');
  const effect = efectos.get(nombre) ?? [...el.classList]
    .filter((c) => /^(?:animate__)?fadeIn/.test(c))
    .map((c) => efectos.get(c.replace(/^animate__/, ''))).find(Boolean);
  if (!effect) return null;
  const duration = segundos(d.animationDuration || d.aosDuration, 0.8);
  const delay = segundos(d.animationDelay || d.aosDelay, 0);
  return { effect, duration: duration || 0.8, delay, trigger: 'scroll', ease: 'suave', distance: 40 };
}

// Si el texto se repite en cualquiera de los dos lados, no se puede identificar con certeza.
function unico(mapa, texto, valor) {
  if (texto) mapa.set(texto, mapa.has(texto) ? null : valor);
}

export function entradasHTML(html, pagina) {
  const plantilla = document.createElement('template');
  plantilla.innerHTML = html;
  const origen = new Map(), destino = new Map();
  let detectadas = 0;
  for (const el of plantilla.content.querySelectorAll('[data-animation],[data-aos],[class*="fadeIn"]')) {
    const anim = entrada(el);
    if (!anim) continue;
    detectadas++;
    unico(origen, clave(el.textContent), anim);
  }
  walk(pagina, (n) => {
    if (['heading', 'text', 'button'].includes(n.type) && typeof n.content.text === 'string')
      unico(destino, clave(n.content.text), n);
  });
  const cambios = new Map();
  for (const [texto, appear] of origen) {
    const n = destino.get(texto);
    if (!appear || !n || n.animation || cambios.has(n.id)) continue;
    const anim = normalizarAnimacion({ appear }, n.type);
    if (anim) cambios.set(n.id, anim);
  }
  return { cambios, detectadas };
}
