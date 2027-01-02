// Aelia Sabina köz from Nánási út (x 460) to the bank (x 690): the carriageway, both sides' fences, the houses of the north side, the yacht yard, the
// thickets of the south side. Read off the panoramas of photos/cross (mostly the ride of 2025-09-04), docs/utcak/aelia-sabina-koz.md.
// The mapped line of the way is straight; on the photos the lane bends up to 5 m south of it between x 510 and 690 (the gates, the block's end wall at x 603
// and the poles of photos/cross/candidates.json agree). The fence lines were read as upright sections along them (the places are good to about 1 m).
const interp = L => x => { let i = 1; while (i < L.length - 1 && x > L[i][0]) i++; const [a, b] = L[i - 1], [c, d] = L[i]; return b + (d - b) * (x - a) / (c - a); };
const MID = [[459.8, -41.8], [475, -40.2], [490, -38.6], [510, -36.2], [533, -33], [560, -28.4], [580, -25.5], [595, -23.8], [620, -21.2], [650, -18.9], [670, -18.1], [685, -18.4], [695.9, -20.9]];
const W = x => x < 548 ? 6 : x > 566 ? 4.8 : 6 - (x - 548) / 18 * 1.2;
const zm = interp(MID);
const zn = interp([[462, -45.9], [478, -45.7], [490, -45], [510, -41.6], [533, -38.3], [553, -35.3], [566, -31.8], [571, -30.8], [593, -28], [610, -26.8], [628, -25.6], [640, -24], [650, -22.8], [670, -21.8], [685, -22]]); // north fences
const zs = interp([[462, -35.4], [470, -34.4], [490, -32.3], [510, -30], [533, -28], [560, -24.5], [580, -21.4], [600, -19.4], [620, -16.8], [650, -14.7], [690, -13.6]]); // south kerb and chain-link fence
const hash = k => Math.abs(Math.sin(k * 12.9898) * 43758.5453) % 1; // the same leaves at every start
const line = (f, a, b, d = 0, step = 4) => { const n = Math.max(1, Math.ceil((b - a) / step)); return Array.from({ length: n + 1 }, (_, i) => { const x = a + (b - a) * i / n; return [+x.toFixed(2), +(f(x) + d).toFixed(2)]; }); };
const strip = (f, g, a, b, df = 0, dg = 0) => [...line(f, a, b, df), ...line(g, a, b, dg).reverse()].flat();
const south = x => zm(x) + W(x) / 2, north = x => zm(x) - W(x) / 2;

// ---- plants. The autumn letters are the colours of the bank's palette in src/nature.js: d dark green, g green, l yellow-green, y yellow, o ochre, b brown, u yellow-brown.
const TONE = ['d', 'g', 'd', 'g', 'l', 'd', 'u', 'd', 'g', 'd', 'd', 'b'];
const tone = k => TONE[hash(k) * TONE.length | 0];
const tree = (kind, x, z, R, H, B, col, dye) => [kind, +x.toFixed(2), +z.toFixed(2), 1, [R, H, B], dye, col];
const bush = (x, z, s, col) => ['bush', +x.toFixed(2), +z.toFixed(2), +s.toFixed(2), undefined, undefined, col];
// The wall of growth behind the south fence, a continuous mass on the photos: its front line, height and make-up are measured, the single stems in it are
// not (good to 2-3 m). Gaps where the gates show the field behind.
const GAPS = [[495, 506], [586, 593], [611.6, 613.6]];
const open = x => GAPS.some(([a, b]) => x > a && x < b);
const THICKET = [];
for (let x = 463, i = 0; x < 686; x += 1.7, i++) { const k = i * 3.1;
  if (!open(x)) { THICKET.push(bush(x + hash(k) * .6 - .3, zs(x) + 1.5 + hash(k + 1) * .6, 2 + hash(k + 2) * 1.2, tone(k + 3)));
    THICKET.push(bush(x + .8 + hash(k + 4) * .6 - .3, zs(x) + 3.4 + hash(k + 5), 2.6 + hash(k + 6) * 1.4, tone(k + 7))); } }
for (let x = 465, i = 0; x < 686; x += 3.6, i++) { const k = i * 7.7 + 1; if (open(x) || x > 614 && x < 620) continue;
  THICKET.push(tree('broad', x + hash(k) - .5, zs(x) + 4.6 + hash(k + 1) * 1.6, 2.8 + hash(k + 2) * .8, 8 + hash(k + 3) * 4, .8, tone(k + 4)));
  THICKET.push(tree('broad', x + 1.8, zs(x) + 8.5 + hash(k + 5) * 3, 3.2 + hash(k + 6), 11 + hash(k + 7) * 4, 1.5, tone(k + 8))); }
// the tall crowns that close over the lane from the south, between the block and the yard (photos from 600, 627, 647, 660)
const OVER = [[598, 3, 15], [606, 2.6, 14], [616.5, 1, 15], [627.4, .6, 13], [636, 2.4, 14], [646, 2.6, 15], [657, 2.4, 14], [668, 2.4, 16], [678, 2.6, 15], [518, 3, 12], [531, 2.8, 13], [545, 3, 12], [571, 2.6, 13], [582, 2.8, 14]]
  .map(([x, d, h], i) => tree('broad', x, zs(x) + d, 4.6, h, 4.6, ['d', 'g', 'd', 'u', 'g', 'y', 'd', 'l'][i % 8]));
// north: the yards
const NORTH = [
  // the big locusts on the block's lawn, their crowns high (bases seen from two or three places)
  tree('broad', 574.2, -33.4, 6, 17, 4.2, 'g'), tree('broad', 583.9, -31.6, 5.5, 16, 4, 'y'), tree('broad', 588.9, -30.6, 5, 16, 4.2, 'g'), tree('broad', 593.5, -30.6, 5, 15, 4, 'u'),
  tree('spruce', 576, -46, 2.4, 14, 1.2), tree('spruce', 590.5, -52, 2.6, 15, 1.2), tree('broad', 579, -52, 3.5, 11, 2.5, 'g'),
  // the lawn east of the block and the driveway: medium trees over the clipped hedge
  tree('broad', 613.5, -33, 3.6, 8.5, 1.6, 'g'), tree('broad', 618, -31.5, 3.4, 8, 1.4, 'g'), tree('broad', 621, -38, 3.5, 10, 2, 'l'), tree('willow', 633, -40, 3.6, 10, 2), tree('broad', 630.6, -29.5, 4.2, 14, 4.2, 'g'),
  ['thuja', 624.8, -40, .9], ...[636, 640, 644].map((x, i) => ['thuja', x, -40 + i * .3, .7]),
  // the dark juniper inside the yard wall, the trees at the far side of the yard
  tree('spruce', 668.6, -25, 1.9, 4.6, .3, undefined, [.55, .62, .55]), tree('broad', 661, -52, 3.5, 9, 2, 'b'), tree('broad', 676, -60, 4, 11, 2, 'y'), tree('poplar', 648, -62, 2, 17, 2, 'y'),
  // the vacant lot with its green gate: young trees and shrubs
  tree('broad', 560.3, -34.6, 2.4, 7.5, 1.2, 'g'), tree('broad', 564.2, -35.6, 2.6, 8, 1.2, 'l'), tree('willow', 556.5, -46, 3.4, 9, 1.5), bush(563.5, -33.6, 2.2, 'g'), bush(561.5, -37, 2.4, 'l'),
  // the dark thujas and cedars behind the slat fence (x 511-527), the blue spruces before the red roof, the horse chestnut on the verge
  ...[[512.3, 9], [514.6, 10], [517, 9.5], [519.6, 8.5], [522, 9]].map(([x, h]) => ['thuja', x, +(zn(x) - 2.2).toFixed(2), 1, [1.6, h, .2]]),
  tree('spruce', 524.8, -43, 2.6, 10, .8, undefined, [.8, .95, 1.1]), tree('spruce', 545, -45, 2.2, 8.5, .8), tree('spruce', 550.5, -42.5, 2.3, 9, .8, undefined, [.85, 1, 1.05]), tree('spruce', 529, -46, 2.2, 8, .8),
  tree('broad', 533.6, -37.5, 3.3, 9.5, 3.6, 'o'), tree('willow', 553, -52, 3.2, 8, 1),
  // the black pine before the white house, the tall poplar with the boards on the corner
  tree('pine', 475.3, -50.5, 2, 8.5, 1.4), tree('broad', 467.8, -45.2, 3, 15, 5, 'l'),
];

export default () => ({
  roads: [[56, ...MID.flatMap(([x, z]) => [x, z, +W(x).toFixed(2)])]],
  // the asphalt's north-east corner before the lot gate and the apron of the yard drive
  asphalt: [[548, zm(548) - 3, 556, -34, 566.3, -31.8, 571, -28.2, 566, -25, 548, -30].map(v => +v.toFixed(2))],
  // the verges: earth, gravel and fallen leaves from the lane to the walls (drawn below), where the cars stand on the south side
  bays: [strip(north, zn, 466, 553, -.1, .1), strip(north, zn, 571, 685, -.1, .1), strip(south, zs, 465.5, 685, .1, -.1)],
  area: [strip(zn, zs, 463, 690, -1, 1), [612, -40, 632, -40, 632, -26, 612, -26]],
  // parked where the ride of 2025-09-04 shows them (and the black car inside the drive); all along the lane
  cars: [...[[482, 7], [545.5, 5], [551.5, 7], [578.2, 0], [583.8, 0], [649.3, 0], [654.8, 7], [662.8, 5], [682, 1]].map(([x]) => [x, +(south(x) + .25).toFixed(2), 96, 0]), [554.6, -32.4, 98, 0]],
  carmix: [[482, 7], [545.5, 5], [551.5, 7], [578.2, 0], [583.8, 0], [649.3, 0], [654.8, 7], [662.8, 5], [682, 1]].map(([x, m]) => [x, +(south(x) + .25).toFixed(2), m]).concat([[554.6, -32.4, 2]]),
  outlines: [[219, 532, -68.4, 547.4, -68.4, 547.4, -60, 551, -60, 551, -54, 547.4, -54, 547.4, -52.4, 532, -52.4], [220, 571.6, -71, 598.6, -71, 598.6, -72, 610.1, -72, 610.1, -33, 598.6, -33, 598.6, -58.2, 571.6, -58.2]], // the house as drawn: its body for collisions and the small map
  ownhouses: [217, 219, 220],
  footprints: [[472.8, -56.5, 480.8, -56.5, 480.8, -58, 489, -58, 489, -67, 472.8, -67]], // the white house: not on the map
  partfences: [[0, [695, -86.1], [635.5, -90.6], [634.9, -80], [629.3, -80.6], [628.1, -35.9], [628.25, -26.2]]], // its south side ran 3-5 m inside the yard; the real wall is below
  // nothing placed by rule stays: what grows here is listed below, each from the photos
  nodice: [[505, -90, 692, -20], [462, -34, 692, 8]],
  clear: [[467.5, -44.5, 1.2], [480, -60, 11], [496, -66, 9], [466, -60, 6], [476, -54, 3], [486.5, -55, 3], [486, -30, 2.5], [491, -27, 2.5], [494.5, -45.5, 3], [489.5, -21.5, 2], [500, -62, 8], [540, -60, 9], [600, -64, 9], [605, -45, 7], [588, -45, 3]],
  noshrub: [[520, -45, 9], [540, -47, 9], [600, -45, 12], [660, -35, 14], [500, -50, 7]],
  plants: [...THICKET, ...OVER, ...NORTH,
    // the low round clipped shrubs behind the mesh of the block's lawn
    ...[573.5, 576.2, 582, 584.6, 587.4, 590.4].map(x => ['juniper', x, +(zn(x) - 1.1).toFixed(2), .5, undefined, [.7, .9, .6], 'd'])],

  build: ({ T, scene, own, put, box, tint, quad, canvas, tex, addObstacle, height, photo }) => {
    const rot = (a, b) => Math.atan2(a[1] - b[1], b[0] - a[0]), len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    // a slab along a -> b from y0 to y1 above the ground, t thick; without g it follows the ground in pieces of 2 m
    const rod = (a, b, y0, y1, t, c, g) => { const n = g === undefined ? Math.max(1, Math.ceil(len(a, b) / 2)) : 1; for (let i = 0; i < n; i++) { const p = lerp(a, b, i / n), q = lerp(a, b, (i + 1) / n), h = g ?? height((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); put(tint(box(len(p, q) + .002, y1 - y0, t, 0, (y1 - y0) / 2, 0), c), (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, rot(p, q), h + y0); } };
    const post = (x, z, y0, y1, w, c, g = height(x, z)) => put(tint(box(w, y1 - y0, w, 0, (y1 - y0) / 2, 0), c), x, z, 0, g + y0);
    const block = (x, z, y0, w, h, d, c, a = 0, g = height(x, z)) => put(tint(box(w, h, d, 0, h / 2, 0), c), x, z, a, g + y0);
    const cyl = (x, z, y0, y1, r0, r1, c, g = height(x, z)) => put(tint(new T.CylinderGeometry(r1, r0, y1 - y0, 9).translate(0, (y1 - y0) / 2, 0).toNonIndexed(), c), x, z, 0, g + y0);
    const face = (pts, c) => put(quad(pts, c), 0, 0, 0, 0);
    const tri = (a, b, c, col) => face([a, b, c, c], col);
    const solid = (a, b, r = .25, kind = 'fence', s = .5) => { for (let i = 0, n = Math.max(1, Math.ceil(len(a, b) / s)); i <= n; i++) addObstacle(...lerp(a, b, i / n), r, kind); };
    const board = (x, z, y, w, h, deg, draw, px = 160) => { const [c, g] = canvas(Math.round(w * px), Math.round(h * px)); draw(g, c.width, c.height); const M = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tex(c), roughness: .7, transparent: true, alphaTest: .05 })); M.position.set(x, height(x, z) + y, z); M.rotation.y = Math.PI - deg * Math.PI / 180; own.add(M); };
    const words = (bg, fg, lines, size = .5) => (g, W, H) => { if (bg) { g.fillStyle = bg; g.fillRect(0, 0, W, H); } g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; const n = lines.length; lines.forEach((s, i) => { let f = H / n * (size * 1.6); g.font = `700 ${f}px Arial`; const m = g.measureText(s).width; if (m > W * .94) g.font = `700 ${f * W * .94 / m}px Arial`; g.fillText(s, W / 2, H * (i + .5) / n); }); };
    // a sheet lying on the ground between the lines za(x) and zb(x); it follows the terrain by itself
    const sheet = (a, b, za, zb, mat, y = .009, uv = 2) => { const n = Math.ceil((b - a) / 2), V = [], U = [], I = []; for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; for (const [j, z] of [za(x), zb(x)].entries()) { V.push(x, y, z); U.push(x / uv, z / uv); if (i && j) { const e = i * 2 + 1; I.push(e - 3, e - 2, e, e - 3, e, e - 1); } } }
      const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(V, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(V.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); G.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); G.setIndex(I); const m = new T.Mesh(G, mat); m.receiveShadow = true; m.userData.cls = 'ground'; scene.add(m); };
    const ground = (r, g, b, k = 1) => new T.MeshStandardMaterial({ map: photo.pebble, color: new T.Color(r, g, b), roughness: 1, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 * k, polygonOffsetUnits: -4 * k });

    // ================= the verges: trodden earth (the fallen leaves are the season's own, src/season.js)
    const EARTH = ground(.62, .52, .4);
    sheet(466, 553, zn, north, EARTH); sheet(571, 685, zn, north, EARTH); sheet(465.5, 685, south, zs, EARTH);
    // the row of granite setts between the lane and the north verge (x 466-553)
    for (let x = 466, i = 0; x < 553; x += .24, i++) { if ([[486.6, 491.8], [507.6, 511.8], [525.4, 529.2], [478.8, 481.4]].some(([a, b]) => x > a && x < b)) continue; block(x, north(x) - .07, -.04, .19, .1 + hash(i) * .03, .13, ['#8d8a82', '#7d7b75', '#99948a'][i % 3], rot([x, north(x)], [x + 1, north(x + 1)])); }

    // ================= north: the dark brown picket fence on its grey plinth (x 462-553), the gates with their ramps
    const BR = '#4c2b1f', PL = '#9b9a93', GATES = [[479.4, 481.1, '#8a6a58'], [486.9, 491.4], [508, 511.5], [525.6, 529]];
    { const at = x => [x, zn(x)], gate = x => GATES.find(([a, b]) => x >= a - .05 && x < b + .05), plinth = x => x < 492 ? .6 : x < 508 ? .75 : .85;
      for (let x = 468, i = 0; x < 553.3; x += .125, i++) { const g = gate(x); if (x > 478.4 && x < 479.4) continue; rod(at(x), at(x + .09), g ? .08 : plinth(x) + .06, 2.08 + (g ? .04 : hash(i) * .05), .028, BR); }
      for (let x = 468; x < 553.2; x += 2.5) { const b = Math.min(553.3, x + 2.5); solid(at(x), at(b)); if (!gate(x + 1.25)) { for (const y of [plinth(x) + .2, 1.85]) rod(at(x), at(b), y, y + .07, .02, '#3d2218'); post(x, zn(x) - .05, 0, 2.05, .07, '#35201a'); } }
      for (let x = 468; x < 553.3; x += 1) { const b = Math.min(553.3, x + 1); if (!gate((x + b) / 2)) rod(at(x), at(b), -.2, plinth(x), .24, PL); }
      // its return along Nánási út, from the corner poplar north past the white house (photos of 2025-09 and 2026-06)
      { const a = [468, zn(468)], b = [469.2, -66], L = len(a, b); for (let t = 0, i = 0; t < L; t += .125, i++) rod(lerp(a, b, t / L), lerp(a, b, Math.min(1, (t + .09) / L)), .3, 1.95 + hash(i + 40) * .05, .028, BR);
        for (let t = 0; t < L - .1; t += 2.5) { const p = lerp(a, b, t / L), q = lerp(a, b, Math.min(1, (t + 2.5) / L)); for (const y of [.45, 1.75]) rod(p, q, y, y + .07, .02, '#3d2218'); rod(p, q, -.2, .34, .24, PL); solid(p, q); post(p[0] + .05, p[1], 0, 1.95, .07, '#35201a'); } }
      for (const [a, b] of GATES) { rod(at(a), at(b), .2, .27, .05, '#2e1a12'); rod(at(a), at(b), 1.9, 1.97, .05, '#2e1a12'); for (const x of [a - .08, b + .08]) post(x, zn(x), 0, 2.15, .12, '#38211a'); }
      // the pedestrian gate's brown post with the intercom, the white letter box, the black one, the blue house number and the warning plate
      block(478.9, zn(478.9), 0, .95, 2.15, .3, '#43281e'); block(479.05, zn(479) + .17, 1.35, .32, .22, .05, '#d8d8d2'); block(511.9, zn(511.9) + .1, 1.35, .4, .3, .12, '#2a2b2e'); block(505, zn(505) + .06, 1.3, .2, .28, .06, '#55585a');
      board(474.2, zn(474.2) + .07, 1.45, .24, .2, 180, words('#1d4b9e', '#fff', ['5']), 200); board(474.2, zn(474.2) + .07, 1.72, .28, .24, 180, words('#e8e4da', '#a8362c', ['HÁZŐRZŐ', 'KUTYA'], .4), 200);
      board(527.3, zn(527.3) + .08, 1.45, .32, .22, 180, (g, W, H) => { g.fillStyle = '#e8e4da'; g.fillRect(0, 0, W, H); g.strokeStyle = '#b8362c'; g.lineWidth = 5; g.beginPath(); g.arc(W / 2, H / 2, H * .34, 0, 7); g.stroke(); g.beginPath(); g.moveTo(W * .38, H * .26); g.lineTo(W * .62, H * .74); g.stroke(); }, 200);
      // the drives: a herringbone paved step at the pedestrian gate, concrete ramps at the three wide ones
      sheet(479.4, 481.1, zn, north, ground(.75, .5, .42, 2), .013, .7); for (const [a, b] of GATES.slice(1)) sheet(a, b, zn, north, new T.MeshStandardMaterial({ map: photo.concrete || photo.pebble, color: new T.Color(.82, .8, .75), roughness: 1, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }), .014); }
    // the bamboo stand behind the fence (x 492-508): thin canes with narrow leaves, 5-6.5 m
    { const G = ['#46602a', '#597134', '#3d5426', '#6b7a36'];
      for (let i = 0; i < 520; i++) { const x = 492 + hash(i + 1) * 15.8, z = zn(x) - .7 - hash(i + 301) * 2.6, g = height(x, z), H = 4.3 + hash(i + 601) * 2.2, lx = (hash(i + 5) - .5) * .7, lz = (hash(i + 6) - .5) * .7;
        face([[x - .018, g, z], [x + .018, g, z], [x + lx + .008, g + H, z + lz], [x + lx - .008, g + H, z + lz]], ['#8a8c4e', '#6e7440', '#9a945a'][i % 3]);
        for (let k = 0; k < 34; k++) { const h = k2 => hash(i * 41 + k * 7 + k2), t = .22 + h(1) * .8, cx = x + lx * t + (h(2) - .5) * .9, cz = z + lz * t + (h(3) - .5) * .9, cy = g + H * t + (h(4) - .5) * .4, a = h(5) * 6.3, l = .17 + h(6) * .13, dx = Math.cos(a) * l, dz = Math.sin(a) * l;
          face([[cx - dx, cy + .06, cz - dz], [cx - dz * .16, cy, cz + dx * .16], [cx + dx, cy - .1, cz + dz], [cx + dz * .16, cy, cz - dx * .16]], G[(i + k) % 4]); } }
      for (let x = 492.5; x < 508; x += 1.4) addObstacle(x, zn(x) - 2, .8, 'post'); }

    // ================= north: the vacant lot (x 553-566): low green mesh gate, chain link
    { const G = '#4f6a50', a = [556, -34], b = [565.9, -31.9];
      rod([553.3, zn(553.3)], a, .05, .09, .04, G); for (let t = 0; t <= 1; t += .2) post(...lerp([553.3, zn(553.3)], a, t), 0, 1.15, .06, G);
      for (const y of [.12, 1.08]) { rod(a, b, y, y + .045, .045, G); } for (let t = 0; t <= 1.001; t += 1 / 3) post(...lerp(a, b, t), 0, 1.2, .08, G);
      for (let t = 0; t <= 1; t += .016) post(...lerp(a, b, t), .12, 1.1, .012, '#6f7d6c'); solid(a, b); solid([553.3, zn(553.3)], a); }
    // the roofed shelter of white brick beside the drive (x 566.3-570.8): walls with courses, four timber posts, a low dark hip roof
    { const x0 = 566.4, x1 = 570.8, za = -31.6, zb = -30.8, zc = -35, g = height(568.5, -32), BK = '#dedcd2', J = '#a9a79c';
      const wall = (a, b, h) => { rod(a, b, 0, h, .25, BK, g); for (let y = .15; y < h; y += .15) rod(a, b, y, y + .012, .256, J, g); for (let t = .04, i = 0; t < 1; t += .25 / len(a, b), i++) for (let y = 0; y < h - .1; y += .15) { const p = lerp(a, b, Math.min(1, t + (Math.round(y / .15) % 2) * .125 / len(a, b))); put(tint(box(.014, .15, .262, 0, .075, 0), J), p[0], p[1], rot(a, b), g + y); } solid(a, b, .2, 'wall', .4); };
      wall([x0, za], [569.2, zb - .15], 1.9); wall([569.95, zb], [x1, zb], 1.9); wall([x0, za], [x0, zc], 1.9); wall([x0, zc], [x1, zc], 1.9); wall([x1, zb], [x1, zc], 1.25);
      rod([569.22, -30.93], [569.93, -30.87], .05, 1.85, .05, '#6a5238', g); for (let x = 569.28; x < 569.9; x += .09) rod([x, -30.89], [x + .02, -30.89], .08, 1.82, .05, '#4c3a28', g);
      for (const x of [x0 + .1, x1 - .1]) for (const z of [za - .1, zc + .1]) post(x, z, 0, 2.55, .14, '#4a261c', g);
      const e = [[x0 - .45, za + .55], [x1 + .45, zb + .5], [x1 + .45, zc - .45], [x0 - .45, zc - .45]], m0 = [x0 + 1.6, -33], m1 = [x1 - 1.6, -33], V = (p, h) => [p[0], g + h, p[1]];
      face([V(e[0], 2.55), V(e[1], 2.55), V(m1, 3.25), V(m0, 3.25)], '#3c322c'); face([V(e[3], 2.55), V(e[2], 2.55), V(m1, 3.25), V(m0, 3.25)], '#332b26'); tri(V(e[0], 2.55), V(e[3], 2.55), V(m0, 3.25), '#362e28'); tri(V(e[1], 2.55), V(e[2], 2.55), V(m1, 3.25), '#362e28');
      for (let i = 0; i < 4; i++) rod(e[i], e[(i + 1) % 4], 2.43, 2.57, .08, '#4a261c', g); }

    // ================= north: the block's green welded mesh on a concrete plinth between white brick pillars (x 571-628)
    const MG = '#1f4a34';
    { const at = x => [x, zn(x)];
      for (const [a, b] of [[570.8, 595.5], [599.4, 622.4]]) { for (let x = a; x < b - .1; x += 1) rod(at(x), at(Math.min(b, x + 1)), -.2, .45, .28, '#a7a59c'); for (let x = a; x <= b + .1; x += 2.5) post(x, zn(x), .4, 1.92, .07, MG);
        for (const y of [.55, .62, 1, 1.07, 1.45, 1.52, 1.82, 1.89]) rod(at(a), at(b), y, y + .012, .014, MG); for (let x = a; x < b; x += .14) post(x, zn(x), .5, 1.9, .009, MG); solid(at(a), at(b)); }
      const pillar = (a, b) => { const p = at((a + b) / 2), w = b - a, g = height(...p); block(p[0], p[1], -.1, w, 2.02, .55, '#dedcd2', 0, g); for (let y = .15; y < 1.9; y += .15) block(p[0], p[1], y, w + .006, .012, .556, '#a9a79c', 0, g); for (let y = 0; y < 1.9; y += .15) block(a + w * (Math.round(y / .15) % 2 ? .35 : .65), p[1], y, .012, .15, .558, '#a9a79c', 0, g); block(p[0], p[1], 1.92, w + .12, .09, .68, '#8d8b84', 0, g); solid([a, p[1]], [b, p[1]], .3, 'wall', .3); };
      for (const [a, b] of [[595.55, 596.6], [598.3, 599.4], [622.5, 623.5], [627.3, 628.25]]) pillar(a, b);
      // the pedestrian gate with the letter box and intercom on its pillar, the társasház notice
      for (const [a, b, H] of [[596.6, 598.3, 1.85], [623.5, 627.3, 1.8]]) { for (const y of [.1, .5, H - .05]) rod(at(a), at(b), y, y + .06, .05, MG); for (let x = a + .1; x < b; x += .12) post(x, zn(x), .1, H, .016, MG); for (const x of [a + .03, (a + b) / 2, b - .03]) post(x, zn(x), .05, H + .06, .06, MG); solid(at(a), at(b)); }
      block(596.1, zn(596) + .3, 1.05, .6, .42, .05, '#7b7d7c'); block(595.95, zn(596) + .33, 1.12, .24, .28, .03, '#d8d8d0'); cyl(623, zn(623), 2.03, 2.2, .07, .06, '#d98a1e');
      board(594.9, zn(594.9) + .06, 1.35, .62, .5, 180, words('#eeeee6', '#8a2a22', ['TÁRSASHÁZ', '——————', 'MAGÁNTERÜLET', '—————'], .42), 200);
      // the paved drive into the yard and the walk to the block's door
      sheet(623.5, 627.3, zn, north, ground(.6, .57, .52, 2), .013, .7); sheet(623.3, 627.5, x => -38, zn, ground(.66, .63, .56, 2), .012);
      sheet(596.7, 598.3, x => -45, x => zn(x), ground(.55, .5, .46, 3), .014, .6); sheet(596.6, 598.3, zn, north, ground(.6, .55, .5, 2), .013, .6);
      // the path across the west lawn and its short lamp bollards
      sheet(571.5, 573, x => -48, x => -35, ground(.72, .7, .66, 2), .012);
      for (const [x, z] of [[573.3, -37.5], [573.3, -43], [597.9, -35.5]]) { cyl(x, z, 0, .75, .05, .05, '#222426'); cyl(x, z, .75, .9, .09, .09, '#d8d8d0'); addObstacle(x, z, .09, 'post'); } }
    // the clipped dark hedge behind the mesh, from the yard gate to the drive (x 600-622)
    { for (const [a, b] of [[[599.7, -28.2], [610, -27.7]], [[610, -27.7], [622.2, -26.7]]]) { rod(a, b, 0, .95, .5, '#263a1e'); solid(a, b, .3, 'fence');
        for (let i = 0; i < len(a, b) * 110; i++) { const p = lerp(a, b, hash(i + a[0])), x = p[0], z = p[1] + (hash(i + 3) - .5) * .66, y = .1 + hash(i + 5) * 1.06, s = .045 + hash(i + 7) * .035, t = hash(i + 9) * 6.3, g = height(x, z);
          face([[x - Math.cos(t) * s, g + y - Math.sin(t) * s, z], [x, g + y - s * .5, z + s * .6], [x + Math.cos(t) * s, g + y + Math.sin(t) * s, z], [x, g + y + s * .5, z - s * .6]], ['#2f4a22', '#3b5628', '#48602c', '#2a401e'][i % 4]); } } }
    // the stump of the pollarded tree before the block's end wall
    cyl(604.9, -30.9, 0, 2.6, .34, .24, '#4a4036'); for (const [dx, h, a] of [[-.45, 3.5, .5], [.4, 3.3, -.45]]) put(tint(new T.CylinderGeometry(.13, .18, 1.2, 7).translate(0, .6, 0).rotateZ(a).toNonIndexed(), '#4a4036'), 604.9, -30.9, 0, height(604.9, -30.9) + 2.3); addObstacle(604.9, -30.9, .35, 'tree');

    // ================= north: the yacht yard (x 628-682): grey block wall, chain link above it, the gravel and grass, the boats on their trailers
    { const at = x => [x, zn(x)], wh = x => 1 + .55 * Math.max(0, Math.min(1, (x - 632) / 50));
      const net = (() => { const [c, g] = canvas(64); g.strokeStyle = '#6d7874'; g.lineWidth = 1.4; for (let i = -64; i <= 64; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 64, 64); g.moveTo(i + 64, 0); g.lineTo(i, 64); g.stroke(); } const t = tex(c); t.wrapS = t.wrapT = T.RepeatWrapping; return new T.MeshStandardMaterial({ map: t, alphaTest: .38, side: T.DoubleSide, roughness: .8 }); })();
      const netting = (a, b, y0, y1) => { const M = new T.Mesh(new T.PlaneGeometry(len(a, b), y1 - y0), net.clone()); M.material.map = net.map.clone(); M.material.map.repeat.set(len(a, b) / .32, (y1 - y0) / .32); const g = height((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); M.position.set((a[0] + b[0]) / 2, g + (y0 + y1) / 2, (a[1] + b[1]) / 2); M.rotation.y = rot(a, b); own.add(M); };
      for (let x = 628.25, i = 0; x < 682; x += 1.5, i++) { const b = Math.min(682, x + 1.5), h = wh(x), g = height((x + b) / 2, zn(x)); rod(at(x), at(b), -.3, h, .26, ['#6f6d66', '#68665f', '#74726a'][i % 3], g); rod(at(x), at(b), h - .06, h + .04, .34, '#5f5d56', g); for (let y = .25; y < h - .1; y += .26) rod(at(x), at(b), y, y + .012, .264, '#53514b', g); post(x, zn(x) + .135, 0, h - .06, .014, '#53514b', g); netting(at(x), at(b), h, h + 1.6); }
      for (let x = 628.3; x <= 682; x += 3.4) post(x, zn(x), wh(x) - .1, wh(x) + 1.7, .07, '#2f4438'); solid(at(628.25), at(682), .3, 'wall');
      sheet(628.4, 686, x => -46, x => zn(x) - .2, ground(.5, .5, .38), .013);
      board(669.4, zn(669.4) + .15, .75, 1.2, .7, 180, words(null, '#8a3a6a', ['SÉ·RZ'], .7), 120); // the pink tag on the blocks
      board(656.2, zn(656.2) + .12, 1.75, .55, .7, 180, words('#e8c21e', '#1c1a12', ['KÉRJÜK', 'A KUTYÁT', 'NE', 'ETESSÉK'], .5), 200);
      board(683, -22 + .12, 3, 1.1, .7, 190, words('#eceae4', '#24262a', ['MOTORCSÓNAK', 'SZERVIZ'], .45), 140);
      // the red hydrant on the wall face
      { const x = 637.2, z = zn(x) + .34; cyl(x, z, 0, .72, .12, .11, '#9c3024'); cyl(x, z, .72, .86, .15, .05, '#8a2a20'); block(x, z, .48, .36, .12, .12, '#8a2a20'); block(x, z, .3, .24, .05, .24, '#d8d4c8'); addObstacle(x, z, .2, 'post'); }
      // a boat on its trailer, the stern with the outboard towards the lane (bow to compass bearing deg)
      const boat = (x, z, deg, L, W, hull, cover, cab = .8) => { const a = deg * Math.PI / 180, f = [Math.sin(a), -Math.cos(a)], r = [Math.cos(a), Math.sin(a)], g = height(x, z) + .35, P = (u, v, y) => [x + f[0] * u + r[0] * v, g + y, z + f[1] * u + r[1] * v];
        const S = [[-L / 2, W / 2], [L * .15, W / 2], [L / 2, .08]], lvl = (y, k) => [...S.map(([u, v]) => P(u * (k < 1 ? .96 : 1), v * k, y)), ...S.slice().reverse().map(([u, v]) => P(u * (k < 1 ? .96 : 1), -v * k, y))];
        const keel = lvl(.75, .25), chine = lvl(1.05, .85), top = lvl(1.6, 1), band = lvl(1.46, .985);
        for (let i = 0; i < 6; i++) { const j = (i + 1) % 6; face([keel[i], keel[j], chine[j], chine[i]], '#3a3f46'); face([chine[i], chine[j], band[j], band[i]], hull); face([band[i], band[j], top[j], top[i]], '#d9dbd8'); }
        face([top[0], top[1], top[4], top[5]], cover || '#d4d6d2'); face([top[1], top[2], top[3], top[4]], cover || '#d4d6d2'); tri(keel[0], keel[1], keel[4], '#3a3f46');
        if (cover && cab) { const b0 = [P(-L * .36, W * .46, 1.6), P(L * .08, W * .46, 1.6), P(L * .08, -W * .46, 1.6), P(-L * .36, -W * .46, 1.6)], b1 = [P(-L * .32, W * .38, 1.6 + cab), P(-L * .04, W * .38, 1.6 + cab), P(-L * .04, -W * .38, 1.6 + cab), P(-L * .32, -W * .38, 1.6 + cab)]; for (let i = 0; i < 4; i++) face([b0[i], b0[(i + 1) % 4], b1[(i + 1) % 4], b1[i]], cover); face([b1[0], b1[1], b1[2], b1[3]], cover); }
        // outboard, trailer with two wheels, drawbar
        const at2 = (u, v) => [x + f[0] * u + r[0] * v, z + f[1] * u + r[1] * v];
        block(...at2(-L / 2 - .2, 0), 1.05, .34, .55, .3, '#2b2e33', -a, g); block(...at2(-L / 2 - .2, 0), .45, .12, .65, .1, '#8d9296', -a, g);
        for (const s of [-1, 1]) { rod(at2(-L * .4, s * W * .35), at2(L * .4, s * W * .35), .55, .66, .08, '#9a9ea0', g); put(tint(new T.CylinderGeometry(.3, .3, .2, 12).rotateZ(Math.PI / 2).toNonIndexed(), '#1b1c1e'), ...at2(-L * .12, s * (W * .5 - .05)), -a, g + .3); }
        rod(at2(L * .4, 0), at2(L / 2 + .9, 0), .55, .65, .1, '#9a9ea0', g); solid(at2(-L * .45, 0), at2(L * .45, 0), W / 2, 'post', 1.1); };
      // [x, z, bow bearing, length, beam, hull, tarp]: each placed by bearings from two panoramas, +-1.5 m
      boat(641.6, -28.6, 5, 5, 2.2, '#cfd2d0', '#c9cbc6', 0); boat(644.4, -30.5, 355, 6.4, 2.5, '#e6e8e6', '#1d2a4c', 1.1); boat(649.3, -26.9, 0, 4.2, 1.8, '#8b9092', null); boat(652.6, -28.2, 340, 6, 2.3, '#e4e6e4', null);
      boat(655.2, -26.4, 350, 4.8, 2, '#a3342c', null); boat(658.5, -26.6, 0, 6.2, 2.5, '#d9dad2', '#19233f', 1.25); boat(662.2, -26.8, 355, 6, 2.5, '#dcdedb', '#2450a0', .95);
      boat(675, -27.5, 0, 5.2, 2.4, '#d6d8d4', '#c6c7c0', .35); boat(679.6, -27.2, 340, 5.6, 2.4, '#a8322a', '#b3a892', .45); boat(666, -34, 10, 5.5, 2.3, '#e8e8e4', '#2450a0', .9); boat(652, -37, 350, 6, 2.4, '#e2e4e0', '#1d2a4c', 1);
      // the empty trailers at the west end
      for (const [x, z, d] of [[633.5, -28.5, 100], [635.8, -31, 95], [634.4, -34, 92]]) { const a = d * Math.PI / 180, f = [Math.sin(a), -Math.cos(a)]; for (const s of [-.55, .55]) rod([x - f[0] * 2 + f[1] * s, z - f[1] * 2 - f[0] * s], [x + f[0] * 2 + f[1] * s, z + f[1] * 2 - f[0] * s], .45, .55, .09, '#3a4450'); for (const s of [-.85, .85]) put(tint(new T.CylinderGeometry(.3, .3, .18, 12).rotateZ(Math.PI / 2).toNonIndexed(), '#1b1c1e'), x + f[1] * s, z - f[0] * s, -a, height(x, z) + .3); addObstacle(x, z, .9, 'post'); } }

    // ================= south: chain link on its concrete kerb, taken over by creepers; the green sheeted gates, the bar gate with the 5 t sign, the small gate
    { const at = x => [x, zs(x)], CG = '#4a5a48';
      const chain = (a, b, h = 1.5) => { for (let x = a; x < b - .1; x += 1) rod(at(x), at(Math.min(b, x + 1)), -.15, .2, .2, '#a6a499'); for (let x = a; x <= b; x += 2.6) post(x, zs(x), .1, h + .1, .06, CG); for (const y of [.45, .95, h]) rod(at(a), at(b), y, y + .012, .012, CG); for (let x = a; x < b; x += .2) post(x, zs(x), .2, h, .008, '#66756a'); solid(at(a), at(b)); };
      chain(466, 495.3); chain(505.7, 586.8); chain(592.2, 611.9); chain(613.3, 685);
      // creepers on the netting
      for (let i = 0; i < 6500; i++) { const x = 466 + hash(i + 11) * 219; if (open(x) || x > 594 && x < 595) continue; const h = hash(i + 401), y = .2 + 1.45 * h * h + (x > 505 && x < 551 ? .25 * hash(i) : 0), z = zs(x) - .06 - hash(i + 2) * .08, g = height(x, z), s = .035 + hash(i + 8) * .045, t = hash(i + 9) * 6.3;
        face([[x - Math.cos(t) * s, g + y - Math.sin(t) * s, z], [x + Math.sin(t) * s * .55, g + y - Math.cos(t) * s * .55, z], [x + Math.cos(t) * s, g + y + Math.sin(t) * s, z], [x - Math.sin(t) * s * .55, g + y + Math.cos(t) * s * .55, z]], ['#2f4420', '#3d5526', '#4a5e2a', '#58602a'][i % 4]); }
      for (const [a, b] of [[495.4, 500.4], [500.6, 505.6]]) { rod(at(a), at(b), .05, .4, .06, '#2f8a68'); rod(at(a), at(b), .4, 1.8, .04, '#23604a'); for (let x = a; x <= b + .01; x += .25) post(x, zs(x) - .03, .05, 1.95, .03, '#2f7a5e'); for (const y of [.4, 1.8]) rod(at(a), at(b), y, y + .06, .07, '#2f7a5e'); for (const x of [a, b]) post(x, zs(x), 0, 2.05, .09, '#2f7a5e'); solid(at(a), at(b)); }
      const ring = (inner, txt) => (g, W, H) => { g.fillStyle = '#c4271f'; g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 1, 0, 7); g.fill(); g.fillStyle = inner; g.beginPath(); g.arc(W / 2, H / 2, W * .37, 0, 7); g.fill(); if (txt) { g.fillStyle = '#111'; g.font = `700 ${H * .34}px Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W / 2, H / 2); } else { g.strokeStyle = '#c4271f'; g.lineWidth = W * .1; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(W / 2 - s * W * .28, H * .22); g.lineTo(W / 2 + s * W * .28, H * .78); g.stroke(); } } };
      for (const x of [498.6, 503]) board(x, zs(x) - .09, 1.35, .42, .42, 0, ring('#1d4e9e'), 200);
      for (const y of [.12, .45, 1.65]) rod(at(586.9), at(592), y, y + .06, .05, '#2c5a3c'); rod(at(586.9), at(592), .12, .48, .03, '#24492f'); for (let x = 587; x < 592; x += .13) post(x, zs(x), .45, 1.72, .018, '#2c5a3c'); for (const x of [586.85, 592.1]) post(x, zs(x), 0, 1.9, .09, '#2c5a3c'); solid(at(586.9), at(592));
      board(589.8, zs(589.8) - .08, 1.3, .55, .55, 0, ring('#f2f0e8', '5t'), 200);
      for (const y of [.1, .7, 1.55]) rod(at(612), at(613.2), y, y + .05, .04, '#2c5a3c'); rod(at(612), at(613.2), .1, .7, .03, '#24492f'); for (let x = 612.1; x < 613.2; x += .12) post(x, zs(x), .7, 1.6, .015, '#2c5a3c'); solid(at(612), at(613.2));
      // the green cabinet beside the yard gate
      block(594.3, zs(594.3) - .3, 0, .85, 1.45, .35, '#2f6a45'); block(594.3, zs(594.3) - .3, 1.45, .92, .06, .42, '#27563a'); addObstacle(594.3, zs(594.3) - .3, .4, 'post');
      // trunks standing in front of the fence, wrapped in ivy
      for (const [x, d, R] of [[616.5, -.35, .34], [627.4, -.3, .13], [595.8, .25, .36]]) { const z = zs(x) + d, g = height(x, z); cyl(x, z, 0, 7, R, R * .7, '#5a4a3a', g); for (let i = 0; i < 240 * R + 40; i++) { const t = hash(i + x), an = hash(i + 50) * 6.3, rr = R * (1.05 + hash(i + 9) * .5), y = .2 + t * 5.6, X = x + Math.cos(an) * rr, Z = z + Math.sin(an) * rr, s = .1 + hash(i + 3) * .09; face([[X - s, g + y, Z], [X, g + y - s * .7, Z + s * .3], [X + s, g + y, Z], [X, g + y + s * .7, Z - s * .3]], ['#2f4a22', '#3d5a26', '#4a6a2c'][i % 3]); } addObstacle(x, z, R + .08, 'tree'); } }

    // ================= poles (wooden, with their short concrete feet) and wires, along the south side; signs
    const POLES = [[473.4, -34.6, 8], [475, -34.7, 8], [529.6, -28.3, 7.5], [561.8, -25, 7.5], [568.4, -23.8, 7.5], [595.3, -21.1, 7.5], [604.7, -19.9, 7.5], [643.8, -16.2, 7.5], [659.5, -15.6, 7.5], [687, -14.3, 7.5], [687.7, -13.7, 7.5]];
    for (const [x, z, h] of POLES) { cyl(x, z, 0, h, .14, .1, '#6e5a44'); block(x, z + .2, 0, .18, .75, .14, '#a9a79e'); block(x, z, h - .35, .1, .1, .7, '#4a4c4e'); addObstacle(x, z, .18, 'post'); }
    const wire = (a, b, sag) => { const n = Math.max(2, Math.round(len([a[0], a[2]], [b[0], b[2]]) / 2)); let q = null; for (let i = 0; i <= n; i++) { const t = i / n, p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; if (q) face([q, p, [p[0], p[1] + .022, p[2]], [q[0], q[1] + .022, q[2]]], '#26282a'); q = p; } };
    { const run = [POLES[1], POLES[2], POLES[3], POLES[4], POLES[5], POLES[6], POLES[7], POLES[8], [686.7, -21.6, 7.5]]; for (let i = 1; i < run.length; i++) for (const d of [-.3, .3]) { const [a, b] = [run[i - 1], run[i]]; wire([a[0], height(a[0], a[1]) + a[2] - .3, a[1] + d], [b[0], height(b[0], b[1]) + b[2] - .3, b[1] + d], .25); } }
    const pole = (x, z, h = 2.6) => { post(x, z, 0, h, .065, '#8d9092'); addObstacle(x, z, .08, 'post'); };
    { // the blue fire-hydrant plate and the notice on the pole at x 644
      board(643.8, -16.34, 2.45, .28, .22, 0, words('#f0ede4', '#a8362c', ['TŰZCSAP'], .6), 220); board(643.8, -16.34, 2.15, .26, .3, 0, words('#1d4b9e', '#fff', ['H 80', '4,2'], .5), 220); }
    // the tall white notice board on two black posts (its lines could not be read)
    for (const x of [558.5, 559.6]) { post(x, zs(x) - .45, 0, 3.4, .09, '#1d1f22'); addObstacle(x, zs(x) - .45, .1, 'post'); }
    board(559.05, zs(559) - .52, 2.65, 1.05, 1.5, 0, (g, W, H) => { g.fillStyle = '#e9e8e2'; g.fillRect(0, 0, W, H); g.fillStyle = '#8a3a34'; for (let i = 0; i < 9; i++) g.fillRect(W * (.1 + .05 * hash(i)), H * (.08 + i * .07), W * (.68 + .12 * hash(i + 3)), H * .025); g.fillStyle = '#3a3f55'; g.beginPath(); g.moveTo(W * .45, H * .75); g.lineTo(W * .57, H * .75); g.lineTo(W * .51, H * .87); g.fill(); g.fillRect(W * .2, H * .91, W * .6, H * .02); }, 130);
    // the corner: the white service sign with its arrow and the grey board under it, south; the poplar's boards, north
    pole(467.6, -34.9, 2.7); board(467.55, -34.8, 2.35, 1.05, .72, 270, words('#eceae4', '#3a2a2c', ['MOTORCSÓNAK', 'ÉS YACHT', 'SZERVIZ', '◀━━'], .5), 160); board(467.55, -34.8, 1.7, 1, .5, 270, words('#8d8b80', '#3a3830', ['2 ▪'], .5), 100);
    pole(466.6, -45.1, 3.4); board(466.55, -45.1, 3.05, .95, .55, 270, words('#eceae4', '#3a2a2c', ['MOTORCSÓNAK', 'SZERVIZ', '━━▶'], .5), 160); board(466.55, -45.1, 2.45, .85, .62, 270, words('#151617', '#f0ede4', ['JETSKI', 'Szerviz', 'Kawasaki'], .5), 160);
    // give way with its plate at the corner, the pedestrian crossing warning with its arrow plate
    const triangle = up => (g, W, H) => { g.fillStyle = '#c4271f'; g.beginPath(); if (up) { g.moveTo(W / 2, 2); g.lineTo(W - 2, H - 3); g.lineTo(2, H - 3); } else { g.moveTo(2, 3); g.lineTo(W - 2, 3); g.lineTo(W / 2, H - 2); } g.fill(); g.fillStyle = '#f4f2ec'; g.beginPath(); if (up) { g.moveTo(W / 2, H * .2); g.lineTo(W * .85, H * .87); g.lineTo(W * .15, H * .87); } else { g.moveTo(W * .17, H * .13); g.lineTo(W * .83, H * .13); g.lineTo(W / 2, H * .77); } g.fill(); };
    pole(477.6, -43.6, 3.2); board(477.66, -43.6, 2.95, .75, .66, 90, triangle(false)); board(477.66, -43.6, 2.35, .75, .5, 90, words('#f4f2ea', '#222', ['—————', '———'], .4), 120);
    pole(505.6, -40.9, 2.9); board(505.55, -40.9, 2.6, .75, .66, 270, (g, W, H) => { triangle(true)(g, W, H); g.fillStyle = '#17181a'; g.beginPath(); g.arc(W * .53, H * .42, W * .055, 0, 7); g.fill(); g.strokeStyle = '#17181a'; g.lineWidth = W * .06; g.beginPath(); g.moveTo(W * .52, H * .49); g.lineTo(W * .47, H * .65); g.lineTo(W * .36, H * .8); g.moveTo(W * .47, H * .65); g.lineTo(W * .6, H * .8); g.moveTo(W * .4, H * .58); g.lineTo(W * .62, H * .57); g.stroke(); }); board(505.55, -40.9, 2.05, .6, .24, 270, words('#f4f2ea', '#111', ['➜'], .6), 160);
    // the street's name plate on the slat fence at the corner
    board(472, zn(472) + .07, 1.55, .85, .34, 180, words('#f2f0e8', '#1c1d20', ['III. kerület, Rómaifürdő', 'Aelia Sabina köz'], .5), 200);
    // at the far end: the blue public tap before the salmon wall; on the south the sign pole with "closed to vehicles", its plate and the green cycle-route board
    { cyl(684.3, -21, 0, 1.05, .09, .075, '#3f78b8'); cyl(684.3, -21, 1.05, 1.2, .11, .06, '#3f78b8'); block(684.3, -20.85, .85, .07, .07, .22, '#2f5e94'); block(684.3, -20.8, -.02, .7, .06, .6, '#6d6a64'); addObstacle(684.3, -21, .15, 'post'); }
    // the pole at the corner of the salmon wall with its cabinet, the lamp head on the pole across the lane
    cyl(686.7, -21.6, 0, 7.5, .14, .1, '#6e5a44'); block(686.7, -21.45, 6.2, .3, .5, .18, '#c6c8c4'); addObstacle(686.7, -21.6, .18, 'post');
    block(687, -14.65, 7.25, .1, .08, .7, '#8d9092'); block(687, -15.05, 7.18, .26, .14, .45, '#c6c8c4');
    pole(686, -13.9, 2.9);
    board(685.95, -13.95, 2.7, .7, .7, 315, (g, W, H) => { g.fillStyle = '#c4271f'; g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 1, 0, 7); g.fill(); g.fillStyle = '#f4f2ec'; g.beginPath(); g.arc(W / 2, H / 2, W * .39, 0, 7); g.fill(); }, 160);
    board(685.95, -13.95, 2.2, .5, .26, 315, words('#f4f2ea', '#111', ['KIVÉVE', 'ENGEDÉLLYEL'], .55), 220);
    board(685.95, -13.95, 1.86, 1.15, .4, 315, words('#1f6b45', '#f2e65a', ['Újpest   2,1 km ▶', 'Lánchíd  9,3 km'], .55), 180);
    // the red hydrant before the fence at the corner
    { const x = 472.6, z = zn(x) + .45; cyl(x, z, 0, .7, .12, .11, '#9c3024'); cyl(x, z, .7, .84, .15, .05, '#8a2a20'); block(x, z, .46, .36, .12, .12, '#8a2a20'); block(x, z, .28, .24, .05, .24, '#d8d4c8'); addObstacle(x, z, .2, 'post'); }

    // ================= the white house behind the slat fence at the corner (not on the map): two wings under opposed mono-pitch roofs
    { const g = height(481, -60), WH = '#e8e7e0', RF = '#5d5650', FR = '#4a3426', GL = '#38444c', V = (x, y, z) => [x, g + y, z];
      const wing = (x0, x1, zf, h0, h1) => { const zb = -67;
        face([V(x0, -.4, zf), V(x1, -.4, zf), V(x1, h1, zf), V(x0, h0, zf)], WH); face([V(x0, -.4, zb), V(x1, -.4, zb), V(x1, h1, zb), V(x0, h0, zb)], WH);
        face([V(x0, -.4, zf), V(x0, -.4, zb), V(x0, h0, zb), V(x0, h0, zf)], WH); face([V(x1, -.4, zf), V(x1, -.4, zb), V(x1, h1, zb), V(x1, h1, zf)], WH);
        const s = (h1 - h0) / (x1 - x0), a = x0 - .4, b = x1 + .4, ha = h0 - .4 * s, hb = h1 + .4 * s, f = zf + .55, k = zb - .4;
        face([V(a, ha + .22, f), V(b, hb + .22, f), V(b, hb + .22, k), V(a, ha + .22, k)], RF); face([V(a, ha, f), V(b, hb, f), V(b, hb, k), V(a, ha, k)], '#d9d6cc');
        face([V(a, ha, f), V(b, hb, f), V(b, hb + .24, f), V(a, ha + .24, f)], '#f0efe9'); for (const [x, h] of [[a, ha], [b, hb]]) face([V(x, h, f), V(x, h, k), V(x, h + .24, k), V(x, h + .24, f)], '#f0efe9'); };
      wing(472.8, 480.8, -56.5, 9.3, 12); wing(480.8, 489, -58, 10.1, 8.3);
      const win = (x0, x1, y0, y1, zf, c = GL) => { rod([x0, zf + .04], [x1, zf + .04], y0, y1, .06, FR, g); rod([x0 + .08, zf + .08], [x1 - .08, zf + .08], y0 + .08, y1 - .08, .04, c, g); };
      win(476.8, 478.4, 6.2, 7.8, -56.5); rod([476.88, -56.4], [478.32, -56.4], 6.9, 7.72, .03, '#b9b8b0', g); win(474, 475.3, 4.75, 6.95, -56.5); win(477, 478.4, 2.6, 4, -56.5); win(473.9, 475.1, 1.1, 3.1, -56.5);
      win(483.2, 484.7, 4.4, 6.55, -58); win(480.85, 481.55, 4.95, 6.2, -58); win(482.9, 484.7, 1.6, 3.1, -58); win(486.4, 487.6, 1.6, 2.9, -58);
      const balcony = (x0, x1, zf, y) => { rod([x0, zf + .55], [x1, zf + .55], y - .3, y, 1.1, '#e2e0d8', g); for (const yy of [y + .95, y + .12]) rod([x0, zf + 1.08], [x1, zf + 1.08], yy, yy + .05, .05, '#1d1e20', g); for (let x = x0; x <= x1 + .01; x += .13) post(x, zf + 1.08, y, y + 1, .02, '#1d1e20', g); for (const x of [x0, x1]) { rod([x, zf], [x, zf + 1.1], y + .95, y + 1, .05, '#1d1e20', g); for (let z = zf; z < zf + 1.1; z += .15) post(x, z, y, y + 1, .02, '#1d1e20', g); }
        for (let i = 0; i < 7; i++) block(x0 + .4 + i * (x1 - x0 - .8) / 6, zf + .75, y, .24, .22 + .3 * hash(i + y), .24, i % 3 ? '#3a3330' : '#8a4a30', 0, g); };
      balcony(473.6, 477.1, -56.5, 4.65); balcony(482, 486.7, -58, 4.25);
      for (const [x, y, zf] of [[475.9, 8.2, -56.5], [475.9, 3.55, -56.5], [486.1, 6.7, -58], [486.1, 3.3, -58]]) { block(x, zf + .18, y - .28, .8, .55, .3, '#d6d6d0', 0, g); put(tint(new T.CylinderGeometry(.19, .19, .03, 14).rotateX(Math.PI / 2).toNonIndexed(), '#585c5e'), x - .1, zf + .35, 0, g + y); }
      for (let z = -65.5; z < -58.5; z += 2.6) for (const y of [2, 5.2]) { rod([489.04, z], [489.04, z + .8], y, y + 1.1, .06, FR, g); rod([489.08, z + .08], [489.08, z + .72], y + .08, y + 1.02, .04, GL, g); }
      // the slatted car shelter in front of the right wing
      for (const x of [480.2, 483.6]) for (const z of [-55.4, -52]) post(x, z, 0, 2.75 + (z + 52) * -.08, .1, '#2a2a2c', g);
      face([V(479.9, 3.1, -55.8), V(484, 3.1, -55.8), V(484, 2.75, -51.6), V(479.9, 2.75, -51.6)], '#8d9496'); for (let x = 479.9; x <= 484.01; x += .5) face([V(x, 3.13, -55.8), V(x + .07, 3.13, -55.8), V(x + .07, 2.78, -51.6), V(x, 2.78, -51.6)], '#2a2a2c'); }

    // a hip roof over the box x0..x1, z0 (north) .. z1 (south), ridge east-west
    const hip = (x0, x1, z0, z1, e, r, c, g, o = .5) => { const a = x0 - o, b = x1 + o, p = z0 - o, q = z1 + o, m = (p + q) / 2, d = Math.min((q - p) / 2, (b - a) / 2 - .3), V = (x, y, z) => [x, g + y, z];
      face([V(a, e, q), V(b, e, q), V(b - d, r, m), V(a + d, r, m)], c[0]); face([V(a, e, p), V(b, e, p), V(b - d, r, m), V(a + d, r, m)], c[1]); tri(V(a, e, p), V(a, e, q), V(a + d, r, m), c[2]); tri(V(b, e, p), V(b, e, q), V(b - d, r, m), c[2]);
      for (const [s, t] of [[[a, p], [b, p]], [[b, p], [b, q]], [[b, q], [a, q]], [[a, q], [a, p]]]) rod(s, t, e - .12, e + .04, .06, c[3], g);
      for (const [s, t] of [[[a, q], [a + d, m]], [[b, q], [b - d, m]], [[a, p], [a + d, m]], [[b, p], [b - d, m]]]) face([V(s[0], e + .04, s[1]), V(t[0], r + .08, t[1]), V(t[0] + .12, r + .02, t[1]), V(s[0] + .12, e - .02, s[1])], c[4]); };
    const walls = (x0, x1, z0, z1, h, c, g) => { for (const [a, b] of [[[x0, z0], [x1, z0]], [[x1, z0], [x1, z1]], [[x1, z1], [x0, z1]], [[x0, z1], [x0, z0]]]) rod(a, b, -.4, h, .25, c, g); };
    // the low house with the dark hip roof and the white chimney behind the bamboo (map building 217), its glazed car shelter towards the lane
    { const g = height(500, -60); walls(493.8, 506.5, -69.6, -54.6, 2.9, '#d9c9a4', g); hip(493.8, 506.5, -69.6, -54.6, 2.9, 4.9, ['#3d3c3e', '#343335', '#39383a', '#4a3a30', '#55555a'], g);
      block(497, -60, 3.6, .55, 2.1, .55, '#e4e2da', 0, g); block(497, -60, 5.65, .7, .12, .7, '#55585a', 0, g); block(499.6, -62.5, 4.2, .35, .9, .35, '#d8d6ce', 0, g);
      for (const x of [495.5, 499, 502.5]) { rod([x - .7, -54.45], [x + .7, -54.45], .9, 2.3, .06, '#e8e6de', g); rod([x - .6, -54.4], [x + .6, -54.4], 1, 2.2, .04, '#38444c', g); }
      for (const x of [492, 497.5]) for (const z of [-53.8, -50.6]) post(x, z, 0, 2.55, .1, '#3a3c3e', g); face([[491.6, g + 2.75, -54.3], [498, g + 2.75, -54.3], [498, g + 2.5, -50.2], [491.6, g + 2.5, -50.2]], '#b9c2c4'); for (let x = 491.6; x <= 498; x += .8) face([[x, g + 2.78, -54.3], [x + .06, g + 2.78, -54.3], [x + .06, g + 2.53, -50.2], [x, g + 2.53, -50.2]], '#5a5e60'); }
    // the ochre bungalow under the red tiled hip roof (map building 219), the striped awning on its street side
    { const g = height(540, -58); walls(532, 547.4, -68.4, -52.4, 3.3, '#c9a872', g); hip(532, 547.4, -68.4, -52.4, 3.3, 6.2, ['#a8402e', '#8e3526', '#99392a', '#e2d8c4', '#7c2e22'], g, .65);
      walls(546, 551, -60, -54, 2.7, '#c9a872', g); hip(546, 551, -60, -54, 2.7, 4.2, ['#a8402e', '#8e3526', '#99392a', '#e2d8c4', '#7c2e22'], g, .4);
      for (let t = .02; t < .99; t += .06) { const y = 3.35 + t * 2.7, w = 8 * (1 - t); rod([539.7 - 8.3 + t * 8.3, -51.72 - t * 8.6], [539.7 + 8.3 - t * 8.3, -51.72 - t * 8.6], y, y + .035, .05, '#8a3224', g); } // the courses of tiles
      for (const [x, w] of [[534.6, 1.4], [538.4, 1.5], [543.4, 1.9]]) { rod([x - w / 2, -52.25], [x + w / 2, -52.25], 1, 2.55, .06, '#6a4228', g); rod([x - w / 2 + .1, -52.2], [x + w / 2 - .1, -52.2], 1.1, 2.45, .04, '#38444c', g); post(x, -52.18, 1.1, 2.45, .05, '#6a4228', g); }
      for (let x = 541.6, i = 0; x < 547.4; x += .42, i++) face([[x, g + 3.05, -52.3], [x + .42, g + 3.05, -52.3], [x + .42, g + 2.55, -50.9], [x, g + 2.55, -50.9]], i % 2 ? '#eeeae0' : '#c9c2b0');
      block(537, -62, 4.9, .5, 1.6, .5, '#d9d0bc', 0, g); block(537, -62, 6.45, .65, .1, .65, '#55585a', 0, g); }

    // ================= the apartment block of white brick (map building 220): the east wing runs down to the lane, the lower north wing closes the lawn behind
    { const g = height(603, -44), BK = '#d9d8cf', J = '#b4b3aa', WD = '#6b3a26', WD2 = '#874a30', DK = '#3a2b24', RF = '#6f757a';
      const F = [.6, 3.7, 6.85, 10], TOP = 11.5, EAVE = 13.8, x0 = 598.6, x1 = 610.1, zf = -33, zb = -72, r0 = 602.5, r1 = 605.3;
      const brick = (a, b, y0, y1) => { rod(a, b, y0, y1, .25, BK, g); for (let y = y0 + .3; y < y1; y += .3) rod(a, b, y, y + .016, .256, J, g); };
      // south face: two brick piers, the balcony recess between them, brown boarding on the top floor
      brick([x0, zf], [r0, zf], -.5, TOP); brick([r1, zf], [x1, zf], -.5, TOP); brick([r0, zf - 1.1], [r1, zf - 1.1], -.5, F[0]); rod([r0, zf - 1.1], [r1, zf - 1.1], F[0], TOP, .2, '#d8d6cc', g); for (const x of [r0, r1]) rod([x, zf - 1.1], [x, zf], -.5, TOP, .12, BK, g);
      rod([x0, zf + .02], [r0, zf + .02], TOP, EAVE, .3, WD, g); rod([r1, zf + .02], [x1, zf + .02], TOP, EAVE, .3, WD, g); rod([r0, zf - 1], [r1, zf - 1], TOP, EAVE, .2, WD, g);
      for (const x of [x0, x1]) { brick([x, zf], [x, zb], -.5, TOP); rod([x, zf], [x, zb], TOP, EAVE, .3, WD, g); } brick([x0, zb], [x1, zb], -.5, TOP); rod([x0, zb], [x1, zb], TOP, EAVE, .3, WD, g);
      for (const y of [TOP - .08]) for (const [a, b] of [[[x0 - .05, zf + .05], [r0, zf + .05]], [[r1, zf + .05], [x1 + .05, zf + .05]]]) rod(a, b, y, y + .16, .28, '#c6c4ba', g);
      for (let x = x0 + .3; x < x1; x += .3) if (x < r0 || x > r1) post(x, zf + .18, TOP + .1, EAVE - .1, .02, DK, g); // boards
      // the recess: glazed doors and the balconies with their crossed timber rails
      for (const [i, y] of F.entries()) { rod([r0 + .25, zf - .98], [r1 - .25, zf - .98], y + .05, y + 2.35, .06, WD2, g); for (const x of [r0 + .75, 603.9, r1 - .75]) rod([x - .28, zf - .93], [x + .28, zf - .93], y + .2, y + 2.2, .04, '#2e3c44', g);
        const zo = zf + (i ? .35 : .1); if (i) { rod([r0 + .06, zf - .35], [r1 - .06, zf - .35], y - .28, y, 1.5, '#cfccc2', g); }
        const rail = [[r0 + .1, zf - .2], [(r0 + r1) / 2, zo + (i ? .25 : 0)], [r1 - .1, zf - .2]]; // the rails stand out to a point
        for (let k = 1; k < 3; k++) { const a = rail[k - 1], b = rail[k]; rod(a, b, y + 1, y + 1.08, .09, WD, g); rod(a, b, y + .08, y + .14, .07, WD, g); post(...a, y, y + 1.08, .09, WD, g); post(...b, y, y + 1.08, .09, WD, g);
          const V = (p, h) => [p[0], g + h, p[1]]; face([V(a, y + .12), V(a, y + .2), V(b, y + 1.02), V(b, y + .94)], WD2); face([V(a, y + 1.02), V(a, y + .94), V(b, y + .12), V(b, y + .2)], WD2); } }
      // ground terrace's umbrella, the air conditioners, the dish
      put(tint(new T.ConeGeometry(1.15, .35, 8).translate(0, .17, 0).toNonIndexed(), '#e8e4d6'), 604.3, zf - .1, 0, g + 2.75); post(604.3, zf - .1, .6, 2.8, .05, '#8d8a80', g);
      for (const [x, y] of [[601.3, 12.1], [601.8, 9.3], [606.1, 4.5]]) { block(x, zf + .22, y - .3, .9, .6, .32, '#dedcd6', 0, g); put(tint(new T.CylinderGeometry(.22, .22, .03, 14).rotateX(Math.PI / 2).toNonIndexed(), '#4e5254'), x - .12, zf + .4, 0, g + y); }
      put(tint(new T.CylinderGeometry(.34, .34, .05, 16).rotateX(Math.PI / 2 - .2).toNonIndexed(), '#b9bbba'), 601.7, zf + .25, -.3, g + 10.4);
      // west face: two columns of small windows; east face: the long balconies with timber rails seen from the drive
      for (const y of F) for (const z of [-37.5, -44, -50.5, -56]) { rod([x0 - .16, z - .5], [x0 - .16, z + .5], y + .8, y + 2.2, .05, WD2, g); rod([x0 - .2, z - .4], [x0 - .2, z + .4], y + .9, y + 2.1, .04, '#2e3c44', g); }
      for (const [i, y] of F.entries()) for (let z = -38; z > -70; z -= 8) { rod([x1 + .15, z], [x1 + .15, z - 1.3], y + .05, y + 2.3, .05, WD2, g); rod([x1 + .15, z - 2.2], [x1 + .15, z - 5.4], y + .9, y + 2.2, .05, WD2, g); rod([x1 + .19, z - 2.35], [x1 + .19, z - 5.25], y + 1, y + 2.1, .04, '#2e3c44', g);
        if (i) { rod([x1 + .65, z + .3], [x1 + .65, z - 5.8], y - .22, y, 1.2, '#cfccc2', g); rod([x1 + 1.2, z + .3], [x1 + 1.2, z - 5.8], y + 1, y + 1.09, .08, WD, g); rod([x1 + 1.2, z + .3], [x1 + 1.2, z - 5.8], y + .08, y + .14, .06, WD, g); for (let t = 0; t <= 1.001; t += 1 / 6) { const zz = z + .3 - 6.1 * t; post(x1 + 1.2, zz, y, y + 1.05, .07, WD, g); if (t < .99) { const V = (q, h) => [x1 + 1.2, g + h, q]; face([V(zz, y + .12), V(zz, y + .19), V(zz - 1.02, y + 1.02), V(zz - 1.02, y + .95)], WD2); face([V(zz, y + 1.02), V(zz, y + .95), V(zz - 1.02, y + .12), V(zz - 1.02, y + .19)], WD2); } } } }
      // the roof: a low hip with deep dark eaves, ridge north-south, grey sheet, the small boxes on the east slope
      { const a = x0 - .75, b = x1 + 1.3, p = zb - .7, q = zf + .7, m = (a + b) / 2, d = 4.5, V = (x, y, z) => [x, g + y, z], E = EAVE, R = 15.7;
        face([V(a, E, p), V(a, E, q), V(m, R, q - d), V(m, R, p + d)], RF); face([V(b, E, p), V(b, E, q), V(m, R, q - d), V(m, R, p + d)], '#7b8186'); tri(V(a, E, q), V(b, E, q), V(m, R, q - d), '#676d72'); tri(V(a, E, p), V(b, E, p), V(m, R, p + d), '#676d72');
        face([V(a, E - .02, p), V(b, E - .02, p), V(b, E - .02, q), V(a, E - .02, q)], DK); for (const [s, t] of [[[a, p], [b, p]], [[b, p], [b, q]], [[b, q], [a, q]], [[a, q], [a, p]]]) rod(s, t, E - .2, E + .04, .08, DK, g);
        for (let z = -40; z > -68; z -= 7) block(608.2, z, 14.1, 1.1, 1, 1.4, '#c8cacb', 0, g); }
      // the north wing: three floors of white render behind galleries with timber rails, windows with orange-brown frames, a low grey roof
      { const a = 571.6, zs0 = -58.2, zn0 = -71, W2 = '#e2e0d8';
        for (const [s, t] of [[[a, zs0], [x0, zs0]], [[a, zn0], [x0, zn0]], [[a, zs0], [a, zn0]]]) rod(s, t, -.5, 8.8, .25, W2, g);
        for (let x = 573.6, i = 0; x < 597; x += 3.1, i++) for (const y of [.5, 3.4, 6.3]) { if (x > 585 && x < 591) continue; rod([x - .45, zs0 + .15], [x + .45, zs0 + .15], y + .1, y + (i % 2 ? 2.2 : 1.9), .05, '#8a4a2c', g); rod([x - .33, zs0 + .19], [x + .33, zs0 + .19], y + .25, y + 1.75, .04, '#35424a', g); }
        for (const [p, q] of [[a, 584.6], [591.4, x0]]) for (const y of [3.3, 6.2]) { rod([p, zs0 + .7], [q, zs0 + .7], y - .2, y, 1.4, '#d2d0c8', g); for (const yy of [y + .12, y + 1]) rod([p, zs0 + 1.35], [q, zs0 + 1.35], yy, yy + .07, .07, WD, g); for (let x = p; x <= q; x += 1.3) { post(x, zs0 + 1.35, y, y + 1.05, .08, WD, g); const x2 = Math.min(q, x + 1.3), V = (X, h) => [X, g + h, zs0 + 1.35]; face([V(x, y + .15), V(x, y + .22), V(x2, y + 1), V(x2, y + .93)], WD2); face([V(x, y + 1), V(x, y + .93), V(x2, y + .15), V(x2, y + .22)], WD2); } }
        // the white stair bay with its two tall narrow windows under a single slope
        rod([584.8, zs0 + 1.2], [591.2, zs0 + 1.2], -.5, 8.6, .25, W2, g); for (const x of [584.8, 591.2]) rod([x, zs0], [x, zs0 + 1.2], -.5, 8.6, .2, W2, g); for (const x of [586.9, 588.9]) for (const y of [1, 4.2]) { rod([x - .38, zs0 + 1.36], [x + .38, zs0 + 1.36], y, y + 2.3, .05, '#9a4e2c', g); rod([x - .24, zs0 + 1.4], [x + .24, zs0 + 1.4], y + .15, y + 2.15, .04, '#5a2e1c', g); }
        const V = (x, y, z) => [x, g + y, z]; face([V(584.3, 8.6, zs0 + 1.7), V(591.7, 8.6, zs0 + 1.7), V(591.7, 10.6, -64.6), V(584.3, 10.6, -64.6)], '#8d949a'); tri(V(584.8, 8.6, zs0 + 1.2), V(584.8, 10.4, -64.6), V(584.8, 8.6, -64.6), W2); tri(V(591.2, 8.6, zs0 + 1.2), V(591.2, 10.4, -64.6), V(591.2, 8.6, -64.6), W2);
        for (const x of [586.9, 588.9]) face([V(x - .35, 9.3, -60.3), V(x + .35, 9.3, -60.3), V(x + .35, 9.9, -62.2), V(x - .35, 9.9, -62.2)], '#2e3c44');
        face([V(a - .6, 8.8, zs0 + 1.7), V(x0, 8.8, zs0 + 1.7), V(x0, 10.6, -64.6), V(a - .6, 10.6, -64.6)], RF); face([V(a - .6, 8.8, zn0 - .6), V(x0, 8.8, zn0 - .6), V(x0, 10.6, -64.6), V(a - .6, 10.6, -64.6)], '#676d72'); tri(V(a, 8.8, zs0), V(a, 8.8, zn0), V(a, 10.6, -64.6), W2);
        for (const z of [zs0 + 1.7, zn0 - .6]) rod([a - .6, z], [x0, z], 8.68, 8.84, .08, DK, g); }
    }
  },
});
