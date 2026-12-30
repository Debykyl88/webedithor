# Development

[Repository](../README.md) · [Architecture](architecture.md) · [Contributing](../.github/CONTRIBUTING.md)

Use Node.js 20.19+ on the 20.x line or Node.js 22.12+ and npm. Commands below run from the repository root unless stated otherwise.

## Start a local checkout

```sh
git clone https://github.com/m3nt41/webedithor.git
cd webedithor
npm ci
npm run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173`. To try the hosted demo's first-run experience, stop the server and run `npm run dev -- --mode demo`. Use a fresh browser profile if there is already a draft on that address.

## Build the editor

| Command | Result |
| --- | --- |
| `npm run build` | A standalone editor at `dist/editor.html`. Open it directly in a browser. |
| `npm run build:demo` | The web build with the sample landing for first-time visitors. Writes to the same output directory. |
| `npm --prefix cli run build` | Builds the standalone editor and bundles the CLI for packaging. |

[Vite configuration](../vite.config.js) inlines the editor's scripts and styles. [The post-build script](../tools/renombrar-build.mjs) renames the entry file and copies the plan guides. [Hosting rules](../vercel.json) map the public editor route to that file.

## Validate and export a project

The repository CLI reads its source directly. The following example uses the project shown on the repository cover.

```sh
node cli/bin/webedithor.js check docs/assets/arena/experimental.json --strict
node cli/bin/webedithor.js audit docs/assets/arena/experimental.json
node cli/bin/webedithor.js export docs/assets/arena/experimental.json -o volt.html
```

Open `volt.html` in a browser. Compare it with the same JSON in **Preview** at the same viewport size. Verify links in the exported file and check narrow screens, long text and reduced motion. The output HTML is a local artifact. Keep the JSON for further edits.

Use the [CLI guide](../cli/README.md) for project scaffolding, plan conversion, local editing and preparing a static deployment directory.

## Run tests

The browser suite uses Firefox. Set `FIREFOX_BIN` to the Firefox executable if it is outside the default Windows location. The [test runner](../tools/lib-tests.mjs) creates temporary profiles and uses the repository's `tmp-tests` directory for downloads.

```sh
npm run test:cambios -- --ver
npm run test:cambios
npm run test:todo
npm --prefix cli test
```

The first command lists the groups selected for the working tree. The second runs them. The third builds the editor and runs the full suite. The last runs the CLI's own tests. See the [contribution guide](../.github/CONTRIBUTING.md#tests) for shared files that require the full suite.

For a focused canvas check, run `npm run build` followed by `node tests/lienzo-vw.mjs`. It compares the canvas and preview in Firefox and tests editing gestures. When checking geometry, compare two design measurements or two on-screen measurements. A scaled DOM rectangle and an unscaled CSS width use different units.

Add new browser test groups to [the suite](../tools/lib-tests.mjs) and map relevant source files in [the test map](../tools/mapa-tests.mjs).

## Generated files

Change the source first. Regenerate only the outputs affected by the change and review their diffs.

| If you changed | Run | Review |
| --- | --- | --- |
| Page schema, styles or animation options | `npm run gen:referencia` | [JSON reference](referencia-json.md) |
| Blocks, variants or plan instructions | `npm run gen:guia-ia` | [English guide](guia-ia.en.md), [Spanish guide](guia-ia.md) and [example plan](plan-ejemplo.json) |
| Built-in template JSON | `npm run gen:plantillas` | [Bundled templates](../src/plantillas/plantillas-data.js) |
| Catalog examples, blocks or effects | `npm run gen:funciones` | [Catalog output](../public/funciones) and [coverage checks](../tests/funciones.mjs) |

For a catalog change, edit the [descriptions](../tools/funciones-fichas.mjs) and [demo definitions](../tools/funciones-demos.mjs) as needed. Run `node tests/funciones.mjs` after regeneration.
