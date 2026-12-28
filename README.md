# WebEdiThor

**Build an animated landing page in your browser. Export it as one HTML file.**  
Editá una landing animada desde el navegador y llevate el HTML. Sin cuenta ni instalación. El editor se usa en compu.

**[Website · Conoce WebEdiThor](https://webedithor.m3nt41.com/)** · [Open the editor · Abrir el editor](https://webedithor.m3nt41.com/editor) · [See a finished page · Ver un ejemplo](https://webedithor.m3nt41.com/home/barva.html) · [Código y uso local](docs/README-completo.md)

![WebEdiThor: the layers panel, a landing page on the canvas, and the inspector](docs/assets/editor.jpg)

## Try it in a minute

1. Open the editor and click the headline on the sample page to change it.
2. Click the **eye icon** to preview the page and see its animations. Press **Esc** to return to the editor.
3. Click **Export HTML** and open the downloaded file in your browser.

The HTML is for publishing. To keep editing the project later, use **File → Save JSON** and reopen that JSON in WebEdiThor.

## Probalo en un minuto

1. Abrí el editor y cambiá el título de la página de muestra.
2. Hacé clic en el **ícono del ojo** para ver la página con sus animaciones. Presioná **Esc** para volver al editor.
3. Elegí **Exportar HTML** y abrí el archivo que descargaste.

El HTML es para publicar. Si querés seguir editando después, usá **Archivo → Guardar JSON** y volvé a abrir ese JSON en el editor.

## WebEdiThor Arena

Armé una competencia donde tres agentes de IA recibieron el mismo briefing para VOLT y entregaron tres landings distintas en JSON editable. La Arena usó la [CLI de WebEdiThor](cli/README.md) para validar cada entrega con `check --strict`, auditarla con `audit` y generar con `export` el HTML que se veía en pantalla.

[Ver la ronda completa en YouTube](https://www.youtube.com/watch?v=7h3zCSgOXY4)

[Descubre WebEdiThor ARENA](https://github.com/m3nt41/Arena-WebEdiThor-competition)

![Podio de la ronda 002 de WebEdiThor Arena, con las portadas de Minimalist, Experimental y Cyberpunk](docs/assets/arena/podio-ronda-002.jpg)

| Puesto | Landing | Puntaje | Proyecto editable |
| --- | --- | ---: | --- |
| 🥇 | Experimental · Astra | 97/100 | [JSON de Experimental](docs/assets/arena/experimental.json) |
| 🥈 | Minimalist | 94/100 | [JSON de Minimalist](docs/assets/arena/minimalist.json) |
| 🥉 | Cyberpunk | 92/100 | [JSON de Cyberpunk](docs/assets/arena/cyberpunk.json) |

Descargá cualquiera de los tres proyectos y abrilo en [WebEdiThor](https://webedithor.m3nt41.com/editor) desde **Archivo → Abrir JSON**.

<details>
<summary>Ver el JSON de Experimental abierto en WebEdiThor</summary>

![La landing de VOLT de Astra en el lienzo de WebEdiThor, con las capas a la izquierda y las imágenes embebidas a la derecha](docs/assets/arena/astra-en-webedithor.png)

</details>

## Feedback

If something gets in the way, [open an issue](https://github.com/m3nt41/webedithor/issues/new/choose) and tell me what you were trying to edit, preview, or export. Reports in English or Spanish are welcome.

[MIT license](LICENSE) · [Technical docs](docs/README-completo.md) · [Command-line tool](cli/README.md)
