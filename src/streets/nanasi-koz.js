// Nánási köz from Nánási út (x 457) to the bank (x 645): the lane with its parked cars, the dirt road with the two paver strips beyond x 545, the
// apartment houses, the holiday house of the waterworks, the car parks behind the wire, the walls, the cypress wall and the thickets. Read off the
// panoramas of photos/cross (2026-12-08, 2026-09-16, 2025-09-04, 2026-06-22), docs/utcak/nanasi-koz.md. Places are good to 2-3 m, heights to about 1 m.
const interp = L => x => { let i = 1; while (i < L.length - 1 && x > L[i][0]) i++; const [a, b] = L[i - 1], [c, d] = L[i]; return b + (d - b) * (x - a) / (c - a); };
const MID = [[456.8, 319.4], [468, 317.6], [480, 316.2], [500, 314.8], [520, 313], [545.1, 310]];
const DIRT = [[545.1, 310], [550, 306.5], [558, 303.6], [568, 302.2], [580, 303], [595, 305.2], [609, 307.4], [625, 308.8], [644.7, 312.4]];
const zm = interp(MID), zd = interp(DIRT);
const hash = k => Math.abs(Math.sin(k * 12.9898) * 43758.5453) % 1; // the same leaves at every start
// autumn colours as the December rides show them: brown and yellow-brown, a little dark green where something is evergreen
const TONE = ['b', 'b', 'b', 'u', 'd', 'b', 'b', 'b'], tone = k => TONE[hash(k) * TONE.length | 0];
const tree = (kind, x, z, R, H, B, col, dye) => [kind, +x.toFixed(2), +z.toFixed(2), 1, [R, H, B], dye, col];
const bush = (x, z, s, col) => ['bush', +x.toFixed(2), +z.toFixed(2), +s.toFixed(2), undefined, undefined, col];
const mass = (ax, az, bx, bz, size, seed, step = 1.6) => { const n = Math.ceil(Math.hypot(bx - ax, bz - az) / step); return Array.from({ length: n + 1 }, (_, i) => bush(ax + (bx - ax) * i / n + hash(seed + i) * .6 - .3, az + (bz - az) * i / n + hash(seed + i + .5) * .6 - .3, size + hash(seed + i * 3) * .8, tone(seed + i * 7))); };

const PLANTS = [
  // south of the paved lane: the dense growth behind the chain link, tall crowns in it
  ...mass(473, 321.6, 515, 320.2, 2.2, 1), ...mass(472, 324.6, 516, 323.5, 3, 40, 2.2),
  ...[[476, 326, 11], [483, 325, 12], [490, 327, 10], [497, 325, 13], [504, 326, 11], [511, 325, 12]].map(([x, z, h], i) => tree('bankd', x, z, 3.6, h, 1.8, tone(i + 90))),
  // north, at the car park's edge: the big pollarded trees behind the wire
  ...[[479, 307.6, 11], [491.5, 306.6, 13], [505, 305.6, 14], [509.5, 306, 12], [517, 306.2, 13], [526, 304.6, 11]].map(([x, z, h], i) => tree('bankd', x, z, 4, h, 4.2, tone(i + 110))),
  tree('willow', 533, 282, 5, 11, 1.2, 'o'), tree('willow', 529, 290, 3.6, 8.5, 1.2, 'o'), tree('bankd', 526, 278, 4, 12, 3, 'b'),
  // the corner: the firethorn hedge and the growth over it, the stretch along the lane's south mouth
  bush(468.8, 310.4, 1.5, 'o'), bush(470.4, 310, 1.3, 'o'), ...mass(469.5, 322.8, 473, 323.4, 2.4, 130), tree('bankd', 468.6, 325.5, 3.6, 10, 2, 'b'),
  // south: the round shrub-tree and the ivy-clad trunk by the holiday house's gate, the birches, the ivy wall by the sign, the cedar
  tree('bankd', 531, 318.8, 2.6, 4.6, 1.2, 'b'), tree('spruce', 539, 337, 3, 13, 1),
  ...mass(540.5, 312.6, 547.5, 310.8, 2.4, 150, 1.2), ...mass(542, 315, 548, 313.5, 3, 170, 1.8),
  tree('birch', 547.6, 314.5, 2.2, 11, 3, 'o'), tree('birch', 552.6, 316.5, 2, 10, 3, 'o'), tree('bankd', 543, 317, 3.4, 9, 1.5, 'b'),
  // the cypress wall south of the dirt road on its low base
  ...Array.from({ length: 31 }, (_, i) => { const x = 558 + i * 1.55, z = zd(x) + 4 + hash(i + 5) * .7; return tree('thuja', x, z, 1.15, 5.4 + hash(i) * 1.6, .1, 'd'); }),
  ...[[563, 312.5, 9], [586, 310.5, 12], [598, 312, 13]].map(([x, z, h], i) => tree(i ? 'bankd' : 'birch', x, z, i ? 4.5 : 2.4, h, 3, ['b', 'b', 'u'][i])),
  // on the dirt road's edge the low tree with the split trunk (bearings from 585 and 573)
  tree('bankd', 577, 306, 3, 6.5, 2.4, 'b'),
  // north of the dirt road: the clipped growth inside the wall, ivy column at the block's corner, bare shrubs of the gardens past it
  ...mass(557, 298.6, 578, 298.4, .45, 190, 1.2), ...mass(581, 299.6, 594, 301.4, .45, 200, 1.2),
  ...mass(601, 301.5, 628, 302.5, .9, 210, 3.4), ...[[606, 298, 7], [614, 297, 8], [622, 299, 7]].map(([x, z, h], i) => tree('bankd', x, z, 3, h, 1.5, ['b', 'u', 'b'][i])),
  tree('spruce', 634, 301, 3, 14, 1, undefined, [.8, .95, 1.1]), tree('bankd', 640, 297, 3.5, 10, 2, 'b'),
  ...mass(609, 314.2, 626, 314.5, 1.6, 230, 2),
  // measured trees of the lane, planted again as the December crowns show them (same places and sizes, src/plants.js)
  ...[[509.5, 328.5, 7.5, 16.3, 3.4], [486.6, 312, 3.7, 8.2, 3.5], [478.5, 323.5, 3, 6.6, 2], [511.5, 308.5, 2.4, 5, 1.5], [505.5, 310.5, 2.3, 5.2, 3.4], [511.5, 323.5, 3.9, 8.2, 2.4], [495.5, 321.5, 3.6, 7, 2.1], [498.5, 328.5, 4, 7.4, 2.2], [501.5, 321.5, 3.1, 6.4, 1.9], [479.1, 312.2, 4, 7.9, 3.4], [471.5, 307.5, 4.4, 9.6, 2.8]]
    .map(([x, z, R, H, B], i) => tree('bankd', x, z, R, H, B, tone(i + 300))),
  // item 9: the dense tree right of the gate's pole
  tree('bankd', 546.5, 303.2, 3.4, 7.5, .8, 'g'), bush(545.5, 302.6, 1.8, 'd'), bush(548.5, 301.8, 2, 'b'),
  // item 10, the view to the holiday house's gate: the round dark evergreen, the bare round bush, the weeping birch by the gate, the growth behind it
  ['thuja', 536.2, 316.9, 1, [2.2, 6, .2]], bush(531.5, 317.4, 2.4, 'b'), tree('birch', 528.4, 323.2, 3, 12, 4.5, 'b'),
  // item 11: the thick bare growth and the big old trunks either side of the dirt road, the conifer at its east end
  ...[[579, 313.5, 11], [592, 314.5, 12], [601, 317, 11], [612, 317, 12]].map(([x, z, h], i) => tree('bankd', x, z, 4.2, h, 2.6, tone(i + 340))),
  ...mass(606, 315.6, 630, 316.6, 1.4, 360, 4), ...mass(596, 298.4, 630, 299.4, 1.4, 380, 4), ...mass(626, 303, 638, 303.8, 1.2, 390, 3),
  ...[[600.5, 299, 9], [610, 300.5, 8], [618.5, 298.5, 10], [627, 301, 8], [634, 305, 7]].map(([x, z, h], i) => tree('bankd', x, z, 3.2, h, 1.6, tone(i + 400))),
  ...[[563, 316, 10], [571, 317.5, 9], [586, 316.5, 11]].map(([x, z, h], i) => tree('bankd', x, z, 3.8, h, 4, tone(i + 420))), // bare crowns over the cypresses
  ['thuja', 603.5, 314.3, 1, [2.4, 9, .4]], tree('spruce', 628.5, 303.8, 2.6, 11, 1.6),
];

export default () => ({
  roads: [[55, ...MID.slice(0, -1).flatMap(([x, z]) => [x, z, x < 525 ? 6.4 : 4.6]), 537, 311, 4, 545.1, 310, 2.6], // narrow where it turns to earth, the no-entry sign at its edge
     [161, ...DIRT.flatMap(([x, z]) => [x, z, 2.8])]],
  // the apron before the holiday house's gate, the pavers of the drive behind the white gate
  asphalt: [[533.2, 304.6, 540.4, 304.6, 540.4, 308.6, 533.2, 308.6], [516, 314, 526, 312.5, 529.3, 317.4, 522.6, 321.3], [534.6, 304.6, 539.2, 304.8, 540, 292, 533, 292]],
  bays: [[470, 290, 529, 290, 529, 307, 470, 309.5],
    // the cars along the north side stand on paving up to the lane, no grass between
    [470, 309.5, 529, 306.8, 529, 310.2, 520, 311, 500, 312.8, 480, 314.2, 470, 315.2],
    // the gravel corner north of the green fence, cars on it
    [460.3, 324.4, 463.8, 324.4, 463.8, 329.8, 460.3, 329.8]],
  area: [[466, 289, 530, 289, 530, 314, 466, 319]],
  // along the north kerb as the ride of 2026-12-08 shows them, then behind the wire on the car park
  cars: [...[[472.5, 313.9], [478, 313.5], [483.7, 313], [489.6, 312.6], [495.4, 312.2], [503, 311.7], [509, 311.1], [515.5, 310.4], [521.5, 309.9]].map(([x, z]) => [x, z, 274, 0]),
    [486.5, 305.4, 96, 0], [478, 297, 0, 1], [483, 297, 0, 1], [494, 297, 0, 1], [499.5, 297, 180, 1], [507, 296.5, 0, 1], [513, 296.5, 180, 1], [520, 296.5, 0, 1]],
  carmix: [[472.5, 313.9, 5, '#b4b8bb'], [478, 313.5, 0, '#b4b8bb'], [483.7, 313, 1, '#c6c9ca'], [489.6, 312.6, 7, '#eeeeeb'], [495.4, 312.2, 1, '#5a5f63'], [503, 311.7, 6, '#eeeeeb'], [509, 311.1, 7, '#b4b8bb'], [515.5, 310.4, 2, '#c6c9ca'], [521.5, 309.9, 0, '#c8501f'], [486.5, 305.4, 2, '#1b2a46'], [478, 297, 1, '#eeeeeb'], [483, 297, 5, '#5a5f63'], [494, 297, 0, '#15171a'], [499.5, 297, 7, '#b4b8bb'], [507, 296.5, 1, '#eeeeeb'], [513, 296.5, 0, '#5a5f63'], [520, 296.5, 5, '#83888b']],
  outlines: [[85, 549.5, 334, 567, 334, 567, 345.5, 549.5, 345.5], [86, 555.6, 312.6, 578, 312.6, 578, 322.2, 577.6, 322.2, 577.6, 336.4, 567.4, 336.4, 567.4, 322.2, 555.6, 322.2]], // the house as drawn: its body for collisions and the small map
  ownhouses: [85, 86, 177, 179],
  footprints: [[539, 294, 549.3, 294, 549.3, 299.8, 539, 299.8]],
  nodice: [[465, 270, 660, 345]],
  turns: [[462, 270, 665, 345]],
  clear: [[509.5, 328.5, .6], [486.6, 312, .6], [478.5, 323.5, .6], [511.5, 308.5, .6], [505.5, 310.5, .6], [511.5, 323.5, .6], [495.5, 321.5, .6], [498.5, 328.5, .6], [501.5, 321.5, .6], [479.1, 312.2, .6], [471.5, 307.5, .6], [500, 296, 14], [479, 297, 9], [520, 296, 9], [524, 317, 3.5], [537, 298, 4], [640, 311, 3]],
  noshrub: [[490, 316, 20], [520, 314, 10], [560, 302, 8], [590, 305, 14], [622, 308, 14]],
  plants: PLANTS,

  build: ({ T, scene, own, put, box, tint, quad, canvas, tex, addObstacle, height, photo, door }) => {
    const rot = (a, b) => Math.atan2(a[1] - b[1], b[0] - a[0]), len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    // a slab along a -> b from y0 to y1 above the ground, t thick
    const rod = (a, b, y0, y1, t, c, g) => { const n = g === undefined ? Math.max(1, Math.ceil(len(a, b) / 2)) : 1; for (let i = 0; i < n; i++) { const p = lerp(a, b, i / n), q = lerp(a, b, (i + 1) / n), h = g ?? height((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); put(tint(box(len(p, q) + .002, y1 - y0, t, 0, (y1 - y0) / 2, 0), c), (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, rot(p, q), h + y0); } };
    const post = (x, z, y0, y1, w, c, g = height(x, z)) => put(tint(box(w, y1 - y0, w, 0, (y1 - y0) / 2, 0), c), x, z, 0, g + y0);
    const block = (x, z, y0, w, h, d, c, a = 0, g = height(x, z)) => put(tint(box(w, h, d, 0, h / 2, 0), c), x, z, a, g + y0);
    const cyl = (x, z, y0, y1, r0, r1, c, g = height(x, z)) => put(tint(new T.CylinderGeometry(r1, r0, y1 - y0, 9).translate(0, (y1 - y0) / 2, 0).toNonIndexed(), c), x, z, 0, g + y0);
    const face = (pts, c) => put(quad(pts, c), 0, 0, 0, 0);
    const solid = (a, b, r = .25, kind = 'fence', s = .5) => { for (let i = 0, n = Math.max(1, Math.ceil(len(a, b) / s)); i <= n; i++) addObstacle(...lerp(a, b, i / n), r, kind); };
    const board = (x, z, y, w, h, deg, draw, px = 160) => { const [c, g] = canvas(Math.round(w * px), Math.round(h * px)); draw(g, c.width, c.height); const M = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tex(c), roughness: .7, transparent: true, alphaTest: .05 })); M.position.set(x, height(x, z) + y, z); M.rotation.y = Math.PI - deg * Math.PI / 180; own.add(M); };
    const words = (bg, fg, lines, size = .5) => (g, W, H) => { if (bg) { g.fillStyle = bg; g.fillRect(0, 0, W, H); } g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; const n = lines.length; lines.forEach((s, i) => { let f = H / n * (size * 1.6); g.font = `700 ${f}px Arial`; const m = g.measureText(s).width; if (m > W * .94) g.font = `700 ${f * W * .94 / m}px Arial`; g.fillText(s, W / 2, H * (i + .5) / n); }); };

    // ---- house parts. A wall face runs from a to b; n is its outward side.
    const V = (p, y) => [p[0], y, p[1]];
    // an opening on the face a -> b: s along from a, its sill y0, width w, height h; arched: a half round over it
    const win = (a, b, n, g, s, y0, w, h, o = {}) => {
      const L = len(a, b), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], P = (t, d) => [a[0] + u[0] * t + n[0] * d, a[1] + u[1] * t + n[1] * d], fr = o.fr || '#e8e6de', gl = o.gl || '#2b3438';
      const piece = (t0, t1, q0, q1, d, c) => face([V(P(t0, d), g + q0), V(P(t1, d), g + q0), V(P(t1, d), g + q1), V(P(t0, d), g + q1)], c);
      const arch = (r, d, c, cy) => { for (let i = 0; i < 8; i++) { const a0 = Math.PI * i / 8, a1 = Math.PI * (i + 1) / 8; face([V(P(s, d), g + cy), V(P(s + Math.cos(a0) * r, d), g + cy + Math.sin(a0) * r), V(P(s + Math.cos(a1) * r, d), g + cy + Math.sin(a1) * r), V(P(s + Math.cos(a1) * r, d), g + cy + Math.sin(a1) * r)], c); } };
      piece(s - w / 2 - .09, s + w / 2 + .09, y0 - .08, y0 + h, .03, fr); piece(s - w / 2, s + w / 2, y0, y0 + h, .05, gl);
      if (o.arch) { arch(w / 2 + .09, .03, fr, y0 + h); arch(w / 2, .05, gl, y0 + h); }
      for (let k = 1; k < (o.bars || 2); k++) piece(s - w / 2 + w * k / (o.bars || 2) - .022, s - w / 2 + w * k / (o.bars || 2) + .022, y0, y0 + h + (o.arch ? w * .42 : 0), .065, o.bar || fr);
      for (let k = 1; k <= (o.rows || 0); k++) piece(s - w / 2, s + w / 2, y0 + h * k / (o.rows + 1) - .02, y0 + h * k / (o.rows + 1) + .02, .066, o.bar || fr);
    };
    // a round window
    const eye = (a, b, n, g, s, y, r, fr = '#e8e6de') => { const L = len(a, b), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], P = (t, d) => [a[0] + u[0] * t + n[0] * d, a[1] + u[1] * t + n[1] * d];
      for (const [R, d, c] of [[r + .12, .03, fr], [r, .05, '#2b3438']]) for (let i = 0; i < 14; i++) { const p = i / 14 * 6.2832, q = (i + 1) / 14 * 6.2832; face([V(P(s, d), g + y), V(P(s + Math.cos(p) * R, d), g + y + Math.sin(p) * R), V(P(s + Math.cos(q) * R, d), g + y + Math.sin(q) * R), V(P(s + Math.cos(q) * R, d), g + y + Math.sin(q) * R)], c); } };
    // a box of walls with a pitched roof: axis 'x' the ridge runs east-west, 'z' north-south; hip: the ends slope too
    const house = ({ x0, x1, z0, z1, eaves, ridge, axis, wall, roof, plinth, over = .45, hip = 0, g = height((x0 + x1) / 2, (z0 + z1) / 2) }) => {
      for (const [a, b] of [[[x0, z0], [x1, z0]], [[x1, z0], [x1, z1]], [[x1, z1], [x0, z1]], [[x0, z1], [x0, z0]]]) { rod(a, b, -.8, eaves, .24, wall, g); if (plinth) rod(a, b, -.8, .55, .27, plinth, g); }
      const X = axis === 'x', A = X ? x0 : z0, B = X ? x1 : z1, C = X ? z0 : x0, D = X ? z1 : x1, m = (C + D) / 2, P = (s, t, y) => X ? [s, g + y, t] : [t, g + y, s];
      const k = (ridge - eaves) / ((D - C) / 2), low = eaves - over * k, h0 = A + hip, h1 = B - hip, o = hip ? over : .3;
      for (const [edge, sg] of [[C - over, -1], [D + over, 1]]) face([P(A - o, edge, low), P(B + o, edge, low), P(h1 + (hip ? 0 : o), m, ridge), P(h0 - (hip ? 0 : o), m, ridge)], roof);
      for (const [s, hs, sg] of [[A, h0, -1], [B, h1, 1]]) {
        if (hip) face([P(s + sg * over, C - over, low), P(s + sg * over, D + over, low), P(hs, m, ridge), P(hs, m, ridge)], roof);
        else face([P(s, C, eaves), P(s, D, eaves), P(s, m, ridge - .04), P(s, m, ridge - .04)], wall);
      }
    };
    const ground = (r, g, b, k = 1) => new T.MeshStandardMaterial({ map: photo.pebble, color: new T.Color(r, g, b), roughness: 1, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 * k, polygonOffsetUnits: -4 * k });
    // a sheet lying on the ground: x from a to b, z from za(x) to zb(x)
    const sheet = (a, b, za, zb, mat, y = .012, uv = 2) => { const n = Math.ceil((b - a) / 2), P = [], U = [], I = []; for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; for (const [j, z] of [za(x), zb(x)].entries()) { P.push(x, y, z); U.push(x / uv, z / uv); if (i && j) { const e = i * 2 + 1; I.push(e - 3, e - 2, e, e - 3, e, e - 1); } } }
      const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); G.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); G.setIndex(I); const m = new T.Mesh(G, mat); m.receiveShadow = true; m.userData.cls = 'ground'; scene.add(m); };
    const flat = v => () => v;

    // ================= ground: the dirt road's two bands of grass pavers in trodden earth, the earth verge south of the paved lane
    const ribbon = (pts, a, b, mat, y = .012) => { const P = [], U = [], I = []; for (let i = 0; i < pts.length - 1; i++) { const n = Math.ceil(len(pts[i], pts[i + 1]) / 2); for (let k = i ? 1 : 0; k <= n; k++) { const [x, z] = lerp(pts[i], pts[i + 1], k / n); for (const d of [a, b]) { P.push(x, y, z + d); U.push(x / 1.11, (z + d) / 1.11); } } }
      for (let e = 3; e < P.length / 3; e += 2) I.push(e - 3, e - 2, e, e - 3, e, e - 1); const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); G.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); G.setIndex(I); const m = new T.Mesh(G, mat); m.receiveShadow = true; m.userData.cls = 'ground'; scene.add(m); };
    ribbon(DIRT, -2, 2, ground(.6, .42, .27, 3), .016);
    // fine grass pavers (about 11 cm cells) in the ground's own colour, more than half of them under trodden soil and dead leaves
    const paverMap = (() => { const [c, q] = canvas(512, 512), H = hash; q.fillStyle = '#8f8270'; q.fillRect(0, 0, 512, 512);
      const n = 10, S = 512 / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = (i + (j % 2) * .5) * S, y = (j + .5) * S; for (const X of [x, x - 512]) { q.fillStyle = H(i * 13 + j) < .2 ? '#66684a' : '#6f6354'; q.beginPath(); q.ellipse(X + S / 2, y, S * .24, S * .3, 0, 0, 7); q.fill(); q.strokeStyle = 'rgba(190,180,162,.35)'; q.lineWidth = 3; q.beginPath(); q.ellipse(X + S / 2, y, S * .4, S * .46, 0, 0, 7); q.stroke(); } }
      for (let k = 0; k < 90; k++) { const x = H(k + 1) * 512, y = H(k + 2.5) * 512, rr = 12 + H(k + 3.7) * 38; for (const dx of [-512, 0, 512]) for (const dy of [-512, 0, 512]) { const g = q.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, rr); g.addColorStop(0, 'rgba(133,112,86,.9)'); g.addColorStop(1, 'rgba(133,112,86,0)'); q.fillStyle = g; q.fillRect(x + dx - rr, y + dy - rr, rr * 2, rr * 2); } }
      for (let k = 0; k < 260; k++) { q.fillStyle = ['#8a5e34', '#7a5a30', '#9a7440', '#5f4a30'][k % 4]; q.beginPath(); q.ellipse(H(k * 3 + 1) * 500 + 6, H(k * 3 + 2) * 500 + 6, 3 + H(k) * 6, 2 + H(k + 9) * 3, H(k + 4) * 6.3, 0, 7); q.fill(); }
      const t = tex(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t; })();
    const PAVER = new T.MeshStandardMaterial({ map: paverMap, color: new T.Color(.82, .72, .6), roughness: 1, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -12 });
    ribbon(DIRT, -1.02, -.42, PAVER, .02); ribbon(DIRT, .42, 1.02, PAVER, .02);
    ribbon([[470, zm(470) + 3.2], [500, zm(500) + 3.2], [516, zm(516) + 3.2]], 0, 2, ground(.56, .46, .36, 2));
    { const pave = (x0, x1, z0, z1) => { for (let j = 0, z = z0; z < z1 - .01; j++, z += .22) for (let x = x0 - (j % 2) * .22; x < x1 - .01; x += .44) { const a = Math.max(x0, x + .008), b = Math.min(x1, x + .432), c = Math.min(z1, z + .208); if (b - a < .05) continue; const P = (u, v) => [u, height(u, v) + .05, v]; face([P(a, z), P(b, z), P(b, c), P(a, c)], ['#b9b4a8', '#aeaa9e', '#c2bcae', '#a8a296'][Math.floor(hash(x * 3 + z * 7) * 4)]); } };
      pave(533.2, 540.4, 304.6, 308.6); pave(534.8, 539, 288, 304.6); }

    // a flat-roofed wall box along a polygon
    const shell = (P, y0, y1, c, g, t = .3) => { for (let i = 0; i < P.length; i++) rod(P[i], P[(i + 1) % P.length], y0, y1, t, c, g); };
    const lid = (P, y, c) => { const v = P.map(p => new T.Vector2(p[0], p[1])); for (const [a, b, d] of T.ShapeUtils.triangulateShape(v, [])) face([V(P[a], y), V(P[b], y), V(P[d], y), V(P[d], y)], c); };
    // a balcony on the face a -> b: slab d deep from s0 to s1 at height y, its rail of upright black bars
    const balcony = (a, b, n, g, s0, s1, y, d = 1.3) => { const L = len(a, b), P = (s, o) => { const p = lerp(a, b, s / L); return [p[0] + n[0] * o, p[1] + n[1] * o]; };
      face([V(P(s0, 0), g + y), V(P(s1, 0), g + y), V(P(s1, d), g + y), V(P(s0, d), g + y)], '#8a8884'); rod(P(s0, d), P(s1, d), y - .22, y + .02, .1, '#55504a', g); rod(P(s0, d), P(s1, d), y + 1, y + 1.06, .06, '#2e2f31', g);
      for (let s = s0; s <= s1; s += .16) post(...P(s, d), y, y + 1, .025, '#35373a', g); for (const s of [s0, s1]) rod(P(s, 0), P(s, d), y + 1, y + 1.06, .06, '#2e2f31', g); };

    // ================= the apartment block of the north side (map 179): wood-clad ground floor, two white floors with wooden fields and balconies,
    // a set-back glazed top under a pergola
    { const P = [[551.4, 278.1], [601.5, 285.8], [600.1, 298.4], [592.4, 299.6], [575.8, 297.2], [568.2, 294.7], [549.4, 293.1]], g = height(575, 293), WD = '#a5602c', WH = '#e4e2da';
      shell(P, -.6, 3.2, WD, g); shell(P, 3.2, 9.6, WH, g); shell(P, 9.6, 9.85, '#4c4a46', g, .5); lid(P, g + 9.6, '#6c6a66');
      for (let y = .35; y < 3.1; y += .34) shell(P, y, y + .025, '#7a4420', g, .34);
      for (const [a, b, n] of [[[549.4, 293.3], [568.1, 296.1], [-.15, .99]], [[575.8, 297.4], [592.4, 299.8], [-.14, .99]], [[568.2, 294.9], [575.8, 296.2], [-.17, .98]], [[549.2, 293.1], [551.2, 278.1], [-.99, -.13]], [[601.7, 285.8], [600.3, 298.4], [.99, .11]]]) {
        const L = len(a, b);
        for (let s = 1.8; s < L - 1; s += 3.6) { win(a, b, n, g, s, .8, 1.5, 1.5, { fr: '#6a3a1c' }); for (const y of [4, 7.2]) win(a, b, n, g, s, y, s % 2 > 1 ? 1.3 : 2.2, s % 2 > 1 ? 1.5 : 2.1, { fr: s % 2 > 1 ? WH : '#6a3a1c' }); }
        if (L > 6) { for (const y of [3.2, 6.4]) { balcony(a, b, n, g, .6, L * .44, y); balcony(a, b, n, g, L * .66, L - .5, y); }
          // the upright black screens of the balconies and the wooden fields between them
          for (const [s0, s1] of [[.6, 2.4], [L - 2.6, L - .5]]) for (let s = s0; s < s1; s += .2) { const p = lerp(a, b, s / L); post(p[0] + n[0] * 1.33, p[1] + n[1] * 1.33, 3.2, 9.6, .05, '#2b2c2e', g); } }
      }
      const Q = [[555, 281], [598, 287.6], [597, 295.5], [553.5, 289]]; shell(Q, 9.6, 12.2, '#55686e', g, .15); shell(Q, 12.2, 12.4, '#d8d5cc', g, .9); lid(Q, g + 12.4, '#77736c');
      for (let i = 0; i < 4; i++) for (let t = 0; t <= 1; t += 2.2 / len(Q[i], Q[(i + 1) % 4])) post(...lerp(Q[i], Q[(i + 1) % 4], t), 9.6, 12.2, .16, '#e4e2da', g);
      for (let x = 552; x < 560; x += .8) rod([x, 281], [x - .7, 290], 12.55, 12.65, .1, '#4a3a2c', g); for (const x of [552, 560]) post(x - .35, 291, 9.6, 12.6, .12, '#4a3a2c', g);
      put(tint(new T.CylinderGeometry(.42, .42, .05, 14).rotateX(Math.PI / 2 - .3).toNonIndexed(), '#e8e8e4'), 579.5, 298.9, 0, g + 5.2); }
    // the wood-clad flat annex west of it, its two piers and dark roof edge, the bins before it
    { const P = [[539, 294], [549.3, 294], [549.3, 299.6], [539, 299.6]], g = height(544, 297), WD = '#c07a34';
      shell(P, -.4, 3.1, WD, g, .25); lid(P, g + 3.1, '#57544e'); shell(P, 3.1, 3.28, '#3c3a36', g, .42); for (let y = .3; y < 3; y += .42) shell(P, y, y + .02, '#8f561f', g, .29);
      post(545, 299.2, 3.2, 6.2, .06, '#6d7072', g); block(545, 299.2, 6.1, .5, .05, .05, '#6d7072', 0, g); // the mast on the annex roof
      for (const x of [539.2, 549.1]) block(x, 299.6, 0, .55, 3.8, .45, '#7a4a2a', 0, g);
      win([539, 299.75], [549.3, 299.75], [0, 1], g, 7.6, .05, .95, 2.05, { fr: '#6a3a1c', gl: '#b8702c', bars: 1 }); block(546.6, 299.8, 1.65, .6, .2, .04, '#2b2d30', 0, g);
      for (let i = 0; i < 6; i++) { const x = 541.6 + i * .78, c = i ? '#2f6a3c' : '#2f4a7a'; block(x, 300.8, .05, .6, 1, .7, c); block(x, 300.8, 1.05, .64, .1, .74, i ? '#285a33' : '#2a6ab0'); addObstacle(x, 300.8, .36, 'post'); } }

    // ================= the white apartment house behind the car park (map 177): four floors, brown balconies, flat roof
    { const P = [[477, 273.2], [507.5, 270.7], [508.7, 285.7], [478.2, 288.2]], g = height(493, 280), WH = '#e2e0d8';
      shell(P, -.6, 11, WH, g); lid(P, g + 11, '#6c6a66'); shell(P, 11, 11.3, '#5a4434', g, .8);
      const a = [478.2, 288.4], b = [508.7, 285.9], n = [.08, 1], L = len(a, b);
      for (let s = 2.2; s < L - 1; s += 4.4) for (const y of [.8, 3.6, 6.4, 9.2]) win(a, b, n, g, s, y, 1.6, 1.5, { fr: '#7a4a2c' });
      for (const y of [2.9, 5.7, 8.5]) { balcony(a, b, n, g, 3.6, 12, y); balcony(a, b, n, g, 17, 25.6, y); for (const [s0, s1] of [[3.6, 12], [17, 25.6]]) { const p = lerp(a, b, s0 / L), q = lerp(a, b, s1 / L); rod([p[0], p[1] + 1.32], [q[0], q[1] + 1.32], y - .2, y + .45, .06, '#6a4228', g); } } }

    // ================= the waterworks' holiday house south of the lane (maps 86 and 85): cream render, orange window surrounds, red tiles
    { const W = '#e3d0b6', PL = '#b0603c', RF = '#a44c38', FR = '#b05c34', g = height(567, 320);
      house({ x0: 555.6, x1: 578, z0: 312.6, z1: 322.2, eaves: 4.6, ridge: 8.3, axis: 'x', wall: W, roof: RF, plinth: PL, over: .55, g });
      house({ x0: 567.4, x1: 577.6, z0: 322, z1: 336.4, eaves: 3.6, ridge: 6.6, axis: 'z', wall: W, roof: RF, plinth: PL, over: .5, g });
      // the west gable, the front to the lane
      { const a = [555.45, 312.6], b = [555.45, 322.2], n = [-1, 0];
        for (const s of [2.2, 4.8, 7.4]) win(a, b, n, g, s, .9, 1.1, 1.5, { fr: FR, bars: 2 });
        for (const s of [3.2, 6.4]) win(a, b, n, g, s, 3.2, 1.05, 1.35, { fr: FR, bars: 2 }); win(a, b, n, g, 4.8, 5.7, .9, .8, { fr: FR, bars: 2 }); }
      { const a = [555.6, 312.45], b = [578, 312.45], n = [0, -1];
        for (const s of [2.5, 6.5, 14.5, 19]) { win(a, b, n, g, s, .9, 1.2, 1.5, { fr: FR, bars: 2 }); win(a, b, n, g, s, 3, 1.1, 1.15, { fr: FR, bars: 2 }); } win(a, b, n, g, 10.5, .05, 1, 2.1, { fr: FR, gl: '#5a3420', bars: 1 }); door(566.1, 312.4, 0, -1); }
      for (const [x, z] of [[563, 318.5], [573, 316]]) { block(x, z, 6.9, .55, 2, .55, '#d8c6ac', 0, g); block(x, z, 8.9, .7, .12, .7, '#7a3a2c', 0, g); }
      house({ x0: 549.5, x1: 567, z0: 334, z1: 345.5, eaves: 5, ridge: 8.8, axis: 'x', wall: W, roof: RF, plinth: PL, over: .5, g: height(558, 340) });
      // its west gable and lane front, seen through the gate from the lane
      { const a = [549.35, 334], b = [549.35, 345.5]; for (const s of [2.5, 5.75, 9]) { win(a, b, [-1, 0], height(558, 340), s, .9, 1.1, 1.4, { fr: FR }); win(a, b, [-1, 0], height(558, 340), s, 3.2, 1.05, 1.3, { fr: FR }); } win(a, b, [-1, 0], height(558, 340), 5.75, 5.7, .9, .9, { fr: FR });
        for (const s of [2.5, 6.5, 10.5, 14.5]) for (const y of [.9, 3.2]) win([549.5, 333.85], [567, 333.85], [0, -1], height(558, 340), s, y, 1.1, 1.3, { fr: FR }); } }
    // its green wire gate with the intercom pillar, the grey bin, the wire fence on to the east
    const wire = (a, b, h, c = '#2f5a40', e = 2.4) => { const L = len(a, b); for (let s = 0; s <= L; s += e) post(...lerp(a, b, s / L), 0, h + .08, .06, c); for (const y of [.12, h * .5, h]) rod(a, b, y, y + .014, .014, c); for (let s = .1; s < L; s += .2) post(...lerp(a, b, s / L), .1, h, .008, c); solid(a, b); };
    { const a = [522.6, 321.6], b = [529.4, 317.6]; wire(a, b, 1.7, '#24482f', 1.3); for (const y of [.2, 1.65]) rod(a, b, y, y + .08, .07, '#24482f');
      block(527.6, 318.55, 0, .45, 1.75, .3, '#b9b6ae', rot(a, b)); block(527.5, 318.35, 1.25, .22, .3, .04, '#d8d8d4', rot(a, b));
      board(524.9, 320.05, 1.25, .5, .3, 330, words('#eceae2', '#2a2c2e', ['▬▬▬▬▬▬', '▬▬▬▬'], .4), 200); board(528.9, 317.7, 1.1, .3, .22, 330, words('#e8c21e', '#1c1a12', ['▬▬'], .5), 150);
      wire([515.8, 320.6], a, 1.5); wire(b, [541, 313.6], 1.45); wire([547.6, 312], [557, 309.4], 1.35);
      block(530, 320.3, 0, .9, 1.25, .8, '#9a9e9c', -.5); block(530, 320.3, 1.25, .96, .12, .86, '#80847f', -.5); addObstacle(530, 320.3, .55, 'post');
      // the ivy column on the fence post
      for (let i = 0; i < 420; i++) { const y = hash(i + 3) * 2.6, r = .32 - y * .04, t = hash(i + 9) * 6.3, x = 549.8 + Math.cos(t) * r, z = 311.4 + Math.sin(t) * r, g = height(x, z), s = .06 + hash(i) * .05; face([[x - s, g + y, z], [x, g + y - s * .6, z + s], [x + s, g + y, z], [x, g + y + s, z - s]], ['#2f4420', '#3d5526', '#4a5e2a'][i % 3]); } addObstacle(549.8, 311.4, .3, 'post'); }

    cyl(520.6, 322.2, 0, .85, .42, .3, '#8a928c'); cyl(520.6, 322.2, .85, 1.15, .3, .06, '#7c847e'); addObstacle(520.6, 322.2, .45, 'post'); // the grey-green bin behind the holiday house's fence

    // ================= south: the chain link along the thicket, the low concrete base of the cypress wall, the sports ground's wall and green net
    wire([470.5, zm(470.5) + 5], [515.8, 320.6], 1.5, '#4f6a50');
    { const P = [557, 566, 578, 590, 603].map(x => [x, zd(x) + 2.6]); for (let i = 1; i < P.length; i++) { rod(P[i - 1], P[i], -.2, .55, .22, '#8d8b84'); wire(P[i - 1], P[i], 1.6, '#3f5a48'); } }
    { const P = [[605, zd(605) + 3], [618, zd(618) + 2.6], [630, 311.8], [641, 313.6]];
      for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; if (i < 3) { const cut = i === 1 ? [608, 610.3] : [619.6, 622]; for (const [u, v] of [[a[0], cut[0]], [cut[1], b[0]]]) { const q = x => [x, a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])]; if (v - u > .2) { rod(q(u), q(v), -.3, 1.05, .25, '#8f8d86'); solid(q(u), q(v), .25, 'wall', .4); for (let x = u; x <= v; x += 2.4) post(...q(x), 1, 2.75, .09, '#1f6a55'); for (const y of [1.5, 2.1, 2.7]) rod(q(u), q(v), y, y + .015, .015, '#5f8a78'); for (let x = u + .1; x < v; x += .25) post(...q(x), 1.05, 2.7, .007, '#6f8c80'); } } continue; } // open where the two mapped footways run through
        rod(a, b, -.3, 1.05, .25, '#8f8d86'); solid(a, b, .25, 'wall', .4); for (let s = 0; s <= len(a, b); s += 2.4) post(...lerp(a, b, s / len(a, b)), 1, 2.75, .09, '#1f6a55'); for (const y of [1.5, 2.1, 2.7]) rod(a, b, y, y + .015, .015, '#5f8a78'); for (let s = .1; s < len(a, b); s += .25) post(...lerp(a, b, s / len(a, b)), 1.05, 2.7, .007, '#6f8c80'); }
      const tag = (x, z, a, t, c) => board(x, z, .6, 2.6, .7, a, (q, W, H) => { q.fillStyle = c; q.font = `italic 700 ${H * .8}px Arial`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(t, W / 2, H / 2); }, 90);
      tag(636, 312.55, 345, 'W8OS', '#2a62b8'); }

    // ================= north: the white base wall with wire along the car park, the hydrant, the white gate of the block with its wooden slats
    { const base = (a, b, h, f) => { rod(a, b, -.3, h, .26, '#d8d6ce'); wire(a, b, f, '#8a9290'); };
      const P = [[469, 311.6], [480, 311], [492, 310.3], [504, 309.4], [516, 308.2], [526, 307], [534.4, 304.4]]; for (let i = 1; i < P.length; i++) base(P[i - 1], P[i], .6, 1.5);
      { const x = 491.8, z = 310.9; cyl(x, z, 0, .72, .11, .1, '#a83428'); cyl(x, z, .72, .86, .14, .05, '#902c22'); block(x, z, .46, .34, .11, .11, '#902c22'); cyl(x, z, .5, .6, .115, .115, '#e8e4dc'); addObstacle(x, z, .16, 'post'); }
      block(534.5, 304.4, 0, .55, 1.85, .4, '#e6e4de'); addObstacle(534.5, 304.4, .3, 'wall'); block(539.7, 304.85, 0, 1.3, 2.05, .3, '#eae8e2'); solid([539.2, 304.82], [540.3, 304.9], .25, 'wall');
      block(533.2, 306, 0, .62, 1.05, .72, '#5f6466'); block(533.2, 306, 1.05, .66, .1, .76, '#4e5355'); addObstacle(533.2, 306, .36, 'post'); // the grey bin left of the gate
      { const a = [534.8, 304.45], b = [539, 304.75]; for (const y of [.12, 1.5]) rod(a, b, y, y + .07, .06, '#b9bcbc'); for (let s = .1; s < len(a, b); s += .2) post(...lerp(a, b, s / len(a, b)), .15, 1.72, .07, '#6a4a34'); solid(a, b);
        board(537.2, 304.72, 1.2, .55, .3, 184, words('#eeece4', '#222', ['KÉRLEK,', 'NE DUDÁLJ!'], .44), 220); board(539.3, 305.03, 1.45, .34, .2, 184, words('#e6e4de', '#222', ['1/B'], .6), 220); board(539.95, 305.03, 1.75, .3, .22, 184, words('#2a3a5a', '#eee', ['1/B'], .6), 220); }
      // the base wall with its mesh on east, along the block
      const R = [[540, 303.8], [546, 302.2], [556, 299.8], [566, 299.2], [580, 300.4], [595, 302.5], [597.4, 302.8]]; for (let i = 1; i < R.length; i++) base(R[i - 1], R[i], .5, 1.45);
      for (const x of [598, 599.9]) { block(x, 302.9, -.1, .4, 1.7, .4, '#d4d0c8'); addObstacle(x, 302.9, .24, 'wall'); }
      rod([600.3, 303], [608, 304.2], -.2, .35, .2, '#a7a59c'); }

    // item 11: the thickets of bare stems as on the December rides (drawn bare in every season; the leafy shrubs among them follow the season)
    for (const [ax, az, bx, bz, h] of [[596, 298.6, 630, 299.6, 3.6], [601, 301.6, 628, 302.6, 2.2], [626, 302.6, 638, 303.8, 3], [606, 318.3, 630, 319.3, 3.4], [578, 312.8, 600, 314.4, 2.6]]) { const L = len([ax, az], [bx, bz]);
      for (let i = 0; i < L * 9; i++) { const H = k => hash(i * 7.3 + k + ax), x = ax + (bx - ax) * H(1) + (H(2) - .5) * .8, z = az + (bz - az) * H(1) + (H(3) - .5) * .7, g = height(x, z), top = h * (.45 + H(4) * .55), ex = x + (H(5) - .5) * 1.4, ez = z + (H(6) - .5) * .8, C = ['#4a3a2c', '#5a4634', '#3a2e22', '#66503a'][i % 4];
        const limb = (x0, y0, z0, x1, y1, z1, w) => { face([[x0 - w, y0, z0], [x0 + w, y0, z0], [x1 + w * .3, y1, z1], [x1 - w * .3, y1, z1]], C); face([[x0, y0, z0 - w], [x0, y0, z0 + w], [x1, y1, z1 + w * .3], [x1, y1, z1 - w * .3]], C); };
        limb(x, g, z, ex, g + top, ez, .022);
        for (let k = 0; k < 6; k++) { const t = .25 + .12 * k, px = x + (ex - x) * t, py = g + top * t, pz = z + (ez - z) * t; limb(px, py, pz, px + (H(10 + k) - .5) * 1.1, py + .15 + H(20 + k) * .7, pz + (H(30 + k) - .5) * .8, .009); } } }

    // item 11: ivy on the old trunks either side of the dirt road
    for (const [cx, cz, h, rr] of [[601, 318.6, 4.5, .45], [592, 314.5, 4, .4], [606.5, 300.2, 3.6, .5], [618.5, 298.5, 4.5, .4], [579, 313.5, 3.4, .4]]) { for (let i = 0; i < 520; i++) { const y = hash(i + cx) * h, q = rr * (1.2 - y / h * .5) * (.6 + hash(i + 5) * .7), t = hash(i + 9 + cz) * 6.3, x = cx + Math.cos(t) * q, z = cz + Math.sin(t) * q, g = height(x, z), k = .06 + hash(i) * .06; face([[x - k, g + y, z], [x, g + y - k * .6, z + k], [x + k, g + y, z], [x, g + y + k, z - k]], ['#2a3c1e', '#384e24', '#44552a'][i % 3]); } addObstacle(cx, cz, .35, 'post'); }

    // the trunk in its coat of ivy behind the wall (568,299)
    { for (let i = 0; i < 900; i++) { const y = hash(i + 3) * 4, r = .34 - y * .04, t = hash(i + 9) * 6.3, x = 567 + Math.cos(t) * r, z = 299.2 + Math.sin(t) * r, g = height(x, z), s = .07 + hash(i) * .06; face([[x - s, g + y, z], [x, g + y - s * .6, z + s], [x + s, g + y, z], [x, g + y + s, z - s]], ['#2f4420', '#3d5526', '#4a5e2a'][i % 3]); } addObstacle(567, 299.2, .45, 'post'); }

    // ================= the concrete poles with their lamps, the wires, the corner's signs and the stone
    { const POLES = [[470.6, 311.9, 1], [497.5, 310.4, 0], [523.5, 306.8, 1], [542.3, 305.7, 1], [573, 299.9, 0], [596.6, 303.6, 0], [625, 305.6, 0], [654, 309.2, 0]];
      for (const [x, z, lamp] of POLES) { const g = height(x, z); cyl(x, z, 0, 9, .18, .11, '#a5a39b', g); for (let y = 1; y < 8.4; y += .7) block(x, z + .14 - y * .006, y, .09, .34, .04, '#5e5c56', 0, g); addObstacle(x, z, .24, 'post');
        if (lamp) { block(x, z + .55, 8.55, .07, .07, 1.1, '#8d9296', 0, g); block(x, z + 1.2, 8.4, .24, .18, .6, '#b9bdc0', 0, g); } }
      for (let i = 1; i < POLES.length; i++) { const [p, q] = [POLES[i - 1], POLES[i]]; for (const off of [0, -.5]) for (let k = 0; k < 8; k++) { const pt = t => { const [x, z] = lerp(p, q, t); return [x, height(p[0], p[1]) + 8.8 + off - Math.sin(t * Math.PI) * .35, z]; }, A = pt(k / 8), B = pt((k + 1) / 8); face([A, B, [B[0], B[1] + .022, B[2]], [A[0], A[1] + .022, A[2]]], '#26282a'); } }
      // the wooden lamp pole by the bank path and the thin grey lamp post in the car park (December panoramas)
      for (const [x, z, h, r, c] of [[642.3, 331, 8, .13, '#6a5138'], [488.2, 309.6, 6, .07, '#8d9296']]) { const g = height(x, z); cyl(x, z, 0, h, r, r * .75, c, g); block(x + .35, z, h - .08, .7, .06, .06, '#8d9296', 0, g); block(x + .75, z, h - .2, .45, .18, .24, '#b9bdc0', 0, g); addObstacle(x, z, r + .06, 'post'); }
      // "behajtani tilos, kivéve kerékpár" at the start of the dirt road
      cyl(541.4, 312.1, 0, 2.5, .035, .035, '#9aa0a4'); addObstacle(541.4, 312.1, .08, 'post');
      board(541.36, 312.06, 2.45, .62, .62, 284, (q, W, H) => { q.fillStyle = '#c8302a'; q.beginPath(); q.arc(W / 2, H / 2, W / 2, 0, 7); q.fill(); q.fillStyle = '#f2f0ea'; q.beginPath(); q.arc(W / 2, H / 2, W * .37, 0, 7); q.fill(); }, 200);
      board(541.36, 312.06, 1.92, .48, .36, 284, words('#eeece6', '#222', ['KIVÉVE', '🚲'], .5), 220);
      // the street name board on the corner, the stone with its plaque, the arrow sign, the dead-end sign
      board(468.2, 310.9, 1.15, .95, .42, 262, words('#eceae4', '#1f2a3a', ['II. kerület · Rómaifürdő', 'Nánási köz'], .42), 200);
      block(465.9, 308.6, -.1, .5, .95, .9, '#b7ad98', .5); board(465.62, 308.72, .55, .42, .48, 242, words('#3a4438', '#c8c8b8', ['▮▮▮', '▮▮▮▮', '▮▮'], .3), 200);
      cyl(470, 312.9, 0, 3.4, .045, .045, '#9aa0a4'); addObstacle(470, 312.9, .1, 'post'); board(470.05, 312.88, 2.5, 1.05, .2, 262, words('#e8e6e0', '#7a5a5a', ['architéma →'], .6), 200);
      cyl(470.2, 323.6, 0, 2.6, .035, .035, '#9aa0a4'); addObstacle(470.2, 323.6, .08, 'post');
      board(470.15, 323.6, 2.6, .5, .6, 270, (q, W, H) => { q.fillStyle = '#2458a8'; q.fillRect(0, 0, W, H); q.fillStyle = '#eee'; q.fillRect(W * .42, H * .3, W * .16, H * .6); q.fillStyle = '#c8302a'; q.fillRect(W * .2, H * .15, W * .6, H * .17); }, 200);
      board(470.15, 323.6, 2.05, .5, .42, 270, words('#eeece6', '#333', ['zsákutca', '──────'], .4), 200); }
  },
});
