// Prueba: el editor compilado (dist/editor.html) funciona abierto con doble clic (file://) en Firefox real.
// Ejecutar: npm run build && node tests/editor-file.mjs
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { Builder, By } from 'selenium-webdriver';
import firefox from 'selenium-webdriver/firefox.js';
import { opcionesFirefox } from '../tools/lib-tests.mjs';

const FIREFOX = process.env.FIREFOX_BIN || 'C:/Program Files/Mozilla Firefox/firefox.exe';
const opts = opcionesFirefox();
const d = await new Builder().forBrowser('firefox').setFirefoxOptions(opts).build();
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  const url = pathToFileURL(resolve('dist/editor.html')).href;
  await d.get(url);
  await esperar(600);
  // errores de consola/JS: los capturamos con un hook instalado antes de actuar
  await d.executeScript(`window.__err=[];addEventListener('error',e=>__err.push(e.message));addEventListener('unhandledrejection',e=>__err.push(String(e.reason)));
    window.__blobs=[];const o=URL.createObjectURL.bind(URL);URL.createObjectURL=b=>{__blobs.push(b);return o(b)};`);
  assert.ok((await d.findElements(By.css('#toolbar #btn-exportar'))).length, 'la barra del editor no se montó');
  const antes = (await d.findElements(By.css('#arbol li'))).length;
  // agregar un bloque (Hero, primera variante)
  await d.findElement(By.css('#tab-anadir')).click(); // los bloques viven en la pestaña Añadir
  await d.findElement(By.css('#botones-bloques .bloque-titulo')).click();
  await d.findElement(By.css('#botones-bloques .variantes button')).click();
  await esperar(300);
  const despues = (await d.findElements(By.css('#arbol li'))).length;
  assert.ok(despues > antes, `el bloque no se agregó (${antes} -> ${despues})`);
  // localStorage guarda la página
  const guardado = await d.executeScript(`return localStorage.getItem('editor-landings:pagina')?.length || 0`);
  assert.ok(guardado > 100, 'localStorage no guardó la página');
  // exportar HTML
  await d.findElement(By.css('#btn-exportar')).click();
  await esperar(300);
  const html = await d.executeAsyncScript(`const cb=arguments[arguments.length-1];const b=__blobs.at(-1);b?b.text().then(cb):cb('')`);
  assert.ok(html.includes('<!doctype html>') || html.toLowerCase().includes('<!doctype html'), 'el export no generó HTML');
  // Recuperar solo entradas con destino único, sin ejecutar HTML ni pisar animaciones.
  const muestra = await d.executeAsyncScript(`
    const cb = arguments[arguments.length-1];
    const cargar = (id, texto, nombre) => {
      const input = document.getElementById(id), dt = new DataTransfer();
      dt.items.add(new File([texto], nombre));
      input.files = dt.files;
      input.dispatchEvent(new Event('change'));
    };
    const textos = ['Uno', 'Dos', 'Tres', 'Tres', 'Cuatro'];
    const hijos = textos.map((text,i)=>({id:'t'+i, type:'text', content:{text}, animation:i===1?{appear:{effect:'up'}}:null}));
    const pagina = {type:'page', children:[{type:'section',children:hijos}]};
    window.confirm = () => true;
    cargar('archivo-json', JSON.stringify(pagina),'prueba.json');
    setTimeout(()=>{
      cargar('archivo-entradas','<script>window.__ejecutado=true</script><p data-animation="lazyAnimation-fadeInLeft" data-animation-duration="1300"> UNO </p><p data-aos="fade-right">Dos</p><p class="animate__fadeInUp">Tres</p><p data-aos="fade-down" data-aos-delay="200">Cuatro</p>','efectos.html');
      setTimeout(()=>{
        document.getElementById('btn-guardar').click();
        __blobs.at(-1).text().then(text=>cb([!!window.__ejecutado, JSON.parse(text).page.children[0].children.map(n=>n.animation?.appear??null)]));
      },250);
    },250);`);
  assert.equal(muestra[0], false);
  assert.deepEqual(muestra[1].map(a=>a?.effect), ['left','up',undefined,undefined,'down']);
  assert.equal(muestra[1][0].duration, 1.3);
  assert.equal(muestra[1][4].delay, 0.2);
  const vuelta = await d.executeAsyncScript(`
    const cb=arguments[arguments.length-1];
    document.getElementById('btn-undo').click();
    document.getElementById('btn-guardar').click();
    __blobs.at(-1).text().then(text=>cb(JSON.parse(text).page.children[0].children.map(n=>n.animation?.appear?.effect??null)));`);
  assert.deepEqual(vuelta,[null,'up',null,null,null]);
  // Arrastrar desde el sistema usa las mismas entradas que los selectores de archivo.
  const soltar = async (selector, nombre, tipo, contenido, cantidad = 1) => {
    const r = await d.executeScript(`
      const [selector, nombre, tipo, contenido, cantidad] = arguments;
      const el = document.querySelector(selector), dt = new DataTransfer();
      if (!nombre) dt.setData('text/plain','mover');
      else for (let i = 0; i < cantidad; i++) dt.items.add(new File([contenido],nombre,{type:tipo}));
      const evento = type => el.dispatchEvent(new DragEvent(type,{bubbles:true,cancelable:true,dataTransfer:dt}));
      const libre = evento('dragover'), marcado = !!document.querySelector('.destino-soltar');
      const navega = evento('drop');
      return [libre,navega,marcado,!!document.querySelector('.aviso-soltar,.destino-soltar')];
    `, selector, nombre, tipo, contenido, cantidad);
    assert.deepEqual(r, [!nombre, !nombre, tipo.startsWith('image/'), false], selector);
    await esperar(250);
  };
  const leer = () => d.executeAsyncScript(`
    const cb = arguments[arguments.length-1];
    document.querySelector('#btn-guardar').click();
    __blobs.at(-1).text().then(s=>cb(JSON.parse(s).page));
  `);
  const json = JSON.stringify({ type:'page', children:[{ id:'sec', type:'section', children:[
    { id:'txt', type:'text', content:{ text:'Hola' } }, { id:'foto', type:'image' }
  ] }] });
  await soltar('#preview', '', 'text/plain', '');
  await soltar('#preview', 'pagina.json', 'application/json', json, 2);
  await soltar('#preview', 'pagina.txt', 'text/plain', json);
  assert.equal((await leer()).children[0].children.length, 5, 'ignora texto, lotes y extensiones no admitidas');
  await soltar('#preview', 'pagina.JSON', '', json);
  assert.equal((await leer()).children[0].id, 'sec');
  await soltar('#preview', 'anim.htm', 'text/html', '<p data-aos="fade-up">Hola</p>');
  assert.equal((await leer()).children[0].children[0].animation.appear.effect, 'up');
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><circle r="12"/></svg>';
  await soltar('#preview img[data-id="foto"]', 'foto.svg', 'image/svg+xml', svg);
  const foto = async () => (await leer()).children[0].children[1].content.src;
  const primera = await foto();
  assert.match(primera, /^data:image\/svg\+xml/);
  await d.findElement(By.id('btn-undo')).click();
  assert.ok(!await foto(), 'deshacer restaura la imagen vacía');
  await d.findElement(By.id('btn-redo')).click();
  assert.equal(await foto(), primera);
  await soltar('#inspector [data-file]', 'otra.svg', 'image/svg+xml', svg.replace('12','18'));
  assert.notEqual(await foto(), primera);
  await d.executeScript(`document.querySelector('#preview [data-id="sec"]').dispatchEvent(new MouseEvent('click',{bubbles:true}))`);
  await soltar('#inspector [data-fondo-file]', 'fondo.svg', 'image/svg+xml', svg);
  assert.match((await leer()).children[0].styles.base.fondoImagen, /^data:image\//);
  const errs = await d.executeScript('return __err');
  assert.deepEqual(errs, [], 'errores en la página: ' + errs.join(' | '));
  console.log(`OK desde file://: bloque agregado (${antes}->${despues} capas), localStorage ${guardado} caracteres, export ${html.length} bytes, sin errores`);
} finally { await d.quit(); }
