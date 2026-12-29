// The west side of the walk, z 80..280: gardens, paving, clipped shrubs, big trees. Every item read off a panorama (measured on the ground seen from above); trees in part-west.json.
import * as T from 'three';
import WEST from './part-west.json';
import PART from './part.json';

export function westSide({ G, D, at, paint, box, cyl, stick, foliage: full, addObstacle }) {
  // leaves in triangles as the eye needs them: near shrubs and hedges a third as many and larger, what is only seen far off a tenth
  const foliage = (G, x, y, z, rx, ry, cols, leaf) => full(G, x, y, z, rx, ry, cols, leaf, false, .35), far = (G, x, y, z, rx, ry, cols, leaf) => full(G, x, y, z, rx, ry, cols, leaf, false, .08);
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
  for (let z = 193.5; z < 195.8; z += .16) box(.03, 1.4, .03, 650.2, .8, z, '#4a2a1c'); for (const y of [.25, 1.4]) stick([650.2, y, 193.3], [650.2, y, 195.9], .025, .025, '#4a2a1c', 4);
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
      for (const [dx, y, dz, r] of [[0, .45, 0, 1.9], [1.2, .62, .5, 1.3], [-.9, .35, -1, 1.2], [.2, .78, -.3, 1.1]]) foliage(D, x + dx, at(x + dx, z + dz, h * y), z + dz, r, r * .8, ['#6e7430', '#86823a', '#54602a'], .14); }
    else if (t.k === 'willow') { stick([x, 0, z], [x - .4, h * .5, z + .3], .4, .22, '#4a4032');
      for (let i = 0; i < 22; i++) { const a = i * 2.4, r = 1 + 2.4 * rnd(n, i), ex = x + Math.cos(a) * r, ez = z + Math.sin(a) * r, top = h * (.72 + .26 * (1 - r / 3.4)); stick([x - .4, h * .5, z + .3], [ex, top, ez], .07, .02, '#5a4f38');
        for (let k = 0; k < 5; k++) foliage(D, ex, at(ex, ez, top - .3 - k * (top - 1) / 5.4), ez, .42, .75, ['#8f8c3a', '#77813a', '#a39a44'], .07); } }
    else if (t.k === 'leaf') { const top = [x + 2.2, h * .62, z + .6]; stick([x, 0, z], top, .34, .2, '#3f3428');
      for (let i = 0; i < 9; i++) { const a = i * 2.4 + n, e = [top[0] + Math.cos(a) * (1.2 + 2 * rnd(n, i)), h * (.7 + .3 * rnd(i, n)), top[2] + Math.sin(a) * (1.2 + 2 * rnd(n, i))]; stick(i % 2 ? top : [x + 1.2, h * .35, z + .3], e, .11, .02, '#3f3428'); foliage(D, e[0], at(e[0], e[2], e[1]), e[2], 1.25, .9, ['#b59a2c', '#99862a', '#c4ad3a'], .11); } }
    else if (t.k === 'ivy') { for (const [dx, k] of [[0, 1], [1.1, .7]]) { stick([x, 0, z + dx], [x, h * k, z + dx], .26, .14, '#3b3127'); for (let y = 1; y < h * k - .4; y += .7) foliage(G, x, at(x, z + dx, y), z + dx, .62, .5, ['#22341e', '#2e4227'], .1); for (const s of [-1, 1]) stick([x, h * k - .3, z + dx], [x + s * .5, h * k + .9, z + dx + s * .3], .09, .04, '#4a4034'); } }
    else if (t.k === 'con') { cyl(.3, .2, 2, x, 0, z, '#3a2e22'); for (let k = 0; k < 7; k++) { const y = 1.4 + k * (h - 2) / 7; cyl((h / 4.2) * (1 - k / 8), .1, (h - 2) / 5, x, y, z, k % 2 ? '#23341f' : '#2b3d25', 10); } }
    else if (t.k === 'brown') { stick([x, 0, z], [x, h * .5, z], .5, .3, '#4f463a'); for (const [dx, y, dz, r] of [[0, .72, 0, 4.2], [2.4, .6, 1.4, 3], [-2.2, .62, -1.8, 3], [.6, .86, -.8, 2.6]]) far(D, x + dx, at(x + dx, z + dz, h * y), z + dz, r, r * .8, ['#7a5230', '#8a5f38', '#6a472c'], .5); }
    addObstacle(x, z, t.k === 'stems' ? .5 : t.k === 'bush' ? 1.3 : .55, 'wall');
  }
  // the dark leafy tree east of the walk at (668,188): it keeps its dry leaves (16411148); the trunk is in part-shapes
  foliage(G, 675.6, at(675.6, 192.6, 4.3), 192.6, 1.5, 1.7, ['#2e241c', '#3a2c20', '#241e18'], .13);
  // the gravel paths down to the water: this one was closed by the thicket read along the walk
  for (const q of WEST.shorepaths) if (q.draw) path(q.p, q.w, '#8f897c');
  // ---- z 298..410, down to the stream (the panoramas of 4 November from the paved path, of 17 November and 4 December from the crest)
  const prom = z => { const P = PART.prom; let i = 1; while (i < P.length - 1 && !(P[i - 1][1] <= z && P[i][1] >= z)) i++; return P[i - 1][0] + (P[i][0] - P[i - 1][0]) * Math.max(0, Math.min(1, (z - P[i - 1][1]) / (P[i][1] - P[i - 1][1] || 1))); };
  { // the flood bank east of the paved path: about 2 m over it, a flat crest with two trodden ruts; bare earth z 315..328, brush and ivy on its face z 328..372, dry grass south of that
    const ramp = (a, b, v) => Math.max(0, Math.min(1, (v - a) / (b - a))), H = z => 2 * ramp(298, 311, z) * (1 - ramp(388, 399, z)), mid = z => prom(z) + 5.5;
    const SEC = [[-4, 0, 0], [-2.6, .62, 0], [-1.4, 1, 0], [-.75, 1.0, 1], [-.35, 1.0, 0], [.35, 1.02, 1], [.75, 1.0, 0], [1.6, .95, 0], [2.8, .5, 0], [4.2, 0, 0]];
    const face = z => z < 315 ? '#4b4a30' : z < 328 ? '#5d4c39' : z < 372 ? '#353a26' : '#6a6440';
    for (let i = 1; i < SEC.length; i++) for (let z = 298; z < 399; z += .6) { const z1 = Math.min(399, z + .6), pos = [], v = (s, q) => [mid(q) + s[0], at(mid(q) + s[0], q, s[1] * H(q) + .02), q], A = v(SEC[i - 1], z), B = v(SEC[i], z), C = v(SEC[i], z1), D = v(SEC[i - 1], z1);
      pos.push(...A, ...C, ...B, ...A, ...D, ...C); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); paint(g, SEC[i - 1][2] ? '#7a684c' : SEC[i][0] > -1.5 && SEC[i - 1][0] < 1.5 ? '#58562f' : face(z));
      // mottled as grass, earth and fallen leaves are: each corner a shade of its own, the same on the pieces that share it
      const c = g.attributes.color, q = g.attributes.position; for (let k = 0; k < c.count; k++) { const n = Math.abs(Math.sin(q.getX(k) * 12.9 + q.getZ(k) * 78.2) * 43758.5) % 1, f = .65 + .75 * n, w = n > .84 ? 1.35 : 1; c.setXYZ(k, c.getX(k) * f * w, c.getY(k) * f, c.getZ(k) * f); } G.push(g); }
    // tufts of dry and green grass standing on the face and the crest's edges
    for (let z = 300; z < 397; z += .55) for (const [s, y] of [[-3.3, .3], [-2.3, .72], [-1.25, 1], [1.7, .93], [-.05, 1]]) if (H(z) > .2) { const x = mid(z) + s + .35 * Math.sin(z * 7.1 + s), yy = at(x, z, y * H(z)), k = Math.abs(Math.sin(z * 13.7 + s * 5.1)); for (let j = 0; j < 3; j++) stick([x, y * H(z) - .05, z], [x + .16 * Math.cos(j * 2.1 + z), y * H(z) + .1 + .22 * k, z + .16 * Math.sin(j * 2.1 + z)], .012, .002, k > .5 ? '#8a7d4e' : '#4e5a2e', 3); }
    for (let z = 299; z < 398; z += 1.6) for (const s of [-2.8, -1.4, 0, 1.6, 2.9]) if (H(z) > .2) addObstacle(mid(z) + s, z, .8, 'wall');
    for (let z = 329; z < 372; z += 1.3) for (const [s, k] of [[-3.1, .5], [-2.1, .82]]) { const x = mid(z) + s + .5 * Math.sin(z * 2.3 + s), r = .55 + .25 * Math.abs(Math.sin(z * 1.7 + s)); foliage(D, x, at(x, z, k * H(z) + .1), z, r, r * .55, ['#2c3621', '#39412a', '#4a4a2c'], .09); }
    for (let z = 373; z < 397; z += 1.4) { const x = mid(z) - 2.2 + Math.sin(z * 3.1); foliage(D, x, at(x, z, .7 * H(z)), z, .5, .22, ['#8a7c4c', '#6e6c3c'], .08); }
  }
  // white poplars on the river side of the bank: an unbroken row of them on every crest panorama (17 November, 4 December az 90)
  for (let z = 316; z < 378; z += 3.4) { const x = prom(z) + 11 + 2.2 * Math.sin(z * 1.9), h = 12 + 3 * Math.sin(z * .83), lean = .9 * Math.sin(z * 2.7), top = [x + lean * 1.6, h, z + .8 * Math.cos(z)], mid = [x + lean * .5, h * .45, z];
    stick([x, -.2, z], mid, .24, .16, '#9d9a8e'); stick(mid, top, .16, .03, '#aaa79b'); addObstacle(x, z, .25, 'wall');
    for (let i = 0; i < 11; i++) { const f = i / 11, a = i * 2.4 + z, p = mid.map((v, k) => v + (top[k] - v) * f), e = [p[0] + Math.cos(a) * 2.2 * (1 - f * .5), p[1] + 1.6, p[2] + Math.sin(a) * 2.2 * (1 - f * .5)]; stick(p, e, .06, .012, '#8d897d'); for (const s of [-1, 1]) stick(p.map((v, k) => (v + e[k]) / 2), [e[0] + s * .7 * Math.sin(a), e[1] + .5, e[2] - s * .7 * Math.cos(a)], .02, .005, '#6f6a60'); } }
  // the old many-stemmed tree at the bank's south end, ivy up its trunks (620,400 az 180; 616,407 az 90..180; 615,410 az 90)
  for (const [i, [dx, dz]] of [[0, [-2.4, -.6]], [1, [-.8, 1.2]], [2, [1.4, -.4]], [3, [2.8, 1]]]) { const x = 623.5, z = 411, e = [x + dx * 1.8, 11 + i % 2 * 2, z + dz * 1.6], m = [x + dx * .6, 4.5, z + dz * .6]; stick([x + dx * .15, 0, z + dz * .15], m, .28, .18, '#342c23'); stick(m, e, .18, .03, '#3c342a');
    for (let k = 1; k < 8; k++) { const p = m.map((v, n) => v + (e[n] - v) * k / 8), a = k * 2.4 + i; stick(p, [p[0] + Math.cos(a) * 2, p[1] + 1.2, p[2] + Math.sin(a) * 2], .05, .008, '#3c342a'); }
    for (let k = 1; k < 6; k++) { const y = .9 * k; foliage(G, x + dx * .15 * (1 + k * .5), at(x, z, y), z + dz * .15 * (1 + k * .5), .55, .6, ['#1f2d1c', '#2a3b24'], .09); } }
  addObstacle(623.5, 411, .9, 'wall');
  // ---- west of the path: the walled garden at the junction, the clipped hedge along the path, the tall cypress hedge on its concrete kerb down to the stream
  const run = P => P.slice(1).map((b, i) => [P[i], b]);
  const S = WEST.screens;
  for (const [a, b] of run(S.wall)) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), turn = -Math.atan2(b[1] - a[1], b[0] - a[0]); for (let s = 0; s < L; s += 1) { const l = Math.min(1, L - s), x = a[0] + (b[0] - a[0]) * (s + l / 2) / L, z = a[1] + (b[1] - a[1]) * (s + l / 2) / L; box(l + .02, 1.1, .22, x, .55, z, '#9a9a93', turn); addObstacle(x, z, .2, 'wall'); }
    for (let s = 0; s <= L; s += 2.4) { const x = a[0] + (b[0] - a[0]) * s / L, z = a[1] + (b[1] - a[1]) * s / L; box(.09, 1.15, .09, x, 1.65, z, '#2f6f5a'); } for (const y of [1.35, 1.75, 2.15]) stick([a[0], y, a[1]], [b[0], y, b[1]], .012, .012, '#6f8a80', 4); }
  for (const [a, b] of run(S.fence)) { for (let z = a[1]; z <= b[1]; z += .45) { box(.04, 1.6, .04, a[0] - .1, .8, z, '#2f4d40'); addObstacle(a[0] - .1, z, .1, 'wall'); } for (const y of [.3, 1.5]) stick([a[0] - .1, y, a[1]], [b[0] - .1, y, b[1]], .025, .025, '#2f4d40', 4); }
  for (let z = S.hedge.z[0]; z < S.hedge.z[1]; z += .9) { const x = prom(z) - S.hedge.west, h = 1.95 + .35 * Math.sin(z * .9) + .2 * Math.sin(z * 3.7) + (z < 337 ? .35 : 0); if (z % 6.3 < .9) { const X = x - .3; foliage(G, X, at(X, z, h), z, .5, .9, ['#2c4126', '#3a5030'], .09); } if (z % 4.1 < .9) foliage(D, x + .35, at(x + .35, z, h * .6), z, .4, .5, ['#6b5a24', '#7d6a28', '#4a4a22'], .09); box(.8, h - .25, 1.0, x, (h - .25) / 2, z, '#222b1c', Math.atan2(prom(z + 1) - prom(z - 1), 2)); foliage(G, x, at(x, z, h * .75), z, .62, h * .32, ['#28331f', '#34402a', '#1f281a'], .08); addObstacle(x, z, .55, 'wall'); }
  for (const [a, b] of run(S.cypress)) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), turn = -Math.atan2(b[1] - a[1], b[0] - a[0]);
    for (let s = .4; s < L; s += .8) { const x = a[0] + (b[0] - a[0]) * s / L, z = a[1] + (b[1] - a[1]) * s / L, h = 2.7 + .55 * Math.sin(x * 2.9 + z * 1.3); box(.9, .5, .3, x, .25, z, '#96968f', turn); box(.82, h - 1.2, .8, x, (h - .2) / 2, z, '#1b2a19', turn);
      foliage(G, x, at(x, z, 1.5), z, .8, 1.1, ['#24371f', '#2f4527', '#1c2b19'], .1); foliage(G, x, at(x, z, h - .35), z, .35, .75, ['#2b4024', '#375030'], .08); const k = Math.abs(Math.sin(x * 7.3 + z * 3.9)); cyl(.3, .02, .5 + .9 * k, x + .25 * Math.sin(z * 5), h - .45, z, k > .5 ? '#31482a' : '#243a20', 6); foliage(G, x, at(x, z, .9 + k), z, .95, .3, ['#3d5a32', '#4a6a3a'], .08); addObstacle(x, z, .6, 'wall'); } }
  // the half-round tent behind the meadow
  { const g = new T.CylinderGeometry(3, 3, 10, 16, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2), t = WEST.tent; G.push(paint(g, '#d8dad6').translate(t.x, at(t.x, t.z, 0), t.z)); addObstacle(t.x, t.z, 3, 'wall'); }
  // the dark closed tree line: seen only from far off, so bare trunks and limbs on its stretch, one every 2.4 m
  for (const [n, l] of WEST.lines.entries()) { const L = Math.hypot(l.b[0] - l.a[0], l.b[1] - l.a[1]);
    for (let s = 1; s < L; s += 1.5) { const x = l.a[0] + (l.b[0] - l.a[0]) * s / L + 1.5 * (rnd(n, s) - .5), z = l.a[1] + (l.b[1] - l.a[1]) * s / L, h = l.h * (.75 + .45 * rnd(s, n)); stick([x, 0, z], [x, h * .9, z], .28, .05, '#332d27');
      for (let i = 0; i < 16; i++) { const y = .8 + i / 16 * (h - 3), a = i * 2.4 + s; stick([x, y, z], [x + Math.cos(a) * 2.1, y + 2.2, z + Math.sin(a) * 2.1], .09, .02, i % 4 ? '#3a332c' : '#4a3a2c'); }
      far(D, x, at(x, z, 2), z, 1.6, 1.9, ['#35291f', '#43342a', '#2a241c'], .3); far(D, x, at(x, z, h * .55), z, 1.7, h * .25, ['#4a3a2c', '#3a3028'], .2); addObstacle(x, z, .3, 'wall'); } }
}
