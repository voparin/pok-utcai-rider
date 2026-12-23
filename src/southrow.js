// The street side of the six equal houses on the south of Lőpormalom utca, and the bin houses in front of them. All of it read off 360-degree photos (docs/lopormalom-jelentes.md):
// glazed hall door at street level under a small gabled roof on wooden braces, painted plinth with round vents, brown flower boxes beside the stair windows. No steps outside.
import * as T from 'three'; import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { map, addObstacle, BINHOUSES, CLIPPED, southWalk } from './geo.js'; import { height, standalone, LOW } from './terrain.js'; import { gable } from './porches.js'; import { photo } from './photos.js';
export const front = { doors: [], boxes: [], glass: [] };
const box = (w, h, d, x, y, z) => new T.BoxGeometry(w, h, d).translate(x, y, z).toNonIndexed();
const tint = (g, c) => { const k = new T.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; };
const PLINTH = { 59: '#8a9099' }, DOOR = { 61: '#e6e6e2' }, GREEN = '#54785a', BROWN = '#3a241c', GLASS = '#3d4a50';
export function createFronts(scene) {
  const G = [], put = (g, x, y, z, a) => G.push(g.rotateY(a).translate(x, y, z));
  for (const e of front.doors) { const a = Math.atan2(e.nx, e.nz), y = e.b.base + LOW.h, w = DOOR[e.id] || BROWN, L = [];
    L.push(tint(box(2.36, 2.3, .06, 0, 1.15, .05), GLASS)); for (const x of [-1.14, -.42, .3, 1.14]) L.push(tint(box(.1, 2.3, .1, x, 1.15, .08), w)); for (const h of [.06, .52, .98, 1.44, 1.9, 2.26]) L.push(tint(box(2.36, .07, .09, 0, h, .08), w));
    for (const s of [-1, 1]) L.push(tint(box(.09, 2.4, .09, s * 1.32, 1.2, .1), BROWN)); // posts against the wall; the braces come with the roof
    for (const g of [...L, ...gable(2.4, 1.25)]) put(g, e.x, y, e.z, a);
    // plinth on the street side and on the two short returns, down into the falling ground
    const c = PLINTH[e.id] || GREEN, P = e.p, top = 2.76 - LOW.h, wall = (A, B, gap) => { const dx = B[0] - A[0], dz = B[1] - A[1], l = Math.hypot(dx, dz), r = Math.atan2(dz / l, -dx / l), an = Math.atan2(dz, -dx), mx = (A[0] + B[0]) / 2, mz = (A[1] + B[1]) / 2, half = l / 2;
      const at = (u, w1, h0, h1, d, col, geo) => put(tint(geo || box(w1, h1 - h0, d, u, (h0 + h1) / 2, d / 2), col), mx, y, mz, an);
      if (gap) { const u0 = (e.x - mx) * Math.cos(an) - (e.z - mz) * Math.sin(an); for (const s of [-1, 1]) { const i = u0 + s * 1.2, o = s * half; at((i + o) / 2, Math.abs(o - i), -LOW.h, top, .05, c); for (const v of [3.2, 5.6, 8.4]) { const g = new T.CylinderGeometry(.27, .27, .03, 16).rotateX(Math.PI / 2).translate(u0 + s * v, top - .42, .055).toNonIndexed(); at(0, 0, 0, 0, 0, '#2a1a16', g); } } } else at(0, l, -LOW.h, top, .05, c); };
    wall(P[11], P[0], 1); wall(P[0], P[1]); wall(P[10], P[11]); }
  for (const f of front.boxes) { const y = f.y + f.b.base; for (const [g, c] of [[box(.95, .62, .26, 0, .31, 0), '#5a2f22'], [box(1.02, .06, .32, 0, .64, 0), '#472419'], [box(.86, .12, .16, 0, .7, 0), '#3f5a2c']]) put(tint(g, c), f.x, y, f.z, f.r); }
  for (const [x, z, a] of [[264, 201, .5], [262.8, 200.3, .5]]) for (const [g, c] of [[box(1.2, .5, .55, 0, .25, 0), '#a39d90'], [box(1.02, .06, .38, 0, .5, 0), '#4a3a28']]) { put(tint(g, c), x, height(x, z), z, a); addObstacle(x, z, .5, 'stone'); } // two concrete planters at the east mouth (photo 255,207)
  for (const f of front.glass) for (const [g, c] of [[box(1.55, 2.05, .05, 0, 1.02, 0), GLASS], [box(.1, 2.05, .09, -.76, 1.02, 0), BROWN], [box(.1, 2.05, .09, .76, 1.02, 0), BROWN], ...[.04, .66, 1.32, 2.02].map(h => [box(1.6, .08, .09, 0, h, 0), BROWN])]) put(tint(g, c), f.x, f.y + f.b.base, f.z, f.r); // tall stair windows
  // tiled shop roofs on wooden posts along the projecting end of two houses, dark glass fronts under them (photos 210,202; 264,209)
  for (const [i, e] of [[60, 5], [56, 5]]) { const P = map.b[i].p, A = [P[2 * e], P[2 * e + 1]], B = [P[2 * e + 2], P[2 * e + 3]], dx = B[0] - A[0], dz = B[1] - A[1], l = Math.hypot(dx, dz), a = Math.atan2(dz / l, -dx / l), x = (A[0] + B[0]) / 2, z = (A[1] + B[1]) / 2, y = map.b[i].base, w = l / 2 + .25, L = [];
    const v = [[-w, 3.75, .05], [w, 3.75, .05], [w, 2.75, 2], [-w, 2.75, 2]], g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([v[0], v[3], v[2], v[0], v[2], v[1]].flat(), 3)); g.computeVertexNormals(); const k = new T.Color('#9c4a2e'); g.setAttribute('color', new T.Float32BufferAttribute(Array(6).fill([k.r, k.g, k.b]).flat(), 3)); L.push(g);
    for (let r = 1; r < 7; r++) L.push(tint(box(2 * w, .035, .05, 0, 3.78 - r / 7, .05 + 1.95 * r / 7), '#7d3a25')); L.push(tint(box(2 * w, .16, .1, 0, 2.7, 1.95), BROWN));
    for (const u of [-w + .15, 0, w - .15]) { L.push(tint(box(.13, 2.7, .13, u, 1.35, 1.85), BROWN)); addObstacle(x + Math.cos(a) * u + Math.sin(a) * 1.85, z - Math.sin(a) * u + Math.cos(a) * 1.85, .12, 'post'); }
    L.push(tint(box(l - .5, 2.35, .06, 0, 1.25, .04), GLASS)); for (let q = 0; q < 6; q++) L.push(tint(box(.08, 2.35, .1, -l / 2 + .3 + (l - .6) * q / 5, 1.25, .05), BROWN)); L.push(tint(box(l - .5, .3, .1, 0, .2, .05), BROWN));
    for (const q of L) put(q, x, y, z, a); }
  // bin houses: green rendered walls, a brown boarded gate towards the street, low tiled roof with a board gable
  for (const [x, z, c] of BINHOUSES) { const a = Math.atan2(LOW.k, -1) , y = height(x, z), W = 3.5, D = 3.4, E = 1.95, R = 2.62, L = [];
    L.push(tint(box(W, E + .5, D, 0, (E - .5) / 2, 0), c || '#5f8a62'), tint(box(1.62, 1.86, .06, 0, .95, D / 2 + .01), '#2e1c17')); for (const u of [-.79, 0, .79]) L.push(tint(box(.05, 1.86, .09, u, .95, D / 2 + .01), '#20130f')); L.push(tint(box(.05, .12, .1, .12, .95, D / 2 + .03), '#9a9c98'));
    const w = W / 2 + .35, f = D / 2 + .45, q = (p, col) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p.flat(), 3)); g.computeVertexNormals(); const k = new T.Color(col); g.setAttribute('color', new T.Float32BufferAttribute(Array(p.length).fill([k.r, k.g, k.b]).flat(), 3)); return g; }, e = E - .08;
    for (const s of [1, -1]) { L.push(q([[-w, e, s * f], [w, e, s * f], [0, R, s * f]], '#38231b')); L.push(q([[0, R + .05, -f], [s * w, e + .05, -f], [s * w, e + .05, f], [0, R + .05, -f], [s * w, e + .05, f], [0, R + .05, f]], '#7c4a38'), q([[0, R + .05, s * f], [w, e + .05, s * f], [w, e - .06, s * f], [0, R + .05, s * f], [w, e - .06, s * f], [0, R - .06, s * f], [0, R + .05, s * f], [-w, e + .05, s * f], [-w, e - .06, s * f], [0, R + .05, s * f], [-w, e - .06, s * f], [0, R - .06, s * f]], '#5b3226')); for (let i = 1; i < 5; i++) { const t = i / 5; L.push(tint(box(.05, .05, 2 * f, s * w * t, R + .06 - (R - e) * t, 0), '#6b3e2f')); } }
    L.push(tint(box(.16, .1, 2 * f, 0, R + .07, 0), '#6b3e2f'));
    for (const g of L) put(g, x, y, z, a); for (const u of [-.95, .95]) for (const v of [-.9, .9]) addObstacle(x + Math.cos(a) * u + Math.sin(a) * v, z - Math.sin(a) * u + Math.cos(a) * v, .95, 'binhouse'); }
  { // clipped hedges: a dark core and two leaf skins, cut in 1.2 m lengths that follow the ground
    const core = [], skin = []; for (const [a, b, h] of CLIPPED) for (let x = a, n = Math.round((b - a) / 1.2), w = (b - a) / n, i = 0; i < n; i++, x += w) { const m = x + w / 2, z = southWalk(m) + 1.65, y = height(m, z), t = -Math.atan2(southWalk(m + .5) - southWalk(m - .5), 1);
        core.push(tint(box(w + .03, h - .06, .84, 0, h / 2 - .06, 0), '#33481f').rotateY(t).translate(m, y, z)); for (const d of [0, .05]) { const g = new T.BoxGeometry(w + .03, h + d, .9 + 2 * d).toNonIndexed(), P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv; for (let k = 0; k < P.count; k++) U.setXY(k, (Math.abs(N.getX(k)) > .5 ? P.getZ(k) : P.getX(k) + m) / 1.1 + d * 9, (Math.abs(N.getY(k)) > .5 ? P.getZ(k) : P.getY(k)) / 1.1 + d * 5); skin.push(g.rotateY(t).translate(m, y + (h + d) / 2 - .06, z)); }
        for (const u of [-.35, .35]) addObstacle(m + u, z, .5, 'hedge'); }
    const S = new T.Mesh(mergeGeometries(skin), new T.MeshStandardMaterial({ map: photo.leaf_ivy, alphaTest: .12, color: '#e2f0b4', emissive: '#141c08', roughness: .9, side: T.DoubleSide })); S.castShadow = S.receiveShadow = true; scene.add(S); G.push(...core); }
  const M = new T.Mesh(mergeGeometries(G), new T.MeshStandardMaterial({ vertexColors: true, roughness: .85, side: T.DoubleSide })); M.castShadow = M.receiveShadow = true; scene.add(M);
}
