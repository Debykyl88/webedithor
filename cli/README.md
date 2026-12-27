# webedithor CLI

A companion for the [WebEdiThor](../README.md) visual editor and for agents and scripts that work with its editable JSON. The package is named [`webedithor`](https://www.npmjs.com/package/webedithor) on npm.

No runtime dependencies: just Node.js 20.19+. The package bundles the editor's plan importer, validator, blocks and exporter, along with the compiled editor in English and Spanish for `dev`.

## Try it

```bash
npx webedithor create my-site --template landing
cd my-site
npx webedithor dev                        # opens the visual editor
npx webedithor check page.json           # what the editor would drop, and why
npx webedithor audit page.json
npx webedithor export page.json -o dist/index.html
npx webedithor publish page.json --to static
```

Or install it once with `npm install -g webedithor` and drop the `npx`.

**Working from a clone of this repo?** It runs straight from source, no build needed (except `npm run build` at the root for `dev`):

```bash
node cli/bin/webedithor.js create my-site --template landing
```

`cd cli && npm link` puts a `webedithor` command on your PATH.

## Commands

| Command | What it does |
|---|---|
| `create <folder> [--template minimal\|landing\|local] [--style editorial\|calido]` | Creates a project folder with a `page.json` built from the editor's own blocks, a short README and a `.gitignore`. Refuses to touch a folder that already has files. `--list` shows the templates. |
| `dev [--port 5180] [--open]` | Serves the compiled editor (bundled in the package) at `http://127.0.0.1:<port>`. Serves that one file and nothing else. |
| `plan <plan.json> [-o page.json] [--strict]` | Converts an AI plan to editable JSON using the editor's importer. Available from v0.8.0. See [From an AI plan to HTML](#from-an-ai-plan-to-html). |
| `check <page.json> [--json] [--strict]` | Validates a page JSON written by hand or by an AI: says what the editor would silently drop, where (`page.children[1].animation.tresd.effect`) and what is valid instead. Uses the editor's own validator. Exit code 1 on errors (or warnings with `--strict`). Messages are in Spanish, like the AI guide. Format reference: [`docs/referencia-json.md`](../docs/referencia-json.md). |
| `audit <page.json> [--json] [--strict] [--check-external]` | Accessibility, links, heavy assets and basic SEO. Exit code 1 on errors (or on warnings with `--strict`), so it works in CI. |
| `export <page.json> [-o out.html]` | Writes a single static `.html` using the editor's exporter. |
| `publish <page.json> [--to static\|github-pages] [--out site]` | Prepares a folder ready to upload. **It does not upload anything**: no network, no tokens. `--list` shows the targets. |

Every command supports `--help`.

### From an AI plan to HTML

Save a plan from the [AI guide](../docs/guia-ia.md) as `plan.json`. The command uses the same importer as **Paste plan or JSON** and accepts the current plan 2 format and legacy plan 1.

```bash
webedithor plan plan.json -o page.json --strict
webedithor check page.json --strict
webedithor audit page.json
webedithor export page.json -o index.html
```

Open `page.json` with **File › Open JSON** to edit it visually. With no `-o`, `plan` prints only the page JSON to standard output. `-o` creates a new file to protect existing editable pages. Warnings, including unresolved links to page sections, go to standard error. With `--strict`, a warning exits with code 1 before writing a page.

### What `audit` checks

| Area | Checks |
|---|---|
| **a11y** | Images without alt text · buttons without text · missing or multiple `h1` · skipped heading levels · low text contrast (approximate: plain hex / `rgb()` colors only) |
| **links** | Placeholder links (`#`) · `#anchors` that no element has · duplicated anchors · external links that return errors (only with `--check-external`) |
| **assets** | Embedded images over 150 KB (warning) or 500 KB (error) · total HTML over 1 MB / 3 MB · external images over 500 KB (with `--check-external`) |
| **seo** | Missing, default, too short or too long title · missing, short (< 50) or long (> 160) meta description · Open Graph tags and share image · `<html lang>` (a note when the page doesn't set a language). The editor writes all of these from the page settings. |

It audits the page JSON (the source of truth) plus the HTML the editor would export, so it needs no HTML parser. `--check-external` is the only thing in the CLI that touches the network, and it only requests the URLs already in your page.

## The honest part: how projects work today

The editor keeps your page in the browser (`localStorage`) and cannot write to your project folder. So the workflow is:

1. `webedithor dev` → open the editor.
2. **File › Open JSON** → pick `page.json`, edit visually.
3. **File › Save JSON** → save it back over `page.json`.
4. `audit`, `export`, `publish` work on that file.

Making `dev` save straight into the folder needs a design decision (a tiny local save endpoint, or the File System Access API, which is Chromium-only). It is listed in the [roadmap](../docs/ROADMAP.md).

## Templates

`minimal`, `landing` and `local` are combinations of the editor's blocks with the editor's example text. `local` is a local business (notice bar, photo hero with a quick WhatsApp booking bar, menu, product, rating, locations, closing band) and starts in the Warm style (`calido`: cream, terracotta, rounded, Instrument Serif embedded in the export); `--style editorial|calido` picks the style for any template. Links in the navbar or footer that point to sections a template doesn't include are left as `#`, and `audit` flags them as pending. Templates with real content (SaaS, portfolio...) are planned, not done.

## Adding a publish target

Targets are adapters in [`src/adapters/index.js`](src/adapters/index.js): an object with a `summary` and a `prepare({ html, outDir })` that writes files and returns what to do next. Adding Vercel or Netlify config files is a few lines. Anything that talks to a network or needs a token should be an explicit opt-in and discussed first.

## Tests

```bash
cd cli
npm test
```

They run the real CLI in temporary folders without dependencies or a browser.

## Releasing (maintainers)

`npm publish` inside `cli/` runs `prepack`, which builds the editor, bundles the CLI into `dist/cli.js` and copies the compiled editor next to it. Your npm account needs 2FA enabled. Check what will ship with `npm pack --dry-run`, and try the tarball in an empty folder before publishing.

## Pending

- Saving from the editor straight into the project folder.
- Real templates, and more audit rules (focus order, tap-target size, image dimensions).
- Hosting adapters beyond "prepare a folder" (Vercel, Netlify, Cloudflare Pages), as opt-in.

## License

[MIT](LICENSE) © 2026 m3nt41. Third-party components retain their own licenses; see the [project documentation](../docs/README-completo.md#-license).
