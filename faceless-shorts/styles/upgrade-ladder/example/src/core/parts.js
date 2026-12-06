// Close-up mechanisms, built big (they float in the studio for macro shots).
//   ratchetHub()  the freewheel: an outer ring with saw teeth inside, an inner body with two pawls.
//                 .set(outerDeg, innerDeg) turns them; the pawls ride up the teeth and drop (click) when the ring overruns.
import * as THREE from 'three';
import { mat, metal, PAL } from './studio.js';

export function ratchetHub(N = 18) {
  const g = new THREE.Group(), step = Math.PI * 2 / N;
  const sh = new THREE.Shape(); sh.absarc(0, 0, 0.5, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  for (let i = 0; i < N; i++) { const a = i * step; const p = (r, aa) => [Math.cos(aa) * r, Math.sin(aa) * r];
    const A = p(0.42, a), B = p(0.355, a + step * 0.82); i ? hole.lineTo(...A) : hole.moveTo(...A); hole.lineTo(...B); hole.lineTo(...p(0.42, a + step * 0.83)); }
  hole.closePath(); sh.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.14, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2, curveSegments: 48 }); geo.translate(0, 0, -0.07);
  const outer = new THREE.Group(), ring = new THREE.Mesh(geo, metal('#B9C1C9', 0.3)); outer.add(ring); g.add(outer);
  const back = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.02, 64), metal('#7C858E', 0.4)); back.rotation.x = Math.PI / 2; back.position.z = -0.08; outer.add(back);
  const inner = new THREE.Group(); g.add(inner);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.13, 48), metal('#5D646C', 0.35)); body.rotation.x = Math.PI / 2; inner.add(body);
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.3, 24), metal(PAL.chrome, 0.25)); axle.rotation.x = Math.PI / 2; inner.add(axle);
  const pawls = [];
  for (const a0 of [Math.PI * 0.5, Math.PI * 1.5]) {
    const piv = new THREE.Group(); piv.position.set(Math.cos(a0) * 0.27, Math.sin(a0) * 0.27, 0); piv.rotation.z = a0; inner.add(piv);
    const pw = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.15, 0.1), mat('#E0A24A', { roughness: 0.4, metalness: 0.3 })); pw.position.set(0, 0, 0); 
    const arm = new THREE.Group(); arm.add(pw); pw.position.set(0.0, 0.07, 0); piv.add(arm); pawls.push(arm);
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.12, 12), metal(PAL.chrome, 0.25)); pin.rotation.x = Math.PI / 2; piv.add(pin);
  }
  g.traverse((c) => { if (c.isMesh) c.castShadow = c.receiveShadow = true; });
  const D = THREE.MathUtils.degToRad;
  return {
    group: g, outer, inner, pawls, step,
    /** angles in degrees (positive = forward). The pawl lifts as the ring overruns it and snaps back at each tooth. */
    set(outerDeg, innerDeg) {
      outer.rotation.z = -D(outerDeg); inner.rotation.z = -D(innerDeg);
      const rel = D(outerDeg - innerDeg), u = ((rel % step) + step) % step / step;   // 0..1 across one tooth
      const lift = rel > 0.01 ? u : 0;
      pawls.forEach((p) => (p.rotation.z = -0.55 - lift * 0.35));
      return Math.floor(rel / step);   // tooth count (for click cues)
    },
  };
}
