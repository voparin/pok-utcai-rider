// Marcus Aurelius köz from Nánási út (x 463) to the bank (x 660): the lane, the corner kiosk, the arcaded house, the white half-timbered house, the
// block with the glass balconies, the two car parks, fences, walls and green walls. Read off the panoramas of photos/cross (mostly 2026-07-07,
// 2025-09-04 and, for the east end, the winter rides), docs/utcak/marcus-aurelius-koz.md. Places are good to 2-3 m, heights to about 1 m.
const interp = L => x => { let i = 1; while (i < L.length - 1 && x > L[i][0]) i++; const [a, b] = L[i - 1], [c, d] = L[i]; return b + (d - b) * (x - a) / (c - a); };
const MID = [[463.6, 209.5], [480, 208.8], [500, 208.7], [520, 208.3], [540, 208.9], [555, 209.8], [565.9, 211.2]];
const PATH = [[565.9, 211.2], [590, 211.3], [602, 211.6], [612, 212], [626, 212.6], [640, 214.8], [648, 215.5], [660.4, 214.5]];
const zm = interp(MID), zp = interp(PATH);
const hash = k => Math.abs(Math.sin(k * 12.9898) * 43758.5453) % 1; // the same leaves at every start
// autumn letters: the colours of the bank's palette in src/nature.js (d dark green, g green, l yellow-green, y yellow, o ochre, b brown, u yellow-brown)
const TONE = ['d', 'g', 'd', 'g', 'd', 'g', 'u', 'd', 'g', 'd', 'y', 'b'], tone = k => TONE[hash(k) * TONE.length | 0];
const tree = (kind, x, z, R, H, B, col, dye) => [kind, +x.toFixed(2), +z.toFixed(2), 1, [R, H, B], dye, col];
const bush = (x, z, s, col) => ['bush', +x.toFixed(2), +z.toFixed(2), +s.toFixed(2), undefined, undefined, col];
// a continuous mass of shrubs along a -> b (its line and height are read off the photos, the single stems are not)
const mass = (ax, az, bx, bz, size, seed, step = 1.6) => { const n = Math.ceil(Math.hypot(bx - ax, bz - az) / step); return Array.from({ length: n + 1 }, (_, i) => bush(ax + (bx - ax) * i / n + hash(seed + i) * .6 - .3, az + (bz - az) * i / n + hash(seed + i + .5) * .6 - .3, size + hash(seed + i * 3) * .8, tone(seed + i * 7))); };

const PLANTS = [
  // north side behind the chain link (x 481-520): conifers by the kiosk, then a dense wall of growth and tall crowns
  ...mass(481.5, 204.8, 519, 204.6, 2.3, 1), ...mass(482, 201.8, 518, 200, 2.8, 30, 2.4),
  // item 3: the young trees of the north verge, their crowns meeting those of the south side over the lane (504,209 and 527,208)
  ...[[493, 205.2, 10], [515.5, 204.6, 11], [528, 204.4, 10.5], [534, 204.8, 9.5], [545, 204.6, 10]].map(([x, z, h], i) => tree('broad', x, z, 4.2, h, 3.4, ['g', 'd', 'l', 'g', 'u'][i])),
  ['thuja', 486.5, 205.3, 1, [1.3, 5.5, .2]], ['thuja', 489, 204.9, 1, [1.2, 5, .2]], tree('spruce', 484, 202, 2, 8, .8),
  ...[[492, 198, 12], [499, 201, 11], [505, 196, 13], [512, 202, 10], [516, 195, 13], [523, 200, 12], [530, 197, 14], [537, 194, 13]].map(([x, z, h], i) => tree('broad', x, z, 3.8, h, 3.2, tone(i + 50))),
  // the young trees of the north verge, their crowns closing over the lane
  ...[[501, 206, 9], [508, 205.6, 10], [515, 205.4, 9.5], [522, 205, 10]].map(([x, z, h], i) => tree('broad', x, z, 4, h, 3.4, tone(i + 70))),
  // item 5: behind the north car park's sheared hedge a closed wall of dark trees and tall shrubs (552-590, 0 bearing)
  ...mass(550, 187.6, 590, 187.6, 3, 90, 1.7), ...mass(549, 184, 590, 184.5, 4, 300, 2.2), ...mass(548, 181, 588, 181, 3.6, 330, 2.6),
  ...[[548, 185], [560, 182.5], [566, 186.5], [577, 182], [583, 185], [591, 187]].map(([x, z], i) => tree('broad', x, z, 4.2, 13 + (i % 3), 2, ['d', 'd', 'g', 'd', 'd', 'g'][i])),
  ...[[545, 188, 14, 'broad'], [551, 186, 16, 'poplar'], [557, 187.5, 13, 'broad'], [563, 185, 15, 'birch'], [569, 188, 12, 'broad'], [574, 186, 16, 'birch'], [580, 188, 14, 'poplar'], [586, 190, 13, 'broad'], [594, 194, 12, 'broad']]
    .map(([k_, z, h, k], i) => tree(k, k_, z, k === 'poplar' ? 2.2 : 3.6, h, 2.5, ['d', 'd', 'g', 'd', 'd', 'g', 'u', 'd', 'g'][i])),
  ...[[556, 194.4], [560, 194.8], [567, 194.2], [572, 194.6]].map(([x, z]) => bush(x, z, .6, 'g')), // the roses on the lawn
  // the yard south of the lane: the plane by the arcaded house, the thujas before its gable, the trees of the car yard
  tree('plane', 523.5, 215.4, 4.2, 14, 4.5, 'l'), ['thuja', 508.9, 212.7, 1, [1.1, 9, .1]], ['thuja', 510.6, 213.6, 1, [1, 8, .1]],
  ['broad', 484.6, 211.8, .5, [1.2, 4.4, 1.9], undefined, 'g'], // the young tree before the arcaded house (488,210 az 270) ['thuja', 491.8, 212, 1, [.8, 6, .1]], ['thuja', 494, 212.2, 1, [.9, 6.5, .1]],
  tree('broad', 529, 230.5, 3.8, 11, 3, 'g'), tree('broad', 517, 233, 3.6, 10, 3, 'd'), tree('broad', 536, 234, 4, 12, 3, 'l'), tree('broad', 546, 236, 4, 11, 3, 'y'), tree('broad', 533, 215.5, 3.2, 9, 3.8, 'g'), tree('broad', 551.5, 236, 3, 12, 2.5, 'u'),
  // by the white house and the path: growth on the north, the bamboo is drawn below
  ...mass(587, 208.6, 601, 208.8, 1.2, 130), ...mass(606, 207.4, 622, 208.2, 1.6, 150),
  // item 6: the crowns close over the narrow path (600,210 az 90, 627,212 az 270), bushes lean in from both sides
  ...[[598, 206.5], [606, 218], [612.5, 206], [619, 218.5], [630, 205.8], [637, 221], [644, 208], [653, 222]].map(([x, z], i) => tree('broad', x, z, 4.6, 12 + (i % 3), 3.4, ['g', 'd', 'l', 'd', 'g', 'd', 'g', 'l'][i])),
  ['plane', 605.5, 207, 1.6, [4.5, 15, 4.5], undefined, 'g'],
  ...mass(603.5, 208.4, 606.5, 208.5, .7, 400, 1.6), ...mass(587, 217.5, 601, 224, 2, 420, 2), ...mass(622, 209.4, 627, 209.6, 1.4, 440),
  ...[[603, 217], [610, 216.5], [615, 205.2], [625, 218], [640.5, 206.5]].map(([x, z], i) => tree('broad', x, z, 4.8, 10, 3, ['d', 'g', 'd', 'g', 'd'][i])),
  ...mass(609, 208.4, 624, 208.8, 1.5, 480, 1.7),
  // item 7: the growth between the path, the wall's end and the grass slope
  // south of the path: ivy and shrubs before the fences, the two great poplars, the trees of the gardens
  ...mass(628, 215, 638, 216.2, .9, 200), ...mass(649, 218, 658, 218, 2.4, 210), ...mass(652, 219.5, 657.5, 219.5, 3, 215), ...mass(483, 205.9, 506, 205.6, 1.1, 220, 2),
  ...mass(610, 220, 658, 222.5, 2.6, 230, 2.6),
  // the two great poplars: the planted tree's own barked trunk, at the width the photos show
  ['poplar', 623.6, 215.2, 1.9, [3.6, 19, 6], undefined, 'u'], ['poplar', 643, 218.2, 1.9, [3.8, 20, 6], undefined, 'y'], // (646,218 on the photos: the part's clearing begins there)
  ...[[608, 222, 11], [616, 224, 12], [632, 221, 12], [640, 224, 11], [654, 222, 12]].map(([x, z, h], i) => tree('broad', x, z, 4, h, 3, tone(i + 240))),
  ...[[608.5, 204, 12], [652, 200, 9], [656, 188, 10]].map(([x, z, h], i) => tree(i ? 'broad' : 'birch', x, z, 3, h, 3, tone(i + 260))),
];

export default () => ({
  roads: [[158, ...MID.flatMap(([x, z]) => [x, z, 3.3])], [160, ...PATH.flatMap(([x, z]) => [x, z, 1.6])]],
  // the corner apron before the kiosk, the drive of the yard, the car park's mouth
  asphalt: [[466, 205, 470, 196, 475, 192.5, 481, 200.5, 481, 207.4, 470, 208], [524, 212, 549, 212, 556, 224, 556, 232.5, 524, 232.5], [468, 210.5, 472.2, 211, 472.2, 217, 476, 217.6, 476, 230, 470, 230]],
  bays: [[551.5, 197, 584.5, 197, 584.5, 209.2, 551.5, 208.2]],
  pavers: [[510.2, 214.2, 524, 214.2, 524, 232.3, 510.2, 232.3]],
  area: [[468, 190, 482, 190, 482, 207, 468, 207], [469, 214, 477, 214, 477, 231, 469, 231], [508, 213, 557, 213, 557, 234, 508, 234], [540, 196, 586, 196, 586, 208, 540, 208]],
  // as the rides of 2026-07 show them; [x, z, bearing of the nose, 1 across]
  cars: [[479.2, 201.8, 140, 0],
    [550, 199.6, 60, 0], [555.6, 198.8, 60, 0], [553.4, 203.6, 0, 1], [563.6, 203.2, 180, 1], [575.6, 203.2, 0, 1],
    [514, 224, 135, 1], [512, 219, 135, 1], [541.5, 227.5, 90, 1], [551, 226, 180, 1], [547, 231, 90, 0]],
  carmix: [[479.2, 201.8, 4, '#2456a0'], [550, 199.6, 0], [555.6, 198.8, 0], [553.4, 203.6, 1], [563.6, 203.2, 7], [575.6, 203.2, 5], [514, 224, 6], [512, 219, 1], [541.5, 227.5, 3], [551, 226, 0], [547, 231, 1]],
  ownhouses: [180, 372, 178],
  footprints: [[475.3, 192.2, 480, 199.8, 482.6, 198.2, 477.9, 190.6], [616, 194, 644, 194, 644, 209, 616, 209], [585.6, 198, 586, 198, 586, 207, 585.6, 207]],
  // nothing placed by rule stays: what grows here is listed above, each from the photos
  nodice: [[465, 182, 662, 262]],
  // the crowns turn green, olive and yellow-brown as on the bank, not the red of the estate (no photo shows red here)
  turns: [[462, 180, 665, 265]],
  clear: [[478, 196, 4], [482.5, 210, 2], [545, 208, 2], [561, 203, 8], [575, 203, 8], [533, 222, 9], [630, 195, 10], [478.8, 210.9, 1.6]],
  noshrub: [[474, 213.8, 2.8], [500, 209, 6], [540, 209, 8], [568, 202, 14], [590, 212, 8], [477, 216, 3], [477, 222, 3], [477, 227, 3], [494, 214.5, 3]],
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
    // a sheared hedge or a creeper-grown fence: a dark core and leaves all over it, the same in every season (no winter photo of them)
    const hedge = (a, b, h, t, cols, seed = 1, rough = .12, core = '#1f3018') => { const L = len(a, b), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-u[1], u[0]];
      rod(a, b, 0, h - .12, t - .2, core);
      for (let i = 0, N = Math.round(L * (h + t) * 190); i < N; i++) { const H = k => hash(seed + i * 5.3 + k), s0 = H(1) * L, top = H(2) < t / (2 * h + t), side = H(3) < .5 ? -1 : 1, d = top ? (H(4) - .5) * t : side * (t / 2 - .06 + H(4) * rough), y = top ? h - .1 + H(5) * rough : .05 + H(5) * (h - .1), x = a[0] + u[0] * s0 + n[0] * d, z = a[1] + u[1] * s0 + n[1] * d, g = height(x, z), r = .05 + H(6) * .05, q = H(7) * 6.3, c = Math.cos(q) * r, w = Math.sin(q) * r, f = top ? n : u;
        face([[x - f[0] * c, g + y - w, z - f[1] * c], [x + f[0] * w * .6, g + y - c * .6, z + f[1] * w * .6], [x + f[0] * c, g + y + w, z + f[1] * c], [x - f[0] * w * .6, g + y + c * .6, z - f[1] * w * .6]], cols[i % cols.length]); }
      for (const [p, q] of [[a, b]]) solid(p, q, t / 2 - .1, 'fence'); };
    // a clipped or spreading evergreen mound: leaves over a half ellipsoid
    const mound = (x, z, rx, ry, cols, seed, solidR = .6) => { const g = height(x, z);
      for (let i = 0, N = Math.round(rx * (rx + ry) * 520); i < N; i++) { const H = k => hash(seed + i * 3.7 + k), a = H(1) * 6.283, e = Math.asin(H(2)), q = .72 + H(3) * .36, px = x + Math.cos(a) * Math.cos(e) * rx * q, pz = z + Math.sin(a) * Math.cos(e) * rx * q, py = g + Math.sin(e) * ry * q + .03, k = (.05 + H(4) * .05) * Math.max(1, rx * .9), t = H(5) * 6.3, c = Math.cos(t) * k, w = Math.sin(t) * k;
        face([[px - c, py - w * .5, pz - w], [px + w * .5, py - c * .6, pz - c * .5], [px + c, py + w * .5, pz + w], [px - w * .5, py + c * .6, pz + c * .5]], cols[i % cols.length]); }
      put(tint(new T.SphereGeometry(1, 10, 6, 0, 6.3, 0, 1.6).scale(rx * .6, ry * .6, rx * .6).toNonIndexed(), '#1b2b16'), x, z, 0, g);
      addObstacle(x, z, solidR, 'post'); };
    const YEW = ['#22381a', '#2c4520', '#1c2f16', '#355226'], VINE = ['#3c5a24', '#4a6a2a', '#2f4a1e', '#5a742e'];

    // ================= ground: the red brick car park with its white bay lines, the slab strip along the white house, the earth of the path
    sheet(551.5, 584.5, flat(197), x => zm(x) - 1.6, ground(.74, .46, .4, 2), .014, .7);
    for (let x = 551.6; x <= 584.4; x += 2.75) { sheet(x - .05, x + .05, flat(197.2), flat(207.3), ground(1, 1, .98, 4), .02, 9); }
    for (let x = 558; x < 601; x += 1.05) block(x + .5, 212.45, -.02, 1, .06, .8, '#9d9a92');
    const EARTH = ground(.55, .45, .35);
    sheet(586, 660, x => zp(x) - 1.7, x => zp(x) - .8, EARTH); sheet(601, 660, x => zp(x) + .8, x => zp(x) + 1.9, EARTH);
    // ivy over the ground along the path's south side
    for (let i = 0; i < 2400; i++) { const x = 603 + hash(i + 21) * 56, z = zp(x) + .95 + hash(i + 77) * 1.1, g = height(x, z), s2 = .045 + hash(i + 5) * .035, t = hash(i + 9) * 6.3, y = .04 + hash(i + 13) * .22;
      face([[x - Math.cos(t) * s2, g + y, z - Math.sin(t) * s2], [x + Math.sin(t) * s2 * .6, g + y + .04, z - Math.cos(t) * s2 * .6], [x + Math.cos(t) * s2, g + y, z + Math.sin(t) * s2], [x - Math.sin(t) * s2 * .6, g + y - .02, z + Math.cos(t) * s2 * .6]], ['#2f4420', '#3d5526', '#4a5e2a', '#58602a'][i % 4]); }

    // ================= the arcaded yellow house at the corner (map 180): the west block with its gable to the lane, three dormers over the arcade; the lower east wing
    { const g = height(490, 219), W = '#ddcf9f', WH = '#e9e6da', PL = '#8a4a3c', TL = '#a2553a', FR = '#6b3e22';
      // west block: the arcade wall is set 1.4 m back behind five arches
      { const x0 = 479.1, x1 = 490, z0 = 213, z1 = 229, e = 4.4, rz = 8.9, m = (x0 + x1) / 2;
        for (const [a, b] of [[[x0 + 1.5, z0], [x1, z0]], [[x1, z0], [x1, z1]], [[x1, z1], [x0 + 1.5, z1]], [[x0 + 1.5, z1], [x0 + 1.5, z0]]]) { rod(a, b, -.6, e, .24, W, g); rod(a, b, -.6, .55, .27, PL, g); }
        // the arcade: white columns, the white band with its round arches, the end walls
        const P = [z0, z0 + 3.2, z0 + 6.4, z0 + 9.6, z0 + 12.8, z1];
        for (const z of P) { cyl(x0 + .15, z, .45, 2.35, .17, .15, WH, g); block(x0 + .15, z, 2.3, .42, .14, .42, WH, 0, g); block(x0 + .15, z, 0, .42, .45, .42, WH, 0, g); addObstacle(x0 + .15, z, .22, 'post'); }
        for (let i = 0; i < 5; i++) { const zc = (P[i] + P[i + 1]) / 2, r = (P[i + 1] - P[i]) / 2 - .15; for (let k = 0; k < 10; k++) { const a0 = Math.PI * k / 10, a1 = Math.PI * (k + 1) / 10, A = [zc + Math.cos(a0) * r, 2.44 + Math.sin(a0) * r * .62], B = [zc + Math.cos(a1) * r, 2.44 + Math.sin(a1) * r * .62];
              face([[x0, g + A[1], A[0]], [x0, g + B[1], B[0]], [x0, g + 3.75, B[0]], [x0, g + 3.75, A[0]]], WH); }
          for (const [a, b] of [[P[i], zc - r], [zc + r, P[i + 1]]]) face([[x0, g + 2.4, a], [x0, g + 2.4, b], [x0, g + 3.75, b], [x0, g + 3.75, a]], WH); }
        rod([x0, z0], [x0, z1], 3.75, e, .2, WH, g); rod([x0 + .7, z0], [x0 + .7, z1], 3.7, 3.8, 1.45, WH, g); rod([x0, z0], [x0, z1], e - .12, e, .34, WH, g);
        for (const z of [z0 + .05, z1 - .05]) rod([x0, z], [x0 + 1.6, z], 2.4, e, .14, W, g);
        // behind the arches: arched windows and the brown door
        for (let i = 0; i < 5; i++) if (i !== 2) win([x0 + 1.36, z0], [x0 + 1.36, z1], [-1, 0], g, (P[i] + P[i + 1]) / 2 - z0, .9, 1.4, 1.25, { arch: 1, fr: FR, bars: 3, rows: 2 });
        win([x0 + 1.36, z0], [x0 + 1.36, z1], [-1, 0], g, 8, .3, 1.7, 1.9, { arch: 1, fr: FR, gl: '#4a2a18', bars: 2 }); door(x0 + 1.3, 221, -1, 0);
        for (let k = 0; k < 3; k++) rod([x0 - .2 - k * .3, 219.6], [x0 - .2 - k * .3, 222.4], -.3, .36 - k * .12, .34, '#a4503c', g);
        // roof: ridge north-south, gables north and south
        const low = e - .2, P3 = (x, y, z) => [x, g + y, z];
        face([P3(x0 - .4, low, z0 - .35), P3(x0 - .4, low, z1 + .35), P3(m, rz, z1 + .35), P3(m, rz, z0 - .35)], TL); face([P3(x1 + .4, low, z0 - .35), P3(x1 + .4, low, z1 + .35), P3(m, rz, z1 + .35), P3(m, rz, z0 - .35)], TL);
        for (const z of [z0, z1]) face([P3(x0, e, z), P3(x1, e, z), P3(m, rz - .05, z), P3(m, rz - .05, z)], W);
        for (const [a, b] of [[[x0 - .4, z0 - .37], [m, z0 - .37]], [[m, z0 - .37], [x1 + .4, z0 - .37]]]) { const ya = a[0] < m - 1 ? low : rz, yb = b[0] > m + 1 ? low : rz; face([P3(a[0], ya - .14, a[1]), P3(b[0], yb - .14, b[1]), P3(b[0], yb + .02, b[1]), P3(a[0], ya + .02, a[1])], '#7a4a32'); }
        // the north front along the lane: the tall arched window, the cornice, windows above, two arched ones in the gable
        const a = [x0 + 1.5, z0 - .1], b = [x1, z0 - .1]; rod(a, b, 3.05, 3.2, .14, WH, g);
        win(a, b, [0, -1], g, 6.6, .75, 1.3, 1.8, { arch: 1, fr: WH, bar: FR, bars: 3, rows: 3, gl: '#3a2a20' });
        for (const s of [2.2, 5.6]) win([x0, z0 - .02], [x1, z0 - .02], [0, -1], g, s + 1.6, 4.7, .75, 1.3, { arch: 1, fr: WH, bar: FR });
        for (const s of [2.5, 7.3]) win(a, b, [0, -1], g, s, 3.5, .8, .8, { fr: WH, bar: FR });
        rod([x0 + .35, z0 - .2], [x0 + .35, z0 - .19], 0, e, .1, '#9aa0a2', g);
        // the three dormers on the west slope: grey cheeks, a round head, a brown window
        for (const z of [216.2, 221, 225.8]) { const xf = x0 + 1.05, y0 = 5.05, G = '#7d8288';
          face([P3(xf, y0, z - .85), P3(xf, y0, z + .85), P3(xf, y0 + 1.15, z + .85), P3(xf, y0 + 1.15, z - .85)], G);
          for (const s of [-.85, .85]) face([P3(xf, y0, z + s), P3(xf, y0 + 1.15, z + s), P3(xf + 2, 6.9, z + s), P3(xf + .7, y0 + .3, z + s)], G);
          for (let i = 0; i < 8; i++) { const p = Math.PI * i / 8, q = Math.PI * (i + 1) / 8, A = [z + Math.cos(p) * .85, y0 + 1.15 + Math.sin(p) * .6], B = [z + Math.cos(q) * .85, y0 + 1.15 + Math.sin(q) * .6]; face([P3(xf, y0 + 1.15, z), P3(xf, A[1], A[0]), P3(xf, B[1], B[0]), P3(xf, B[1], B[0])], G); face([P3(xf - .1, A[1] + .05, A[0]), P3(xf - .1, B[1] + .05, B[0]), P3(xf + 2.2, B[1] + .05, B[0]), P3(xf + 2.2, A[1] + .05, A[0])], '#6f747a'); }
          win([xf, z - .85], [xf, z + .85], [-1, 0], g, .85, y0 + .2, .95, .8, { arch: 1, fr: FR, bars: 2 }); }
      }
      // east wing: two floors, hipped roof, the lane front with windows, the yard front with three arches, door and a dormer
      house({ x0: 490, x1: 497, z0: 217.6, z1: 229.2, eaves: 5.2, ridge: 8, axis: 'x', wall: W, roof: TL, plinth: PL, over: .4, g });
      house({ x0: 497, x1: 507.6, z0: 213.8, z1: 229.2, eaves: 5.4, ridge: 8.4, axis: 'x', wall: W, roof: TL, plinth: PL, over: .4, hip: 3.6, g });
      { const a = [497, 213.66], b = [507.6, 213.66], n = [0, -1]; rod(a, b, 3.1, 3.25, .14, WH, g);
        for (const s of [2, 5.5]) { win(a, b, n, g, s, .9, 1.1, 1.3, { arch: 1, fr: WH, bar: FR, bars: 3, rows: 2 }); win(a, b, n, g, s, 3.7, 1, 1.1, { fr: WH, bar: FR }); } win(a, b, n, g, 8.4, 3.7, 1, 1.1, { fr: WH, bar: FR });
        win(a, b, n, g, 9.5, .1, 1.3, 1.9, { arch: 1, fr: WH, gl: '#3b3a2e', bars: 1 }); cyl(507.5, 213.75, 0, 2.1, .17, .15, WH, g); }
      { const a = [507.75, 214], b = [507.75, 229], n = [1, 0];
        for (const s of [3, 6.2, 9.4]) win(a, b, n, g, s, .05, 2.2, 1.7, { arch: 1, fr: WH, gl: s === 6.2 ? '#4a2a18' : '#3d3a30', bars: s === 6.2 ? 2 : 1 });
        for (const s of [1.6, 4.8, 8, 11.2]) { cyl(508.25, 214 + s, 0, 2.05, .16, .14, WH, g); block(508.25, 214 + s, 2.02, .4, .14, .4, WH, 0, g); addObstacle(508.25, 214 + s, .2, 'post'); }
        for (const s of [12.4]) win(a, b, n, g, s, .9, 1.1, 1.2, { fr: WH, bar: FR }); for (const s of [3, 9.4]) win(a, b, n, g, s, 3.6, 1.1, 1.1, { fr: WH, bar: FR });
        rod(a, b, 3.1, 3.25, .14, WH, g); door(507.8, 220.2, 1, 0); }
    }
    // item 1: the sheared yew hedges either side of the entrance (turning along the lane at the north end), the narrow sign frame between two posts,
    // the black anchor by the path to the door, three flagpoles
    { hedge([476.9, 213], [477, 220], 1.3, 1.05, YEW, 11); hedge([477, 223], [477.1, 229], 1.3, 1.05, YEW, 23); hedge([477.4, 212.6], [480.2, 212.5], 1.2, .9, YEW, 37);
      for (const [x, z, rx, ry] of [[474.5, 213.8, 1.25, .95], [473.6, 215.4, 1, .75], [475.4, 215, .9, .7], [474.2, 212.4, .75, .6]]) mound(x, z, rx, ry, YEW, x * 7 + z);
      mound(478.4, 223.6, .7, .9, YEW, 5, .5); // the round clipped bush before the right-hand hedge
      const A = [473.4, 213.3], B = [475, 213]; for (const p of [A, B]) { post(...p, 0, 2.95, .09, '#8d8a84'); post(...p, 2.2, 2.97, .1, '#4a6288'); addObstacle(...p, .08, 'post'); }
      for (const y of [1.15, 1.9, 2.85]) rod(A, B, y, y + .06, .05, '#8d9092'); for (const t of [.1, .9]) post(...lerp(A, B, t), 1.15, 2.9, .07, '#d8d8d2'); rod(A, B, 2.6, 2.85, .03, '#e2e2dc');
      { const x = 476.6, z = 221.5, K = '#1a1a1c'; post(x, z, 0, 1.45, .1, K); rod([x, z - .32], [x, z + .32], 1.2, 1.28, .07, K); for (let i = 0; i < 10; i++) { const p = Math.PI * (1.08 + .84 * i / 10), q = Math.PI * (1.08 + .84 * (i + 1) / 10), g = height(x, z); face([[x - .05, g + .62 + Math.sin(p) * .5, z + Math.cos(p) * .55], [x - .05, g + .62 + Math.sin(q) * .5, z + Math.cos(q) * .55], [x - .05, g + .74 + Math.sin(q) * .5, z + Math.cos(q) * .55], [x - .05, g + .74 + Math.sin(p) * .5, z + Math.cos(p) * .55]], K); } addObstacle(x, z, .3, 'post'); }
      for (const z of [224.6, 226.4, 228.2]) { cyl(477.9, z, 0, 6.5, .05, .035, '#d8d8d4'); addObstacle(477.9, z, .07, 'post'); } }

    // ================= the corner kiosk, "Mister Wega": flat hut with a striped awning, the green name board, two umbrellas, fruit crates
    { const a = [475.4, 192.2], b = [480, 199.8], n = [-.855, .519], c = [a[0] - n[0] * 3, a[1] - n[1] * 3], d = [b[0] - n[0] * 3, b[1] - n[1] * 3], g = height(477.7, 196), P = (s, out) => { const p = lerp(a, b, s / len(a, b)); return [p[0] + n[0] * out, p[1] + n[1] * out]; }, L = len(a, b);
      for (const [p, q] of [[c, d], [a, c], [b, d]]) rod(p, q, -.3, 2.7, .2, '#d9d7d0', g); rod(a, b, -.3, 2.5, .12, '#c9c7c0', g); face([V(a, g + 2.72), V(b, g + 2.72), V(d, g + 2.72), V(c, g + 2.72)], '#8a8a86');
      for (let s = .5; s < L - .6; s += 1.45) win(a, b, n, g, s + .55, .7, 1.2, 1.55, { fr: '#e8e8e4', bars: 2 });
      for (let s = 0, i = 0; s < L; s += .35, i++) { const e = Math.min(L, s + .35); face([V(P(s, .05), g + 2.75), V(P(e, .05), g + 2.75), V(P(e, .95), g + 2.3), V(P(s, .95), g + 2.3)], i % 2 ? '#e88a2a' : '#f0e8d8'); }
      const m = P(L * .5, .14); board(m[0], m[1], 3.12, 5.2, .75, 239, (q, W, H) => { q.fillStyle = '#3f8a2e'; q.fillRect(0, 0, W, H); q.fillStyle = '#f2d32a'; q.font = `700 ${H * .7}px Arial`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('Mister Wega', W * .45, H * .54); for (let i = 0; i < 14; i++) { q.fillStyle = ['#d8402a', '#e8a020', '#8a2a4a'][i % 3]; q.beginPath(); q.arc(W * (.86 + hash(i) * .12), H * (.15 + hash(i + 3) * .7), H * .13, 0, 7); q.fill(); } }, 120);
      solid(a, b, .4, 'wall'); solid(c, d, .3, 'wall');
      for (const [s, c2] of [[L * .45, '#d8534a'], [L * .78, '#c9b45a']]) { const [x, z] = P(s, 2); cyl(x, z, 0, 2.3, .03, .03, '#dddddd', g); addObstacle(x, z, .12, 'post'); for (let i = 0; i < 8; i++) { const p = i / 8 * 6.283, q = (i + 1) / 8 * 6.283; face([[x, g + 2.6, z], [x + Math.cos(p) * 1.2, g + 2.12, z + Math.sin(p) * 1.2], [x + Math.cos(q) * 1.2, g + 2.12, z + Math.sin(q) * 1.2], [x, g + 2.6, z]], c2); } }
      for (let i = 0; i < 7; i++) { const [x, z] = P(1.4 + i * .95, 1.15); block(x, z, 0, .7, .45 + (i % 3) * .12, .45, ['#8a6a44', '#3a3a34', '#9a7a50'][i % 3], rot(a, b), g); for (let k = 0; k < 14; k++) block(x + (hash(i * 20 + k) - .5) * .5, z + (hash(i * 20 + k + 7) - .5) * .5, .45 + (i % 3) * .12, .11, .1, .11, ['#c8382a', '#e89028', '#6a8a2a', '#d8c040'][(i + k % 2) % 4], 0, g); addObstacle(x, z, .35, 'post'); }
      // the P board on the corner pole, the wooden fence left of the hut
      board(470, 208.75, 2.55, .75, .85, 260, (q, W, H) => { q.fillStyle = '#3f8a3a'; q.fillRect(0, 0, W, H); q.fillStyle = '#2458a8'; q.fillRect(W * .2, H * .15, W * .6, H * .5); q.fillStyle = '#fff'; q.font = `700 ${H * .42}px Arial`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('P', W / 2, H * .41); q.fillStyle = '#e8c040'; q.fillRect(W * .12, H * .75, W * .76, H * .08); });
      for (let t = 0; t <= 1; t += .035) post(...lerp([470.6, 192.4], [475.2, 191.9], t), 0, 1.75, .13, '#6b4a32'); solid([470.6, 192.4], [475.2, 191.9]); }

    board(469.82, 208.58, 1.9, .34, .4, 260, words('#eeeeea', '#222', ['Nánási út', '3'], .5), 220); // the house number on the corner pole

    // item 2: the creeper-grown fence right along the north side of the lane (488,210 az 270)
    hedge([478.8, 206.35], [489, 206.4], 1.85, .85, VINE, 51, .3); hedge([489, 206.4], [500.5, 206.35], 1.6, .8, VINE, 67, .3);

    // ================= north side: chain link x 481-531, the yellow wall x 521-551 with its white gate, lamp and red hydrant
    { const a = [481, 206.9], b = [530.8, 206.7]; for (let x = 481; x <= 530.8; x += 2.6) post(x, interp([a, b])(x), 0, 1.5, .06, '#7a807c'); for (const y of [.4, .9, 1.42]) rod(a, b, y, y + .012, .012, '#8a908c'); for (let x = 481; x < 530.8; x += .22) post(x, interp([a, b])(x), .1, 1.42, .008, '#8a908c'); solid(a, b); }
    const stucco = (a, b, h, c, cope = '#8a5a44', pl = '#b09a94') => { rod(a, b, -.3, h, .28, c); rod(a, b, -.3, .32, .3, pl); rod(a, b, h, h + .09, .4, cope); solid(a, b, .25, 'wall', .4); };
    stucco([530.8, 206.75], [536.6, 206.9], 1.95, '#d9c98e'); stucco([540.4, 207], [550.8, 207.3], 1.95, '#d9c98e'); stucco([530.8, 206.75], [530.6, 200], 1.95, '#d9c98e'); block(529.7, 206.95, .2, .42, .75, .24, '#c9cbc6');
    rod([536.7, 206.9], [540.3, 207], .08, 1.85, .06, '#dcdedc'); for (let x = 536.9; x < 540.3; x += .45) rod([x, 206.95], [x + .03, 206.95], .08, 1.86, .09, '#b9bcbc'); solid([536.7, 206.9], [540.3, 207]);
    cyl(551.4, 206.9, 0, 6, .09, .07, '#a7abad'); block(551.4, 207.3, 5.95, .3, .14, .75, '#8d9296'); addObstacle(551.4, 206.9, .12, 'post');
    { const x = 552.5, z = 206.9; cyl(x, z, 0, .72, .11, .1, '#a83428'); cyl(x, z, .72, .86, .14, .05, '#902c22'); block(x, z, .46, .34, .11, .11, '#902c22'); cyl(x, z, .5, .6, .115, .115, '#e8e4dc'); addObstacle(x, z, .16, 'post'); }
    // the second hydrant beside the black car, as the panoramas 564,209 and 574,211 show it
    { const x = 571.6, z = 207.2; cyl(x, z, 0, .72, .11, .1, '#a83428'); cyl(x, z, .72, .86, .14, .05, '#902c22'); block(x, z, .46, .34, .11, .11, '#902c22'); cyl(x, z, .5, .6, .115, .115, '#e8e4dc'); addObstacle(x, z, .16, 'post'); }
    for (const x of [541.4, 542.3]) { block(x, 205.9, 0, .58, 1, .72, '#2f5a3a'); block(x, 205.9, 1, .62, .08, .76, '#274c31'); addObstacle(x, 205.9, .34, 'post'); }
    // the poles of the lane and the wires
    { const P = [[470, 208.6, 8.5, '#6a5138', .14], [470.3, 195.2, 3.2, '#6a5138', .08], [480.3, 206.8, 7, '#8d9396', .09], [498, 206.65, 8, '#5a4330', .13], [509.5, 206.75, 7.5, '#8d9396', .1], [529.9, 206.5, 7.5, '#6a5138', .12], [601.6, 209.3, 8, '#6a5138', .13]];
      for (const [x, z, h, c, r] of P) { cyl(x, z, 0, h, r, r * .75, c); addObstacle(x, z, r + .03, 'post'); }
      const wire = (p, q) => { for (let i = 0; i < 8; i++) { const pt = t => { const [x, z] = lerp(p, q, t); return [x, height(p[0], p[1]) + p[2] + (q[2] - p[2]) * t - Math.sin(t * Math.PI) * .25, z]; }, A = pt(i / 8), B = pt((i + 1) / 8); face([A, B, [B[0], B[1] + .025, B[2]], [A[0], A[1] + .025, A[2]]], '#26282a'); } };
      wire([470, 208.6, 6.3], [498, 206.65, 7.7]); wire([498, 206.65, 7.7], [509.5, 206.75, 7.3]); wire([509.5, 206.75, 7.3], [529.9, 206.5, 7.3]); wire([529.9, 206.5, 7.3], [551.4, 206.9, 5.8]); }

    // ================= the north car park's far side: green wire fence, the lawn's playground tower with red roof and slide, the yellow shelter at the east end
    { const G = '#4f6a50'; for (let x = 552; x <= 584; x += 2.6) post(x, 196.6, 0, 1.15, .06, G); for (const y of [.15, .65, 1.1]) rod([552, 196.6], [584, 196.6], y, y + .014, .014, G); for (let x = 552; x < 584; x += .2) post(x, 196.6, .1, 1.1, .007, '#6f7d6c'); solid([552, 196.6], [584, 196.6]);
      sheet(552, 585, flat(192), flat(196.8), ground(.42, .55, .3), .013);
      hedge([550, 190.6], [568, 190.6], 1.9, 1.3, YEW, 71); hedge([568, 190.6], [585.6, 190.8], 1.9, 1.3, YEW, 89);
      for (const x of [560.5, 576]) board(x, 196.68, .85, .5, .2, 180, words('#eeeee8', '#55565a', ['▬▬▬▬'], .6), 120);
      board(569.5, 196.68, .95, .42, .52, 180, (q, W, H) => { q.fillStyle = '#eeeee8'; q.fillRect(0, 0, W, H); q.strokeStyle = '#c8302a'; q.lineWidth = 6; q.fillStyle = '#24489a'; q.beginPath(); q.arc(W / 2, H * .3, H * .2, 0, 7); q.fill(); q.stroke(); q.beginPath(); q.moveTo(W / 2 - H * .14, H * .16); q.lineTo(W / 2 + H * .14, H * .44); q.moveTo(W / 2 + H * .14, H * .16); q.lineTo(W / 2 - H * .14, H * .44); q.stroke(); q.fillStyle = '#8a2a22'; for (let i = 0; i < 4; i++) q.fillRect(W * .12, H * (.6 + i * .09), W * .76, H * .04); });
      for (const [dx, dz] of [[-.7, -.7], [.7, -.7], [-.7, .7], [.7, .7]]) post(558 + dx, 193.6 + dz, 0, 2.5, .1, '#8a5a34');
      block(558, 193.6, 1.1, 1.6, .1, 1.6, '#8a5a34'); for (const [a, b] of [[[557.1, 192.7], [558.9, 192.7]], [[557.1, 192.7], [557.1, 194.5]], [[558.9, 192.7], [558.9, 194.5]]]) rod(a, b, 1.55, 2, .06, '#8a5a34');
      for (const s of [-1, 1]) face([[558 + s * 1.1, height(558, 193.6) + 2.45, 192.6], [558 + s * 1.1, height(558, 193.6) + 2.45, 194.6], [558, height(558, 193.6) + 3.2, 194.6], [558, height(558, 193.6) + 3.2, 192.6]], '#a43c2c');
      face([[558.9, height(560, 193.6) + 1.2, 193.3], [558.9, height(560, 193.6) + 1.2, 193.9], [561.4, height(560, 193.6) + .15, 193.9], [561.4, height(560, 193.6) + .15, 193.3]], '#b8342a'); solid([557.3, 193.6], [561.2, 193.6], .8, 'post', 1);
      stucco([585.8, 198], [585.8, 204.6], 1.9, '#d9c98e', '#4a3226'); stucco([585.8, 206], [585.8, 208.6], 1.9, '#d9c98e', '#4a3226');
      for (let k = 0; k < 7; k++) rod([585.8, 204.75 + k * .18], [585.8, 204.77 + k * .18], .1, 1.75, .04, '#2b2d30'); for (const y of [.15, 1.6]) rod([585.8, 204.65], [585.8, 205.95], y, y + .05, .05, '#2b2d30'); solid([585.8, 204.6], [585.8, 206]);
      { const g = height(587, 202); face([[584.4, g + 2.45, 198], [588.4, g + 2.75, 198], [588.4, g + 2.75, 208.4], [584.4, g + 2.45, 208.4]], '#3e2a22'); rod([584.45, 198], [584.45, 208.4], 2.3, 2.47, .12, '#4a2e22', g); for (const z of [198.2, 203, 208.2]) post(584.5, z, 0, 2.4, .12, '#4a2e22', g); }
      block(585.62, 207.3, 1.25, .05, .3, .2, '#c9ccca');
      // the "no parking" sign on the wall (June panorama)
      board(585.68, 199.6, 1.45, .36, .36, 270, (q, W, H) => { q.fillStyle = '#eeeeea'; q.fillRect(0, 0, W, H); q.strokeStyle = '#c8302a'; q.lineWidth = W * .09; q.beginPath(); q.arc(W / 2, H / 2, W * .36, 0, 7); q.stroke(); q.beginPath(); q.moveTo(W * .25, H * .25); q.lineTo(W * .75, H * .75); q.stroke(); }, 200); }

    // ================= the white house with the dark timber front (map 372)
    { const g = height(578, 218), W = '#e6e5df', PL = '#5a3c38', RF = '#473329', TB = '#3a2a1e';
      // the main body, its ridge east-west, the low front of the west end with its half timbering, the south wing
      house({ x0: 561.6, x1: 601.2, z0: 213.2, z1: 222.8, eaves: 7.4, ridge: 11.2, axis: 'x', wall: W, roof: RF, plinth: PL, over: .7, g });
      house({ x0: 557, x1: 561.6, z0: 212.9, z1: 223.6, eaves: 2.8, ridge: 7.3, axis: 'x', wall: W, roof: RF, plinth: PL, over: .7, g });
      house({ x0: 581, x1: 593.5, z0: 222.8, z1: 232.4, eaves: 5.2, ridge: 8, axis: 'z', wall: W, roof: RF, plinth: PL, over: .5, g });
      const a = [556.86, 212.9], b = [556.86, 223.6], n = [-1, 0], M = 5.35, P = (s, y, d = .07) => [556.86 - d, g + y, 212.9 + s];
      const beam = (s0, y0, s1, y1, w = .2) => { const L = Math.hypot(s1 - s0, y1 - y0), px = -(y1 - y0) / L * w / 2, py = (s1 - s0) / L * w / 2; face([P(s0 + px, y0 + py), P(s1 + px, y1 + py), P(s1 - px, y1 - py), P(s0 - px, y0 - py)], TB); };
      beam(-.6, 2.25, M, 7.35, .3); beam(M, 7.35, 11.3, 2.25, .3); beam(M, 0, M, 7.2); beam(.12, 0, .12, 2.8, .24); beam(10.58, 0, 10.58, 2.8, .24); beam(3.2, 5.45, 7.5, 5.45);
      // the two pointed arches of timber
      for (const [s0, s1] of [[.15, M], [M, 10.55]]) { const m = (s0 + s1) / 2, top = 5.2; for (const [e, d] of [[s0, 1], [s1, -1]]) { let prev = [e, .2]; for (let i = 1; i <= 8; i++) { const t = i / 8, p = [e + d * Math.abs(m - e) * t * t, .2 + (top - .2) * Math.sin(t * Math.PI / 2)]; beam(...prev, ...p, .18); prev = p; } } }
      for (const s of [2.75, 8]) win(a, b, n, g, s, 3.15, .8, 1.5, { gl: '#8fa4ac' });
      for (const [s, h] of [[2.3, 2.1], [4.5, 2], [6.5, 2], [8.6, 2.1]]) win(a, b, n, g, s, s > 2.5 && s < 8 ? .15 : .35, .85, h - .2, { gl: '#8fa4ac', bars: 1 });
      // the tall gable behind with its round window
      eye([561.45, 213.2], [561.45, 222.8], [-1, 0], g, 3.6, 7.9, .45);
      // the west end's low porch wall and timber deck rail
      rod([555.2, 212.9], [556.8, 212.9], -.3, 1.55, .35, W, g); for (let z = 213.4; z < 224; z += 1.2) post(555.4, z, 0, .85, .09, '#6b3a24'); for (const y of [.45, .82]) rod([555.4, 213.4], [555.4, 223.9], y, y + .08, .08, '#6b3a24', g);
      // the long front on the lane: small deep windows, round-headed ones, a vent, the steel flue, the downpipe, the rafter ends
      { const a = [561.6, 213.06], b = [601.2, 213.06], n = [0, -1];
        for (const [x, y, w, h] of [[566, 3.9, .75, .65], [575, 2.2, .6, .7], [584.5, 3.9, .75, .65], [596.5, 2.6, .75, .7], [570, 5.7, .7, .55], [590, 5.7, .7, .55]]) win(a, b, n, g, x - 561.6, y, w, h, { fr: '#d8d7d0' });
        for (const x of [589.6]) win(a, b, n, g, x - 561.6, 1.15, 1.4, .72, { arch: 1, fr: '#d8d7d0', bar: TB, bars: 4, rows: 2 }); // the big half-round window by the walk
        for (const x of [580, 598.8]) win(a, b, n, g, x - 561.6, 1.5, .8, .6, { arch: 1, fr: '#d8d7d0', bar: TB });
        win(a, b, n, g, 10.6, .05, .9, 2.05, { fr: '#d8d7d0', gl: '#6a6a66', bars: 1 }); door(572.2, 213, 0, -1);
        for (let k = 0; k < 6; k++) rod([571.6, 213.02], [572.4, 213.02], 4.6 + k * .09, 4.64 + k * .09, .05, '#8d9092', g);
        cyl(563.2, 212.8, 2.6, 8.3, .16, .16, '#b9bdbf', g); for (const y of [3.4, 5.2, 7]) cyl(563.2, 212.8, y, y + .08, .19, .19, '#8d9194', g);
        cyl(600.8, 212.95, 0, 7.3, .06, .06, '#9aa0a2', g);
        for (let x = 562.4; x < 601; x += 1.25) block(x, 212.75, 7, .14, .2, .7, TB, 0, g); }
      for (const [x, z] of [[586, 232.55], [589.5, 232.55]]) win([x - 1, z], [x + 1, z], [0, 1], g, 1, 1, 1, 1.3, {}); }

    // ================= the white house south of the yard (map 178), glazed stair bay and brown wooden windows; its roof is not seen
    { const g = height(509, 247), W = '#e7e5dd', WD = '#b07a3c';
      for (const [a, b] of [[[494.4, 239.8], [525.1, 240.5]], [[525.1, 240.5], [524.8, 255]], [[524.8, 255], [494.4, 254.2]], [[494.4, 254.2], [494.4, 239.8]]]) { rod(a, b, -.6, 9.4, .3, W, g); rod(a, b, 9.4, 9.65, .55, '#8d8a84', g); }
      face([[494.4, g + 9.5, 239.8], [525.1, g + 9.5, 240.5], [524.8, g + 9.5, 255], [494.4, g + 9.5, 254.2]], '#77756f');
      const a = [494.4, 239.62], b = [525.1, 240.32], n = [0, -1];
      for (const s of [3, 7.5, 24, 28]) for (const y of [1, 4, 7]) win(a, b, n, g, s, y, 1.7, 1.5, { fr: WD, bars: 2, gl: '#5a6a70' });
      for (const y of [.6, 3.6, 6.6]) win(a, b, n, g, 15.5, y, 4.2, 2.4, { fr: WD, bars: 4, rows: 2, gl: '#3a4a50' }); }

    // ================= the block with the glass balconies, not on the map: glazed ground floor, three balcony floors, a set-back glazed top
    { const g = height(636, 198), W = '#d9c79c', x0 = 616, x1 = 643, z0 = 194, z1 = 209;
      const R = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
      for (let i = 0; i < 4; i++) rod(R[i], R[(i + 1) % 4], -.6, 12.1, .3, W, g);
      face(R.map(p => V(p, g + 12.1)), '#6f6c66');
      const FACES = [[[x1 + .17, z0], [x1 + .17, z1], [1, 0]], [[x0, z1 + .17], [x1, z1 + .17], [0, 1]], [[x0, z0 - .17], [x1, z0 - .17], [0, -1]]];
      for (const [a, b, n] of FACES) { const L = len(a, b);
        for (let s = 2.6; s < L - 1.5; s += 4.3) for (const y of [.5, 3.45, 6.45, 9.45]) win(a, b, n, g, s, y, s % 2 > 1 ? 2.6 : 1.5, y < 1 ? 1.9 : 2.2, { fr: '#cfd2d0', gl: '#56707a', bars: 2 });
        for (const y of [3.1, 6.1, 9.1, 12.1]) { const P = (s, d) => { const p = lerp(a, b, s / L); return [p[0] + n[0] * d, p[1] + n[1] * d]; }, D = n[0] ? 1.7 : 1.2;
          face([V(P(0, 0), g + y), V(P(L + .6, 0), g + y), V(P(L + .6, D), g + y), V(P(0, D), g + y)], '#cbb98e');
          rod(P(0, D), P(L + .6, D), y - .22, y + .02, .12, '#b9a67c', g); if (y < 12) { rod(P(0, D), P(L + .6, D), y + 1, y + 1.06, .07, '#c7cacb', g); for (let s = 0; s <= L; s += 1.1) rod(P(s, D), P(s + .04, D), y, y + 1, .05, '#b9bec0', g);
              for (let s = .08; s < L; s += 1.1) face([V(P(s, D - .02), g + y + .12), V(P(Math.min(L, s + .96), D - .02), g + y + .12), V(P(Math.min(L, s + .96), D - .02), g + y + .95), V(P(s, D - .02), g + y + .95)], '#8fb0b4'); } } }
      // the set-back top floor, all glass under a flat roof
      { const Q = [[x0 + 3, z0 + 2.5], [x1 - 2.5, z0 + 2.5], [x1 - 2.5, z1 - 2.5], [x0 + 3, z1 - 2.5]]; for (let i = 0; i < 4; i++) { rod(Q[i], Q[(i + 1) % 4], 12.1, 14.6, .15, '#62808a', g); rod(Q[i], Q[(i + 1) % 4], 14.6, 14.85, .7, '#c9c4b8', g); for (let t = 0; t < 1; t += 1.6 / len(Q[i], Q[(i + 1) % 4])) post(...lerp(Q[i], Q[(i + 1) % 4], t), 12.1, 14.6, .2, '#dcdeda', g); } face(Q.map(p => V(p, g + 14.85)), '#77736c'); }
      win([x1 + .18, z0], [x1 + .18, z1], [1, 0], g, 8, .05, .9, 2.1, { fr: '#8a8a84', gl: '#4a2e24', bars: 1 }); }
    // item 7: the brick path from the door down the grass to the promenade, and the gate beside it: cream pillars, brown iron leaves
    { for (let x = 644; x < 660; x += .5) for (let k = 0; k < 8; k++) { const z = 201 + k * .25, P = (a, b) => [a, height(a, b) + .045, b]; face([P(x, z), P(x + .5, z), P(x + .5, z + .25), P(x, z + .25)], ['#96584a', '#8a5042', '#a06252'][(Math.round(x * 2) + k) % 3]); }
      for (const z of [194.6, 197.6, 200.2]) { block(646, z, 0, .45, 1.7, .45, '#dccf9f'); block(646, z, 1.7, .55, .1, .55, '#b9a67c'); addObstacle(646, z, .28, 'post'); }
      for (const [z0, z1] of [[194.85, 197.35], [197.85, 199.95]]) { for (const y of [.15, 1.35]) rod([646, z0], [646, z1], y, y + .06, .05, '#4a2a1c'); for (let z = z0; z <= z1; z += .16) post(646, z, .1, 1.5, .03, '#4a2a1c'); solid([646, z0], [646, z1]); } }

    // ================= north of the path: the white wall with its tile coping and graffiti, the bamboo behind it
    stucco([587, 209.6], [601, 209.8], 2.1, '#dddcd4', '#8a4a38', '#9a9890'); stucco([602.4, 209.9], [625, 210.6], 2.05, '#dddcd4', '#8a4a38', '#9a9890'); stucco([625, 210.8], [645, 213.4], 2.05, '#c9c7bd', '#8a4a38', '#9a9890'); stucco([645, 213.4], [648, 213.3], 2.05, '#c9c7bd', '#8a4a38', '#9a9890');
    for (const [x, z, rx] of [[646.8, 204.6, 1.5], [647.4, 206.9, 1.4], [646.4, 208.9, 1.2]]) mound(x, z, rx, 1.25, ['#33503e', '#41604a', '#2b4434', '#4c6c52'], x + z * 3, 1); // the spreading juniper at the foot of the block (662,215 az 290)
    block(648, 213.3, 0, .4, 2.3, .45, '#bdbbb0');
    // item 7: the tall growth either side of the path's east mouth; the planting is cleared there by the part, so it is drawn here (dark olive and brown, as in November and December)
    for (const [x, z, rx, ry] of [[649.5, 219.8, 2, 4.2], [653, 220.6, 2.4, 5], [655.8, 221, 2, 4.2], [651, 210.4, 1.3, 2.6], [654.6, 210, 1.6, 3.2]]) mound(x, z, rx, ry, ['#33421f', '#4a5228', '#564a26', '#2c381c', '#41301e'], x * 5 + z, .8); for (let i = 0; i < 500; i++) { const x = 646.4 + hash(i + 71) * 1.9, y = .1 + hash(i + 73) * 2.3, z = 213.3 + .22 + hash(i + 5) * .06, r = .05 + hash(i + 3) * .04, g = height(x, z); if (Math.abs(x - 647.6) < .9 - y * .2 || hash(i) < .2) face([[x - r, g + y, z], [x, g + y - r, z], [x + r, g + y, z], [x, g + y + r, z]], ['#2f4420', '#3d5526', '#2a401e'][i % 3]); }
    // the graffiti as seen: thin scribbled lines in green, blue and black (the letters cannot be read), only the blue "KÉK DUNA" is printed; a black net hung over the wall
    { const zw = interp([[602, 209.9], [625, 210.8], [645, 213.4], [648, 213.3]]);
      const scrawl = (x, col, w, h, y, seed) => board(x, zw(x) + .16, y, w, h, 180, (q, W, H) => { q.strokeStyle = col; q.lineWidth = 6; q.lineCap = 'round'; q.beginPath(); let px = 8, py = H / 2; q.moveTo(px, py); for (let i = 0; px < W - 16; i++) { const k = hash(seed + i), l = hash(seed + i + .5), nx = px + 4 + k * W / 11; q.bezierCurveTo(px + W / 9 * (l - .2), H * (.05 + k * .2), nx - W / 8 * k, H * (.95 - l * .3), nx, H * (.2 + l * .6)); px = nx; } q.stroke(); q.beginPath(); q.moveTo(W * .1, H * .8); q.quadraticCurveTo(W * .5, H * .55, W * .92, H * .3); q.stroke(); }, 110);
      scrawl(605.5, '#2a7a56', 1.9, .8, .95, 3); scrawl(611, '#2a5a9c', 1.4, .6, 1.2, 9); scrawl(617, '#26282c', 1.7, .7, 1.05, 17); scrawl(621.5, '#2a7a56', 1.3, .7, .8, 29); scrawl(633, '#26282c', 1.2, .7, 1.1, 41); scrawl(638, '#2a5a9c', 1, .6, .9, 53);
      board(627.3, zw(627.3) + .16, 1.15, 2.2, .55, 180, words(null, '#2e5a9a', ['KÉK DUNA'], .55), 100);
      for (let i = 0; i < 12; i++) { const x = 611 + i, y0 = 2.15, t0 = 2.75 - Math.sin(i / 12 * Math.PI) * .25, t1 = 2.75 - Math.sin((i + 1) / 12 * Math.PI) * .25; face([[x, height(x, zw(x)) + y0, zw(x) - .02], [x + 1, height(x + 1, zw(x + 1)) + y0, zw(x + 1) - .02], [x + 1, height(x + 1, zw(x + 1)) + t1, zw(x + 1) - .02], [x, height(x, zw(x)) + t0, zw(x) - .02]], i % 2 ? '#202224' : '#2a2c2e'); }
      block(592.5, zw(602) + .12, 0, .75, 1.15, .28, '#8f918c'); addObstacle(592.5, 210, .3, 'post'); board(592.5, 210.18, .75, .6, .5, 180, (q, W, H) => { q.strokeStyle = '#222'; q.lineWidth = 3; q.beginPath(); for (let i = 0; i < 7; i++) q.lineTo(W * (.1 + hash(i) * .8), H * (.1 + hash(i + 2) * .8)); q.stroke(); }); }
    { const G = ['#46602a', '#5f7a34', '#3d5426', '#6b7a36'];
      for (const [cx, cz, R, hh] of [[629, 208.2, 2.2, 5], [634.5, 207.6, 1.8, 4.4], [650.5, 211, 1.2, 3.6]]) { for (let i = 0; i < 150; i++) { const x = cx + (hash(i + cx) - .5) * R * 2, z = cz + (hash(i + 31) - .5) * 1.6, g = height(x, z), H = hh * (.6 + hash(i + 61) * .4), lx = (hash(i + 5) - .5) * .9, lz = (hash(i + 6) - .5) * .9;
          face([[x - .018, g, z], [x + .018, g, z], [x + lx + .008, g + H, z + lz], [x + lx - .008, g + H, z + lz]], '#7a7c46');
          for (let k = 0; k < 26; k++) { const h = k2 => hash(i * 41 + k * 7 + k2 + cx), t = .4 + h(1) * .65, px = x + lx * t + (h(2) - .5) * .9, pz = z + lz * t + (h(3) - .5) * .9, py = g + H * t + (h(4) - .5) * .4, an = h(5) * 6.3, l = .18 + h(6) * .14, dx = Math.cos(an) * l, dz = Math.sin(an) * l;
            face([[px - dx, py + .06, pz - dz], [px - dz * .17, py, pz + dx * .17], [px + dx, py - .1, pz + dz], [px + dz * .17, py, pz - dx * .17]], G[(i + k) % 4]); } } addObstacle(cx, cz - .5, .5, 'post'); } }

    // ================= south side: the brown picket fence on its kerb (x 508-557) with the open yard gate
    const picket = (a, b, h = 1.3, c = '#7a4428', r2 = '#46291c') => { rod(a, b, -.15, .16, .18, '#a6a499'); for (const y of [.42, h - .22]) rod(a, b, y, y + .07, .05, r2); for (let t = 0, L = len(a, b); t < L; t += .17) { const p = lerp(a, b, t / L); post(p[0], p[1] - .03, .14, h + hash(p[0]) * .07, .085, c); } solid(a, b); };
    { const zf = x => zm(x) + 2.25; picket([507.8, zf(507.8)], [520, zf(520)], 1.3, '#57422c', '#35281b'); picket([520, zf(520)], [531, zf(531)], 1.3, '#57422c', '#35281b'); // weathered dark brown here (504 and 527); reddish further east (543)
      picket([536, zf(536)], [546, zf(546)]); picket([546, zf(546)], [556.6, 212.7]);
      for (const x of [531, 536]) post(x, zf(x), 0, 1.45, .12, '#3f5a44'); for (let t = 0; t <= 1; t += .1) post(...lerp([531, zf(531)], [531.6, zf(531) + 2.4], t), .1, 1.3, .08, '#5a3826'); solid([531, zf(531)], [531.6, zf(531) + 2.4]);
      // the yard: the wooden shed, the two grey containers and the green bin, the dark clipped hedge at its far side
      block(522.5, 231, 0, 2, 2, 1.6, '#8a6a48'); for (let x = 521.6; x <= 523.5; x += .28) block(x, 230.18, 0, .05, 2, .04, '#5f452e'); { const g = height(522.5, 231); face([[521.2, g + 2, 229.9], [523.8, g + 2, 229.9], [523.8, g + 2.65, 231], [521.2, g + 2.65, 231]], '#6e4630'); face([[521.2, g + 2.65, 231], [523.8, g + 2.65, 231], [523.8, g + 2, 232.1], [521.2, g + 2, 232.1]], '#63402c'); } solid([521.6, 231], [523.4, 231], .8, 'post', .9);
      for (const x of [526.6, 528.3]) { block(x, 231.4, .15, 1.35, 1.05, 1.05, '#b8bcbe'); block(x, 231.4, 1.2, 1.4, .1, 1.1, '#8d9193'); addObstacle(x, 231.4, .7, 'post'); }
      block(525.4, 231, 0, .55, .95, .65, '#2f6a44'); addObstacle(525.4, 231, .32, 'post');
      rod([508.5, 233.4], [546, 233.6], 0, 1.55, .9, '#263a1e'); solid([508.5, 233.4], [546, 233.6], .45, 'fence');
      for (let i = 0; i < 2600; i++) { const x = 508.5 + hash(i + 11) * 37.5, z = 232.9 - hash(i + 2) * .06, y = .1 + hash(i + 401) * 1.55, s = .06 + hash(i + 8) * .05, t = hash(i + 9) * 6.3, g = height(x, z); face([[x - Math.cos(t) * s, g + y - Math.sin(t) * s, z], [x, g + y - s * .5, z], [x + Math.cos(t) * s, g + y + Math.sin(t) * s, z], [x, g + y + s * .5, z]], ['#2f4420', '#3d5526', '#2a401e'][i % 3]); } }

    // ================= south of the path: the yellow wall, the tall board fence, the picket fence in the ivy; the rough trunks of the two poplars
    stucco([602.5, 214.2], [620, 214.6], 2.4, '#c6c0a8', '#5a3c2c', '#a8a494');
    { for (let x = 620.2; x < 641; x += .15) { const z = 214.6 + (x - 620) * .1; post(x, z, 0, 1.85 + hash(x) * .03, .14, ['#6a3822', '#5f321e', '#72402a'][Math.round(x * 7) % 3]); } solid([620.2, 214.6], [641, 216.7]); picket([641, 216.9], [657, 217.2], 1.5, '#4a3222'); }
  },
});
