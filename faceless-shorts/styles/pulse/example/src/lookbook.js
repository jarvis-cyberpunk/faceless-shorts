// Wardrobe lookbook sheet: every look built by tools/mh_lookbook.mjs, in a neutral studio.
//   node tools/capture.mjs page lookbook.html ../wardrobe-women.jpg          QS='?g=m' … ../wardrobe-men.jpg
// Layout: full-body lineup (look name + pieces) · hairstyle close-ups · shoe close-ups · colour palettes.
import * as THREE from 'three';
import { makeEngine, lightRig } from './core/engine.js';
import { MHActor } from './core/mhactor.js';
import { Director } from './core/actions.js';
import { PALETTES, WARDROBE } from './core/wardrobe.js';

try {
  const Q = new URLSearchParams(location.search), g = Q.get('g') || 'f';
  const book = (await (await fetch('lookbook/lookbook.json')).json())[g].filter((l) => !Q.get('n') || l.name <= `${g}${Q.get('n').padStart(2, '0')}`);
  await document.fonts.load('800 40px Inter'); await document.fonts.load('900 40px Inter'); await document.fonts.load('500 20px Plex');
  const GL = document.getElementById('gl'), cv = document.getElementById('cv'), B = cv.getContext('2d');
  const E = makeEngine(GL, { w: 1080, h: 1920 });
  // studio: warm grey sweep, soft key / fill / rim
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.35; scene.background = new THREE.Color('#E6E2DA');
  const sweep = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: '#E6E2DA', roughness: 0.95 })); sweep.rotation.x = -Math.PI / 2; sweep.receiveShadow = true; scene.add(sweep);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), new THREE.MeshStandardMaterial({ color: '#DCD7CE', roughness: 0.95 })); back.position.set(0, 10, -3); scene.add(back);
  lightRig(scene, { key: '#FFF4E8', keyI: 2.6, keyPos: [-2.2, 3.6, 3.4], rimCol: '#DDE8FF', rimI: 1.6, sky: '#FFFFFF', ground: '#B9AE9E', hemiI: 1.0, shadowBox: 2, target: [0, 0.9, 0] });
  const fill = new THREE.DirectionalLight('#F2F4F8', 0.8); fill.position.set(3, 2, 4); scene.add(fill);
  const look = { aperture: 0, bloom: 0.04, vignette: 0 }, cam = new THREE.PerspectiveCamera(20, 1080 / 1920, 0.05, 100);

  // layout
  const W = 3840, n = book.length, cols = n <= 24 ? 12 : 14, rows = Math.ceil(n / cols), cw = W / cols, bodyH = 760, labH = 92;
  const hc = 20, hcell = W / hc, hrows = Math.ceil(n / hc), headH = hcell, footH = Math.round(hcell * 0.62), smallLab = 48;
  const top = 150, yHeads = top + rows * (bodyH + labH) + 70, yFeet = yHeads + 50 + hrows * (headH + smallLab), yPal = yFeet + 50 + hrows * (footH + smallLab);
  cv.height = yPal + 230;
  B.fillStyle = '#0E1C22'; B.fillRect(0, 0, W, cv.height);
  B.fillStyle = '#F2F0EA'; B.font = '900 64px Inter'; B.fillText(g === 'f' ? 'WARDROBE · WOMEN' : 'WARDROBE · MEN', 48, 86);
  B.fillStyle = '#FFB547'; B.font = '800 26px Inter'; B.fillText(`${n} looks · use the look name as "outfit", or name single pieces (dress / top / bottom / suit / shoes / hat / glasses) in script.json cast`, 50, 128);
  const section = (y, t) => { B.fillStyle = '#FFB547'; B.font = '900 30px Inter'; B.fillText(t, 48, y - 14); };
  const wrap = (text, x, y, w, lh, maxLines) => { const words = text.split(' '); let line = '', k = 0; for (const wd of words) { const t = line ? line + ' ' + wd : wd; if (B.measureText(t).width > w && line) { B.fillText(line, x, y + k * lh); line = wd; if (++k >= maxLines) return; } else line = t; } if (line) B.fillText(line, x, y + k * lh); };
  const shoeSet = new Set(Object.values(WARDROBE[g].shoes).flat().map((x) => x.asset));
  // natural hair colours (the raw hair textures run pink/orange); darker shades for darker skin
  const HAIR = ['#1C1512', '#2E1F17', '#4A2E1E', '#6B3F22', '#3A2418', '#8C6A45', '#B89058', '#D9B97A', '#5A3A28', '#24180F'], DARK = ['#1C1512', '#24180F', '#2E1F17', '#3A2418', '#4A2E1E'];

  section(yHeads, 'HAIRSTYLES'); section(yFeet, 'SHOES & SANDALS'); section(yPal, 'COLOUR PALETTES  (palette: "name" → tints the top / trousers)  ·  hair colour: "hairColor": "#hex" (the code under each hairstyle)');
  for (const [i, L] of book.entries()) {
    if (!L.spec.hairTint) L.spec.hairTint = /african/.test(L.spec.skin) ? DARK[i % DARK.length] : HAIR[(i * 3) % HAIR.length];
    let a; try { a = await MHActor.load(`lookbook/${L.name}.glb`, L.spec); } catch (e) { console.error('missing', L.name); continue; }
    scene.add(a.group); const d = new Director(a, { x: 0, z: 0, ry: 0 }, { seed: i + 1 }); d.do(0, 'idle', { face: 'neutral' }); d._plan(); d.update(0.6);
    a.group.updateMatrixWorld(true);
    // full body
    const c = i % cols, r = Math.floor(i / cols), x = c * cw, y = top + r * (bodyH + labH);
    cam.fov = 21; cam.position.set(0, 0.95, 6.6); cam.lookAt(0, 0.9, 0); cam.updateProjectionMatrix(); E.render(scene, cam, look);
    const sh = 1920 * 0.93, sw = sh * (cw - 8) / bodyH; B.drawImage(GL, (1080 - sw) / 2, (1920 - sh) / 2, sw, sh, x + 4, y, cw - 8, bodyH);
    B.fillStyle = '#F2F0EA'; B.font = '900 24px Inter'; B.fillText((L.title ? L.title.replace(/^./, (s) => s.toUpperCase()) : `Look ${i + 1}`), x + 10, y + bodyH + 28);
    B.fillStyle = '#AFC3C6'; B.font = '500 17px Plex'; wrap(L.items.join(' · '), x + 10, y + bodyH + 52, cw - 20, 20, 2);
    // head
    const hx = (i % hc) * hcell, hy = yHeads + Math.floor(i / hc) * (headH + smallLab), h = a.at(a.head); h.y += 0.06;
    cam.fov = 22; cam.position.set(h.x + 0.25, h.y + 0.03, h.z + 1.3); cam.lookAt(h.x, h.y - 0.02, h.z); cam.updateProjectionMatrix(); E.render(scene, cam, look);
    B.drawImage(GL, 0, (1920 - 1080) / 2, 1080, 1080, hx + 3, hy, hcell - 6, headH - 6);
    B.fillStyle = '#F2F0EA'; B.font = '800 17px Inter'; B.fillText(L.hair, hx + 8, hy + headH + 16); B.fillStyle = L.spec.hairTint; B.fillRect(hx + 8, hy + headH + 23, 16, 14); B.fillStyle = '#AFC3C6'; B.font = '500 15px Plex'; B.fillText(L.spec.hairTint, hx + 30, hy + headH + 36);
    // feet
    const fy = yFeet + Math.floor(i / hc) * (footH + smallLab);
    cam.fov = 22; cam.position.set(0.22, 0.38, 1.95); cam.lookAt(0, 0.07, 0.02); cam.updateProjectionMatrix(); E.render(scene, cam, look);
    const fh = 1080 * (footH / hcell); B.drawImage(GL, 0, (1920 - fh) / 2, 1080, fh, hx + 3, fy, hcell - 6, footH - 6);
    const shoe = L.items[L.spec.clothes.findIndex((s) => shoeSet.has(s))] || '';
    B.fillStyle = '#F2F0EA'; B.font = '800 17px Inter'; B.fillText(shoe, hx + 8, fy + footH + 16);
    scene.remove(a.group); a.group.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); for (const m of [].concat(o.material)) { for (const k of ['map', 'normalMap', 'roughnessMap']) m[k]?.dispose(); m.dispose(); } } });
  }
  // palettes
  const pn = Object.entries(PALETTES), pw = W / pn.length;
  pn.forEach(([name, cols3], i) => {
    const x = i * pw + 20; cols3.forEach((c, k) => { B.fillStyle = c; B.fillRect(x + k * ((pw - 40) / 3), yPal + 10, (pw - 40) / 3 - 6, 110); });
    B.fillStyle = '#F2F0EA'; B.font = '900 26px Inter'; B.fillText(name, x, yPal + 160); B.fillStyle = '#AFC3C6'; B.font = '500 16px Plex'; B.fillText(cols3.join(' '), x, yPal + 186);
  });
  window.SHEET_READY = true;
} catch (e) { window.SHEET_ERROR = String(e && e.stack || e); console.error(e); }
