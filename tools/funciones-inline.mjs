import { cssNodo, KEYFRAMES } from '../src/animations/index.js';

import { textoPartidoHtml } from '../src/export/exporter.js';
import { atributoArrastre } from '../src/animations/drag.js';
import { SCRIPT_ARRASTRE } from '../src/animations/arrastre.js';
import { CSS_3D, SCRIPT_3D, atributo3d } from '../src/animations/tresd.js';
import { medirLineas, saltosCascada } from '../src/animations/text.js';
import { SCRIPT_CLIC } from '../src/animations/variants.js';

export const INLINE = new Set(['appear', 'stagger', 'hover', 'press', 'focus', 'text', 'drag', 'tresd', 'variants']);
export const states = [
  ['hover', 'Hover', 'Al pasar el ratón', { y: -6 }],
  ['press', 'Press', 'Al presionar', { bg: '#7046ce' }],
  ['focus', 'Focus', 'Al enfocar', { radius: 32 }],
  ['click', 'Click', 'Al hacer clic', { bg: '#7046ce', radius: 32 }],
  ['load', 'On load', 'Al cargar', { radius: 40 }],
];
export const optionsForCards = (group, ops, en) => group.id === 'variants'
  ? states.map(([id, title, titulo]) => [id, en ? title : titulo])
  : ops.filter(([key]) => group.id !== 'tresd' || key !== 'scroll');

export function textSample(mode, en) {
  const sample = {
    words: ['A new day begins', 'Empieza un nuevo día'],
    chars: ['Daybreak', 'Amanecer'],
    lines: ['First light\nAbove the hills', 'Primera luz\nSobre los cerros'],
    linesm: ['A quiet morning in the mountains', 'Una mañana tranquila en las montañas'],
  }[mode][en ? 0 : 1];
  return `<div class="fx fx-text-${mode}" ${mode === 'linesm' ? 'data-lm' : ''} style="--g:${saltosCascada(sample, mode)}">${textoPartidoHtml(sample, mode)}</div>`;
}

export const runtime = `<script>
${SCRIPT_ARRASTRE}
${SCRIPT_3D}
${SCRIPT_CLIC}
${medirLineas.toString()}
</script>`;

// The same rules as the exporter, scoped to the catalog. Only the trigger changes
// for touch and keyboard, where the editor normally suppresses hover.
export function example(group, effect) {
  const hover = group === 'hover';
  const stagger = group === 'stagger';
  const link = ['underline', 'color', 'soft'].includes(effect);
  let options = { effect };
  if (group === 'appear') {
    if (effect === 'fade') Object.assign(options, { duration: 1.25, ease: 'lineal' });
    if (['up', 'down', 'left', 'right', 'zoom'].includes(effect)) {
      // Deslizar keeps the object moving through 90% of the fade instead of 50%.
      Object.assign(options, { duration: 1.6, ease: 'deslizar' });
      if (effect !== 'zoom') options.distance = 68;
    }
  }
  if (group === 'tresd' && ['fija', 'raton'].includes(effect)) options.fuerza = 'fuerte';
  if (group === 'text') options = { mode: effect, effect: 'fade', stagger: effect === 'chars' ? .08 : .21 };
  if (group === 'drag') Object.assign(options, { limite: 'padre', movil: 'si' });
  if (group === 'variants') options = [{ id: effect, name: effect, trigger: effect, duration: .4, props: states.find(s => s[0] === effect)[3] }];
  if (group === 'focus') options.color = '#7046ce';
  if (stagger) options.step = 0.16;
  if (hover) {
    options.color = '#7046ce';
    if (effect === 'fill') options.modo = 'barrido';
  }
  const node = {
    id: 'demo-' + group,
    type: ['hover','press','focus','variants'].includes(group) ? 'button'
      : group === 'text' ? 'heading' : group === 'tresd' ? 'icon' : 'container',
    styles: { base: link ? {} : { color: '#fff', background: '#29243c' } },
    animation: { [group]: options },
    children: stagger ? Array.from({ length: 4 }, () => ({ type: 'icon' })) : [],
  };
  const name = 'fx-' + group + '-' + effect;
  let css = cssNodo(node, '.' + name);
  if (hover) {
    const pointerRules = css.split('@media (hover:hover){')[1]?.trim().slice(0, -1);
    if (!pointerRules) throw Error('Missing hover rules for ' + effect);
    css += '\n' + pointerRules.replaceAll(':hover', ':is(:focus-visible,.testing)');
  }
  if (group === 'focus' || (group === 'variants' && effect === 'focus')) css = css.replaceAll(':focus-visible', ':focus');
  const attrs = atributoArrastre(node) + atributo3d(node) + (group === 'variants' && effect === 'click' ? ' data-vc' : '');
  return { name, css, link, options, attrs };
}

export function rules(groups, optionsFor) {
  const rules = [KEYFRAMES, CSS_3D];
  for (const group of groups) {
    if (!INLINE.has(group.id)) continue;
    for (const [effect] of optionsForCards(group, optionsFor(group), true)) rules.push(example(group.id, effect).css);
  }
  return rules.join('\n');
}
