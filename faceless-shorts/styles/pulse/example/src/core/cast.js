// Casting: every video gets its own people. Write the cast in script.json and build it with makeCast():
//   "cast": { "seed": 7, "roles": { "hero": { "gender": "f", "age": "adult", "top": "sweater" },
//                                     "friend": { "gender": "m", "age": "elder" }, "doctor": { "role": "doctor" } } }
// Anything not given is picked from the seed. makeCast keeps a cast clearly different from each other: no two people
// share a top colour family or the same garment + pattern, and skin / hair vary. Change the seed per video so even
// unspecified casts differ. Any Actor spec field can be set directly too (top: { type, color, color2, pattern }, lips, earrings…).
// roles: doctor · nurse · athlete · worker · chef · office · student
import { Actor } from './actor.js';
import * as THREE from 'three';

export const SKINS = ['#F2CDB0', '#E8B796', '#D9A07A', '#C68E6B', '#A9714E', '#8D5A3B', '#6E4330', '#4E2F22'];
export const HAIR_COLS = ['#16100C', '#2B1D14', '#4A3020', '#7A4E2A', '#A8743E', '#D2AE6E', '#8C8C8C', '#D9D6CF', '#6B2A1A'];
export const EYES = ['#2A1C12', '#3B2A1E', '#4E7A94', '#5C7A4A', '#6B4A2A'];
export const CLOTH = ['#2F8F83', '#E0B04A', '#C9573F', '#3A4A6B', '#7C5BA6', '#D8704A', '#4C8BC9', '#5E9A50', '#B8365A', '#F2F0EA', '#2A2D33', '#8E6E4E', '#E27D9B', '#8A2E3B', '#C9C2B0', '#4E5E3A'];
export const BOTTOMS = ['#2D2F3A', '#3A4A6B', '#5A4A3A', '#2A2D33', '#6E7B8B', '#C9B79A', '#1F3A5C', '#4A4E3A'];
export const SHOES = ['#EDEDED', '#2A2A2E', '#8A5A3A', '#C9573F', '#3A4A6B', '#E0B04A'];
const LIPS = ['#B4545C', '#A8464E', '#C0626A', '#9A4A52', '#B86A6A'];

const HAIR_M = ['short', 'quiff', 'buzz', 'curly', 'short', 'bald'], HAIR_F = ['long', 'long', 'ponytail', 'bob', 'bun', 'curly'];
const HAIR_KID_M = ['short', 'curly', 'quiff', 'buzz'], HAIR_KID_F = ['long', 'ponytail', 'bob', 'curly'];
const TOPS_M = ['tee', 'shirt', 'hoodie', 'jacket', 'sweater', 'long', 'tee', 'shirt'], TOPS_F = ['tee', 'dress', 'sweater', 'shirt', 'jacket', 'long', 'tank', 'hoodie'];

function rng(seed) { let x = (seed * 2654435761) % 4294967296 || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }
const pick = (r, a) => a[Math.floor(r() * a.length) % a.length];
/** perceptual-ish colour distance (0 same … ~1.7 far): hue matters most, so two blues count as "the same" */
function colDist(a, b) {
  const A = {}, B = {}; new THREE.Color(a).getHSL(A); new THREE.Color(b).getHSL(B);
  const dh = Math.min(Math.abs(A.h - B.h), 1 - Math.abs(A.h - B.h)) * 2 * Math.min(A.s, B.s) * 2;
  return Math.hypot(dh, (A.l - B.l) * 1.6, (A.s - B.s) * 0.6);
}
const pickFar = (r, list, used, min = 0.38) => { const ok = list.filter((c) => used.every((u) => colDist(c, u) > min)); return pick(r, ok.length ? ok : list); };

/** one person from a role description (gender m/f, age kid/adult/elder, role, or any Actor spec field). used = { tops: [], looks: [] } */
export function castSpec(desc = {}, seed = 1, used = { tops: [], looks: [] }) {
  const r = rng(seed), g = desc.gender || (r() < 0.5 ? 'm' : 'f'), age = desc.age || 'adult', fem = g === 'f' ? 1 : 0, kid = age === 'kid';
  const hairStyle = desc.hair?.style || (kid ? pick(r, fem ? HAIR_KID_F : HAIR_KID_M) : age === 'elder' ? pick(r, fem ? ['bun', 'bob', 'curly'] : ['short', 'bald', 'short', 'curly']) : pick(r, fem ? HAIR_F : HAIR_M));
  let hairCol = desc.hair?.color || pick(r, HAIR_COLS.slice(0, 6)); if (age === 'elder' && !desc.hair?.color) hairCol = pick(r, ['#8C8C8C', '#D9D6CF', '#B5B2AC']);
  let topType = typeof desc.top === 'string' ? desc.top : desc.top?.type;
  if (!topType) { const opts = (fem ? TOPS_F : TOPS_M).filter((t) => !(kid && t === 'jacket')); topType = pick(r, opts.filter((t) => !used.looks.includes(t)).length ? opts.filter((t) => !used.looks.includes(t)) : opts); }
  let topCol = desc.top?.color || pickFar(r, CLOTH, used.tops), top2 = desc.top?.color2 || pickFar(r, CLOTH, [topCol], 0.5);
  let pattern = desc.top?.pattern || (['shirt', 'dress', 'tee'].includes(topType) && r() < 0.45 ? (topType === 'shirt' ? pick(r, ['plaid', 'plaid', 'stripes']) : pick(r, ['stripes', 'plaid'])) : 'solid');
  let botType = typeof desc.bottom === 'string' ? desc.bottom : desc.bottom?.type || (r() < 0.2 ? 'shorts' : fem && r() < 0.35 ? 'skirt' : 'pants');
  let botCol = desc.bottom?.color || pickFar(r, BOTTOMS, [topCol], 0.25);
  let cap = desc.cap ?? (['short', 'buzz', 'bald', 'quiff'].includes(hairStyle) && r() < 0.2 ? pickFar(r, CLOTH, [topCol]) : null);
  const role = desc.role;
  if (role === 'doctor') { topType = 'coat'; topCol = '#F4F6F6'; top2 = pick(r, ['#5BA3B5', '#3A4A6B', '#7FB7A4']); botType = 'pants'; botCol = top2; pattern = 'solid'; }
  if (role === 'nurse') { topType = 'tee'; topCol = top2 = pick(r, ['#5BA3B5', '#7FB7A4', '#3E7F9E']); botType = 'pants'; botCol = topCol; pattern = 'solid'; }
  if (role === 'athlete') { topType = pick(r, ['tank', 'tee']); botType = 'shorts'; pattern = 'solid'; }
  if (role === 'worker') { topType = 'jacket'; topCol = pick(r, ['#E0B04A', '#D8704A']); top2 = '#2A2D33'; cap = cap ?? '#E0B04A'; }
  if (role === 'chef') { topType = 'shirt'; topCol = '#F4F2EC'; top2 = '#F4F2EC'; pattern = 'solid'; botCol = '#2A2D33'; botType = 'pants'; cap = null; }
  if (role === 'office') { topType = 'shirt'; topCol = desc.top?.color || pick(r, ['#F2F0EA', '#BFD3E6', '#E6D3D8']); pattern = 'solid'; botType = fem && r() < 0.5 ? 'skirt' : 'pants'; botCol = pick(r, ['#2A2D33', '#3A4A6B', '#4A4E3A']); }
  if (role === 'student') { topType = pick(r, ['hoodie', 'tee', 'sweater']); }
  const build = desc.build ?? (kid ? 0.2 : fem ? Math.round(r() * 35) / 100 : Math.round(r() * 60) / 100);
  const spec = {
    skin: desc.skin || pick(r, SKINS), eyes: desc.eyes || pick(r, EYES), hair: { style: hairStyle, color: hairCol },
    beard: desc.beard ?? (!fem && !kid && r() < 0.3), fem,
    top: { type: topType, color: topCol, color2: top2, pattern }, bottom: { type: botType, color: botCol }, shoes: desc.shoes || pick(r, SHOES),
    build, age,
    height: desc.height || (kid ? 1.2 + r() * 0.2 : fem ? 1.6 + r() * 0.1 : 1.72 + r() * 0.14) * (age === 'elder' ? 0.97 : 1),
    glasses: desc.glasses ?? (r() < (age === 'elder' ? 0.6 : 0.2)), cap,
    lips: desc.lips || (fem ? pick(r, LIPS) : null), earrings: desc.earrings ?? (fem && !kid && r() < 0.55),
    role,
  };
  return { ...spec, ...Object.fromEntries(Object.entries(desc).filter(([k]) => ['skin', 'eyes', 'fem', 'build', 'height', 'shoes'].includes(k))) };
}

/** script.json "cast" → { role: Actor } (actors not yet added to any scene) */
export function makeCast(cast = {}) {
  const seed = cast.seed ?? 1, out = {}, used = { tops: [], looks: [], faces: new Set() };
  Object.entries(cast.roles || { hero: {} }).forEach(([role, desc], i) => {
    let spec, k = 0;
    do { spec = castSpec(desc, seed * 97 + i * 13 + k * 7919, used); k++; } while (used.faces.has(spec.skin + spec.hair.style + spec.hair.color) && k < 20);
    used.faces.add(spec.skin + spec.hair.style + spec.hair.color); used.tops.push(spec.top.color); used.looks.push(spec.top.type);
    out[role] = new Actor(spec);
  });
  return out;
}
