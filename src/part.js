// The Romai part: the Danube bank from the railway bridge to Rozgonyi Piroska utca (docs/naplo.md 61). The land, the roads and what may be entered are in src/part.json (tools/build-part.mjs).
import * as T from 'three';
import PART from './part.json';
import { height, standalone, WATER, PART_LEVEL, shoreDist } from './terrain.js';
import { canvas, tex } from './textures.js';
import { rng, addObstacle } from './geo.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { wind } from './nature.js';

const lin = P => z => { let i = 1; while (i < P.length - 1 && z > P[i][1]) i++; const a = P[i - 1], b = P[i]; return a[0] + (b[0] - a[0]) * Math.max(0, Math.min(1, (z - a[1]) / (b[1] - a[1] || 1))); };
export const shoreX = lin(PART.shore);
// a strip that lies on the ground (the shader lifts it): stations across [x(z), ...], a row every few metres
function ribbon(scene, z0, z1, step, cross, mat, y, tile) {
  const P = [], U = [], I = [], n = cross.length; let rows = 0;
  for (let z = z0; z <= z1 + .1; z += step, rows++) for (const f of cross) { const x = f(z); P.push(x, y, z); U.push(x / tile, z / tile); }
  for (let j = 1; j < rows; j++) for (let i = 1; i < n; i++) { const a = (j - 1) * n + i - 1, b = a + 1, c = a + n, d = c + 1; I.push(a, c, b, b, c, d); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('normal', new T.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(I);
  const m = new T.Mesh(g, mat); m.receiveShadow = true; m.userData.cls = 'ground'; scene.add(m); return m;
}
function grain(base, spots, n, seed, big = 2) {
  const [c, g] = canvas(256), r = rng(seed); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < n; i++) { g.fillStyle = spots[r() * spots.length | 0]; const x = r() * 256, y = r() * 256, s = 1 + r() * r() * big; for (const [X, Y] of [[x, y], [x - 256, y], [x, y - 256]]) g.fillRect(X, Y, s, s); }
  const t = tex(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t;
}
const over = (map, o = {}) => new T.MeshStandardMaterial({ map, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: T.DoubleSide, ...o });

function river(scene, noise) {
  // the beach: pale sand from the foot of the grass bank into the water (photos 742,-339; 765,-598)
  const sand = over(grain('#b5a283', ['#a08d6e', '#c4b394', '#8c7a60', '#cfc1a4'], 2600, 11));
  const at = d => z => shoreX(z) - d; ribbon(scene, -800, 520, 4, [17.5, 14, 10, 7, 4, 2, -2, -8].map(at), sand, .02, 3);
  // water: a level sheet with two drifting ripple fields; the far bank is out of reach of the map
  const u = { tm: wind, nz: { value: noise } };
  const water = new T.MeshStandardMaterial({ color: '#66747a', roughness: .14, metalness: .55, envMapIntensity: 1.1 }); water.defines = { NO_TERRAIN: '', NO_SNOW: '' };
  water.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 wq;').replace('#include <begin_vertex>', '#include <begin_vertex>\nwq=(modelMatrix*vec4(transformed,1.)).xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 wq; uniform float tm; uniform sampler2D nz;').replace('#include <normal_fragment_maps>', `{ vec2 a=texture2D(nz,wq*.031+vec2(.004,-.021)*tm).rg-.5, b=texture2D(nz,wq.yx*.097+vec2(.028,.009)*tm).gb-.5, c=texture2D(nz,wq*.011+vec2(.002,-.006)*tm).br-.5;
      vec2 q=(a*.07+b*.05+c*.06)*(1.-.6*smoothstep(60.,400.,vViewPosition.z)); normal=normalize(normal+(viewMatrix*vec4(q.x,0.,q.y,0.)).xyz); }`);
  };
  const FAR = 380, P = [], I = [];
  for (let z = -1100, j = 0; z <= 900; z += 50, j++) { const a = shoreX(Math.max(-726, Math.min(519, z))); P.push(a - 9, WATER, z, a + FAR, WATER, z); if (j) I.push(2 * j - 2, 2 * j, 2 * j - 1, 2 * j - 1, 2 * j, 2 * j + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(I);
  const m = new T.Mesh(g, water); m.userData.cls = 'ground'; scene.add(m);
  farBank(scene, FAR);
}
// The far bank as the photos show it: a low shore and an unbroken belt of bare trees about 2 degrees high. Its distance (380 m) is beyond the map that was fetched.
function farBank(scene, FAR) {
  const [c, g] = canvas(1024, 128), r = rng(31);
  for (let i = 0; i < 520; i++) { const x = r() * 1024, h = 40 + r() * r() * 75, w = 9 + r() * 16; g.fillStyle = ['rgba(58,55,50,.55)', 'rgba(74,68,58,.5)', 'rgba(45,48,42,.6)'][r() * 3 | 0];
    for (const X of [x, x - 1024, x + 1024]) { g.beginPath(); g.ellipse(X, 118 - h * .55, w, h * .55, 0, 0, 7); g.fill(); } }
  g.fillStyle = '#4d4b41'; g.fillRect(0, 104, 1024, 18); g.fillStyle = '#8c806a'; g.fillRect(0, 122, 1024, 6);
  const t = tex(c); t.wrapS = T.RepeatWrapping;
  const P = [], U = [], I = [];
  for (let z = -1100, j = 0; z <= 900; z += 50, j++) { const x = shoreX(Math.max(-726, Math.min(519, z))) + FAR - 2; P.push(x, WATER - .1, z, x, WATER + 17, z); U.push(z / 140, 0, z / 140, 1); if (j) I.push(2 * j - 2, 2 * j - 1, 2 * j, 2 * j, 2 * j - 1, 2 * j + 1); }
  const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(P, 3)); q.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); q.setIndex(I);
  const m = new T.MeshBasicMaterial({ map: t, alphaTest: .35, side: T.DoubleSide, color: '#b9bcc0' }); m.defines = { NO_TERRAIN: '', NO_SNOW: '' }; const M = new T.Mesh(q, m); M.userData.cls = 'building'; scene.add(M);
}
// ---- houses: the outline from the map, everything else as read off the photos (tools/part-read.mjs)
const vc = () => new T.MeshStandardMaterial({ vertexColors: true, roughness: .92, side: T.DoubleSide });
function shape(P, colour) { // a planar polygon or quad fan from 3D points
  const g = new T.BufferGeometry(), v = []; for (let i = 2; i < P.length; i++) v.push(...P[0], ...P[i - 1], ...P[i]);
  g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); const c = new T.Color(colour), a = []; for (let i = 0; i < v.length / 3; i++) a.push(c.r, c.g, c.b); g.setAttribute('color', new T.Float32BufferAttribute(a, 3)); return g;
}
const post = (x, y0, y1, z, t, colour) => { const g = new T.BoxGeometry(t, y1 - y0, t).translate(x, (y0 + y1) / 2, z).toNonIndexed(), c = new T.Color(colour), a = []; g.deleteAttribute('uv'); for (let i = 0; i < g.attributes.position.count; i++) a.push(c.r, c.g, c.b); g.setAttribute('color', new T.Float32BufferAttribute(a, 3)); return g; };
const beam = (a, b, y, h, t, colour) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), g = post(0, y, y + h, 0, 1, colour).scale(t, 1, L); g.rotateY(Math.atan2(b[0] - a[0], b[1] - a[1])); return g.translate((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2); };
function houses(scene) {
  const G = [], signs = [];
  for (const H of PART.houses) {
    const n = H.p.length; let A = 0; for (let i = 0; i < n; i++) { const a = H.p[i], b = H.p[(i + 1) % n]; A += a[0] * b[1] - b[0] * a[1]; }
    const y0 = Math.min(...H.p.map(q => height(q[0], q[1]))), top = y0 + H.h;
    // wall i: its left end as seen from outside, direction along it, outward normal
    const edge = i => { let a = H.p[i], b = H.p[(i + 1) % n]; const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, s = A > 0 ? 1 : -1, nx = uz * s, nz = -ux * s; if (ux * nz - uz * nx < 0) [a, b] = [b, a]; return { a, L, ux: nz, uz: -nx, nx, nz }; };
    const at = (e, s, y, o) => [e.a[0] + e.ux * s + e.nx * o, y0 + y, e.a[1] + e.uz * s + e.nz * o];
    // the long axis, for the roofs
    let best = 0, dx = 1, dz = 0; for (let i = 0; i < n; i++) { const a = H.p[i], b = H.p[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L > best) { best = L; dx = (b[0] - a[0]) / L; dz = (b[1] - a[1]) / L; } }
    const U = H.p.map(q => q[0] * dx + q[1] * dz), V = H.p.map(q => -q[0] * dz + q[1] * dx), u0 = Math.min(...U), u1 = Math.max(...U), v0 = Math.min(...V), v1 = Math.max(...V), P = (u, v, y) => [u * dx - v * dz, y, u * dz + v * dx], vm = (v0 + v1) / 2;
    if (H.roof === 'canvas' || H.roof === 'open') { // posts round the outline, a rail where the photos show one
      for (let i = 0; i < n; i++) { const a = H.p[i], b = H.p[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(L / 2.6));
        for (let k = 0; k < m; k++) { const x = a[0] + (b[0] - a[0]) * k / m, z = a[1] + (b[1] - a[1]) * k / m; G.push(post(x, height(x, z) - .1, top, z, .11, H.wall)); addObstacle(x, z, .12, 'wall'); }
        G.push(beam(a, b, top - .28, .28, .06, H.rc)); if (H.rail) G.push(beam(a, b, y0 + .95, .07, .06, H.rail), beam(a, b, y0 + .5, .05, .04, H.rail)); } }
    else {
      for (let i = 0; i < n; i++) { const a = H.p[i], b = H.p[(i + 1) % n]; G.push(shape([[a[0], y0 - .3, a[1]], [b[0], y0 - .3, b[1]], [b[0], top, b[1]], [a[0], top, a[1]]], H.wall)); }
    }
    const o = .35;
    if (H.roof === 'flat' || H.roof === 'open') { const tri = T.ShapeUtils.triangulateShape(H.p.map(q => new T.Vector2(q[0], q[1])), []); for (const t of tri) G.push(shape(t.map(i => [H.p[i][0], top + .02, H.p[i][1]]), H.rc));
      for (let i = 0; i < n; i++) G.push(beam(H.p[i], H.p[(i + 1) % n], top - .08, .16, .18, H.rc)); }
    else { const rise = H.top + y0, h = H.roof === 'hip' || H.roof === 'canvas' ? Math.min((u1 - u0) / 2 - .2, (v1 - v0) / 2) : 0, a = P(u0 - o, v0 - o, top), b = P(u1 + o, v0 - o, top), c = P(u1 + o, v1 + o, top), d = P(u0 - o, v1 + o, top), r0 = P(u0 - o + (h ? h + o : 0), vm, rise), r1 = P(u1 + o - (h ? h + o : 0), vm, rise);
      G.push(shape([a, b, r1, r0], H.rc), shape([c, d, r0, r1], H.rc), shape([d, a, r0], h ? H.rc : H.gable || H.wall), shape([b, c, r1], h ? H.rc : H.gable || H.wall));
      if (H.eave) for (const [p, q] of [[a, b], [b, c], [c, d], [d, a]]) G.push(beam([p[0], p[2]], [q[0], q[2]], top - .12, .24, .1, H.eave)); }
    (H.d || []).forEach(([i, s0, s1, a, b, colour], k) => { if (i >= n) return; const e = edge(i), c = Math.min(s1, e.L); if (c - s0 < .02) return; const off = .012 + k * .0009; G.push(shape([at(e, s0, a, off), at(e, c, a, off), at(e, c, b, off), at(e, s0, b, off)], colour)); });
    for (const [i, pts_, colour] of H.pf || []) { const e = edge(i); G.push(shape(pts_.map(([s, y]) => at(e, s, y, .09)), colour)); }
    for (const [i, y] of H.balcony || []) { const e = edge(i), q = s => { const p = at(e, s, 0, .55); return [p[0], p[2]]; }, L = e.L - .4; if (L < 1) continue;
      const slab = [at(e, .2, y - .12, 0), at(e, L, y - .12, 0), at(e, L, y - .12, 1.1), at(e, .2, y - .12, 1.1)]; G.push(shape(slab, '#c9c6bd'), shape([at(e, .2, y - .12, 1.1), at(e, L, y - .12, 1.1), at(e, L, y + .05, 1.1), at(e, .2, y + .05, 1.1)], '#c9c6bd'), shape([at(e, .2, y + .12, 1.08), at(e, L, y + .12, 1.08), at(e, L, y + .95, 1.08), at(e, .2, y + .95, 1.08)], '#8ea6ae'), shape([at(e, .2, y + .97, 1.1), at(e, L, y + .97, 1.1), at(e, L, y + 1.04, 1.1), at(e, .2, y + 1.04, 1.1)], '#55585a')); }
    for (const [i, s, y, w, h, lines, bg, fg] of H.sign || []) { const e = edge(i), off = H.roof === 'hip' && y >= H.h ? .42 : H.roof === 'canvas' ? .45 : .14; signs.push({ at: [at(e, s - w / 2, y, off), at(e, s + w / 2, y, off), at(e, s + w / 2, y + h, off), at(e, s - w / 2, y + h, off)], w, h, lines, bg, fg }); }
  }
  const M = new T.Mesh(mergeGeometries(G), vc()); M.castShadow = M.receiveShadow = true; M.userData.cls = 'building'; standalone(M); scene.add(M);
  boards(scene, signs);
}
// every board that was read, lettered on one sheet
export function boards(scene, signs) {
  const [c, g] = canvas(1024, Math.ceil(signs.length / 2) * 128), P = [], U = [], I = [];
  signs.forEach((q, k) => { const x = (k % 2) * 512, y = (k >> 1) * 128, W = 512, H = Math.min(128, W * q.h / q.w), w = H < 128 ? W : 128 * q.w / q.h;
    g.fillStyle = q.bg; g.fillRect(x, y, w, H); g.fillStyle = q.fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    q.lines.forEach((t, i) => { const size = H / q.lines.length * (i ? .5 : q.lines.length > 1 ? .9 : .74); g.font = `600 ${size}px Barlow Condensed`; g.fillText(t, x + w / 2, y + H * (i + .5) / q.lines.length, w * .94); });
    const e = P.length / 3; for (const p of q.at) P.push(...p); const a = x / c.width, b = (x + w) / c.width, t = 1 - y / c.height, d = 1 - (y + H) / c.height; U.push(a, d, b, d, b, t, a, t); I.push(e, e + 1, e + 2, e, e + 2, e + 3); });
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); geo.setIndex(I); geo.computeVertexNormals();
  const m = new T.Mesh(geo, new T.MeshStandardMaterial({ map: tex(c), roughness: .7, side: T.DoubleSide })); m.userData.cls = 'building'; standalone(m); scene.add(m);
}
export function createPart(scene, noise) {
  river(scene, noise); houses(scene);
}
