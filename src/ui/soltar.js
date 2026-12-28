// Solo archivos externos. El árbol usa text/plain para mover nodos.
import { t } from '../i18n/index.js';
import { select } from '../core/store.js';
import { toast } from './plania.js';
import '../styles/soltar.css';

const destinoImagen = (el) => el.closest?.('#preview img[data-id], #inspector .img-pick');
const bloqueado = () => document.querySelector('#vista-previa, dialog[open]:not(#galeria)');

export function initSoltar() {
  const aviso = document.createElement('div');
  aviso.className = 'aviso-soltar';
  let marcado;
  function limpiar() {
    marcado?.classList.remove('destino-soltar');
    marcado = null;
    aviso.remove();
  }

  // Mientras se arrastra, el navegador puede ocultar el nombre y el tipo hasta el drop.
  function encima(e) {
    if (!e.dataTransfer?.types.includes('Files')) return;
    e.preventDefault();
    if (bloqueado()) {
      e.dataTransfer.dropEffect = 'none';
      limpiar();
      return;
    }
    e.dataTransfer.dropEffect = 'copy';
    const item = Array.from(e.dataTransfer.items).find(i => i.kind === 'file');
    const imagen = item?.type.startsWith('image/');
    const destino = imagen || !item?.type ? destinoImagen(e.target) : null;
    if (marcado !== destino) {
      marcado?.classList.remove('destino-soltar');
      marcado = destino;
      marcado?.classList.add('destino-soltar');
    }
    const galeria = document.querySelector('#galeria[open]');
    const pista = galeria ? t('barra.soltarPagina') : destino ? t('barra.soltarCambio') : imagen ? t('barra.soltarImagen') : t('barra.soltarArchivo');
    if (aviso.textContent !== pista) aviso.textContent = pista;
    if (!aviso.isConnected) (galeria || document.body).append(aviso);
  }
  document.addEventListener('dragenter', encima);
  document.addEventListener('dragover', encima);
  document.addEventListener('dragleave', e => { if (!e.relatedTarget) limpiar(); });
  document.addEventListener('dragend', limpiar);
  window.addEventListener('blur', limpiar);
  document.addEventListener('drop', e => {
    limpiar();
    if (!e.dataTransfer?.types.includes('Files')) return;
    e.preventDefault(); // tampoco navegar si el archivo no sirve
    if (bloqueado()) return;
    const { files } = e.dataTransfer;
    if (document.querySelector('#galeria[open]') && (files.length !== 1 || !/\.json$/i.test(files[0].name))) {
      alert(t('barra.soltarPagina'));
      return;
    }
    if (files.length !== 1) return toast(t('barra.soltarUno'), true);
    const archivo = files[0];
    let input;
    if (/\.json$/i.test(archivo.name)) input = document.querySelector('#archivo-json');
    else if (/\.html?$/i.test(archivo.name)) input = document.querySelector('#archivo-entradas');
    else if (archivo.type.startsWith('image/')) {
      const destino = destinoImagen(e.target);
      if (destino?.matches('img[data-id]')) {
        select(destino.dataset.id);
        input = document.querySelector('#inspector [data-file]');
      } else input = destino?.querySelector('input[type=file]');
      if (!input) return toast(t('barra.soltarImagen'), true);
    } else return toast(t('barra.soltarArchivo'), true);

    // Mismos controles, validación, confirmación y deshacer que al elegir desde el disco.
    input.files = files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });
}
