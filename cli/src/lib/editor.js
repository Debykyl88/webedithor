// ÚNICO sitio donde la CLI toca el código del editor. Reutiliza el mismo exportador, el mismo validador de páginas
// y los mismos bloques que el editor del navegador. Ninguno de estos módulos necesita DOM al importarse.
//
// En el repo se importan desde la raíz. El paquete de npm los incluye en el bundle de la CLI.
export { exportHTML } from '../../../src/export/exporter.js';
export { normalizePage, createPage } from '../../../src/core/tree.js';
export { createBlock } from '../../../src/blocks/index.js';
export { NOMBRES_ESTILO } from '../../../src/blocks/tema.js';
export { validarPagina } from '../../../src/core/validar.js';
export { leerEntrada } from '../../../src/core/plan.js';
