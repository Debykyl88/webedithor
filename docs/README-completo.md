# WebEdiThor editor guide

[Open the editor](https://webedithor.m3nt41.com/editor) · [Architecture](architecture.md) · [Development](development.md) · [CLI](../cli/README.md) · [Repository](../README.md)

WebEdiThor is a desktop browser editor for animated landing pages. You can use the interface in English or Spanish. The language of the page you publish is a separate choice in **Page settings**.

## Start a page

The hosted editor opens a sample page when you have no saved work. The standalone editor offers a template gallery on first use. Choose **File → New page** to start again. Save a copy of your current project first.

To follow the [cover screenshot](assets/editor-volt.jpg), open the [VOLT project](assets/arena/experimental.json) on GitHub, download the raw file and drag it onto the editor. You can also use **File → Open JSON**. The sample text is in Spanish.

| File | Use it for |
| --- | --- |
| Project JSON | Save a copy, share editable work or reopen it later with **File → Open JSON**. |
| Exported HTML | Open the finished page in a browser or upload it to a static host. |
| `dist/editor.html` | Run your own copy of the editor after a [local build](development.md#build-the-editor). |

Autosave uses browser storage. The hosted editor, a local server and an editor opened from disk may have different drafts. **File → Save JSON** gives you a portable copy. Save it before changing computers or clearing browser data. Large embedded images can exhaust browser storage.

## Select and edit

Click an element to select it. Double-click a heading, paragraph or button to edit its text. When elements overlap, right-click and move through the list to highlight a layer before choosing it. The Layers panel also lets you select a parent container or section directly.

The toolbar shows the design width, height and zoom. Click the dimensions to switch between fitting the canvas and 100% when the design is wider than the workspace. At 100%, you may need to scroll sideways. Zoom only changes your view.

### Resize and arrange

Press **T** outside a text field to toggle handles. While resizing, hold **Ctrl** to snap to 8 px increments. Press **Esc** to cancel a resize or button drag. Undo reverses a completed resize in one step.

| Selection | Gesture |
| --- | --- |
| Section | Drag **Height** on the lower edge. Content limits how far the section can shrink. Legacy scroll scenes manage their own height. |
| Heading or paragraph | Drag the side handle to change the maximum width and reflow text. This applies to automatic and full-width text. |
| Image | Drag the corner to resize proportionally when height is automatic and no 3D effect is set. |
| Button | In a flex column, drag sideways to align it or vertically to change the space above it. In a row, drop it on a highlighted neighbor to swap their order. |
| Spacing | Use the inspector for margins and padding. Where the four spacing handles appear, **Shift** links opposite sides and **Alt** links all four. |

**Try building a row.** In a left-aligned desktop column, select a short heading and add a button immediately after it. Drag the button onto the highlighted target beside the heading. The pair becomes a row and stacks on mobile. With two consecutive buttons, the pair stays together until it needs to wrap. If the target does not appear, check that both elements share a column, have no margins and fit side by side. Animated parent containers can also prevent grouping.

### Desktop and mobile

Desktop sets the base styles. Switch to **Mobile** to override individual properties for screens up to 768 px wide. The mobile canvas is 390 px wide. Check narrower screens in the exported page as well. Text, element order and structure are shared across both views.

## Preview motion

The canvas keeps the page still for editing. Open **Preview** to see entrance animations, scroll stories, hover effects and interactive elements such as tabs, galleries and carousels. Restart the preview to replay an entrance. **Esc** returns to editing.

Under **Page settings**, choose how scrolling behaves.

| Mode | Behavior |
| --- | --- |
| Automatic | Uses smooth wheel scrolling for scroll stories in desktop Firefox. Other cases use native scrolling. |
| Native | Leaves scrolling to the browser. |
| Smooth | Enables wheel inertia on supported desktop setups. |

Check motion on the devices you expect visitors to use, including with reduced motion enabled. Re-export after changing these settings.

### Import entrance animations

Drop an HTML file onto the editor or use **File → Import animations from HTML…**. Review the matches before applying them. This imports supported entrances into the open project. It cannot reconstruct a complete editable page from HTML.

The importer reads markup without executing its scripts. It recognizes basic fades and directional fades from `lazyAnimation`, Animate.css and AOS. It matches headings, paragraphs and buttons by normalized text, skipping ambiguous matches and existing animations. Custom scripts, keyframes and external stylesheets stay outside the import.

Try [the Barva project](demo-cafe.json) with [the sample entrances](ejemplo-entradas.html). Check the result in Preview. One undo reverses the import.

## Publish

Set the page language, title, description and social sharing image in **Page settings**. Use **Export HTML**, then open the downloaded file and test navigation, mobile layout and interactions. Preview limits navigation, so verify external destinations in the actual HTML.

Uploaded images are embedded in the project and export. You can drop an image onto an existing image or use the inspector's image and background pickers. A remote image URL keeps files smaller but requires network access. If you need an offline page, test the export with the network disabled.

For repeatable checks, see the [CLI guide](../cli/README.md). The audit flags issues such as broken anchors and missing alternative text. Contrast checks are approximate and cannot assess every photo or gradient.

## Reference

- [Page JSON](referencia-json.md) documents styles, animations and options in Spanish.
- [Plan guide in English](guia-ia.en.md) and [Spanish](guia-ia.md) describe how to generate a plan for the editor.
- [Feature list](../FEATURES.md) and [roadmap](ROADMAP.md) track project scope and ideas.
- [Contributing](../.github/CONTRIBUTING.md), [code of conduct](../.github/CODE_OF_CONDUCT.md) and [security policy](../.github/SECURITY.md).

## License

WebEdiThor is released under the [MIT License](../LICENSE). Third-party code and fonts retain their own licenses. These include [Lenis](https://github.com/darkroomengineering/lenis) and [Motion](https://motion.dev) (MIT), [Lucide icons](../src/blocks/iconos-data.js) (ISC, with portions from Feather under MIT) and [Instrument Serif](../src/fuentes/OFL.txt) (SIL Open Font License).
