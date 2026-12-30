// Fences along the lines of OpenStreetMap; every kind was read off a 360 photo of that side (tools/fences.py). Heights are judged from the photos, good to about 0.2 m.
import * as T from 'three';
import LINES from './fences.json'; import { all } from './streets/index.js';
import { road, path, bld, track, parking, addObstacle, HOUSEFENCE } from './geo.js';
import { bankY } from './bank.js'; import { height } from './terrain.js';
// h top, n colour of posts, e distance between posts, w post width; p upright: width, gap, colour; b level boards: height, gap, colour; s solid: colour; g wire: colour; r rails: heights; f footing: height, colour
const K = {
  ovi: { h: 1.5, n: '#1f6a4c', e: 2.5, w: .07, p: [.02, .11, '#2a7c5a'], r: [.48, 1.38], f: [.35, '#6f6a60'] }, // the kindergarten railing of Váci Mihály tér, on a low dark concrete plinth
  net: { h: 1.3, n: '#7d857e', e: 2.6, w: .05, g: '#8b938c' }, rail: { h: 1.25, n: '#a9a79f', e: 2.6, w: .1, g: '#9aa09c', r: [1.2] }, greennet: { h: 1.4, n: '#1f5138', e: 2.5, w: .05, g: '#2c6246' }, blacknet: { h: 1.6, n: '#4a4a46', e: 2.4, w: .05, s: '#23272a' }, basenet: { h: 1.5, n: '#8d9290', e: 2.4, w: .05, g: '#7f8784', f: [.3, '#a7a49b'] },
  greenslat: { h: 1.7, n: '#1b4a35', e: 2.4, w: .06, p: [.1, .035, '#1d5139'], r: [.35, 1.4] }, stake: { h: 1.35, n: '#3d2a20', e: 2.2, w: .08, p: [.09, .07, '#4a3226'], r: [.35, 1.05] }, bars: { h: 1.35, n: '#23262a', e: 2.4, w: .06, p: [.02, .1, '#23262a'], r: [.15, 1.3] }, brownbars: { h: 1.4, n: '#4b2f27', e: 2.4, w: .08, p: [.04, .1, '#53342a'], r: [.15, 1.35] },
  basebars: { h: 1.6, n: '#23262a', e: 2.4, w: .06, p: [.02, .1, '#23262a'], r: [.55, 1.5], f: [.45, '#a39d90'] }, stonebars: { h: 1.6, n: '#a08f74', e: 3, w: .4, p: [.02, .1, '#24282a'], r: [.45, 1.45], f: [.35, '#a08f74'] }, stonestake: { h: 1.6, n: '#a3937c', e: 3, w: .4, p: [.08, .06, '#3b332d'], r: [.65, 1.35], f: [.5, '#c9c3b6'] },
  whitebars: { h: 1.4, n: '#d9d9d4', e: 2.4, w: .08, p: [.03, .09, '#dededa'], r: [.4, 1.35], f: [.3, '#bdb8ac'] }, whitestake: { h: 1.45, n: '#d6d3ca', e: 3, w: .32, p: [.07, .05, '#26282a'], r: [.6, 1.25], f: [.45, '#d6d3ca'] }, blackstake: { h: 1.45, n: '#c9c6bd', e: 3, w: .3, p: [.07, .05, '#26282a'], r: [.45, 1.2], f: [.3, '#aaa69b'] },
  oldwood: { h: 1.5, n: '#5b4c33', e: 2.4, w: .09, p: [.13, .03, '#6f5c3c'], r: [.4, 1.2] }, redwood: { h: 1.7, n: '#8a4632', e: 2.8, w: .2, p: [.13, .02, '#7a4b2e'], r: [.6, 1.4], f: [.35, '#94452f'] }, redpicket: { h: 1.6, n: '#a03a30', e: 2.8, w: .32, p: [.12, .025, '#6b2a20'], r: [.6, 1.3], f: [.35, '#8f3b30'] },
  board: { h: 1.5, n: '#ddd5c6', e: 2.6, w: .3, b: [.11, .025, '#8e4a30'], f: [.3, '#d5ccbb'] }, panel: { h: 1.6, n: '#b5745c', e: 2.8, w: .32, p: [.12, .015, '#ecebe6'], f: [.45, '#b5745c'] }, white: { h: 1.9, n: '#e4e2da', e: 3, w: .24, s: '#e9e7e0' }, lattice: { h: 1.6, n: '#e6e4dd', e: 2.5, w: .14, c: [.2, '#e9e7e0'] },
};
export const laid = [];   // [kind, x, z, angle, length] of every panel, for tests/physical.mjs
export function createFences(scene, inB) {
  const box = [], net = {}, add = (x, y, z, a, sx, sy, sz, c) => box.push([x, y, z, a, sx, sy, sz, c]);
  // nofences [x, z, x, z, r] of a street file: the map's fence lines it builds itself, with their gates
  const NO = all('nofences'), own = (x, z) => NO.some(([ax, az, bx, bz, r]) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - ax - dx * t, z - az - dz * t) < r; });
  for (const [mapped, [kind, ...v]] of [...LINES.map(l => [1, l]), ...[...HOUSEFENCE, ...all('fences')].map(l => [0, l])]) { const k = K[kind];
    for (let i = 2; i < v.length; i += 2) {
      const ax = v[i - 2], az = v[i - 1], dx = v[i] - ax, dz = v[i + 1] - az, L = Math.hypot(dx, dz); if (L < .3) continue; const n = Math.max(1, Math.round(L / k.e)), l = L / n, a = Math.atan2(-dz, dx), ux = dx / L, uz = dz / L; let last = -2;
      for (let j = 0; j < n; j++) {
        const t = (j + .5) * l, x = ax + ux * t, z = az + uz * t; let bad = !inB(x, z); for (const e of [-.5, 0, .5]) { const X = x + ux * l * e, Z = z + uz * l * e; if (road(X, Z) < .15 || path(X, Z) < .1 || bld(X, Z) < 0 || track(X, Z) < 1.7 || parking(X, Z) < -.3) bad = true; } if (bad || mapped && own(x, z)) continue;   // open where a road, a path or a house crosses the line
        const y = bankY(x, z, height(x, z)), post = q => add(ax + ux * q, y, az + uz * q, a, k.w, k.h + (k.w > .15 ? .1 : .04), k.w, k.n); if (last !== j - 1) post(j * l); post((j + 1) * l); last = j; laid.push([kind, x, z, a, l]); addObstacle(x, z, .8, 'fence');
        const f = k.f ? k.f[0] : 0; if (f) add(x, y - .1, z, a, l, f + .1, .2, k.f[1]);
        if (k.s) add(x, y + f, z, a, l, k.h - f, k.w > .15 ? .14 : .03, k.s); for (const r of k.r || []) add(x, y + r, z, a, l, .04, .04, (k.p || [0, 0, k.n])[2]);
        if (k.p) { const [w, g, c] = k.p, m = Math.max(1, Math.round(l / (w + g))); for (let q = 0; q < m; q++) { const s = j * l + (q + .5) * l / m; add(ax + ux * s, y + f + .05, az + uz * s, a, w, k.h - f - .05, w < .05 ? w : .025, c); } }
        if (k.b) { const [w, g, c] = k.b; for (let q = f + .05; q + w <= k.h; q += w + g) add(x, y + q, z, a, l, w, .03, c); }
        if (k.c) { const [w, c] = k.c, m = Math.round(l / w); for (let q = 0; q < m; q++) for (let e = 0; e * w < k.h - .01; e++) if ((q + e) % 2) { const s = j * l + (q + .5) * l / m; add(ax + ux * s, y + e * w, az + uz * s, a, l / m, w, .1, c); } add(x, y + k.h - .06, z, a, l, .06, .12, c); }
        if (k.g) (net[k.g] ||= []).push([x, y + f, z, a, l, k.h - f]);
      } } }
  const o = new T.Object3D(), c = new T.Color(), M = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1).translate(0, .5, 0), new T.MeshStandardMaterial({ roughness: .85 }), box.length);
  // the height of the ground comes from the shader; y holds only what the railway bank adds
  const put = (m, i, x, y, z, a, sx, sy, sz) => { o.position.set(x, y, z); o.rotation.set(0, a, 0); o.scale.set(sx, sy, sz); o.updateMatrix(); m.setMatrixAt(i, o.matrix); };
  box.forEach(([x, y, z, a, sx, sy, sz, h], i) => { put(M, i, x, y, z, a, sx, sy, sz); M.setColorAt(i, c.set(h)); }); M.castShadow = true; M.receiveShadow = true; M.computeBoundingSphere(); scene.add(M);
  for (const [col, L] of Object.entries(net)) { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'); g.strokeStyle = col; g.lineWidth = 3; for (let i = -4; i < 9; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32 + 128, 128); g.moveTo(i * 32 + 128, 0); g.lineTo(i * 32, 128); g.stroke(); } const t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(5, 3); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    const m = new T.InstancedMesh(new T.PlaneGeometry(1, 1).translate(0, .5, 0), new T.MeshStandardMaterial({ map: t, alphaTest: .3, side: T.DoubleSide, roughness: .9 }), L.length); L.forEach(([x, y, z, a, l, h], i) => put(m, i, x, y, z, a, l, h, 1)); m.computeBoundingSphere(); scene.add(m); }
}
