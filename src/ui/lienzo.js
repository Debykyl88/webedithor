import { t } from '../i18n/index.js';
import { BREAKPOINT_MOVIL } from '../export/exporter.js';
import { escalaDe } from '../render/escala.js';

// El marco ocupa el tamaño visible. La página se distribuye al tamaño de Vista previa.
export function montarLienzo(host, stage) {
  const marco = document.createElement('div');
  marco.className = 'marco-lienzo';
  stage.before(marco);
  marco.append(stage);
  marco.style.cssText = 'margin:auto;overflow:clip;display:flow-root';
  stage.style.cssText = 'max-width:none;transform-origin:top left';
  const control = document.createElement('button');
  control.type = 'button';
  control.id = 'zoom-lienzo';
  control.style.cssText = 'font-variant-numeric:tabular-nums;white-space:nowrap;font-size:12px';
  document.querySelector('#vista-desktop').parentElement.after(control);
  const barra = document.querySelector('#toolbar');
  let real = false;

  function altoVisible() {
    marco.style.height = Math.ceil(stage.offsetHeight * escalaDe(stage)) + 'px';
  }

  function ajustar() {
    const movil = stage.classList.contains('movil');
    const ancho = movil ? 390 : Math.max(BREAKPOINT_MOVIL + 1, document.documentElement.clientWidth);
    const alto = Math.max(1, innerHeight - barra.getBoundingClientRect().bottom);
    const cs = getComputedStyle(host);
    const disponible = host.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const k = real ? 1 : Math.min(1, Math.max(1, disponible) / ancho);
    control.disabled = disponible >= ancho;
    stage.dataset.escala = k;
    stage.style.width = ancho + 'px';
    stage.style.minHeight = alto + 'px';
    stage.style.transform = `scale(${k})`;
    stage.style.setProperty('--lw', ancho / 100 + 'px');
    stage.style.setProperty('--lh', alto / 100 + 'px');
    stage.style.setProperty('--alto-v', alto + 'px');
    marco.style.width = ancho * k + 'px';
    altoVisible();
    control.textContent = `${ancho} × ${alto} · ${Math.round(k * 100)}%`;
    control.title = control.disabled ? '' : t(real ? 'lienzo.ajustar' : 'lienzo.real');
    control.setAttribute('aria-label', control.textContent + ' · ' + control.title);
    stage.dispatchEvent(new Event('escala'));
  }
  control.addEventListener('click', () => {
    const antes = escalaDe(stage), centro = host.clientHeight / 2;
    const y = host.scrollTop ? (host.scrollTop + centro) / antes : 0;
    real = !real;
    ajustar();
    host.scrollTop = y * escalaDe(stage) - centro;
    host.scrollLeft = (host.scrollWidth - host.clientWidth) / 2;
  });
  new ResizeObserver(altoVisible).observe(stage);
  new ResizeObserver(ajustar).observe(host);
  window.addEventListener('resize', ajustar);
  // Un cambio de texto o un arrastre no requiere volver a medir la barra y los paneles.
  let modo;
  return (vista) => {
    if (vista !== modo) ajustar();
    modo = vista;
  };
}
