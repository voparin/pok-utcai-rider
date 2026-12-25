// Tracks in the snow: every wheel of the vehicle (and runner of the sled) lays a strip behind it while snow lies. In untouched snow on grass and earth
// it is pressed snow in its own shadow; on the walks and the carriageway, already trodden to slush, it is a wet dark rut.
// The strips lie on the ground (the terrain shader lifts them like the ground itself) and stay until the season changes.
import * as T from 'three';
import { surface } from './geo.js';
import { height } from './terrain.js';
import { drawn } from './ground.js';
// the terrain shader lifts a strip by height(); this puts it on the ground mesh as drawn, which over a mound lies well off that
const on = (x, z) => .012 + drawn(x, z) - height(x, z);
import { snow } from './season.js';
import { mobile } from './geo.js';
// wheels in the ride frame (-z forward): x, z, tyre width
const W = {
  car: [[-.78, -1.38, .19], [.78, -1.38, .19], [-.78, 1.13, .2], [.78, 1.13, .2]],
  moto: [[0, -.71, .12], [0, .71, .14]],
  bike: [[0, -.56, .04], [0, .56, .045]],
  scooter: [[0, -.47, .07], [0, .47, .08]],
  sled: [[-.18, .35, .036], [.18, .35, .036]], // the two runners
};
// braking the sled, the heels plough two marks of their own beside the runners
W.heels = [...W.sled, [-.3, -.44, .085], [.3, -.44, .085]];
const SOFT = { grass: [.47, .5, .56, .85], dirt: [.47, .5, .56, .85], path: [.21, .22, .24, .55], road: [.12, .13, .14, .6] };
export function createTracks(scene) {
  const N = mobile ? 3000 : 8000, P = new Float32Array(N * 12), C = new Float32Array(N * 16), I = new Uint32Array(N * 6);
  for (let i = 0; i < N; i++) { const v = i * 4; I.set([v, v + 2, v + 1, v + 1, v + 2, v + 3], i * 6); }
  const geo = new T.BufferGeometry(), pa = new T.BufferAttribute(P, 3), ca = new T.BufferAttribute(C, 4); pa.setUsage(T.DynamicDrawUsage); ca.setUsage(T.DynamicDrawUsage);
  geo.setAttribute('position', pa); geo.setAttribute('color', ca); geo.setAttribute('normal', new T.BufferAttribute(new Float32Array(N * 12).map((_, i) => i % 3 === 1 ? 1 : 0), 3)); geo.setIndex(new T.BufferAttribute(I, 1));
  const mat = new T.MeshStandardMaterial({ vertexColors: true, transparent: true, depthWrite: false, roughness: .55, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  mat.defines = { ...mat.defines, NO_SNOW: '' };
  const mesh = new T.Mesh(geo, mat); mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.visible = false; mesh.name = 'snow tracks'; mesh.userData.cls = 'other'; scene.add(mesh);
  let next = 0, count = 0, mode = null; const last = [];
  const clear = () => { C.fill(0); ca.needsUpdate = true; next = count = 0; last.length = 0; mesh.visible = false; };
  return {
    mesh, clear, get count() { return count; },
    update(bike) {
      if (!snow[0]) { if (count) clear(); return; }
      const w = bike.mode === 'sled' && bike.heel > .5 ? W.heels : W[bike.mode]; if (bike.mode !== mode) { mode = bike.mode; last.length = 0; } if (!w) return; if (last.length > w.length) last.length = w.length;
      const s = Math.sin(bike.a), c = Math.cos(bike.a); let added = false;
      w.forEach(([x, z, width], k) => {
        // ride frame to world: forward is (sin a, cos a), -z of the ride is forward, +x of the ride is to the left of the heading
        const X = bike.x - s * z - c * x, Z = bike.z - c * z + s * x, L = last[k];
        if (!L) { last[k] = [X, Z]; return; }
        const dx = X - L[0], dz = Z - L[1], d = Math.hypot(dx, dz); if (d < .2) return;
        if (d > 3) { last[k] = [X, Z]; return; } // a jump: no strip across
        const nx = -dz / d * width / 2, nz = dx / d * width / 2, col = SOFT[surface((X + L[0]) / 2, (Z + L[1]) / 2)], o = next * 12;
        P.set([L[0] + nx, on(L[0] + nx, L[1] + nz), L[1] + nz, L[0] - nx, on(L[0] - nx, L[1] - nz), L[1] - nz, X + nx, on(X + nx, Z + nz), Z + nz, X - nx, on(X - nx, Z - nz), Z - nz], o);
        for (let j = 0; j < 4; j++) C.set(col, next * 16 + j * 4);
        next = (next + 1) % N; count = Math.min(N, count + 1); last[k] = [X, Z]; added = true;
      });
      if (added) { pa.needsUpdate = ca.needsUpdate = true; mesh.visible = true; }
    },
    reset() { last.length = 0; },
  };
}
