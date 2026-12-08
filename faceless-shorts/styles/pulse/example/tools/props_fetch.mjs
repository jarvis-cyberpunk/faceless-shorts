// Download real 3D props (Poly Haven, CC0) into a shared library and link it into this project as props/.
//   node tools/props_fetch.mjs --script        everything script.json uses (stage "props", "hold" beats) + what its lines mention
//   node tools/props_fetch.mjs mug sofa tv     by catalogue name (or a Poly Haven id)
//   node tools/props_fetch.mjs --all           the whole catalogue (~170 models, ~400 MB)
//   node tools/props_fetch.mjs --list          names, words and whether each one is downloaded
//   node tools/props_fetch.mjs --suggest       only print what each line mentions (nothing downloaded)
// Library: $FACELESS_PROPS, else E:/Youtube/Claude/tools/props when it exists, else ~/.faceless-shorts/props.
// Names whose id starts with '@' (mug, phone, donut...) are built in code (src/core/props.js) and need no download.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '..');
const { CATALOG, BY_NAME, propsIn, ROOM_PROPS } = await import(pathToFileURL(path.join(ROOT, 'src/core/propcat.js')).href);
const LIB = process.env.FACELESS_PROPS || (fs.existsSync('E:/Youtube/Claude/tools') ? 'E:/Youtube/Claude/tools/props' : path.join(os.homedir(), '.faceless-shorts', 'props'));
const API = 'https://api.polyhaven.com', UA = { 'User-Agent': 'faceless-shorts-props/1.0' };
const have = (ph) => fs.existsSync(path.join(LIB, ph, `${ph}_1k.gltf`));

function link() {                                   // props/ in the project → the library (a junction on Windows)
  const p = path.join(ROOT, 'props');
  fs.mkdirSync(LIB, { recursive: true });
  try { if (fs.realpathSync(p) === fs.realpathSync(LIB)) return; console.log(`props/ exists and is not the library (${LIB}); leaving it`); return; } catch { /* missing */ }
  fs.symlinkSync(LIB, p, process.platform === 'win32' ? 'junction' : 'dir'); console.log(`linked props/ → ${LIB}`);
}

async function get(url, to) {
  for (let k = 0; k < 3; k++) {
    try {
      const r = await fetch(url, { headers: UA }); if (!r.ok) throw new Error(`${r.status} ${url}`);
      const b = Buffer.from(await r.arrayBuffer()); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to + '.part', b); fs.renameSync(to + '.part', to); return b.length;
    } catch (e) { if (k === 2) throw e; await new Promise((r) => setTimeout(r, 1500)); }
  }
}

async function fetchOne(ph) {
  if (ph.startsWith('@') || have(ph)) return 0;
  const files = await (await fetch(`${API}/files/${ph}`, { headers: UA })).json(), g = files?.gltf?.['1k']?.gltf;
  if (!g) throw new Error(`${ph}: no 1k glTF on Poly Haven`);
  const dir = path.join(LIB, ph); let n = 0;
  for (const [rel, f] of Object.entries(g.include || {})) n += await get(f.url, path.join(dir, rel));
  n += await get(g.url, path.join(dir, `${ph}_1k.gltf`));           // the .gltf last: its presence means "complete"
  return n;
}

function fromScript() {
  const s = JSON.parse(fs.readFileSync(path.join(ROOT, 'script.json'), 'utf8')), want = new Set(), hints = [];
  for (const [name, set] of Object.entries(s.stage || {})) { for (const p of set.props || []) want.add(p.name); for (const n of ROOM_PROPS[name] || []) want.add(n); }
  (s.lines || []).forEach((l, i) => {
    for (const b of l.act || []) if (b.hold) want.add(b.hold);
    const m = propsIn(l.text || ''); if (m.length) hints.push(`  line ${i}: ${m.join(', ')}   "${l.text}"`);
  });
  return { want: [...want], hints };
}

const args = process.argv.slice(2);
if (args.includes('--list')) {
  for (const c of CATALOG) console.log(`${have(c.ph) || c.ph.startsWith('@') ? '✓' : ' '} ${c.name.padEnd(18)} ${c.ph.padEnd(30)} ${c.words.join(' ')}`);
  console.log(`library: ${LIB}`); process.exit(0);
}
let names = args.filter((a) => !a.startsWith('--'));
if (args.includes('--all')) names = CATALOG.map((c) => c.name);
if (args.includes('--script') || args.includes('--suggest')) {
  const { want, hints } = fromScript();
  if (hints.length) console.log('the narration mentions (add the ones you want to a set\'s "props" or a "hold" beat):\n' + hints.join('\n'));
  if (args.includes('--suggest')) process.exit(0);
  names.push(...want);
}
if (!names.length) { console.log('nothing to fetch (see the usage at the top of tools/props_fetch.mjs)'); link(); process.exit(0); }
link();
const todo = [...new Set(names)].map((n) => BY_NAME[n] || (/^[a-z0-9_]+$/i.test(n) ? { name: n, ph: n } : null));
let bytes = 0, bad = 0, i = 0;
async function worker() {
  while (i < todo.length) {
    const c = todo[i++]; if (!c) continue;
    try { const n = await fetchOne(c.ph); bytes += n; if (n) console.log(`  ${c.name} (${(n / 1e6).toFixed(1)} MB)`); }
    catch (e) { bad++; console.log(`  ✗ ${c.name}: ${e.message}`); }
  }
}
await Promise.all([worker(), worker(), worker(), worker()]);
console.log(`${todo.length - bad} props ready in ${LIB}${bytes ? ` (${(bytes / 1e6).toFixed(0)} MB downloaded)` : ''}${bad ? `, ${bad} failed` : ''}`);
process.exit(bad ? 1 : 0);
