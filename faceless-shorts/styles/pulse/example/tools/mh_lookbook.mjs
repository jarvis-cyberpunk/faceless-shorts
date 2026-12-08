// Build the wardrobe lookbook models: one MakeHuman person per look (outfit + hairstyle + shoes), women and men.
//   node tools/mh_lookbook.mjs [f|m] [--only 3,7]     → <LOOKBOOK>/<f|m>NN.glb + lookbook.json   (skips models already built)
// LOOKBOOK defaults to E:/Youtube/Claude/tools/makehuman/lookbook (big files: kept out of the plugin). The example links
// it as ./lookbook (a junction, git-ignored) so lookbook.html can load the models; then:
//   node tools/capture.mjs page lookbook.html ../wardrobe-women.jpg    QS='?g=m' … ../wardrobe-men.jpg
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { mhSpec } from '../src/core/mhcast.js';
import { WARDROBE, OUTFITS } from '../src/core/wardrobe.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = process.env.LOOKBOOK || 'E:/Youtube/Claude/tools/makehuman/lookbook';
const BLENDER = process.env.BLENDER || 'E:/Youtube/Claude/tools/blender-4.5.17-windows-x64/blender.exe';
fs.mkdirSync(OUT, { recursive: true });

// [title, desc]: an outfit name, or pieces (top/bottom/dress/suit/shoes/hat/glasses/extra), + hair, race, age
const F = [
  ['Casual', { outfit: 'casual', hair: 'long01' }], ['Tee + jeans', { outfit: 'tee', hair: 'ponytail01' }], ['Office', { outfit: 'office', hair: 'bob02' }],
  ['Smart', { outfit: 'smart', hair: 'elvs_wavy_bob' }], ['Gym', { outfit: 'gym', hair: 'elvs_braid_bun' }], ['Workout', { outfit: 'workout', hair: 'braid01' }],
  ['Summer', { outfit: 'summer', hair: 'elvs_hazel_hair' }], ['Sundress', { outfit: 'sundress', hair: 'o4saken_curly01' }], ['Beach', { outfit: 'beach', hair: 'elvs_island_princess_hair' }],
  ['Skirt', { outfit: 'skirt', hair: 'elvs_katherine_hair' }], ['Winter', { outfit: 'winter', hair: 'o4saken_long01' }], ['Night out', { outfit: 'night', hair: 'elvs_that_80s_babe_hair' }],
  ['Formal', { outfit: 'formal', hair: 'elvs_50s_updo' }], ['Home', { outfit: 'home', hair: 'elvs_reverse_french_braid_bun' }], ['Doctor / nurse', { outfit: 'doctor', hair: 'elvs_short_daisy_hair' }],
  ['Elder', { outfit: 'elder', hair: 'bob01', age: 'elder' }],
  ['', { dress: 'toigo_halter_dress_midi', shoes: 'toigo_ballet_flats_with_flowers', hair: 'afro01', race: 'african' }],
  ['', { dress: 'toigo_keyhole_neck_dress', shoes: 'toigo_stiletto_booties', hair: 'toigo_blunt_bob_with_bangs' }],
  ['', { dress: 'toigo_dress_with_tiered_skirt', shoes: 'elvs_flatshoe_buckle_1', hair: 'elvs_daisy_hair' }],
  ['', { dress: 'elvs_simple_60s_dress', shoes: 'elvs_flatshoe_plain1', hair: 'toigo_curled_under_bob' }],
  ['', { dress: 'elvs_halter_dress_long', shoes: 'elvs_flatshoe_gemmed1', hair: 'elvs_lady_hippy_hair' }],
  ['', { dress: 'elvs_fashion_stylized_qipoa', shoes: 'toigo_flats', hair: 'o4saken_chinesebob01', race: 'asian' }],
  ['', { dress: 'mindfront_kimono', shoes: 'toigo_ballet_flats', hair: 'toigo_inverted_bob', race: 'asian' }],
  ['', { suit: 'female_casualsuit01', shoes: 'punkduck_female_half-boots', hair: 'elvs_micky_afro', race: 'african' }],
  ['', { suit: 'female_casualsuit02', shoes: 'mindfront_shoes_biker_boots_female', hair: 'elvs_inverted_curly_bob' }],
  ['', { top: 'toigo_camisole_top', bottom: 'toigo_long_full_skirt', shoes: 'punkduck_riding_boots', hair: 'elvs_adrienne_hair', tint: { top: '#E27D9B' } }],
  ['', { top: 'punkduck_spaghetti_strap_tank_top', bottom: 'toigo_tiered_mini_skirt', shoes: 'madmanny_tight_leather_boots', hair: 'elvs_ashley_may_hair' }],
  ['', { top: 'toigo_keyhole_tank_top', bottom: 'mindfront_female_trousers_1', shoes: 'toigo_ankle_boots_female', glasses: 'spamrakuen_sagerfrogs_glasses_01', hair: 'elvs_lara_hair', tint: { bottom: '#3A4A6B' } }],
  ['', { top: 'punkduck_retro_top', bottom: 'toigo_skirt_with_lace_ruffle', shoes: 'punkduck_female_knee_boots', hat: 'aethelraed_unraed_cloche_hat', hair: 'cortu_straight_bangs' }],
  ['', { top: 'elvs_ladies_tank1', bottom: 'toigo_harem_pants', shoes: 'punkduck_cycling_shoes', hair: 'elvs_braided_rows', race: 'african' }],
  ['', { top: 'toigo_bodice-style_top', bottom: 'punkduck_female_tight_jeans', shoes: 'toigo_ballet_flats_with_bows', hair: 'culturalibre_hair_11' }],
  ['', { dress: 'elvs_halter_dress_mini', shoes: 'elvs_caesar_sandals1', hair: 'culturalibre_hair_13' }],
  ['', { dress: 'toigo_halter_dress_with_fluted_skirt', shoes: 'shoes01', hair: 'culturalibre_hair_14' }],
  ['', { dress: 'toigo_strapless_ruffle_top_dress', shoes: 'shoes02', hair: 'culturalibre_hair_17' }],
  ['', { dress: 'toigo_cut_out_dress', shoes: 'shoes03', hair: 'culturalibre_hair_18' }],
  ['', { dress: 'toigo_bodice_dress_with_lace_ruffle_skirt', shoes: 'shoes04', hair: 'toigo_blunt_bob' }],
  ['', { dress: 'elvs_simple_fashion_dress_2', shoes: 'shoes05', hair: 'elvs_wavy_bob' }],
  ['', { top: 'punkduck_sleeveless_crop_top', bottom: 'punkduck_female_short_jeans', shoes: 'shoes06', glasses: 'toigo_round_glasses_leopard', hair: 'ponytail01' }],
  ['', { top: 'punkduck_tube_top', bottom: 'elvs_sarong_cover_up', shoes: 'elvs_male_flip_flop_sandals1', hair: 'long01' }],
  ['Cooking', { top: 'toigo_basic_tucked_t-shirt', bottom: 'elvs_jeans_straight_leg', extra: ['elvs_ladies_apron'], shoes: 'toigo_flats', hair: 'elvs_hazel_hair', tint: { top: '#F2F0EA' } }],
];
const M = [
  ['Casual', { outfit: 'casual', hair: 'short02' }], ['Tee + cargo', { outfit: 'tee', hair: 'short01' }], ['Office', { outfit: 'office', hair: 'short02', race: 'caucasian' }],
  ['Smart', { outfit: 'smart', hair: 'elvs_maxwell_hair' }], ['Gym', { outfit: 'gym', hair: 'short03' }], ['Summer', { outfit: 'summer', hair: 'cortu_short_messy_hair' }],
  ['Beach', { outfit: 'beach', hair: 'short04' }], ['Winter', { outfit: 'winter', hair: 'elvs_keylth_hair' }], ['Work', { outfit: 'work', hair: 'short04' }],
  ['Street', { outfit: 'street', hair: 'elvs_braided_rows', race: 'african' }], ['Home', { outfit: 'home', hair: 'afro01', race: 'african' }], ['Doctor / nurse', { outfit: 'doctor', hair: 'short03', race: 'asian' }],
  ['Elder', { outfit: 'elder', hair: 'elvs_grump_hair', age: 'elder' }],
  ['', { suit: 'male_casualsuit01', shoes: 'toigo_ankle_boots_male', hair: 'afro01', race: 'african' }],
  ['', { suit: 'male_casualsuit02', shoes: 'punkduck_tennis_shoes', hair: 'short02' }],
  ['', { suit: 'male_casualsuit03', shoes: 'mindfront_shoes_monk_strap_male', hair: 'short01', race: 'asian' }],
  ['', { suit: 'male_casualsuit04', shoes: 'culturalibre_sneakers', hair: 'short03' }],
  ['', { suit: 'male_casualsuit05', shoes: 'punkduck_cycling_shoes', hair: 'short04', race: 'african' }],
  ['', { suit: 'male_casualsuit06', shoes: 'shoes01', hair: 'elvs_maxwell_hair' }],
  ['', { top: 'elvs_male_logo_tshirt1', bottom: 'mindfront_male_trousers_1', shoes: 'shoes02', glasses: 'spamrakuen_tbm_glasses_frames_01', hair: 'elvs_maxwell_hair', tint: { bottom: '#5A4632' } }],
  ['', { top: 'elvs_male_muscle_shirt1', bottom: 'mindfront_male_swimming_trunks_01', shoes: 'shoes03', hair: 'cortu_short_messy_hair' }],
  ['', { top: 'punkduck_sleeveless_shirt', bottom: 'elvs_male_trouser', shoes: 'shoes04', hat: 'fedora_cocked', hair: 'short01', tint: { top: '#F2F0EA', bottom: '#3B3F45' } }],
  ['', { top: 'namuhekam_male_polo_shirt', bottom: 'mindfront_male_swimming_trunks_02', shoes: 'shoes05', glasses: 'spamrakuen_sagerfrogs_glasses_03', hair: 'afro01', race: 'african', tint: { top: '#4C8BC9' } }],
  ['', { top: 'elvs_crude_t-shirt_male', bottom: 'punkduck_male_classic_jeans', shoes: 'shoes06', glasses: 'spamrakuen_sagerfrogs_glasses_04', hair: 'elvs_keylth_hair', tint: { top: '#5E9A50' } }],
];

const label = (g) => { const m = {}; const walk = (v) => { if (Array.isArray(v)) v.forEach(walk); else if (v?.asset) m[v.asset] ??= v.label; else if (v && typeof v === 'object') Object.values(v).forEach(walk); }; walk(WARDROBE[g]); return m; };
const args = process.argv.slice(2), only = args.includes('--only') ? args[args.indexOf('--only') + 1].split(',').map(Number) : null;
const genders = args.filter((a) => a === 'f' || a === 'm'); const want = genders.length ? genders : ['f', 'm'];
const book = fs.existsSync(path.join(OUT, 'lookbook.json')) ? JSON.parse(fs.readFileSync(path.join(OUT, 'lookbook.json'), 'utf8')) : {};
const races = ['african', 'caucasian', 'asian'];
for (const g of want) {
  const L = label(g), list = g === 'f' ? F : M, people = [];
  book[g] = list.map(([title, d], i) => {
    const name = `${g}${String(i + 1).padStart(2, '0')}`;
    const desc = { gender: g, race: d.race || races[i % 3], ...d }; delete desc.extra;
    const used = { tops: new Set(), hair: new Set(), tints: new Set(), races: [] };
    const p = mhSpec(name, desc, 1000 + i * 37 + (g === 'm' ? 500 : 0), used);
    if (d.extra) p.clothes.splice(p.clothes.length - 1, 0, ...d.extra);
    const items = p.clothes.map((c) => L[c] || c);
    if (!only || only.includes(i + 1)) if (!fs.existsSync(path.join(OUT, name + '.glb')) || only) people.push(p);
    return { name, title: title || (d.outfit ? d.outfit : ''), outfit: d.outfit || null, items, hair: L[p.hair] || p.hair, spec: { ...p.runtime, clothes: p.clothes, hair: p.hair, skin: p.skin } };
  });
  fs.writeFileSync(path.join(OUT, 'lookbook.json'), JSON.stringify(book, null, 1));
  console.log(`${g}: ${people.length} to build (${list.length} looks)`);
  for (let k = 0; k < people.length; k += 6) {                 // small batches: a crash loses little, a re-run resumes
    const batch = people.slice(k, k + 6), spec = path.join(OUT, `build_${g}.json`);
    fs.writeFileSync(spec, JSON.stringify({ people: batch.map(({ runtime, ...p }) => p) }, null, 1));
    const t0 = Date.now(), r = spawnSync(BLENDER, ['-b', '--python', path.join(ROOT, 'tools', 'mh_build.py'), '--', spec, OUT], { encoding: 'utf8', maxBuffer: 1 << 28 });
    const out = (r.stdout || '') + (r.stderr || '');
    for (const line of out.split('\n')) if (/EXPORTED|Traceback|Error|asset not found/.test(line)) console.log('  ' + line.trim().slice(0, 160));
    console.log(`  batch ${k / 6 + 1}: ${batch.map((p) => p.name).join(' ')} in ${((Date.now() - t0) / 1000).toFixed(0)} s ${/MH_BUILD_DONE/.test(out) ? 'OK' : 'FAILED'}`);
    // credits.json is per run: merge into one list
    const cf = path.join(OUT, 'credits.json'), all = path.join(OUT, 'credits_all.json');
    if (fs.existsSync(cf)) { const prev = fs.existsSync(all) ? JSON.parse(fs.readFileSync(all, 'utf8')) : []; const m = Object.fromEntries([...prev, ...JSON.parse(fs.readFileSync(cf, 'utf8'))].map((c) => [c.asset, c])); fs.writeFileSync(all, JSON.stringify(Object.values(m), null, 1)); }
  }
}
console.log('LOOKBOOK_DONE');
