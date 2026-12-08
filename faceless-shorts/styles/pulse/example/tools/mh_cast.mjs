// Build a video's realistic cast: script.json "cast" → MakeHuman people → assets/people/<role>.glb (+ cast.json, credits.json)
//   node tools/mh_cast.mjs [script.json]            (BLENDER=/path/to/blender.exe to override the default location)
// Needs Blender 4.2+ with the MPFB2 extension and the MakeHuman asset packs installed (see STYLE.md → "Realistic cast").
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { makeMHCast } from '../src/core/mhcast.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const script = JSON.parse(fs.readFileSync(path.resolve(ROOT, process.argv[2] || 'script.json'), 'utf8'));
if (!script.cast) { console.error('script.json has no "cast" (see src/core/mhcast.js for the format)'); process.exit(1); }
const people = makeMHCast(script.cast);
const outDir = path.join(ROOT, 'assets', 'people'); fs.mkdirSync(outDir, { recursive: true });
for (const f of fs.readdirSync(outDir)) if (f.endsWith('.glb') && !people.some((p) => p.name + '.glb' === f)) fs.rmSync(path.join(outDir, f));   // drop people from an older cast
const castDir = path.join(ROOT, 'cast'); fs.mkdirSync(castDir, { recursive: true });
const specFile = path.join(castDir, 'build.json');
fs.writeFileSync(specFile, JSON.stringify({ people: people.map(({ runtime, ...p }) => p) }, null, 1));
fs.writeFileSync(path.join(outDir, 'cast.json'), JSON.stringify(Object.fromEntries(people.map((p) => [p.name, { ...p.runtime, clothes: p.clothes, hair: p.hair, skin: p.skin }])), null, 1));
const BLENDER = process.env.BLENDER || 'E:/Youtube/Claude/tools/blender-4.5.17-windows-x64/blender.exe';
for (const p of people) console.log(`${p.name.padEnd(10)} ${p.runtime.gender} ${p.runtime.age.padEnd(6)} ${p.skin.padEnd(26)} hair ${p.hair.padEnd(26)} ${p.clothes.join(' + ')}`);
const r = spawnSync(BLENDER, ['-b', '--python', path.join(ROOT, 'tools', 'mh_build.py'), '--', specFile, outDir], { encoding: 'utf8', maxBuffer: 1 << 28 });
const out = (r.stdout || '') + (r.stderr || '');
for (const line of out.split('\n')) if (/EXPORTED|MH_BUILD_DONE|Traceback|Error|asset not found|face units/.test(line)) console.log(line.trim());
if (!/MH_BUILD_DONE/.test(out)) { console.error('build failed'); process.exit(1); }
