// The 132 kV line Kaszásdűlő-Angyalföld south of the estate. Tower positions: OpenStreetMap (the second one 2.4 m further north, read from two panoramas); shape and height (23 m) measured on two panoramas of tower 10.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { addObstacle, map, road } from './geo.js';
import { box, tint } from './buildings.js';
export const TOWERS = [[-522.9, 257.6], [-393, 278], [-183.8, 295.7], [-21.4, 321.5], [166.9, 351.4], [335.1, 378.5], [552.8, 453.9]];
const H = 23, ARMS = [[19.7, 2.7], [16.4, 3.3], [13.2, 2.7]], half = y => y < 11.5 ? 2.5 - 1.75 * y / 11.5 : .75 - .15 * (y - 11.5) / 11.5;
const bar = (a, b, r = .045) => { const A = new T.Vector3(...a), d = new T.Vector3(...b).sub(A), l = d.length(); return new T.CylinderGeometry(r, r, l, 4, 1, true).translate(0, l / 2, 0).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())).translate(A.x, A.y, A.z); };
function tower() { // arms point along x; the line runs along z
  const g = [], Y = [0, 3.2, 6, 8.4, 10.2, 11.5, 13.2, 14.8, 16.4, 18, 19.7, 21.4, H], C = [[1, 1], [1, -1], [-1, -1], [-1, 1]], at = (c, y) => [c[0] * half(y), y, c[1] * half(y)];
  C.forEach((c, i) => { const d = C[(i + 1) % 4]; for (let k = 1; k < Y.length; k++) { const a = Y[k - 1], b = Y[k]; g.push(bar(at(c, a), at(c, b), .085), bar(at(c, a), at(d, b)), bar(at(d, a), at(c, b)), bar(at(c, b), at(d, b))); } });
  for (const [y, l] of ARMS) for (const s of [-1, 1]) { const w = half(y), tip = [s * (w + l), y, 0]; for (const z of [-1, 1]) g.push(bar([s * w, y, z * w], tip, .06), bar([s * w, y + 1.5, z * w], tip, .05)); g.push(bar([s * w, y, -w], [s * (w + l * .5), y, w * .5]), bar([s * w, y, w], [s * (w + l * .5), y, -w * .5])); }
  const steel = g.map(q => tint(q, '#8f8f86')); for (const c of C) steel.push(tint(box(.9, .75, .9, c[0] * 2.5, .25, c[1] * 2.5), '#b5b0a4')); for (const [y, l] of ARMS) for (const s of [-1, 1]) for (const z of [-1, 1]) steel.push(tint(bar([s * (half(y) + l), y, 0], [s * (half(y) + l), y - .35, z * 1.5], .12), '#4d6a5c')); steel.push(tint(box(1.1, .55, .03, 0, 2.9, 1.95), '#e2a21e'));
  return mergeGeometries(steel.map(q => { q = q.index ? q.toNonIndexed() : q; q.deleteAttribute('uv'); return q; }));
}
export function createPylons(scene) {
  const n = TOWERS.length, dir = TOWERS.map((_, i) => { const a = TOWERS[Math.max(0, i - 1)], b = TOWERS[Math.min(n - 1, i + 1)]; return Math.atan2(b[0] - a[0], b[1] - a[1]); }), m = new T.InstancedMesh(tower(), new T.MeshStandardMaterial({ vertexColors: true, roughness: .7, metalness: .2 }), n), o = new T.Object3D();
  TOWERS.forEach(([x, z], i) => { o.position.set(x, 0, z); o.rotation.y = dir[i]; o.updateMatrix(); m.setMatrixAt(i, o.matrix); for (const a of [-1, 1]) for (const b of [-1, 1]) addObstacle(x + 2.5 * a * Math.cos(dir[i]) + 2.5 * b * Math.sin(dir[i]), z - 2.5 * a * Math.sin(dir[i]) + 2.5 * b * Math.cos(dir[i]), .6, 'post'); }); m.castShadow = true; m.frustumCulled = false; scene.add(m);
  const P = [], N = 18, W = [...ARMS.flatMap(([y, l]) => [[half(y) + l, y - .35], [-half(y) - l, y - .35]]), [0, H]];
  for (let i = 1; i < n; i++) for (const [s, y] of W) { const e = j => { const [x, z] = TOWERS[j]; return [x + s * Math.cos(dir[j]), y, z - s * Math.sin(dir[j])]; }, a = e(i - 1), b = e(i), L = Math.hypot(b[0] - a[0], b[2] - a[2]), sag = L * L * 1.05e-4, p = t => [a[0] + (b[0] - a[0]) * t, y - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; for (let k = 0; k < N; k++) P.push(...p(k / N), ...p((k + 1) / N)); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); const l = new T.LineSegments(g, new T.LineBasicMaterial({ color: '#4a4d50', transparent: true, opacity: .75 })); l.frustumCulled = false; scene.add(l);
}

// The two glass bus shelters the map marks as roofs; the long side open to the road, after panoramas of 2026.
const SHELTERS = [[-418, 255.7, -418, 264, '#23292b'], [-448, 156, -460, 153, '#5d6460']]; // x, z, a point on the road side, frame colour
// Shelters without an outline on the map: OpenStreetMap points, each seen on panoramas (Kadosa utca: no map point, read from three panoramas, about 1 m). x, z, frame colour; they face the nearest road.
const POINTS = [[456, 160, '#7d8486'], [213, -242, '#23292b'], [-519, -125, '#7d8486'], [-102, -285.7, '#23292b']];
export function createShelters(scene) {
  const at = SHELTERS.map(([x, z, rx, rz, c]) => {
    const b = map.b.find(b => b.k === 'roof' && Math.hypot(b.p[0] - x, b.p[1] - z) < 6), [ax, az, bx, bz, cx, cz] = b.p, long = [cx - bx, cz - bz], L = Math.hypot(...long), a = Math.atan2(long[0], long[1]), X = (b.p[0] + b.p[4]) / 2, Z = (b.p[1] + b.p[5]) / 2, n = [Math.cos(a), -Math.sin(a)], side = Math.sign(n[0] * (rx - X) + n[1] * (rz - Z)) || 1; return { X, Z, a, L, n, side, c };
  }).concat(POINTS.map(([X, Z, c]) => { let r = 0, d = 9; for (let a = 0; a < 6.28; a += .05) { const q = road(X + Math.sin(a) * 2, Z + Math.cos(a) * 2); if (q < d) d = q, r = a; } const a = r - Math.PI / 2; return { X, Z, a, L: 4, n: [Math.cos(a), -Math.sin(a)], side: 1, c }; }));
  for (const { X, Z, a, L, n, side, c } of at) {
    const D = .72 * side, g = []; // z along the shelter, +D towards the road
    for (const t of [-.5, -.17, .17, .5]) g.push(tint(box(.09, 2.35, .09, -D, 1.17, t * L), c)); for (const e of [-.5, .5]) g.push(tint(box(1.44, .07, .07, 0, 2.3, e * L), c));
    g.push(tint(box(.07, .07, L, -D, 2.32, 0), c), tint(box(.4, .06, L * .34, -D * .55, .5, 0), '#6d4a34'), tint(box(.12, 1.95, 1.3, -D, 1.15, L * .33), c), tint(box(1.3, 2, .12, D * .05, 1.2, -L * .5), c)); // bench, two poster cases
    g.push(tint(box(.14, 1.7, 1.08, -D, 1.2, L * .33), '#b9c3cb'), tint(box(1.08, 1.75, .14, D * .05, 1.22, -L * .5), '#b9c3cb'));
    const f = new T.Group(), m = new T.Mesh(mergeGeometries(g.map(q => { q = q.index ? q.toNonIndexed() : q; q.deleteAttribute('uv'); return q; })), new T.MeshStandardMaterial({ vertexColors: true, roughness: .5 })), gl = new T.MeshStandardMaterial({ color: '#cfe0dd', transparent: true, opacity: .28, roughness: .1, side: T.DoubleSide, depthWrite: false });
    m.castShadow = true; f.add(m, new T.Mesh(mergeGeometries([box(.02, 1.95, L * .64, -D, 1.2, -L * .17), box(1.3, 1.95, .02, 0, 1.2, L * .5)]), gl), new T.Mesh(box(1.75, .04, L + .3, 0, 2.42, 0), new T.MeshStandardMaterial({ color: '#8fa39d', transparent: true, opacity: .75, roughness: .3 }))); f.position.set(X, 0, Z); f.rotation.y = a; scene.add(f);
    for (const t of [-.45, -.15, .15, .45]) addObstacle(X - n[0] * D + Math.sin(a) * t * L, Z - n[1] * D + Math.cos(a) * t * L, .35, 'post');
  }
}
