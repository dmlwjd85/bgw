// The store build and Pages run the same app build. A catalog never contains a download URL.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = fileURLToPath(new URL('../../', import.meta.url));
const hash = data => createHash('sha256').update(data).digest('hex');
const json = data => Buffer.from(JSON.stringify(data));
const entries = {
  mafia: 'mafia', hockey: 'hockey', aquarium: 'aquarium', lens: 'lens',
  mansion: 'mansion', dhs: 'gems/dhs', chess: 'chess',
};

function files(root, dir) {
  return readdirSync(join(root, dir), { recursive: true, withFileTypes: true })
    .filter(item => item.isFile())
    .map(item => relative(root, join(item.parentPath, item.name)).replaceAll('\\', '/')).sort();
}

// Vite's multi-page build shares chunks. Include the dependency closure of this entry only.
export function dependencies(manifest, entry) {
  const paths = new Set(), visited = new Set();
  function visit(key) {
    if (visited.has(key)) return;
    visited.add(key);
    const chunk = manifest[key];
    if (!chunk) throw new Error('Missing Vite entry ' + key);
    for (const path of [chunk.file, ...chunk.css ?? [], ...chunk.assets ?? []]) paths.add(path);
    for (const child of [...chunk.imports ?? [], ...chunk.dynamicImports ?? []]) visit(child);
  }
  visit(entry);
  return paths;
}

// Public artwork/audio already live in the same relative location in the web build.
// A digest still authenticates the exact bytes. Never share the website's HTML or scripts.
function publicMedia(path) {
  if (!/\.(webp|mp3|png|woff2)$/.test(path)) return false;
  const project = /^(mafia|gems|chess)\//.exec(path)?.[1] ?? 'boardgameworld-web';
  return existsSync(join(repo, project, 'public', path.replace(/^(mafia|gems|chess)\//, '')));
}

const allowed = /^[a-zA-Z0-9_@+./-]+\.(html|js|css|woff2|webp|png|jpe?g|svg|ico|mp3|ogg|wav|webmanifest|json|txt)$/;
export function gameFiles(root, id, manifest) {
  const start = entries[id] + '/index.html';
  const prefix = start.split('/')[0];
  const paths = new Set(files(root, prefix).filter(path => !path.startsWith('chess/engine/')));
  if (['hockey', 'aquarium', 'lens', 'mansion'].includes(id)) {
    for (const path of dependencies(manifest, start)) paths.add(path);
  }
  if (!paths.has(start)) throw new Error('Missing ' + start);
  for (const path of paths) {
    if (!allowed.test(path) || path.includes('..') || path.startsWith('/') ||
        (path.endsWith('.html') && path !== start) || path.startsWith('gems/invite-assets/')) {
      throw new Error('Unexpected game asset ' + path);
    }
  }
  return [...paths].sort();
}

// The native bridge, purchase policy, ads and bundled engine must stay compatible.
function compatibility(www) {
  const h = createHash('sha256');
  const fixed = ['app/package-lock.json', 'app/capacitor.config.json', 'shared/app-shell.js',
    ...files(repo, 'shared/store'), ...files(repo, 'shared/ads')];
  for (const path of fixed.filter(p => !p.endsWith('.test.js'))) h.update(readFileSync(join(repo, path)));
  for (const path of files(www, 'chess/engine')) h.update(readFileSync(join(www, path)));
  return h.digest('hex');
}

export function buildPacks(www, feed) {
  const manifest = JSON.parse(readFileSync(join(www, '.vite/manifest.json')));
  const build = Number(process.env.BGW_CONTENT_BUILD ||
    execFileSync('git', ['log', '-1', '--format=%ct'], { cwd: repo, encoding: 'utf8' }).trim());
  if (!Number.isSafeInteger(build) || build <= 0) throw new Error('Missing content build number');
  const catalog = { schema: 1, build, compatibility: compatibility(www), games: {} };
  const local = join(www, 'mobile');
  mkdirSync(local, { recursive: true });
  if (feed) mkdirSync(join(feed, 'files'), { recursive: true });
  function store(data) {
    const digest = hash(data);
    if (feed) writeFileSync(join(feed, 'files', digest + '.bin'), data);
    return digest;
  }
  for (const id of Object.keys(entries)) {
    // Mark successful module initialization, including games whose initial HTML is static.
    const entry = join(www, entries[id], 'index.html');
    const html = readFileSync(entry, 'utf8');
    if (!html.includes('<script type="module"')) throw new Error('Missing entry module ' + id);
    if (!html.includes('window.__bgwBoot')) {
      const monitor = `<script>window.__bgwBoot=0;window.addEventListener("error",e=>{if(!window.__bgwBoot&&(e.error||e.target?.tagName==="SCRIPT"||e.target?.rel==="stylesheet"))window.__bgwBoot=-1},true)</script>`;
      writeFileSync(entry, html.replace('<head>', '<head>' + monitor).replace('<script type="module"', '<script type="module" onload="if(!window.__bgwBoot)window.__bgwBoot=1"'));
    }
    const pack = {};
    let size = 0;
    for (const path of gameFiles(www, id, manifest)) {
      const data = readFileSync(join(www, path));
      const len = data.length;
      if (len > 32 * 1024 * 1024 || (size += len) > 160 * 1024 * 1024) throw new Error('Game size limit ' + path);
      if (publicMedia(path)) {
        const sha = hash(data);
        if (feed) {
          const live = join(feed, '../..', path);
          if (!existsSync(live)) {
            mkdirSync(dirname(live), { recursive: true });
            writeFileSync(live, data);
          } else if (hash(readFileSync(live)) !== sha) throw new Error('Public asset mismatch ' + path);
        }
        pack[path] = [sha, len, true];
      } else {
        pack[path] = [store(data), len];
      }
    }
    const bytes = json(pack);
    if (bytes.length > 512 * 1024 || Object.keys(pack).length > 4096) throw new Error('Oversize manifest ' + id);
    writeFileSync(join(local, id + '.json'), bytes);
    catalog.games[id] = store(bytes);
    console.log('Game pack', id, catalog.games[id].slice(0, 12), Object.keys(pack).length, 'files');
  }
  for (const dir of [local, feed].filter(Boolean)) writeFileSync(join(dir, 'catalog.json'), json(catalog));
  return catalog;
}
