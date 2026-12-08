// Stage: the cast acts the narration. script.json says where everyone stands and what they do ON which spoken word:
//   "stage": { "apartment": { "hero": { "at": [0.1, -0.62], "ry": 0 }, "sis": { "at": [-1.42, -1.22], "ry": 20, "do": "sit" } } },
//   "lines": [ { "text": "...", "act": [ { "who": "friend", "do": "give", "on": "water" },
//                                        { "who": "hero", "do": "shake", "on": "completely", "after": 0.1, "dur": 0.9 },
//                                        { "who": "hero", "do": "faint", "on": "survive", "dur": 3 } ] } ]
// beat keys: who (role), do (an action from actions.js ACTIONS), on (a word of that line) or at ("start" | "end" | seconds into
//   the line), after (seconds, added), set (default: the first set in "stage"), plus any Director option: dur, to, ry, faceTo,
//   face, look, lookAt, head, side, blend, y (lift onto a bed / stool), place: [x, z, ry] (jump cut), talk: [fromWord, toWord] (lip flap, no move needed).
//   lookAt / faceTo may name a role: it aims at where that person is at that moment.
//   hold: "mug" puts that prop (props.js catalogue) in the right hand from this beat on; "hold": "" empties it; "hand": "L" for the left.
// set props: "stage": { "kitchen": { "props": [ { "name": "kettle", "at": [0.4, 0.92, -1.1], "ry": 30, "h": 0.25 } ], "hero": {...} } }
//   at = [x, y, z] (y = the surface it stands on) or [x, z]; h / w resize it. They are placed once, when the stage is built.
// dialogue: a line with "who" moves that person's mouth while it's spoken ("talk": false to keep it shut).
// faces: a beat with "face" and no "do" changes only the expression ({ "who": "hero", "face": "smug", "on": "word", "dur": 1.5 }),
//   over whatever the body is doing; "lookAt" with no "do" is a glance (head + eyes), and can go with a face.
// two people: "with": "friend" on handshake, highFive, fistBump, embrace, pat, whisper, push, slap, handOver, argue (or any move: they
//   then face each other). The one who starts steps in to the right distance; the partner's answer (shake back, take, stumble,
//   recoil, listen) is added for you ("back": false to leave it out). handOver passes what the right hand holds to them.
//   "to": "friend" on walk / run / tiptoe stops "gap" metres (default 0.8) short of that person.
// slapstick: slip, trip, bump, doubleTake, jumpScare, flail, panic, getUp. Impacts land in stage.hits ([{ t, set, who, sfx, shake }]):
//   in shots.js add  for (const c of ST.sounds) cue(c.t, c.type, c)  (impacts + the sounds people make: laugh, sob, gasp, oof,
//   scream… in their own voice, from data/vocals/) and call ST.shake(cam, set, t) just before rendering.
// In a shot: stage.show('apartment', t) poses everyone for film time t and puts them in that set's scene.
import * as THREE from 'three';
import { Director, PAIRS, CONTACT, contactPoint } from './actions.js';
import { L, Le, Wd } from './timing.js';
import { place, handProp } from './props.js';

export function buildStage(script, cast, sets) {
  const marks = script.stage || {}, setNames = Object.keys(marks), dirs = {}, key = (set, who) => `${set}:${who}`;
  for (const set of setNames) for (const p of marks[set].props || []) {
    if (!sets[set]) continue;
    const at = p.at.length === 2 ? [p.at[0], 0, p.at[1]] : p.at; place(sets[set].scene, p.name, at, p.ry || 0, { h: p.h, w: p.w });
  }
  const holds = {};                                   // set:who → [{ t, k, obj }] in time order
  for (const set of setNames) for (const [who, m] of Object.entries(marks[set])) {
    if (who === 'props') continue;
    if (!cast[who]) throw new Error(`stage: no cast member "${who}"`);
    const d = new Director(cast[who], { x: m.at[0], z: m.at[1], ry: m.ry || 0 }, { seed: setNames.indexOf(set) * 7 + Object.keys(cast).indexOf(who) * 3.1 + 0.7 });
    d.do(0, m.do || 'idle', { ...(m.opts || {}) }); dirs[key(set, who)] = d;
  }
  const byRole = [], passes = [];                    // options that name a role: resolved once every beat is placed
  (script.lines || []).forEach((line, i) => {
    // dialogue: the speaker's mouth moves on their own line (in the set they're in: "set" on the line, else their first mark)
    if (line.who && line.talk !== false) { const set = line.set || setNames.find((n) => dirs[key(n, line.who)]); dirs[key(set, line.who)]?.talk(L(i), Le(i)); }
    for (const b of line.act || []) {
      const set = b.set || setNames[0], d = dirs[key(set, b.who)];
      if (!d) throw new Error(`line ${i}: "${b.who}" has no mark in stage.${set}`);
      const t = (b.on ? Wd(b.on, i) : b.at === 'end' ? Le(i) : typeof b.at === 'number' ? L(i) + b.at : L(i)) + (b.after || 0);
      const { who, do: act, on, at, after, set: _s, talk, hold, hand, with: partner, back, ...opts } = b;
      if (hold !== undefined) (holds[key(set, who)] ||= []).push({ t, k: hand || 'R', obj: hold ? handProp(hold) : null });
      if (partner) {
        if (!dirs[key(set, partner)]) throw new Error(`line ${i}: "${partner}" (with) has no mark in stage.${set}`);
        opts.faceTo = partner; opts.partner = partner; if (PAIRS[act]) opts.meet = partner;
        const pr = PAIRS[act];
        if (pr?.back && back !== false) { const po = { faceTo: who, partner: who }; dirs[key(set, partner)].do(t + (pr.after || 0), pr.back, po); byRole.push([po, 'faceTo', set, t]); }
        if (act === 'handOver') passes.push({ set, from: who, to: partner, t: t + 0.7 });
      }
      if (act) { d.do(t, act, opts); for (const k of ['lookAt', 'faceTo', 'meet', 'to']) if (typeof opts[k] === 'string') byRole.push([opts, k, set, t, who]); }
      else if (opts.face || opts.lookAt) { const fo = { dur: opts.dur, blend: opts.blend, lookAt: opts.lookAt }; d.face(t, opts.face, fo); if (typeof fo.lookAt === 'string') byRole.push([fo, 'lookAt', set, t]); }
      if (talk) d.talk(Wd(talk[0], i), talk[1] ? Wd(talk[1], i, 'e') : Le(i));
    }
  });
  // where a role stands at time t (the planned position, before any pose offsets)
  const where = (set, who, t) => {
    const d = dirs[key(set, who)]; if (!d) throw new Error(`stage: "${who}" is not in ${set}`);
    let it = d.items[0]; for (const x of d.items) if (x.t <= t) it = x;
    if (it.to) return t >= it.t + it.dur ? it.to : it.from;
    return it.end && t >= it.t + 0.6 ? it.end : it.from;            // after a step in / a stumble
  };
  for (const [opts, k, set, t, who] of byRole) {
    const [x, z] = where(set, opts[k], t);
    if (k === 'to') { const [fx, fz] = where(set, who, t - 0.001), dx = x - fx, dz = z - fz, dd = Math.hypot(dx, dz) || 1, g = Math.min(opts.gap ?? 0.8, dd); opts.to = [x - (dx / dd) * g, z - (dz / dd) * g]; opts.faceTo ??= [x, z]; }
    else opts[k] = k === 'lookAt' ? [x, 1.45, z] : [x, z];
  }
  Object.values(dirs).forEach((d) => d._plan());
  // handOver: what the giver's right hand holds moves to the taker's right hand
  for (const p of passes) {
    const g = holds[key(p.set, p.from)] || []; let obj = null; for (const h of g) if (h.t <= p.t && h.k === 'R') obj = h.obj;
    if (!obj) continue;
    g.push({ t: p.t, k: 'R', obj: null }); holds[key(p.set, p.from)] = g;
    (holds[key(p.set, p.to)] ||= []).push({ t: p.t, k: 'R', obj });
  }
  for (const hs of Object.values(holds)) hs.sort((a, b) => a.t - b.t);
  const hits = [];
  for (const [k, d] of Object.entries(dirs)) { const [set, who] = k.split(':'); for (const h of d.hits()) hits.push({ ...h, set, who }); }
  hits.sort((a, b) => a.t - b.t);
  // the sounds people make (laugh, sob, gasp, oof…), in their own voice; not while they're speaking a line themselves
  const spoken = (script.lines || []).map((l, i) => [l.who, L(i) - 0.15, Le(i) + 0.1]).filter((x) => x[0]);
  const vocals = [];
  for (const [k, d] of Object.entries(dirs)) { const [set, who] = k.split(':');
    for (const v of d.vocals()) { const busy = spoken.find(([w, a, b]) => w === who && v.t < b && v.t + 0.25 > a); if (busy) continue;
      const nextLine = spoken.filter(([w, a]) => w === who && a > v.t).map((x) => x[1])[0] ?? Infinity;
      vocals.push({ ...v, set, who, dur: Math.max(0.2, Math.min(v.dur, nextLine - v.t - 0.05)), file: `data/vocals/${who}-${v.kind}.wav` }); } }
  vocals.sort((a, b) => a.t - b.t);
  /** every sound the acting makes, as mix.py cues: impacts + vocals. In shots.js:  for (const c of ST.sounds) cue(c.t, c.type, c) */
  const sounds = [...hits.map((h) => ({ t: h.t, type: h.sfx, gain: h.sfx === 'thud' ? 1 : 0.8 })), ...vocals.map((v) => ({ t: v.t, type: 'vocal', file: v.file, dur: +v.dur.toFixed(2), who: v.who, kind: v.kind }))].sort((a, b) => a.t - b.t);
  return {
    dirs, cast, where, hits, vocals, sounds,
    /** camera shake from the impacts in this set (call after the shot has placed and aimed the camera, before rendering) */
    shake(cam, set, t, amount = 1) {
      let k = 0; for (const h of hits) if (h.set === set && h.shake && t >= h.t && t < h.t + 0.45) k = Math.max(k, h.shake * Math.pow(1 - (t - h.t) / 0.45, 2));
      if (k <= 0) return 0; k *= amount;
      cam.position.x += 0.035 * k * Math.sin(t * 91); cam.position.y += 0.03 * k * Math.sin(t * 77 + 1); cam.rotation.z += 0.018 * k * Math.sin(t * 63 + 2);
      return k;
    },
    /** pose every cast member that has a mark in this set for time t, and move them into that set's scene */
    show(set, t) {
      const scene = sets[set].scene;
      for (const [who, a] of Object.entries(cast)) {
        const d = dirs[key(set, who)];
        if (!d) { a.group.visible = false; continue; }
        if (a.group.parent !== scene) scene.add(a.group);
        a.group.visible = true;
        const hs = holds[key(set, who)];
        if (hs) {                                      // what each hand holds now (a prop from an earlier beat stays)
          const now = {}; for (const h of hs) if (h.t <= t) now[h.k] = h.obj;
          const mine = (o) => { for (let x = o.parent; x; x = x.parent) if (x === a.group) return true; return false; };   // (a passed prop is in someone else's hand)
          for (const h of hs) if (h.obj && mine(h.obj) && !Object.values(now).includes(h.obj)) h.obj.parent.remove(h.obj);
          for (const [k, obj] of Object.entries(now)) if (obj && !mine(obj)) a.hold(k, obj, 'grip');
        }
        d.update(t);
      }
      // contact: once everyone is posed, hands reach the partner (handshake, hug, pat, slap, push, hand over)
      for (const [who, a] of Object.entries(cast)) {
        const d = dirs[key(set, who)]; if (!d?.ik || !a.reachTo) continue;
        const spec = CONTACT[d.ik.name], other = spec.self ? a : cast[d.ik.partner]; if (!other || !other.arm || !a.mouthLocal) continue;
        a.reachTo(['L', 'R'].filter((k) => spec[k] && d.ik[k] > 0.001).map((k) => ({ k, w: d.ik[k], p: contactPoint(spec[k], k, a, other, THREE.Vector3) })));
      }
    },
    /** world position just above a cast member's head joint (for cameras and tags) */
    head: (who, dy = 0.08) => { const a = cast[who], p = a.at(a.head); p.y += dy; return p; },
  };
}
