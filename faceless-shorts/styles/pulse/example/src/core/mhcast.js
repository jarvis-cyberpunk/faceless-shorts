// Realistic casting: script.json "cast" roles → MakeHuman person specs for tools/mh_build.py (runs in node and the browser).
//   "cast": { "seed": 7, "roles": { "hero": { "gender": "f" }, "grandpa": { "gender": "m", "age": "elder" }, "kid": { "age": "kid" },
//                                    "doc": { "role": "doctor" } } }
// role desc keys: gender m|f, age kid|teen|adult|middle|elder, build 0..1 (slim → heavy), height 0..1, race african|asian|caucasian|mixed,
//   as (another role's name: the same person in a different outfit; that role must be listed first),
//   hair (asset name), top / bottom (asset names), tint { top: '#hex', bottom: '#hex' }, role doctor|office|worker|athlete|chef.
// makeMHCast keeps a cast clearly different: no repeated top, hair, skin family or tint colour. Change the seed per video.
// Every asset named here is from the MakeHuman asset packs (CC0, or CC-BY: credits.json lists authors to credit).
// Wardrobe keys (see wardrobe.js + the lookbook sheets): outfit (OUTFITS name), palette, dress, suit, shoes, hat, glasses.
//   e.g. { "gender": "f", "outfit": "gym" }  or  { "gender": "m", "suit": "male_elegantsuit01", "shoes": "mindfront_shoes_oxford_male" }
import { dress } from './wardrobe.js';

export const MH = {
  topsF: ['punkduck_v_neck_top', 'toigo_basic_tucked_t-shirt', 'elvs_ruffle_sleeve_peasant_blouse_1', 'toigo_fisherman_sweater', 'punkduck_retro_top', 'mindfront_tank_top_01', 'joepal_crude_t-shirt_female', 'toigo_turtleneck_halter_top', 'toigo_camisole_top'],
  bottomsF: ['punkduck_female_tight_jeans', 'mindfront_female_trousers_1', 'toigo_wool_pants', 'elvs_jeans_straight_leg', 'elvs_jeans_bootcut', 'punkduck_female_short_jeans'],
  topsM: ['namuhekam_male_polo_shirt', 'toigo_basic_tucked_t-shirt', 'elvs_crude_t-shirt_male', 'toigo_fisherman_sweater', 'elvs_male_tankshirt1', 'drednicolson_short-tail_camo_tee', 'punkduck_sleeveless_shirt'],
  bottomsM: ['punkduck_male_classic_jeans', 'mindfront_male_trousers_1', 'mindfront_male_trousers_2', 'elvs_male_trouser', 'cortu_cargo_pants', 'elvs_male_trouser_short_1', 'cortu_jeans_shorts'],
  elderTopsM: ['namuhekam_male_polo_shirt', 'toigo_fisherman_sweater', 'toigo_basic_tucked_t-shirt'], elderTopsF: ['toigo_fisherman_sweater', 'elvs_ruffle_sleeve_peasant_blouse_1', 'toigo_basic_tucked_t-shirt'],
  elderBottomsM: ['mindfront_male_trousers_1', 'mindfront_male_trousers_2', 'elvs_male_trouser'], elderBottomsF: ['mindfront_female_trousers_1', 'toigo_wool_pants'],
  kidTops: ['toigo_basic_tucked_t-shirt', 'elvs_crude_t-shirt_male', 'drednicolson_short-tail_camo_tee', 'joepal_crude_t-shirt_female'],
  shoes: ['shoes01', 'shoes02', 'shoes03', 'shoes04', 'shoes05', 'shoes06'],
  hairF: ['long01', 'ponytail01', 'bob01', 'bob02', 'braid01', 'elvs_wavy_bob', 'toigo_blunt_bob_with_bangs', 'elvs_hazel_hair', 'elvs_lara_hair', 'o4saken_long01', 'o4saken_curly01', 'elvs_inverted_curly_bob'],
  hairM: ['short01', 'short02', 'short03', 'short04', 'elvs_maxwell_hair', 'cortu_short_messy_hair'],
  hairAfro: ['afro01', 'elvs_micky_afro'],
  browsF: ['eyebrow010', 'eyebrow011', 'eyebrow012', 'eyebrow009', 'eyebrow006'], browsM: ['eyebrow001', 'eyebrow002', 'eyebrow003', 'eyebrow004', 'eyebrow005', 'eyebrow007', 'eyebrow008'],
  eyes: ['brown', 'brown', 'brownlight', 'blue', 'bluegreen', 'deepblue', 'green', 'grey', 'lightblue'],
  // light-coloured garments that take a colour tint well (texture × tint)
  tintable: ['punkduck_v_neck_top', 'toigo_basic_tucked_t-shirt', 'namuhekam_male_polo_shirt', 'elvs_crude_t-shirt_male', 'joepal_crude_t-shirt_female', 'toigo_fisherman_sweater', 'mindfront_tank_top_01', 'elvs_male_tankshirt1', 'punkduck_sleeveless_shirt', 'toigo_camisole_top', 'toigo_turtleneck_halter_top', 'elvs_ruffle_sleeve_peasant_blouse_1', 'toigo_wool_pants', 'mindfront_male_trousers_1', 'mindfront_female_trousers_1', 'elvs_male_trouser'],
  tints: ['#C9573F', '#2F8F83', '#E0B04A', '#3A5A8B', '#7C5BA6', '#5E9A50', '#B8365A', '#D8704A', '#4C8BC9', '#8A2E3B', '#E27D9B', '#4E5E3A', '#F2F0EA'],
  roles: {
    office: { m: ['male_elegantsuit01'], f: ['female_elegantsuit01'] },
    worker: { m: ['male_worksuit01'], f: ['male_worksuit01'] },
    athlete: { m: ['elvs_male_athletic_tank1', 'elvs_male_trouser_short_1'], f: ['female_sportsuit01'] },
  },
};

function rng(seed) { let x = (Math.floor(seed * 2654435761) % 4294967296) || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }
const pick = (r, a) => a[Math.floor(r() * a.length) % a.length];
const pickNew = (r, a, used) => { const f = a.filter((x) => !used.has(x)); return pick(r, f.length ? f : a); };
const AGE = { kid: [0.16, 0.22], teen: [0.3, 0.36], adult: [0.42, 0.56], middle: [0.62, 0.7], elder: [0.84, 0.94] };
const skinFor = (race, age, g) => `${age === 'elder' ? 'old' : age === 'middle' ? 'middleage' : 'young'}_${race}_${g === 'f' ? 'female' : 'male'}`;

/** one person: role name + description → mh_build person spec (+ the runtime info MHActor needs) */
export function mhSpec(name, desc = {}, seed = 1, used = { tops: new Set(), hair: new Set(), tints: new Set(), races: [] }) {
  const r = rng(seed), g = desc.gender || (r() < 0.5 ? 'm' : 'f'), age = desc.age || 'adult', f = g === 'f';
  const races = ['caucasian', 'african', 'asian'];
  const race = desc.race && desc.race !== 'mixed' ? desc.race : pick(r, races.filter((x) => used.races.filter((y) => y === x).length < 2));
  const mix = { caucasian: 0.08, african: 0.08, asian: 0.08 }; mix[race] = 0.84;
  const [a0, a1] = AGE[age] || AGE.adult, build = desc.build ?? (age === 'kid' ? 0.4 : r() * 0.7);
  const phenotype = {
    gender: f ? 0 : 1, age: a0 + r() * (a1 - a0), muscle: 0.35 + r() * 0.3, weight: 0.3 + build * 0.5,
    height: desc.height ?? (0.38 + r() * 0.24), proportions: 0.55 + r() * 0.3, cupsize: f ? 0.4 + r() * 0.3 : 0.5, firmness: 0.5, race: mix,
  };
  const hair = desc.hair || (desc.outfit && dress(desc, g).hair) || (race === 'african' && r() < 0.4 ? pickNew(r, f ? MH.hairAfro : ['afro01', 'elvs_braided_rows'], used.hair) : pickNew(r, f ? MH.hairF : MH.hairM, used.hair));
  let clothes = [];
  const role = MH.roles[desc.role];
  if (role) clothes = [...role[g]];
  else {
    const old = age === 'elder' || age === 'middle', kid = age === 'kid';
    const tops = old ? (f ? MH.elderTopsF : MH.elderTopsM) : kid ? MH.kidTops : f ? MH.topsF : MH.topsM;
    const bottoms = old ? (f ? MH.elderBottomsF : MH.elderBottomsM) : f ? MH.bottomsF : MH.bottomsM;
    const top = desc.top || pickNew(r, tops, used.tops);
    const bottom = desc.bottom || pick(r, bottoms);
    clothes = [top, bottom];
  }
  let tint = {};
  const W = ['outfit', 'dress', 'suit', 'shoes', 'hat', 'glasses'].some((k) => desc[k]) ? dress(desc, g) : null;
  if (W) {                                                     // wardrobe: an outfit or named pieces
    clothes = W.clothes; tint = W.tint;
    if (!clothes.some((c) => /shoe|boot|sneaker|sandal|flat|oxford|strap|flip|bootie/.test(c))) clothes.push(pick(r, MH.shoes));
    if (!Object.keys(tint).length && clothes[0] && MH.tintable.includes(clothes[0])) { const t = pickNew(r, MH.tints, used.tints); tint[clothes[0]] = t; used.tints.add(t); }
  } else {
    clothes.push(pick(r, MH.shoes));
    for (const c of clothes) if (MH.tintable.includes(c) && !tint.done) { const t = desc.tint?.top || pickNew(r, MH.tints, used.tints); tint[c] = t; used.tints.add(t); tint.done = 1; }
    delete tint.done;
    if (desc.tint?.bottom) tint[clothes[1]] = desc.tint.bottom;
  }
  used.tops.add(clothes[0]); used.hair.add(hair); used.races.push(race);
  return {
    name, phenotype, skin: skinFor(race, age, g), hair: desc.hair === 'none' ? '' : hair,
    eyebrows: pick(r, f ? MH.browsF : MH.browsM), eyelashes: f ? pick(r, ['eyelashes02', 'eyelashes03']) : 'eyelashes01', eyes: race === 'caucasian' ? pick(r, MH.eyes) : pick(r, ['brown', 'brown', 'brownlight']),
    clothes,
    runtime: { age, gender: g, tint, hairTint: age === 'elder' ? pick(r, ['#BDBDBD', '#D8D6D0', '#9E9E9E']) : desc.hairColor || null },
  };
}

/** script.json "cast" → [person spec] (feed to mh_build.py as { people: [...] }) */
export function makeMHCast(cast = {}) {
  const seed = cast.seed ?? 1, used = { tops: new Set(), hair: new Set(), tints: new Set(), races: [] };
  const built = {};
  return Object.entries(cast.roles || { hero: {} }).map(([name, desc], i) => {
    const base = desc.as && built[desc.as];
    if (desc.as && !base) throw new Error(`cast: "${name}" is "as": "${desc.as}", but that role must come first`);
    // same person, another outfit: copy the body, face, skin and hair from the base role; only the clothes change
    const d = base ? { ...desc, gender: base.runtime.gender, age: base.runtime.age, hair: desc.hair || base.hair || 'none', hairColor: desc.hairColor || base.runtime.hairTint } : desc;
    const p = mhSpec(name, d, seed * 131 + i * 17 + 3, used);
    if (base) Object.assign(p, { phenotype: base.phenotype, skin: base.skin, eyebrows: base.eyebrows, eyelashes: base.eyelashes, eyes: base.eyes }, { runtime: { ...p.runtime, hairTint: base.runtime.hairTint } });
    built[name] = p; return p;
  });
}
