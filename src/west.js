// The west side of the walk, z 80..280: gardens, paving, clipped shrubs, big trees. Every item read off a panorama (measured on the ground seen from above); trees in part-west.json.
import * as T from 'three';
import WEST from './part-west.json';

export function westSide({ G, at, paint, box, cyl, stick, foliage, addObstacle }) {
  // paving laid on the ground: a polygon, cut until every side is under 2 m so that it follows the slope
  const pave = (P, colour, lift = .03) => { const tri = T.ShapeUtils.triangulateShape(P.map(p => new T.Vector2(p[0], p[1])), []), pos = [];
    const cut = (a, b, c) => { const d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), m = Math.max(d(a, b), d(b, c), d(c, a)); if (m > 2) { if (m === d(b, c)) [a, b, c] = [b, c, a]; else if (m === d(c, a)) [a, b, c] = [c, a, b]; const h = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; cut(a, h, c); cut(h, b, c); return; }
      const up = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]); for (const p of up > 0 ? [a, b, c] : [a, c, b]) pos.push(p[0], at(p[0], p[1], lift), p[1]); };
    for (const t of tri) cut(...t.map(i => P[i]));
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); G.push(paint(g, colour)); };
  const line = (a, b, w, colour, lift) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L * w / 2, nz = (b[0] - a[0]) / L * w / 2; pave([[a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], [b[0] - nx, b[1] - nz], [a[0] - nx, a[1] - nz]], colour, lift); };
  const path = (P, w, colour, kerb) => { for (let i = 1; i < P.length; i++) { line(P[i - 1], P[i], w, colour, .035 + i % 2 * .002); if (kerb) for (const s of [-1, 1]) { const a = P[i - 1], b = P[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L * s * (w / 2 + .06), nz = (b[0] - a[0]) / L * s * (w / 2 + .06); line([a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], .12, kerb, .08); } } };
  // a low clipped shrub: a squashed, rough dome
  const dome = (x, z, rx, rz, h, colour, solid = true) => { const g = new T.IcosahedronGeometry(1, 1); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + .16 * Math.sin(p.getX(i) * 9.1 + p.getY(i) * 7.3 + p.getZ(i) * 11.7); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } g.scale(rx, h, rz).translate(x, at(x, z, h * .25), z); g.computeVertexNormals(); G.push(paint(g, colour)); foliage(G, x, at(x, z, h * .55), z, rx * 1.08, h * .7, [colour, '#2b3624', '#4a5636'], .08); if (solid) addObstacle(x, z, Math.min(rx, rz) * .8, 'wall'); };
  const hedge = (a, b, w, h, colour) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / .8), turn = -Math.atan2(b[1] - a[1], b[0] - a[0]); for (let k = 0; k < n; k++) { const x = a[0] + (b[0] - a[0]) * (k + .5) / n, z = a[1] + (b[1] - a[1]) * (k + .5) / n; box(L / n + .04, h * (1 + .07 * Math.sin(k * 2.7)), w, x, h / 2, z, colour, turn); addObstacle(x, z, w / 2, 'wall'); } };

  // ---- the long white house's gable (11465679): the cracked concrete yard before it and the white mesh gates, 2.3 m
  pave([[673.8, 91.6], [677.2, 92.2], [680.6, 92.8], [680.4, 96.4], [679.4, 100.4], [676, 100.2], [673.5, 98.6]], '#6e6b64');
  for (const [a, b] of [[[674.0, 92.6], [677.6, 93.4]], [[676.4, 93.1], [676.0, 99.8]], [[673.8, 96.4], [679.8, 97.2]], [[678.2, 96.9], [678.8, 100.2]]]) line(a, b, .05, '#3a3833', .045);
  for (let z = 90.6; z <= 101.2; z += 1.77) { const x = 674.55 - (z - 90.6) * .085; box(.09, 2.35, .09, x, 1.17, z, '#e4e5e2'); }
  for (const y of [.25, 1.2, 2.3]) stick([674.55, y, 90.6], [673.65, y, 101.2], .03, .03, '#e4e5e2');
  // ---- the garden of the four-storey house (11587660, 20540013): two paved paths to it, clipped shrubs between them, the yellow-brown hedge on the right, a dark one before the house
  path([[677.6, 116.3], [670.7, 115.9], [665, 115.1], [653, 115.2]], 1.3, '#7f7b70');
  path([[678.4, 108.9], [672.7, 107.8], [666.2, 106.8], [653, 106.9]], 1.2, '#7f7b70');
  for (const [x, z, rx, rz, h] of [[658, 110.2, 1.5, 1.1, .55], [660.8, 108.9, 1.1, .9, .45], [663.4, 111.2, .9, .8, .5], [666.2, 110.6, .8, .7, .4], [660.3, 112.6, 1.3, .9, .45], [656.2, 111.8, 1.2, 1, .6], [655.2, 108.6, .8, .7, .5]]) dome(x, z, rx, rz, h, '#3d4833');
  hedge([655.5, 105.6], [669.5, 105.8], .8, .8, '#77672c'); hedge([652.9, 108.2], [652.9, 112.6], .8, 1.1, '#2f3c26');
  // ---- before the MOLO (17427549, 16988876, 10227893): the cobbled forecourt, the path from the walk to it, the path along the fence, stone kerbs, low clipped shrubs over the ground
  pave([[628, 245.6], [637, 244.8], [648.4, 250.4], [649.8, 253.6], [645.5, 255.2], [630, 255.6]], '#6c6a65');
  for (let z = 246.2; z < 255; z += .62) line([628.2, z], [z < 250.5 ? 638 + (z - 246) * 2.1 : 648.6, z], .04, '#6f6c66', .042);
  path([[649, 251.2], [656.8, 246.6]], 2.4, '#726f68', '#96928a'); path([[656.8, 243.9], [646.9, 244.2], [628.6, 244.4]], 1.3, '#78756e', '#96928a');
  for (const [a, b] of [[[630, 255.75], [645.5, 255.35]], [[645.5, 255.35], [649.9, 253.7]]]) line(a, b, .16, '#96928a', .09);
  for (const [x, z, rx, rz] of [[649.8, 257, 1.4, .8], [645.2, 257, 1.8, .8], [644, 267.8, 1.5, .9], [641.5, 270, 1.6, .9], [643, 274, 1.7, .9], [646, 267.3, 1, .8], [647.8, 272, 1.3, .8], [636.6, 280, 1.6, 1], [643, 278, 1.2, .9], [634, 265.2, 1.8, 1], [646.8, 262.8, 1.4, .8], [650.4, 263.8, .9, .7], [645, 264.6, 1.2, .8], [633, 259.4, 1.2, .9], [640.5, 261, 1.5, .9]]) dome(x, z, rx, rz, .42, (x + z) % 3 < 1.5 ? '#34402b' : '#3e4a31');
  // ---- the yellow house's garden (23830013, 30191862, 12-04): the reddish paved path up to the door with its steps, the junipers at the house's foot, the yellow gate pillars
  path([[663.6, 209.9], [657.4, 206.4], [648.2, 204.4]], 1.4, '#87513f', '#8f8377');
  for (let k = 0; k < 7; k++) { const x = 656.6 - k * 1.15; box(.4, .1, 1.1, x, .05 + k % 2 * .01, 204.6 - k * .12, '#8b7058', .18); }
  for (const [x, z, rx, rz] of [[649.3, 197.4, 1.3, 1.6], [649.5, 200.4, 1.5, 1.5], [649.2, 202.6, 1.1, 1.0], [649, 207.2, 1.1, 1.3]]) { dome(x, z, rx, rz, .75, '#2c3a2c'); foliage(G, x, at(x, z, .7), z, rx, .35, ['#31432f', '#263624'], .12); }
  for (const z of [193.2, 196]) { box(.45, 1.7, .45, 650.2, .85, z, '#d4c07a'); box(.55, .1, .55, 650.2, 1.75, z, '#8d8268'); addObstacle(650.2, z, .3, 'wall'); }
  // its top floor stands back behind a glass rail, with a pergola over the terrace; the galleries and the outer stair of its north side (22018272, 22132822)
  box(12, 2.9, 8.2, 638.5, 10.95, 202, '#d9cc98'); box(.1, 2.2, 7.4, 644.55, 10.8, 202, '#5f7880'); box(13.4, .18, 9, 638.8, 12.5, 202, '#cfc9ba');
  for (let z = 198.2; z <= 206; z += .75) box(2.9, .08, .12, 646, 12.15, z, '#6c5a48'); for (const z of [198.2, 205.8]) { box(.1, 2.7, .1, 647.3, 10.75, z, '#8d9092'); }
  for (const y of [3, 6, 9]) { box(30, .95, .12, 631.6, y + .45, 195.45 + 0, '#dcc46e', -Math.atan2(.9, 31.1)); box(30, 1.5, .05, 631.6, y - .75, 196.55, '#4a4234', -Math.atan2(.9, 31.1)); box(30.2, .14, 1.2, 631.6, y - .03, 196.0, '#cfc4a0', -Math.atan2(.9, 31.1)); }
  for (const x of [618, 628, 638, 646.8]) box(.2, 9.4, .2, x, 4.7, 195.45 + (x - 631.6) * .029, '#cbb978');
  for (let k = 0; k < 3; k++) { const x0 = 633 - 4, y0 = k * 3; stick([x0, y0 + .2, 195.2], [x0 + 5.6, y0 + 3.2, 195.35], .22, .22, '#b8a35c'); }

  // ---- the trees
  const rnd = (i, j) => ((Math.sin(i * 127.1 + j * 311.7) * 43758.5453) % 1 + 1) % 1;
  for (const [n, t] of WEST.trees.entries()) {
    const { x, z, h } = t;
    if (t.k === 'pop') { stick([x, 0, z], [x, h * .93, z], .5, .06, '#3b3127'); // limbs rising close to the trunk all the way up: the narrow column
      for (let i = 0; i < 70; i++) { const y = 1.5 + i / 70 * (h - 5), a = i * 2.4, r = .5 + 1.1 * Math.sin(Math.PI * Math.min(.9, .12 + i / 80)) * rnd(n, i), e = [x + Math.cos(a) * r, y + 2.6 + 1.4 * rnd(i, n), z + Math.sin(a) * r]; stick([x, y, z], e, .09 * (1 - i / 90), .012, i % 3 ? '#40352a' : '#2f271f');
        for (const s of [-1, 1]) stick([(x + e[0]) / 2, (y + e[1]) / 2, (z + e[2]) / 2], [e[0] + s * .35 * Math.sin(a), e[1] + .5, e[2] - s * .35 * Math.cos(a)], .025, .006, '#43382c'); } }
    else if (t.k === 'plane' || t.k === 'bare') { const fork = h * .34; stick([x, 0, z], [x, fork, z], .55, .42, '#5a5146');
      for (let i = 0; i < 6; i++) { const a = i * 1.047 + n, out = 1.6 + 2 * rnd(n, i), m = [x + Math.cos(a) * out * .6, fork + h * .3, z + Math.sin(a) * out * .6], e = [x + Math.cos(a) * out, h * (.78 + .22 * rnd(i, n)), z + Math.sin(a) * out]; stick([x, fork - .2, z], m, .27, .16, '#564d42'); stick(m, e, .16, .08, '#564d42');
        for (let j = 0; j < 7; j++) { const f = j / 7, p = m.map((v, k) => v + (e[k] - v) * f), b = a + (j % 2 ? 1.3 : -1.3); stick(p, [p[0] + Math.cos(b) * 1.2, p[1] + .7 + rnd(j, i) * .8, p[2] + Math.sin(b) * 1.2], .045, .008, '#4f463b'); } } }
    else if (t.k === 'stems') { for (let i = 0; i < 9; i++) { const a = i * .7 + .3, out = .8 + 2.2 * rnd(n, i), m = [x + Math.cos(a) * out * .45, h * .45, z + Math.sin(a) * out * .45], e = [x + Math.cos(a) * out, h * (.7 + .3 * rnd(i, 2)), z + Math.sin(a) * out]; stick([x, 0, z], m, .085, .045, '#5c5348'); stick(m, e, .045, .008, '#5c5348'); for (const [j2, s2] of [[2, 1], [3, -1], [4, 1]]) { const p = [x + (m[0] - x) * j2 / 4, m[1] * j2 / 4, z + (m[2] - z) * j2 / 4]; stick(p, [p[0] + Math.cos(a + s2 * 2) * 1.1, p[1] + 1.1, p[2] + Math.sin(a + s2 * 2) * 1.1], .022, .004, '#6f665a'); }
        for (let j = 1; j < 6; j++) { const p = m.map((v, k) => v + (e[k] - v) * j / 6), b = a + (j % 2 ? 1.4 : -1.4); stick(p, [p[0] + Math.cos(b) * .8, p[1] + .6, p[2] + Math.sin(b) * .8], .025, .005, '#7a7064'); } } }
    else if (t.k === 'bush') { for (let i = 0; i < 8; i++) { const b = i * .8, out = .5 + 1.4 * rnd(n, i); stick([x, 0, z], [x + Math.cos(b) * out, h * (.55 + .4 * rnd(i, n)), z + Math.sin(b) * out], .06, .01, '#4a4230'); }
      for (const [dx, y, dz, r] of [[0, .45, 0, 1.9], [1.2, .62, .5, 1.3], [-.9, .35, -1, 1.2], [.2, .78, -.3, 1.1]]) foliage(G, x + dx, at(x + dx, z + dz, h * y), z + dz, r, r * .8, ['#6e7430', '#86823a', '#54602a'], .14); }
    else if (t.k === 'con') { cyl(.3, .2, 2, x, 0, z, '#3a2e22'); for (let k = 0; k < 7; k++) { const y = 1.4 + k * (h - 2) / 7; cyl((h / 4.2) * (1 - k / 8), .1, (h - 2) / 5, x, y, z, k % 2 ? '#23341f' : '#2b3d25', 10); } }
    else if (t.k === 'brown') { stick([x, 0, z], [x, h * .5, z], .5, .3, '#4f463a'); for (const [dx, y, dz, r] of [[0, .72, 0, 4.2], [2.4, .6, 1.4, 3], [-2.2, .62, -1.8, 3], [.6, .86, -.8, 2.6]]) foliage(G, x + dx, at(x + dx, z + dz, h * y), z + dz, r, r * .8, ['#7a5230', '#8a5f38', '#6a472c'], .5); }
    addObstacle(x, z, t.k === 'stems' ? .5 : t.k === 'bush' ? 1.3 : .55, 'wall');
  }
  // the dark leafy tree east of the walk at (668,188): it keeps its dry leaves (16411148); the trunk is in part-shapes
  foliage(G, 675.6, at(675.6, 192.6, 4.3), 192.6, 1.5, 1.7, ['#2e241c', '#3a2c20', '#241e18'], .13);
  // the half-round tent behind the meadow
  { const g = new T.CylinderGeometry(3, 3, 10, 16, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2), t = WEST.tent; G.push(paint(g, '#d8dad6').translate(t.x, at(t.x, t.z, 0), t.z)); addObstacle(t.x, t.z, 3, 'wall'); }
  // the dark closed tree line: seen only from far off, so bare trunks and limbs on its stretch, one every 2.4 m
  for (const [n, l] of WEST.lines.entries()) { const L = Math.hypot(l.b[0] - l.a[0], l.b[1] - l.a[1]);
    for (let s = 1; s < L; s += 1.5) { const x = l.a[0] + (l.b[0] - l.a[0]) * s / L + 1.5 * (rnd(n, s) - .5), z = l.a[1] + (l.b[1] - l.a[1]) * s / L, h = l.h * (.75 + .45 * rnd(s, n)); stick([x, 0, z], [x, h * .9, z], .28, .05, '#332d27');
      for (let i = 0; i < 16; i++) { const y = .8 + i / 16 * (h - 3), a = i * 2.4 + s; stick([x, y, z], [x + Math.cos(a) * 2.1, y + 2.2, z + Math.sin(a) * 2.1], .09, .02, i % 4 ? '#3a332c' : '#4a3a2c'); }
      foliage(G, x, at(x, z, 2), z, 1.6, 1.9, ['#35291f', '#43342a', '#2a241c'], .3); foliage(G, x, at(x, z, h * .55), z, 1.7, h * .25, ['#4a3a2c', '#3a3028'], .2); addObstacle(x, z, .3, 'wall'); } }
}
