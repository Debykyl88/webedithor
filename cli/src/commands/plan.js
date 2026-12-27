// webedithor plan <plan.json> [-o page.json] [--strict]
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { createPage, leerEntrada } from '../lib/editor.js';
import { CliError } from '../lib/errors.js';

export default {
  name: 'plan',
  summary: 'Turn an AI plan into editable page JSON',
  usage: 'plan <plan.json> [-o page.json] [--strict]',
  options: { out: { type: 'string', short: 'o' }, strict: { type: 'boolean' } },
  help: `Options:
  -o, --out <file>  Write to a new file (default: standard output)
      --strict      Treat warnings as failures and write no page

Accepts plan 2 from the AI guide and legacy plan 1. Uses the same importer as
"Paste plan or JSON" in the editor. Errors and warnings go to standard error.
Exit code: 0 = page generated, 1 = errors (or warnings with --strict), 2 = bad usage.`,
  run(values, [archivo, extra]) {
    if (!archivo || extra !== undefined) throw new CliError('expected one <plan.json>. Usage: webedithor plan <plan.json> [-o page.json] [--strict]', 2);
    let texto;
    try { texto = readFileSync(archivo, 'utf8'); } catch (e) {
      throw new CliError(`cannot read "${archivo}": ${e.code === 'ENOENT' ? 'file not found' : e.message}`);
    }

    const entrada = leerEntrada(texto);
    if (entrada.tipo === 'pagina') throw new CliError(`"${archivo}" is already page JSON. Use webedithor check to validate it.`);
    for (const mensaje of entrada.errores) console.error(`error: ${mensaje}`);
    for (const mensaje of entrada.avisos) console.error(`warning: ${mensaje}`);
    if (entrada.errores.length || (values.strict && entrada.avisos.length)) return 1;

    const page = createPage();
    page.children = entrada.secciones;
    if (entrada.titulo) page.content.title = entrada.titulo;
    if (entrada.estilo) page.content.estilo = entrada.estilo;
    const json = JSON.stringify({ app: 'editor-landings', version: 1, page }, null, 2);
    if (values.out === undefined) {
      console.log(json);
      return 0;
    }
    try {
      mkdirSync(dirname(values.out), { recursive: true });
      writeFileSync(values.out, json + '\n', { flag: 'wx' });
    } catch (e) {
      throw new CliError(`cannot write "${values.out}": ${e.code === 'EEXIST' ? 'file already exists' : e.message}`);
    }
    return 0;
  },
};
