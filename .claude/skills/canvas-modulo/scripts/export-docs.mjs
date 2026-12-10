/**
 * Uso (desde la raíz del repo): node .claude/skills/canvas-modulo/scripts/export-docs.mjs <descargas> [--only carpeta,carpeta] [--runtime <dc-runtime.js>] [--no-shots]
 *
 * Arma docs/design/ a partir de los canvas descargados con las tools de artifacts (read_file con paths guarda cada archivo en
 * <descargas>/<slug>/project/...). Lee docs/design/canvases.json (slug, carpeta, mapa de uploads /_blob/<id>), copia los boards
 * reescribiendo theme, logo, CSS del módulo y runtime hacia rutas locales, genera un README por módulo (páginas, boards y notas de
 * decisión del canvas.json) y el índice docs/design/README.md. Con --runtime copia el dc-runtime a docs/design/_shared/support.js
 * (ignorado por git) y captura cada board claro en docs/design/<carpeta>/shots/<Board>.jpg con Playwright de apps/e2e.
 * Falla si un board referencia un upload que no está en el mapa o si el theme compartido cambió de hash.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'docs/design');
const MANIFEST = path.join(OUT, 'canvases.json');

/** Lee los argumentos de la línea de comandos. */
function parseArgs(argv) {
  const args = { downloads: null, only: null, runtime: null, shots: true };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--only') args.only = argv[++i].split(',');
    else if (a === '--runtime') args.runtime = argv[++i];
    else if (a === '--no-shots') args.shots = false;
    else args.downloads = a;
  }
  if (!args.downloads) {
    console.error('Uso: export-docs.mjs <descargas> [--only a,b] [--runtime dc-runtime.js] [--no-shots]');
    process.exit(1);
  }
  return args;
}

/** Devuelve el sha256 de un archivo. */
function sha256(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

/** Busca en las descargas un archivo con el hash indicado. */
function findByHash(downloads, name, hash) {
  for (const slug of fs.readdirSync(downloads)) {
    const file = path.join(downloads, slug, 'project', name);
    if (fs.existsSync(file) && sha256(file) === hash) return file;
  }
  return null;
}

/** Copia el theme, el logo y los archivos del Design System a docs/design/_shared. */
function exportShared(manifest, downloads) {
  const dir = path.join(OUT, '_shared');
  fs.mkdirSync(path.join(dir, 'ds'), { recursive: true });
  const problems = [];
  for (const [name, hash] of Object.entries(manifest.shared)) {
    const file = findByHash(downloads, name, hash);
    if (file) fs.copyFileSync(file, path.join(dir, name));
    else if (!fs.existsSync(path.join(dir, name)))
      problems.push(
        `${name}: ninguna descarga tiene el hash ${hash.slice(0, 12)}; si el Design System cambió, actualizá "shared" en canvases.json`
      );
  }
  const ds = path.join(downloads, manifest.designSystem.slug);
  for (const rel of manifest.designSystem.files) {
    const file = path.join(ds, rel);
    if (fs.existsSync(file)) fs.copyFileSync(file, path.join(dir, 'ds', path.basename(rel)));
  }
  return problems;
}

/** Reescribe las rutas de un board hacia los archivos locales de docs/design. */
function rewriteBoard(html, assets, missing) {
  return html
    .replace(/\/_blob\/([A-Za-z0-9_-]+)/g, (m, id) => {
      if (assets[id]) return assets[id];
      missing.add(id);
      return m;
    })
    .replace(/(["'])\.\/support\.js\1/g, '"../_shared/support.js"')
    .replace(/(["'])\.\/omni-theme\.css\1/g, '"../_shared/omni-theme.css"')
    .replace(/(["'])\.\/logo\.png\1/g, '"../_shared/logo.png"');
}

/** Ordena elementos del lienzo de arriba hacia abajo y de izquierda a derecha. */
function byPosition(a, b) {
  return a.y - b.y || a.x - b.x;
}

/** Arma el README de un módulo a partir de su canvas.json. */
function moduleReadme(entry, canvas, shots) {
  const pages = canvas.pages?.length ? canvas.pages : [{ id: undefined, name: 'Boards' }];
  const boards = Object.entries(canvas.boards).map(([file, b]) => ({
    file,
    ...b,
  }));
  const notes = Object.values(canvas.notes ?? {});
  const lines = [
    `# ${entry.title}`,
    '',
    `> Generado por \`.claude/skills/canvas-modulo/scripts/export-docs.mjs\` desde [el canvas](${entry.url})${entry.version ? ` (versión \`${entry.version}\`)` : ''}. No editar a mano: se pisa en cada exportación.`,
    '',
    `${boards.length} boards (cada uno con su par \`-oscuro\`), ${pages.length} páginas. Los boards (\`*.dc.html\`) usan \`../_shared/omni-theme.css\`${entry.moduleCss ? ` y \`${entry.moduleCss}\`` : ''}; las capturas claras están en \`shots/\`. Para abrirlos en el navegador ver [docs/design/README.md](../README.md).`,
    '',
  ];
  for (const page of pages) {
    const inPage = x => x.page === page.id;
    const pageBoards = boards
      .filter(inPage)
      .filter(b => !b.file.endsWith('-oscuro.dc.html'))
      .sort(byPosition);
    const pageNotes = notes.filter(inPage).sort(byPosition);
    lines.push(`## ${page.name}`, '');
    const rows = pageNotes.filter(n => n.kind === 'title1' && !/·\s*oscuro\s*$/i.test(n.text));
    if (rows.length) {
      lines.push('Filas: ' + rows.map(r => r.text.replace(/\s*·\s*claro\s*$/i, '')).join(' · '), '');
    }
    if (pageBoards.length) {
      lines.push('| Board | Título | Tamaño | Captura |', '| --- | --- | --- | --- |');
      for (const b of pageBoards) {
        const shot = b.file.replace(/\.dc\.html$/, '.jpg');
        const cell = shots.has(shot) ? `[ver](shots/${shot})` : '—';
        lines.push(
          `| [${b.file.replace(/\.dc\.html$/, '')}](${b.file}) | ${(b.title ?? '').replace(/\|/g, '\\|')} | ${b.w}×${b.h} | ${cell} |`
        );
      }
      lines.push('');
    }
    const decisions = pageNotes.filter(n => n.kind !== 'title1');
    if (decisions.length) {
      lines.push('### Decisiones y notas', '');
      for (const n of decisions) {
        const [head, ...rest] = n.text.trim().split('\n');
        lines.push(`#### ${head.trim()}`, '');
        if (rest.join('\n').trim()) lines.push(rest.join('\n').trim(), '');
      }
    }
  }
  return lines.join('\n');
}

/** Copia los boards, el CSS y el canvas.json de un módulo y devuelve sus boards claros. */
function exportCanvas(entry, downloads) {
  const src = path.join(downloads, entry.slug, 'project');
  const dir = path.join(OUT, entry.folder);
  if (!fs.existsSync(path.join(src, 'canvas.json'))) return { error: `${entry.folder}: falta ${src}/canvas.json` };
  const canvas = JSON.parse(fs.readFileSync(path.join(src, 'canvas.json'), 'utf8'));
  for (const f of fs.existsSync(dir) ? fs.readdirSync(dir) : []) {
    if (f.endsWith('.dc.html')) fs.rmSync(path.join(dir, f));
  }
  fs.mkdirSync(dir, { recursive: true });
  const missing = new Set();
  const absent = [];
  for (const file of Object.keys(canvas.boards)) {
    const from = path.join(src, file);
    if (!fs.existsSync(from)) {
      absent.push(file);
      continue;
    }
    const html = fs.readFileSync(from, 'utf8');
    fs.writeFileSync(path.join(dir, file), rewriteBoard(html, entry.assets ?? {}, missing));
  }
  if (entry.moduleCss) {
    const css = path.join(src, entry.moduleCss);
    if (fs.existsSync(css)) fs.copyFileSync(css, path.join(dir, entry.moduleCss));
    else absent.push(entry.moduleCss);
  }
  fs.writeFileSync(path.join(dir, 'canvas.json'), JSON.stringify(canvas, null, 2) + '\n');
  const problems = [];
  if (missing.size)
    problems.push(
      `${entry.folder}: uploads sin mapear en canvases.json: ${[...missing].join(', ')} (list_assets del canvas y agregarlos a "assets")`
    );
  if (absent.length)
    problems.push(
      `${entry.folder}: faltan en las descargas: ${absent.slice(0, 8).join(', ')}${absent.length > 8 ? ` y ${absent.length - 8} más` : ''}`
    );
  const light = Object.entries(canvas.boards)
    .filter(([f]) => !f.endsWith('-oscuro.dc.html'))
    .map(([file, b]) => ({ file, w: b.w, h: b.h }));
  return { canvas, light, problems };
}

/** Sirve docs/design en 127.0.0.1 y captura los boards claros de cada módulo en JPEG. */
async function shoot(jobs) {
  const require = createRequire(path.join(ROOT, 'apps/e2e/package.json'));
  const { chromium } = require('@playwright/test');
  const types = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css',
    '.js': 'text/javascript',
    '.json': 'application/json',
    '.png': 'image/png',
  };
  const server = http.createServer((req, res) => {
    const file = path.join(OUT, decodeURIComponent(req.url.split('?')[0]));
    if (!file.startsWith(OUT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404);
      res.end();
      return;
    }
    res.writeHead(200, {
      'content-type': types[path.extname(file)] ?? 'application/octet-stream',
    });
    fs.createReadStream(file).pipe(res);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const browser = await chromium.launch();
  const errors = [];
  try {
    for (const { folder, light } of jobs) {
      const dir = path.join(OUT, folder, 'shots');
      fs.rmSync(dir, { recursive: true, force: true });
      fs.mkdirSync(dir, { recursive: true });
      for (const b of light) {
        const ctx = await browser.newContext({
          viewport: { width: b.w, height: b.h },
          deviceScaleFactor: 1,
        });
        const page = await ctx.newPage();
        page.on('pageerror', e => errors.push(`${folder}/${b.file}: ${String(e).slice(0, 160)}`));
        try {
          await page.goto(`http://127.0.0.1:${port}/${folder}/${b.file}`, {
            waitUntil: 'load',
          });
          await page.waitForTimeout(600);
          await page.screenshot({
            path: path.join(dir, b.file.replace(/\.dc\.html$/, '.jpg')),
            type: 'jpeg',
            quality: 72,
          });
        } catch (e) {
          errors.push(`${folder}/${b.file}: ${String(e).slice(0, 160)}`);
        }
        await ctx.close();
      }
      console.log(`capturas ${folder}: ${light.length}`);
    }
  } finally {
    await browser.close();
    server.close();
  }
  return errors;
}

/** Arma el índice docs/design/README.md con la lista de módulos. */
function indexReadme(manifest, stats) {
  const lines = [
    '# Diseños de Omni',
    '',
    '> Exportado desde los canvas de diseño (artifacts tipo Design sobre el Design System) con `.claude/skills/canvas-modulo/scripts/export-docs.mjs`. No editar a mano: el canvas es la fuente de verdad y cada exportación pisa esta carpeta. Para actualizarla, `/design-export`.',
    '',
    'Cada carpeta tiene un `README.md` con las páginas del canvas, los boards (claro; el oscuro es el par `-oscuro`), las capturas y las notas de decisión, que son el contrato de UI para web y mobile.',
    '',
    '| Módulo | Boards | Canvas |',
    '| --- | --- | --- |',
  ];
  for (const c of manifest.canvases) {
    const n = stats[c.folder];
    lines.push(`| [${c.title.replace(/^Omni · /, '')}](${c.folder}/README.md) | ${n ?? '—'} | [abrir](${c.url}) |`);
  }
  lines.push(
    '',
    '## Compartido',
    '',
    '- `_shared/omni-theme.css`: theme del Design System (tokens claro/oscuro y clases `om-*`).',
    '- `_shared/ds/README.md` y `_shared/ds/tokens.json`: voz, fundamentos y tokens del [Design System](' +
      manifest.designSystem.url +
      ').',
    '- `canvases.json`: qué canvas se exporta a qué carpeta y cómo se mapean sus uploads.',
    '',
    '## Ver los boards en el navegador',
    '',
    'Los `*.dc.html` necesitan el runtime de los canvas en `_shared/support.js`, que no se versiona. Se obtiene con la tool de artifacts (`read_file` de `artifact-type/dc-runtime.js` de cualquier canvas) y lo copia el exportador con `--runtime`. Con el runtime en su lugar, servir `docs/design/` con cualquier servidor estático y abrir `<módulo>/<Board>.dc.html`. Sin runtime, usar las capturas de `shots/`.',
    ''
  );
  return lines.join('\n');
}

const args = parseArgs(process.argv.slice(2));
const manifest = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
const problems = exportShared(manifest, args.downloads);
const jobs = [];
const stats = {};
for (const entry of manifest.canvases) {
  const readme = path.join(OUT, entry.folder, 'README.md');
  if (args.only && !args.only.includes(entry.folder)) {
    if (fs.existsSync(readme)) {
      const m = fs.readFileSync(readme, 'utf8').match(/^(\d+) boards/m);
      if (m) stats[entry.folder] = Number(m[1]);
    }
    continue;
  }
  const result = exportCanvas(entry, args.downloads);
  if (result.error) {
    problems.push(result.error);
    continue;
  }
  problems.push(...result.problems);
  stats[entry.folder] = Object.keys(result.canvas.boards).length;
  jobs.push({ folder: entry.folder, canvas: result.canvas, light: result.light, entry });
}
if (args.runtime) {
  fs.copyFileSync(args.runtime, path.join(OUT, '_shared/support.js'));
}
const canShoot = args.shots && fs.existsSync(path.join(OUT, '_shared/support.js'));
if (canShoot) problems.push(...(await shoot(jobs)));
for (const { folder, canvas, entry } of jobs) {
  const shotsDir = path.join(OUT, folder, 'shots');
  const shots = new Set(fs.existsSync(shotsDir) ? fs.readdirSync(shotsDir) : []);
  fs.writeFileSync(path.join(OUT, folder, 'README.md'), moduleReadme(entry, canvas, shots));
}
fs.writeFileSync(path.join(OUT, 'README.md'), indexReadme(manifest, stats));
console.log(
  `exportados: ${jobs.map(j => j.folder).join(', ')}${canShoot ? '' : ' (sin capturas: falta _shared/support.js o --no-shots)'}`
);
if (problems.length) {
  console.error('Problemas:\n- ' + problems.join('\n- '));
  process.exit(1);
}
