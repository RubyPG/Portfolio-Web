#!/usr/bin/env node
// Conocimiento automático: grafo del código (Graphify) y estado del proyecto.
// Pieza común de RubyPG/Dev (tools/ai/conocimiento, ADR 0009 de Dev). No editar la copia del proyecto:
// se actualiza con  node <Dev>/tools/ai/conocimiento/instalar.mjs <repo>
//
// Configuración: .github/conocimiento/config.json  {"codigo": ["carpeta", ...], "estado": "ruta/estado-automatico.md"}
// Uso, desde cualquier carpeta del repositorio:
//   node .github/conocimiento/conocimiento.mjs                 grafo y estado
//   node .github/conocimiento/conocimiento.mjs grafo           solo el grafo
//   node .github/conocimiento/conocimiento.mjs estado          solo el estado
//   node .github/conocimiento/conocimiento.mjs preparar        git add de lo generado (lo usa GitHub Actions)
//   node .github/conocimiento/conocimiento.mjs consulta [carpeta] -- affected "src/x.ts"
// Análisis local con tree-sitter (GRAPHIFY_BACKEND=none): sin LLM ni red salvo la descarga del paquete con uvx.
import {execFileSync, spawnSync} from 'node:child_process';
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, join, posix, relative, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const GRAPHIFY = 'graphifyy[sql]==0.9.129';
const CODE = /\.(ts|tsx|js|jsx|mjs|cjs|astro|vue|svelte|py|sql|php|go|rs|java|kt|swift|cs|rb)$/i;
const TEST = /(^|\/)(tests?|__tests__)\/|\.(test|spec)\.[a-z]+$/i;
const VERSIONS = ['next', 'react', 'react-native', 'expo', 'astro', 'vite', 'typescript', '@supabase/supabase-js'];

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(execFileSync('git', ['rev-parse', '--show-toplevel'], {cwd: here, encoding: 'utf8'}).trim());
// Siempre desde la raíz: ls-files devuelve rutas relativas a la carpeta de trabajo.
const git = (...args) => execFileSync('git', args, {cwd: repo, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024}).trim();
const configFile = join(repo, '.github', 'conocimiento', 'config.json');
if (!existsSync(configFile)) {
  console.error('Falta .github/conocimiento/config.json. Instálalo con tools/ai/conocimiento/instalar.mjs de Dev.');
  process.exit(1);
}
const config = JSON.parse(readFileSync(configFile, 'utf8'));
const dirs = (config.codigo?.length ? config.codigo : ['.']).map(d => posix.normalize(d.replace(/\\/g, '/')).replace(/\/$/, '') || '.');
const estado = (config.estado || 'ESTADO_AUTOMATICO.md').replace(/\\/g, '/');
const tracked = git('ls-files', '-z').split('\0').filter(Boolean);
const inside = (dir, file) => dir === '.' || file.startsWith(dir + '/');
// .github/ queda fuera: ahí vive este mismo script y no es código del proyecto.
const codeFiles = dir => tracked.filter(f => inside(dir, f) && CODE.test(f) && !f.includes('graphify-out/') && !/(^|\/)\.github\//.test(f) && !f.endsWith('.d.ts'));
const out = dir => join(repo, dir, 'graphify-out');
const count = n => n.toLocaleString('es-ES');

function graphify(dir, args) {
  const result = spawnSync('uvx', ['--from', GRAPHIFY, 'graphify', ...args], {
    cwd: join(repo, dir), env: {...process.env, GRAPHIFY_BACKEND: 'none'}, stdio: 'inherit', windowsHide: true,
  });
  if (result.error?.code === 'ENOENT') {
    console.error('Falta uv (https://docs.astral.sh/uv/). Install-AIEcosystem.ps1 -Install de Dev lo instala.');
    process.exit(1);
  }
  if (result.status !== 0) process.exit(result.status ?? 1);
}

function grafo() {
  for (const dir of dirs) {
    if (!codeFiles(dir).length) { console.log(`Grafo: ${dir} no tiene código todavía; se omite.`); continue; }
    console.log(`Grafo: ${dir}`);
    graphify(dir, ['update', '.', '--no-cluster']);
    graphify(dir, ['cluster-only', '.', '--no-label', '--no-viz']);
  }
}

function resumenGrafo(dir, desde) {
  const file = join(out(dir), 'graph.json');
  if (!existsSync(file)) return ['- Sin grafo todavía: se genera en el siguiente push a `main`.'];
  const data = JSON.parse(readFileSync(file, 'utf8'));
  const report = existsSync(join(out(dir), 'GRAPH_REPORT.md')) ? readFileSync(join(out(dir), 'GRAPH_REPORT.md'), 'utf8') : '';
  const communities = report.match(/· (\d+) communities/)?.[1] ?? '—';
  const hubs = (report.split('## God Nodes')[1] ?? '').split('\n## ')[0].split('\n').filter(l => /^\d+\./.test(l)).slice(0, 5);
  const link = relative(desde, join(out(dir), 'GRAPH_REPORT.md')).replace(/\\/g, '/');
  return [
    `- ${count(data.nodes?.length ?? 0)} nodos, ${count((data.links ?? data.edges ?? []).length)} relaciones y ${communities} comunidades (commit \`${String(data.built_at_commit ?? '').slice(0, 7) || '—'}\`). Informe: [GRAPH_REPORT.md](${link}).`,
    ...(hubs.length ? ['- Nodos más conectados:', ...hubs.map(l => '  ' + l)] : []),
  ];
}

function seccion(dir, desde) {
  const files = codeFiles(dir);
  const base = tracked.some(f => f.startsWith((dir === '.' ? '' : dir + '/') + 'src/')) ? (dir === '.' ? 'src' : dir + '/src') : dir;
  const groups = new Map();
  for (const f of files.filter(f => inside(base, f))) {
    const rest = base === '.' ? f : f.slice(base.length + 1);
    const key = rest.includes('/') ? rest.split('/')[0] + '/' : '(raíz)';
    groups.set(key, (groups.get(key) ?? 0) + 1);
  }
  const rows = [...groups].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, n]) => `| \`${k}\` | ${count(n)} |`);
  const lines = [`## ${dir === '.' ? 'Código' : '`' + dir + '/`'}`, ''];
  lines.push(`- ${count(files.length)} archivos de código, ${count(files.filter(f => TEST.test(f)).length)} de pruebas.`);
  const pkgFile = join(repo, dir, 'package.json');
  if (existsSync(pkgFile)) {
    const pkg = JSON.parse(readFileSync(pkgFile, 'utf8'));
    const found = VERSIONS.map(n => [n, pkg.dependencies?.[n] ?? pkg.devDependencies?.[n]]).filter(([, v]) => v);
    if (found.length) lines.push(`- Versiones: ${found.map(([n, v]) => `${n} ${v}`).join(', ')}.`);
  }
  const migrations = tracked.filter(f => inside(dir, f) && /(^|\/)supabase\/migrations\/[^/]+\.sql$/.test(f)).sort();
  if (migrations.length) lines.push(`- ${count(migrations.length)} migraciones de Supabase en el repositorio; la última, \`${posix.basename(migrations.at(-1))}\`. Estar en el repositorio no implica estar aplicada.`);
  if (rows.length) lines.push('', `| Carpeta de \`${base}\` | Archivos |`, '|---|---|', ...rows);
  lines.push('', '### Mapa del código', '', ...resumenGrafo(dir, desde), '');
  return lines.join('\n');
}

function generarEstado() {
  const file = join(repo, estado);
  const desde = dirname(file);
  const name = config.nombre || posix.basename(repo.replace(/\\/g, '/'));
  const head = git('log', '-1', '--format=%h · %cs · %s');
  const commits = git('log', '-25', '--no-merges', '--format=- `%h` %cs · %s').split('\n').filter(l => l && !l.includes('chore(auto):')).slice(0, 15);
  const text = [
    `# ${name} · estado automático`,
    '',
    '> Generado en cada push a `main` por GitHub Actions (pieza común de RubyPG/Dev, `tools/ai/conocimiento`). No editar a mano: el relevo con contexto y las decisiones se escriben en la documentación del proyecto.',
    '',
    `Generado a partir del commit ${head}`,
    '',
    '## Últimos cambios en main',
    '',
    ...commits,
    '',
    ...dirs.map(d => seccion(d, desde)),
    'Consultas del grafo: `node .github/conocimiento/conocimiento.mjs consulta [carpeta] -- affected|importers|explain "<archivo>"`.',
    '',
  ].join('\n');
  mkdirSync(desde, {recursive: true});
  writeFileSync(file, text);
  console.log('Estado: ' + estado);
}

// Un grafo que solo cambia en built_at_commit no aporta nada: se deja como estaba (idea tomada de Archai).
function soloCambiaElCommit(path) {
  let before;
  try { before = JSON.parse(git('show', `HEAD:${path}`)); } catch { return false; }
  const after = JSON.parse(readFileSync(join(repo, path), 'utf8'));
  delete before.built_at_commit; delete after.built_at_commit;
  return JSON.stringify(before) === JSON.stringify(after);
}

function preparar() {
  const graphs = dirs.filter(d => existsSync(join(out(d), 'graph.json')));
  const unchanged = graphs.filter(d => soloCambiaElCommit(posix.join(d, 'graphify-out', 'graph.json')));
  for (const d of unchanged) {
    const files = ['graph.json', 'GRAPH_REPORT.md'].map(f => posix.join(d, 'graphify-out', f));
    execFileSync('git', ['checkout', 'HEAD', '--', ...files], {cwd: repo, stdio: 'inherit'});
    console.log(`Grafo sin cambios reales: ${d}`);
  }
  const paths = [estado, ...graphs.filter(d => !unchanged.includes(d)).flatMap(d => ['graph.json', 'GRAPH_REPORT.md'].map(f => posix.join(d, 'graphify-out', f)))]
    .filter(p => existsSync(join(repo, p)));
  if (paths.length) execFileSync('git', ['add', '-f', '--', ...paths], {cwd: repo, stdio: 'inherit'});
  console.log('Preparado: ' + (paths.join(', ') || 'nada'));
}

const [cmd = 'todo', ...rest] = process.argv.slice(2);
if (cmd === 'todo') { grafo(); generarEstado(); }
else if (cmd === 'grafo') grafo();
else if (cmd === 'estado') generarEstado();
else if (cmd === 'preparar') preparar();
else if (cmd === 'consulta') {
  const sep = rest.indexOf('--');
  const dir = sep > 0 ? rest[0] : dirs[0];
  graphify(dir, sep >= 0 ? rest.slice(sep + 1) : rest);
} else {
  console.error(`Orden desconocida: ${cmd}. Usa: grafo | estado | preparar | consulta`);
  process.exit(1);
}
