// Rozgonyi Piroska utca from Nánási út to the bank, both sides, and the Nánási út mouth north of z -575: the narrow carriageway with its sett strip,
// the earth-and-asphalt parking under the horse chestnuts, the fences and gates one by one, the houses behind them, the trees trunk by trunk, poles,
// signs, parked cars. Read off the panoramas of photos/cross (2025-09 … 2026-10), docs/utcak/rozgonyi-piroska.md.
// s = metres along the mapped line from (519,-587) towards the bank (bearing 100°), d = metres south of it. Good to about 2 m, heights to about 1 m.
const U = [.9848, .1736], N = [-.1736, .9848];
const at = (s, d) => [+(519 + U[0] * s + N[0] * d).toFixed(2), +(-587 + U[1] * s + N[1] * d).toFixed(2)];
const flat = list => list.flatMap(([s, d]) => at(s, d));
const rect = (s0, d0, s1, d1) => flat([[s0, d0], [s1, d0], [s1, d1], [s0, d1]]);
const tree = (kind, s, d, R, H, B, col) => [kind, ...at(s, d), 1, [R, H, B], undefined, col];
const xtree = (kind, x, z, R, H, B, col) => [kind, x, z, 1, [R, H, B], undefined, col];
const bush = (s, d, size, col) => ['bush', ...at(s, d), size, undefined, undefined, col];

// the horse chestnuts of the north verge and the young trees among them: [s, radius, top, crown base, tone]
const NORTH = [[20, 4.8, 17, 4.6, 'd'], [58, 5, 16, 4.8, 'g'], [65.5, 5.4, 16, 5, 'u'], [73, 5.8, 17.5, 5.2, 'd'], [80.6, 6, 18, 5.2, 'g'], [88.5, 5.6, 17, 5.4, 'd'], [96, 6, 18, 5.2, 'u'], [104, 5.8, 17.5, 5.2, 'd'], [111.1, 6, 18, 5.2, 'g'], [119, 5.8, 17, 5, 'd'], [134.5, 5, 16.5, 4.8, 'g'],
  [143, 3.4, 12, 3.8, 'l'], [157, 4, 15, 4.6, 'd'], [164.5, 3.8, 16, 5, 'u'], [180, 3.6, 17, 4.8, 'd']]
const YOUNG = [[27, 1.5, 5.5, 2.4, 'y'], [41.5, 1.2, 4.4, 2.2, 'g'], [129, 1.3, 4.8, 2.4, 'l'], [152, 2.4, 7.5, 2.8, 'g'], [185, 1.6, 6, 2.6, 'u'], [194, 1.5, 5.5, 2.6, 'g'], [202, 2.8, 9, 2.4, 'g']];
// the south side: big trunks between the parking places, young ones among them: [s, d, radius, top, crown base, tone]
const SOUTH = [[28, 8.6, 3.8, 13, 3.6, 'g'], [81.4, 5.4, 5, 16, 4.8, 'd'], [96.3, 6.2, 5.4, 16, 4.8, 'u'], [149.5, 5.4, 3.6, 14, 4.4, 'g'], [182, 5.3, 4.2, 16, 4.8, 'd'], [192, 4.8, 3.8, 15, 4.8, 'g'], [195, 5.4, 4, 16, 4.8, 'u'], [203, 5.2, 4.4, 17, 4.6, 'd'],
  [15, 6.4, 2.2, 7, 2.6, 'r'], [22, 5.6, 2.4, 9, 3.4, 'g'], [37, 6.2, 2.6, 9, 3.2, 'g'], [43, 5.6, 2, 7.5, 3, 'l'], [104, 5.6, 2.2, 8, 3, 'l'], [121, 6.2, 2, 8, 3, 'g'], [127, 5.6, 1.8, 7, 2.8, 'l'], [136, 5.6, 1.8, 7.5, 3, 'g'], [176, 5.5, 1.8, 7, 2.8, 'l'], [188, 5.6, 1.7, 6.5, 2.6, 'g']];
const PLANTS = [
  ...NORTH.map(([s, R, H, B, c]) => tree(s < 140 ? 'chestnut' : 'broad', s, s < 140 ? -4.18 : -4.3, R, H, B, c)), ...YOUNG.map(([s, R, H, B, c]) => tree('sapling', s, -4.2, R, H, B, c)),
  ...SOUTH.map(([s, d, R, H, B, c]) => tree(R >= 5 ? 'chestnut' : R < 3 ? 'sapling' : 'broad', s, d, R, H, B, c === 'r' ? 'b' : c)),
  bush(30, -4.2, .85, 'g'), tree('broad', 7.6, -4.4, 2.4, 8, 3, 'y'),
  // the low chestnut with pink flowers and the many-stemmed tree among the parked cars, the shrubs along the low wall
  tree('chestnut', 48.5, 6.5, 4.2, 10.5, 2.4, 'g'), tree('sapling', 56, 8, 1.8, 7.5, 3, 'g'), tree('sapling', 60.3, 7.8, 2.4, 9, 3, 'g'), tree('broad', 65.5, 8, 3.4, 10, 2.6, 'g'), tree('chestnut', 74.5, 7.6, 4.4, 12, 2.6, 'd'), ...[57, 60.5, 65, 71, 112.5, 117, 120.5].map((s, i) => bush(s, 10.2, .9 + (i % 2) * .2, 'd')), tree('broad', 131, 9.6, 2.6, 8, 1.6, 'd'),
  // the corner lot south of the mouth: the tall poplar and the dark conifers, the trees behind the rope
  tree('poplar', 14, 10, 2.4, 21, 2, 'd'), tree('spruce', 8, 12.5, 2.6, 13, 1, 'd'), tree('spruce', 5, 16, 2.6, 12, 1, 'd'), tree('pine', 3.5, 10.5, 2.4, 7, 1.4, 'd'), tree('poplar', 20, 12.5, 2, 19, 2, 'g'), tree('poplar', 26, 13, 2.2, 20, 2, 'd'),
  tree('broad', 11, 9.5, 3, 11, 2.5, 'g'), tree('broad', 19, 8.6, 3.4, 12, 3, 'd'), tree('broad', 31, 14, 3.6, 13, 3, 'g'), tree('spruce', 44, 13, 2, 10, 1, 'd'),
  // the ivied poplars in the flats' garden behind the hedge
  ...[[89, 15, 22], [99, 14, 20], [108, 13.5, 21], [119, 14, 19], [131, 13.6, 22], [138, 14, 20], [176, 14, 18]].map(([s, d, H]) => tree('poplar', s, d, 1.7, H, 1.5, 'd')),
  // north gardens: the spruces behind the white lattice, the red-leaved plum, the thujas behind the brick and stone walls, the dense conifers by the bank end
  tree('plum', 79, -14, 2.6, 8, 2, 'b'), tree('thuja', 77, -12, 1, 8, .3, 'd'), tree('spruce', 86, -10.5, 2.4, 10, .8, 'd'), tree('spruce', 92, -12.5, 2.6, 12, .8, 'd'), tree('silver', 100, -10, 2.2, 10, .8), tree('spruce', 106, -13, 2.4, 11, .8, 'd'),
  tree('broad', 109, -11, 2.8, 9, 2, 'g'), tree('birch', 114, -11, 2.2, 9, 2, 'g'), tree('broad', 134, -11.5, 3, 11, 2.5, 'd'),
  ...[150.5, 152.2, 153.8, 155.4, 157.2, 159, 161, 163, 165].map((s, i) => tree('thuja', s, -8.4, .65, 3.6 + (i % 3) * .5, .2, 'd')),
  ...[173.5, 175.2, 176.8, 178.6].map((s, i) => tree('thuja', s, -9, .8, 6 + (i % 2), .3, 'd')),
  ...[206.5, 209, 211.5, 214].flatMap((s, i) => [tree('spruce', s, -8.4, 1.9, 10 + (i % 2) * 2, .6, 'd'), tree('thuja', s + 1.2, -10.5, 1.2, 9 + (i % 3), .4, 'd')]),
  // the hedges by the yellow house
  ...[117.4, 119, 120.6, 122.2, 127, 128.6, 130.2, 131.8, 133.4, 135, 136.6, 138.2].map((s, i) => bush(s, -7.3, .95 + (i % 3) * .1, 'd')),
  // the verge trees of the east side of Nánási út north of the corner, behind the green screen; the planes of the west side
  xtree('broad', 537.5, -598, 4.6, 14, 3, 'y'), xtree('broad', 534, -611, 3.8, 12, 3, 'g'),
  ...[[507, -606, 5], [507.5, -614, 5.2], [508.5, -622, 4.8], [509.5, -630, 5], [511, -637, 4.6], [506.5, -576.5, 3.6]].map(([x, z, R]) => xtree('plane', x, z, R, 19, 4.5, 'g')),
];

// parked cars where the photos show them most often: [s, d, model, colour]
const SOUTHCARS = [[46, 0, '#b3421f'], [57.5, 5, '#c6c9ca'], [62, 6, '#1b2a46'], [68, 5, '#c6c9ca'], [74, 1, '#15171a'], [78.5, 0, '#8c8272'], [84, 5, '#eeeeeb'], [90.6, 2, '#15171a'], [111, 5, '#5a5f63'], [115, 0, '#15171a'],
  [123, 1, '#6f93b5'], [130, 5, '#eeeeeb'], [133.5, 1, '#15171a'], [139.5, 0, '#5a5f63'], [155, 1, '#1c1e21'], [161, 1, '#eeeeeb'], [166, 2, '#1c1e21'], [171, 1, '#1c1e21'], [174.5, 1, '#8c8272'], [179.8, 7, '#e2ab12'], [185, 2, '#eeeeeb'], [190, 1, '#1c1e21'], [198, 1, '#83888b'], [200.6, 0, '#15171a']];
const NORTHCARS = [[20.5, 1, '#1c1e21'], [52, 1, '#5a5f63'], [68, 4, '#eeeeeb'], [73.8, 6, '#b3221f'], [79.6, 6, '#c2c234'], [155, 2, '#eeeeeb'], [177, 1, '#eeeeeb'], [182.5, 0, '#1c1e21'], [197, 6, '#2f7f86'], [209, 1, '#c6c9ca'], [214.5, 5, '#b3421f', -.8]];
const YARD = [[50, 17.5, 1, '#c6c9ca'], [55, 17.5, 0, '#c6c9ca'], [60, 17.5, 6, '#eeeeeb'], [75, 21, 1, '#15171a']];

export default () => ({
  // the mapped carriageway: asphalt 4.5 m, its south edge the sett strip; the ends stay where the neighbours meet it
  partroads: [[3, [518.8, -586.8, ...at(12, -.45), ...at(205, -.45), 740.8, -546.7], 4.5],
    // the north footway ends at the mouth here: along the street it is the narrower one of `walks`; the two walks of the flats lie behind the hedge, not under it
    [7, [344.8, -609.1, 509.1, -593.2, 520, -592.5, 526.4, -591.2]], [21, [...at(148.4, 12), ...at(148.4, 16), ...at(144.2, 33.8), ...at(142.5, 40.3), ...at(137.9, 60.5), ...at(134.1, 68.8), ...at(131, 70.1), ...at(117.5, 71.2), ...at(113.5, 67.2), ...at(104, 43.4)]],
    [22, [...at(188.1, 14.6), ...at(166.5, 14.4), ...at(148.4, 16), ...at(121, 14.6), ...at(84.1, 16.5), ...at(74.3, 19.7)]]],
  // the bank corner's fence ring of the part's data: its south side is the stone wall built here
  partfences: [[1, [739.3, -580.2], [739.6, -585.2], [685.9, -597.7], [682.4, -564.9]]],
  asphalt: [
    // the flare of the mouth and Nánási út north of the corner (no way of the map runs there)
    [515.6, -579, 517.5, -586, 515.2, -592, 517.5, -596, 519.5, -610, 526.5, -640, 532.6, -640, 526.2, -610, 523.6, -595.6, 525.6, -591.6, ...at(9, -2.7), ...at(9, 1.8), 525, -582.5, 523.4, -579],
    // the private car park behind the chain-link fence
    rect(40, 11.3, 88, 33),
  ],
  bays: [rect(45, 2.7, 146, 10.7), rect(150.5, 2.7, 208, 10.7), rect(30.5, 2.7, 45, 10.4)],
  walks: [
    // the south sidewalk of the corner lot and the aprons before the gates
    [1.7, ...at(1, 3.7), ...at(12, 3.6), ...at(30, 3.5), ...at(45, 3.6)],
    [2.6, ...at(33.5, 3), ...at(33.5, 17)],
    ...[[12.2, 4.8], [36.8, 2.4], [61.3, 1.4], [86.4, 2.6], [97.6, 1.4], [107.6, 2.8], [113.8, 3.4], [124.5, 1.3], [148, 3], [169.4, 2.8], [189.2, 3.6]].map(([s, w]) => [w, ...at(s, -2.6), ...at(s, Math.min(-2.8, w / 2 - 6.1))]), // (a walk ends round: half its width further on)
    [1.4, 526.4, -591.2, ...at(12, -5.65), ...at(215, -5.65), 753.7, -551.6, 756.8, -549.8],
    [1.6, 521.8, -575.5, 522.6, -580.6, ...at(3, 3.7)],
    [1.4, 526.4, -591.2, 526.9, -600, 529.1, -615, 533.6, -640],
  ],
  offroad: [rect(8, -5, 215, -2.3), rect(8, 1.8, 215, 2.7), [523, -577, 527.5, -577, ...at(10, 2.8), ...at(3, 2.8)]],
  area: [[508, -640, ...at(10, -30), ...at(216, -30), ...at(216, 34), ...at(8, 34), 508, -576]],
  cars: [...SOUTHCARS.map(([s]) => [...at(s, 7.9), 350, 0]), ...NORTHCARS.map(([s, , , d = -1.7]) => [...at(s, d), 80, 0]), ...YARD.map(([s, d]) => [...at(s, d), 350, 0])],
  carmix: [...SOUTHCARS.map(([s, m, c]) => [...at(s, 7.9), m, c]), ...NORTHCARS.map(([s, m, c, d = -1.7]) => [...at(s, d), m, c]), ...YARD.map(([s, d, m, c]) => [...at(s, d), m, c])],
  // houses the map does not have
  footprints: [rect(15, -20, 35.5, -12), rect(37, -25, 48, -16), rect(65, -44, 82, -34), rect(117.8, -21.5, 131.5, -12.5), rect(145, -40, 156, -31), rect(172, -30, 200, -18), rect(88, 18, 141, 31), rect(30.5, 18, 40, 24.5)],
  turns: [[505, -640, 740, -550]],
  nodice: [[505, -660, 737, -505]],
  clear: [[...at(33.5, 7), 2.4], [...at(33.5, 12), 2.4], [...at(148, 8), 2.2]],
  plants: PLANTS,

  build: ({ T, scene, own, put, box, tint, quad, canvas, tex, addObstacle, height, photo }) => {
    const A = Math.atan2(-U[1], U[0]); // the turn of a box that lies along the street
    const rot = (a, b) => Math.atan2(a[1] - b[1], b[0] - a[0]), len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const hash = k => Math.abs(Math.sin(k * 12.9898) * 43758.5453) % 1;
    const rod = (a, b, y0, y1, t, c, g = height((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)) => put(tint(box(len(a, b), y1 - y0, t, 0, (y1 - y0) / 2, 0), c), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, rot(a, b), g + y0);
    const post = (p, y0, y1, w, c, g = height(...p)) => put(tint(box(w, y1 - y0, w, 0, (y1 - y0) / 2, 0), c), p[0], p[1], A, g + y0);
    const block = (p, y0, w, h, d, c, a = A, g = height(...p)) => put(tint(box(w, h, d, 0, h / 2, 0), c), p[0], p[1], a, g + y0);
    const cyl = (p, r0, r1, y0, h, c, n = 10, g = height(...p)) => put(tint(new T.CylinderGeometry(r1, r0, h, n).translate(0, h / 2, 0).toNonIndexed(), c), p[0], p[1], 0, g + y0);
    const face = (q, c) => put(quad(q, c), 0, 0, 0, 0);
    const solid = (a, b, r = .25, k = 'fence') => { for (let t = 0, n = Math.ceil(len(a, b) / .5); t <= n; t++) addObstacle(...lerp(a, b, t / n), r, k); };
    const sheet = (p, y, w, h, turn, map_, cut = .05) => { const M = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: map_, roughness: .75, alphaTest: cut, side: cut > .2 ? T.DoubleSide : T.FrontSide })); M.position.set(p[0], height(...p) + y, p[1]); M.rotation.y = turn; own.add(M); };
    const board = (p, y, w, h, deg, draw, px = 160) => { const [c, g] = canvas(Math.round(w * px), Math.round(h * px)); draw(g, c.width, c.height); sheet(p, y, w, h, Math.PI - deg * Math.PI / 180, tex(c)); };
    // a stretch of the north fence line (d) from s0 to s1, in pieces
    const run = (s0, s1, d, step, fn) => { const n = Math.max(1, Math.ceil((s1 - s0) / step)); for (let i = 0; i < n; i++) fn(at(s0 + (s1 - s0) * i / n, d), at(s0 + (s1 - s0) * (i + 1) / n, d), i); };
    // flat sheets on the ground, rows along s between d0 and d1; the shader lays them on the terrain, so their vertices carry only the lift
    const strip = (s0, s1, d0, d1, mat, y, tile) => { const V = [], Uv = [], I = [], n = Math.ceil((s1 - s0) / 2), m = Math.max(1, Math.ceil((d1 - d0) / 1.2));
      for (let j = 0; j <= n; j++) for (let i = 0; i <= m; i++) { const s = s0 + (s1 - s0) * j / n, d = d0 + (d1 - d0) * i / m, p = at(s, d); V.push(p[0], y, p[1]); Uv.push(s / tile, d / tile); }
      for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const q = j * (m + 1) + i; I.push(q, q + 1, q + m + 1, q + 1, q + m + 2, q + m + 1); }
      const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(V, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(V.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); G.setAttribute('uv', new T.Float32BufferAttribute(Uv, 2)); G.setIndex(I); const M = new T.Mesh(G, mat); M.receiveShadow = true; scene.add(M); };
    const earthMat = (col, op, lift) => { const M = new T.MeshStandardMaterial({ map: photo.pebble, color: new T.Color(...col), roughness: 1, side: T.DoubleSide, transparent: op < 1, opacity: op, depthWrite: op >= 1, polygonOffset: true, polygonOffsetFactor: lift, polygonOffsetUnits: lift * 2 }); M.defines = { ...M.defines, SNOW_OPEN: '' }; return M; };

    // ================= the ground
    // the trodden earth, leaves and dust of the parking and of the north verge, lighter over the asphalt
    strip(45, 146, 2.9, 10.6, earthMat([.62, .5, .36], .5, -3), .014, 2.4); strip(150.5, 208, 2.9, 10.6, earthMat([.55, .45, .33], .45, -3), .014, 2.4);
    for (const [s0, s1] of [[14, 36], [38.5, 60.5], [63, 85], [89, 96.5], [99, 106], [117, 123], [126, 145], [151, 167.5], [172, 187], [191.5, 214]]) strip(s0, s1, -4.95, -2.85, earthMat([.6, .48, .33], 1, -3), .012, 2.2);
    strip(8, 45, 4.6, 10.6, earthMat([.5, .4, .27], 1, -3), .012, 2.2);
    // what is left of the parking's asphalt: its broken edge behind the kerb and how far back it shows, [s, edge d, back d], traced panorama by
    // panorama; rubble between the two, the potholes where a photo shows one. Where cars hid it in every view there is a gap (docs/hianyzik.md)
    { const SEGS = [[[45,3.2,5.3],[45.7,3.2,5.3],[47.7,3.2,5.4],[48.4,2.9,5.4],[49.2,3.1,5.4],[50.5,3.6,5.4],[51.2,3.7,5.4],[52.5,4,5.2]],[[54.4,3.3,4.7],[56.1,3.2,4.6],[58.2,3.1,4.4],[59.4,3.2,4.4],[60.6,3.3,4.4],[62.4,3.4,4.4],[63,3.4,4.5],[63.9,3.5,4.4],[65.4,3.5,4.2]],[[65.4,2.9,5.1],[66,2.9,5.2],[68.2,2.9,5.4]],[[70.3,3,5],[71.1,2.9,5.6],[71.8,2.9,5.7],[73,3.1,6],[76.1,3.7,6.5],[79.5,3.5,6.5],[80.2,3.5,6.5]],[[81.7,3.1,4.2],[83.2,3.1,4.6],[85.2,3.1,5.4],[85.9,3.2,5.8],[87.5,3.3,6.2],[88.7,3.4,6.5]],[[88.7,3.1,3.6],[89.7,3.1,3.6],[91.5,3.1,3.8],[93.3,2.9,4.6],[94.4,3,5.1],[95.6,3,5.4],[96.7,3.1,5.6],[98,3.4,5.4]],[[98,3.7,5.5],[99.7,4.2,6.4],[101.3,4.2,5.8]],[[101.7,2.9,3.3],[102.8,3.1,5.5],[103.9,3,5.3],[104.5,3,5.2],[105.1,3,5.1],[106.3,2.9,5.1],[107.2,2.9,5],[110.2,2.9,5.1]],[[113.9,3.1,6.5],[116,3,6.5],[117,3,6.5],[118.9,3,6.5],[120.2,3.1,6.5],[120.7,3.2,6.5],[121.3,3.2,6.1]],[[121.3,3.6,6.5],[122.7,3.5,6.4],[123.9,3.4,6.3],[124.6,3.3,6.2],[126.2,3.3,5.8],[127.3,3.1,5.6],[128.4,3,5.3],[129.8,3.1,5],[130.4,3.1,5.1]],[[130.4,3.4,6.1],[131.7,3.7,5.6],[132.8,3.7,5.2],[135.1,3.7,5.3]],[[135.1,3.2,4.2],[135.8,3.1,4.2],[136.5,3.1,4.2],[137.9,2.9,4]],[[137.9,3.1,5.6],[138.8,3.1,5.9],[140,3.2,6.3]],[[140,3,3.9],[141.2,3.1,4],[142.8,3.2,4.2],[144.3,3.5,4.5],[145.7,3.4,4.5],[146.1,3.1,4.5]],[[151.7,2.9,4.1],[152.8,3,4.5],[154.5,3.1,5.1],[156,3.4,5],[157.1,3,4.8],[158.5,3.2,4.5]],[[162.5,2.9,3.7],[163.3,2.9,3.9],[164.9,3,4.2],[166.8,2.9,4.2],[167.9,2.9,4.3]],[[167.9,3.1,6.5],[169.3,3.1,6.5],[172.5,3.4,6.5],[172.8,3.3,6.5]],[[172.8,3,4.1],[173.9,3.1,4.2],[174.4,3.1,4.3],[176.3,3.2,4.5],[178.1,3.1,4.5],[179.3,3.3,4.4]],[[179.3,3.2,6.5],[180,3.2,6.5],[180.7,3.3,6.5],[183.1,3.5,6.5],[183.8,3.8,6.5]],[[183.8,3.1,4.6],[184.6,3.2,4.7],[185.3,3.2,4.7],[187.1,3.1,4.7],[188.4,3.2,4.7],[189.2,3.2,4.7],[190.2,3.2,4.4]],[[194,3,4.3],[195,3.2,4.5],[196.9,3.4,4.8],[199.3,3.3,4.8],[200.1,3.3,4.7],[201.5,3.4,4.6]]];
      const [c, g] = canvas(256); g.fillStyle = '#8d8a84'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 5200; i++) { const v = 100 + hash(i) * 90 | 0; g.fillStyle = `rgba(${v},${v - 2},${v - 7},.55)`; g.fillRect(hash(i + 71) * 256, hash(i + 313) * 256, 2, 2); }
      g.strokeStyle = 'rgba(38,36,33,.75)'; g.lineWidth = 1.3; for (let i = 0; i < 46; i++) { let x = hash(i + 5) * 256, y = hash(i + 61) * 256; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (hash(i * 7 + k) - .5) * 46; y += (hash(i * 11 + k + 3) - .5) * 46; g.lineTo(x, y); } g.stroke(); }
      const t = tex(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8;
      const asphalt = new T.MeshStandardMaterial({ map: t, color: '#cfc7b8', roughness: .95, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -10 }); asphalt.defines = { ...asphalt.defines, SNOW_OPEN: '' };
      // a flat polygon on the ground from [s, d] corners (vertices carry only the lift, like strip)
      const patch = (pts, mat, y, tile) => { const P = pts.map(([s, d]) => at(s, d)), F = T.ShapeUtils.triangulateShape(P.map(p => new T.Vector2(...p)), []);
        const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P.flatMap(p => [p[0], y, p[1]]), 3)); G.setAttribute('normal', new T.Float32BufferAttribute(P.flatMap(() => [0, 1, 0]), 3)); G.setAttribute('uv', new T.Float32BufferAttribute(P.flatMap(p => [p[0] / tile, p[1] / tile]), 2)); G.setIndex(F.flat()); const M = new T.Mesh(G, mat); M.receiveShadow = true; scene.add(M); };
      const rubble = earthMat([.5, .43, .33], 1, -4), hole = earthMat([.34, .28, .2], 1, -6);
      for (const R of SEGS) for (let i = 1; i < R.length; i++) { const [s0, f0, b0] = R[i - 1], [s1, f1, b1] = R[i];
        for (let k = 0, n = Math.max(1, Math.round((s1 - s0) / .4)); k < n; k++) { const q = j => { const u = j / n, s = s0 + (s1 - s0) * u, rag = j > 0 && j < n ? (hash(s * 3.1) - .5) * .22 : 0; return [s, f0 + (f1 - f0) * u + rag, b0 + (b1 - b0) * u + rag]; }, [a, fa, ba] = q(k), [b, fb, bb] = q(k + 1);
          patch([[a, fa], [b, fb], [b, bb], [a, ba]], asphalt, .018, 3); patch([[a, 2.86], [b, 2.86], [b, fb], [a, fa]], rubble, .016, 1.6); } }
      // the potholes, their outlines from the photos, and the loose stones in them
      const stone = new T.DodecahedronGeometry(1, 0);
      for (const [H, n] of [[[[49.35, 3.54], [49.14, 3.93], [48.41, 3.92], [47.74, 3.57], [47.72, 2.91], [48.2, 2.85], [48.68, 3.1], [49.2, 3.27]], 9], [[[63.92, 2.86], [63.49, 3.47], [61.85, 3.89], [61.01, 3.82], [60.63, 3.11], [61.16, 2.86], [63.57, 2.86]], 34], [[[72.57, 3.05], [71.94, 3.3], [71.87, 2.9], [72.36, 2.86]], 3], [[[123.75, 3.45], [123.04, 3.53], [123.33, 2.93], [123.95, 2.86]], 4]]) {
        patch(H, hole, .022, 1.2);
        const c0 = H.reduce((m, p) => [m[0] + p[0] / H.length, m[1] + p[1] / H.length], [0, 0]);
        for (let i = 0; i < n; i++) { const v = H[i % H.length], u = .25 + hash(i * 5 + n) * .65, p = at(c0[0] + (v[0] - c0[0]) * u + (hash(i) - .5) * .25, c0[1] + (v[1] - c0[1]) * u), r = .035 + hash(i + n) * .05;
          put(tint(stone.clone().scale(r, r * .55, r * 1.2), i % 3 ? '#8b877d' : '#6c675e'), p[0], p[1], hash(i * 3) * 6, height(...p) + .025); } } }
    // the strip of granite setts along the south edge, and the raised yellow-painted stones that edge the parking
    { const [c, g] = canvas(256); g.fillStyle = '#4a4742'; g.fillRect(0, 0, 256, 256); for (let j = 0; j < 8; j++) for (let i = -1; i < 7; i++) { const v = 108 + hash(i * 13 + j * 7) * 46 | 0; g.fillStyle = `rgb(${v},${v - 3},${v - 9})`; g.fillRect(i * 44 + (j % 2) * 22 + 2, j * 32 + 2, 40, 28); } const t = tex(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8;
      strip(9, 212, 1.8, 2.7, new T.MeshStandardMaterial({ map: t, roughness: .95, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }), .016, 1.2); }
    for (let s = 46; s < 208; s += .38) { if (s > 145.5 && s < 151) continue; const h = hash(s); if (h < .18) continue; block(at(s, 2.82), 0, .3, .045 + h * .02, .14, h > .55 ? '#c5a327' : '#8f8a7e'); }
    // the north kerb of dressed stone, open at the drives
    const DRIVES = [[9.8, 14.6], [35.4, 38.2], [60.4, 62.4], [85, 87.8], [96.6, 98.6], [106, 109.2], [111.8, 115.8], [123.6, 125.4], [146.4, 149.6], [167.9, 171], [187.3, 191.2]];
    for (let s = 9; s < 214; s += 1) if (!DRIVES.some(([a, b]) => s + .5 > a && s - .5 < b)) block(at(s, -2.78), 0, .96, .09 + hash(s) * .02, .16, hash(s * 3) > .5 ? '#8f8b81' : '#a09a8d');
    // the gully gratings and the manholes
    for (const [s, d] of [[12.6, .4], [13.9, .5]]) { block(at(s, d), .004, 1, .012, .62, '#3f3b36'); for (let k = -.3; k <= .3; k += .15) block(at(s + k, d), .012, .05, .006, .52, '#1c1a18'); }
    for (const [x, z] of [[524.9, -584.6], [...at(28, -.6)], [...at(104, .2)], [...at(176, -1.2)]]) cyl([x, z], .36, .36, .006, .01, '#4b4a47', 18);

    // ================= the zebra and the lines of Nánási út north of the mouth
    { const M = new T.MeshStandardMaterial({ color: '#d9d7cd', roughness: .9, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, side: T.DoubleSide });
      const paint = q => { const V = [q[0], q[2], q[1], q[0], q[3], q[2]].flatMap(p => [p[0], .03, p[1]]), G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(V, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(V.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); const m = new T.Mesh(G, M); m.receiveShadow = true; scene.add(m); };
      for (let x = 516.6; x < 523.6; x += .95) paint([[x, -595.4], [x + .5, -595.4], [x + .5, -591.2], [x, -591.2]]);
      const C = [[518.9, -588], [521, -598], [523, -606], [526.5, -622], [530.2, -640]], cx = z => { let i = 1; while (i < C.length - 1 && z < C[i][1]) i++; const [a, b] = [C[i - 1], C[i]]; return a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]); };
      for (let z = -597; z > -638; z -= z > -615 ? 1.6 : 4.5) { const L = z > -615 ? 1.6 : 2; paint([[cx(z) - .06, z], [cx(z) + .06, z], [cx(z - L) + .06, z - L], [cx(z - L) - .06, z - L]]); } }

    // ================= north fences and gates, west to east
    const wire = (col, sp, lw = 2) => { const [c, g] = canvas(128, 128); g.strokeStyle = col; g.lineWidth = lw; for (let x = 1; x <= 128; x += sp) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 128); g.stroke(); } for (let y = 2; y <= 128; y += sp * 2.5) { g.beginPath(); g.moveTo(0, y); g.lineTo(128, y); g.stroke(); } const t = tex(c); t.anisotropy = 4; return t; };
    // the green screen on a poured concrete base: the kayak club's fence
    const screen = (s0, s1) => run(s0, s1, -6.5, 2.5, (a, b, i) => { rod(a, b, -.15, .72, .24, i % 2 ? '#c3c0b6' : '#bab7ad'); rod(a, b, .76, 1.9, .03, '#1f4f38'); rod(a, b, 1.9, 1.93, .05, '#1a2e24'); post(a, .7, 2.1, .07, '#1c2620'); solid(a, b); });
    screen(15.2, 32.4);
    // the corner return of the same screen up Nánási út
    { const P = [at(9.7, -6.5), [527.7, -594.4], [529.4, -600], [531.3, -610], [534, -625], [536.5, -638]]; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], n = Math.ceil(len(a, b) / 2.5); for (let k = 0; k < n; k++) { const p = lerp(a, b, k / n), q = lerp(a, b, (k + 1) / n); rod(p, q, -.15, .5, .24, '#bab7ad'); rod(p, q, .55, 1.95, .03, '#27573f'); post(p, .4, 2.1, .07, '#1c2620'); } solid(a, b); } }
    // the black welded-mesh vehicle gate with its diagonal braces
    { const a = at(9.8, -6.5), b = at(15, -6.5), m = lerp(a, b, .5); sheet(m, .98, 5.1, 1.8, A, wire('#17191b', 9, 3), .4); for (const y of [.08, 1.85]) rod(a, b, y, y + .07, .06, '#17191b'); for (const p of [a, m, b]) post(p, 0, 1.95, .09, '#17191b'); for (const [p, q] of [[a, m], [b, m]]) { const g = height(...p); face([[p[0], g + .12, p[1]], [p[0], g + .18, p[1]], [q[0], g + 1.86, q[1]], [q[0], g + 1.8, q[1]]], '#17191b'); } solid(a, b); }
    // the white boards and the summer-camp banner on the screen, the blue sign further on
    const text = (lines, bg, fg) => (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((l, i) => { g.font = `700 ${H / (lines.length + .6) * .8}px Arial`; g.fillText(l, W / 2, H * (i + .8) / (lines.length + .6), W * .92); }); };
    board([531.2, -611], 1.3, 2.6, .55, 260, text(['NYÁRI TÁBOR 39.000 FT-TÓL'], '#ecebe4', '#1c1c1e'));
    board([528.25, -593.45], 1.3, 2.1, .85, 232, (g, W, H) => { g.fillStyle = '#e9eae8'; g.fillRect(0, 0, W, H); for (let i = 0; i < 5; i++) { g.fillStyle = '#5a7590'; g.fillRect(W * (.04 + i * .19), H * .28, W * .15, H * .32); g.fillStyle = '#9aa4ad'; for (let k = 0; k < 3; k++) g.fillRect(W * (.04 + i * .19), H * (.68 + k * .08), W * .14, H * .03); } });
    board([529.42, -592.02], 1.3, .9, .8, 232, text(['NYÁRI TÁBOR', '39.000 FT-TÓL'], '#ecebe4', '#1c1c1e'));
    board(at(22.4, -6.28), 1.3, 1.6, .9, 190, (g, W, H) => { g.fillStyle = '#2a8fb8'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,.75)'; for (let k = 0; k < 5; k++) g.fillRect(W * .14, H * (.16 + k * .15), W * .72, H * .05); });
    // the red and white boats racked in the yard behind the gate
    for (let s = 8.5; s < 15; s += 3.2) for (let k = 0; k < 4; k++) { block(at(s + 1, -21), .5 + k * .42, 3, .24, .55, k % 2 ? '#c4262a' : '#b21f26'); if (k === 0) for (const e of [-.3, 2.3]) post(at(s + e, -21), 0, 2.2, .08, '#6a6e72'); }
    for (let k = 0; k < 5; k++) block(at(13 + k * .2, -13 - k * 1.3), 0, 3.2, .35, .7, '#dfe1e2');
    // green pedestrian gate
    { const a = at(32.5, -6.5), b = at(33.9, -6.5); rod(a, b, .05, 2.1, .06, '#22503a'); for (const p of [a, b]) post(p, 0, 2.2, .1, '#1c2620'); solid(a, b); }
    // brick wall with pillars and pale caps
    const brick = (s0, s1, h = 1.55, step = 3) => run(s0, s1, -6.5, step, (a, b, i) => { rod(a, b, -.15, h - .1, .2, i % 2 ? '#8a4a38' : '#83442f'); for (let y = .2; y < h - .2; y += .22) rod(a, b, y, y + .012, .206, '#a58a78'); rod(a, b, h - .1, h - .03, .28, '#b8aa96'); for (const p of [a, b]) { post(p, -.15, h + .15, .4, '#8a4a38'); block(p, h + .15, .48, .08, .48, '#c3b6a2'); } solid(a, b); });
    brick(34, 35.4); brick(38.3, 56.3, 1.55, 2.9); brick(56.3, 58.8, 1.7, 2.5);
    // the ornate black iron gate with its oval of bars
    { const a = at(35.5, -6.5), b = at(38.2, -6.5), m = lerp(a, b, .5), g = height(...m); rod(a, b, .05, .5, .06, '#17181a'); for (let t = .02; t < 1; t += .075) post(lerp(a, b, t), .5, 1.55 + Math.sin(Math.PI * t) * .45, .035, '#17181a'); put(tint(new T.TorusGeometry(.72, .045, 6, 28).scale(1.5, .85, 1).toNonIndexed(), '#24262a'), m[0], m[1] + .03, A, g + 1.05); solid(a, b); }
    rod(at(58.9, -6.5), at(60.5, -6.5), -.1, 1.9, .24, '#e4e2da'); solid(at(58.9, -6.5), at(60.5, -6.5));
    // a dark plank door, then the brown slats between white pillars
    const planks = (s0, s1, h, c1, c2, w = .15) => { run(s0, s1, -6.5, 2.2, (a, b) => { const L = len(a, b); for (let q = w / 2; q < L; q += w + .02) post(lerp(a, b, q / L), .08, h - hash(q + a[0]) * .03, w, hash(q * 7 + a[0]) > .5 ? c1 : c2); rod(a, b, .3, .38, .06, '#2e241e'); rod(a, b, h - .35, h - .27, .06, '#2e241e'); solid(a, b); }); };
    planks(60.6, 62.2, 1.95, '#33241c', '#3b2a20');
    run(62.3, 70, -6.5, 2.6, (a, b) => { rod(a, b, -.15, .35, .22, '#cfccc2'); for (let y = .42; y < 1.7; y += .16) rod(a, b, y, y + .13, .05, '#3c2b22'); post(a, -.15, 1.85, .3, '#e2e0d8'); block(a, 1.85, .36, .07, .36, '#c9c6bc'); solid(a, b); });
    // horizontal weathered slats between cream concrete posts every two metres
    const slats = (s0, s1) => run(s0, s1, -6.5, 2.05, (a, b) => { rod(a, b, -.15, .42, .2, '#cbc6b6'); for (let y = .48, k = 0; y < 1.72; y += .13, k++) rod(a, b, y, y + .105, .04, k % 2 ? '#7c6a54' : '#6f5e4a'); post(a, -.15, 1.95, .24, '#d6d0bd'); solid(a, b); });
    slats(70, 83.5); planks(83.6, 85, 1.8, '#6f5e4a', '#7c6a54');
    // the white bar gate
    const bars = (s0, s1, h, c, pitch = .11, y0 = .1) => { const a = at(s0, -6.5), b = at(s1, -6.5), L = len(a, b); for (const y of [y0, h - .12]) rod(a, b, y, y + .06, .05, c); for (let q = .06; q < L; q += pitch) post(lerp(a, b, q / L), y0, h, .03, c); for (const p of [a, b]) post(p, 0, h + .06, .09, c); solid(a, b); };
    bars(85.2, 87.8, 1.75, '#d8d6ce');
    // the pale grey picket panels between stone-grey pillars on a low base, two bands of crossed bars in them
    const lattice = (() => { const [c, g] = canvas(128, 128); g.strokeStyle = g.fillStyle = '#d6d3c9'; for (let x = 2; x < 128; x += 9) g.fillRect(x, 4, 4, 124); for (const y of [14, 34, 100, 118]) g.fillRect(0, y, 128, 4); g.lineWidth = 3; for (let x = 0; x < 128; x += 18) for (const y of [18, 104]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 18, y + 16); g.moveTo(x + 18, y); g.lineTo(x, y + 16); g.stroke(); } const t = tex(c); t.anisotropy = 4; return t; })();
    const whites = (s0, s1) => run(s0, s1, -6.5, 2.8, (a, b) => { rod(a, b, -.15, .45, .22, '#a59e90'); sheet(lerp(a, b, .5), 1.02, len(a, b) - .3, 1.1, A, lattice, .4); for (const p of [a, b]) { post(p, -.15, 1.72, .32, '#b4ac9c'); block(p, 1.72, .4, .08, .4, '#a39c8d'); cyl(p, .07, .02, 1.8, .14, '#a39c8d', 8); } solid(a, b); });
    whites(87.9, 96.6); whites(98.6, 106); whites(109.2, 111.6);
    // the arched pedestrian door and the double gate in it
    { const a = at(96.7, -6.5), b = at(98.5, -6.5), m = lerp(a, b, .5), g = height(...m); for (const p of [a, b]) post(p, 0, 2.05, .26, '#b4ac9c'); put(tint(new T.TorusGeometry(.9, .1, 6, 18, Math.PI).toNonIndexed(), '#b4ac9c'), m[0], m[1], A, g + 2.02); sheet(m, .95, 1.5, 1.7, A, lattice, .4); solid(a, b); }
    { const a = at(106.1, -6.5), b = at(109.1, -6.5), m = lerp(a, b, .5); rod(a, b, .05, .55, .05, '#dad7cd'); sheet(m, 1.12, 2.9, 1.15, A, wire('#e4e1d6', 7, 3), .4); for (const y of [.55, 1.66]) rod(a, b, y, y + .06, .06, '#dad7cd'); for (const p of [a, m, b]) post(p, 0, 1.75, .07, '#dad7cd'); solid(a, b); }
    // the black iron gate west of the yellow house, the clipped-hedge stretch and the little gate with its steps
    bars(111.7, 116.2, 1.6, '#17181a', .14);
    run(116.3, 123.6, -6.6, 2.4, (a, b) => { rod(a, b, 0, .3, .12, '#8a857a'); solid(a, b); }); run(125.5, 139.4, -6.6, 2.4, (a, b) => { rod(a, b, 0, .3, .12, '#8a857a'); solid(a, b); });
    bars(123.8, 125.3, 1.45, '#141517', .12); { const m = at(124.55, -6.5), g = height(...m); put(tint(new T.TorusGeometry(.75, .03, 5, 16, Math.PI).scale(1, .45, 1).toNonIndexed(), '#141517'), m[0], m[1], A, g + 1.45); for (let k = 0; k < 6; k++) block(at(124.55, -7.4 - k * .34), k * .14, 1.4, .16, .36, '#a7a196'); }
    // brick wall with dark wooden slats between brick pillars, the drive among them
    const brickwood = (s0, s1) => run(s0, s1, -6.5, 2.6, (a, b, i) => { rod(a, b, -.15, 1, .22, i % 2 ? '#8a4a38' : '#81422f'); for (let y = .2; y < .9; y += .22) rod(a, b, y, y + .012, .226, '#a58a78'); rod(a, b, 1, 1.06, .28, '#9a8a7a'); const L = len(a, b); for (let q = .12; q < L; q += .17) post(lerp(a, b, q / L), 1.06, 1.78, .13, hash(q + a[1]) > .5 ? '#3a241a' : '#44291d'); for (const p of [a, b]) { post(p, -.15, 1.9, .42, '#8a4a38'); block(p, 1.9, .5, .09, .5, '#b4a794'); cyl(p, .09, .09, 1.99, .14, '#b4a794', 10); } solid(a, b); });
    brickwood(139.6, 146.3); brickwood(149.7, 166.6);
    // the striped concrete barrier by the drive, the green-and-white ones by the gates further on: [s, d, turn off the street in degrees, paint]
    for (const [s, d, turn, kind] of [[149.9, -3.6, 70, 'black'], [167.2, -3.8, 40, 'white'], [171.6, -3.8, -40, 'green'], [186.6, -3.9, 45, 'green'], [191.8, -3.9, -45, 'green']]) { const p = at(s, d), a = A + turn * Math.PI / 180, g = height(...p), e = [Math.cos(a), -Math.sin(a)];
      block(p, 0, 1.9, .24, .42, '#b9b6ac', a, g); block(p, .24, 1.85, .34, .2, kind === 'green' ? '#c4c2b6' : '#c9c7bd', a, g); for (let k = -3; k <= 3; k++) { const q = [p[0] + e[0] * k * .26, p[1] + e[1] * k * .26]; if (kind === 'black') block(q, .25, .13, .32, .23, '#202022', a, g); else if (kind === 'green' && k > 0) block(q, .25, .26, .32, .22, '#2f9a55', a, g); } for (let k = -1; k <= 1; k++) addObstacle(p[0] + e[0] * k * .7, p[1] + e[1] * k * .7, .3, 'wall'); }
    // house 40-42: the stone pillar with the number, the plank gate under its little tiled roof
    { const a = at(167, -6.5), b = at(168, -6.5); rod(a, b, -.15, 2.2, .45, '#b9a888'); for (let y = .2; y < 2; y += .3) rod(a, b, y, y + .02, .456, '#8d7c62'); solid(a, b); planks(168.1, 170.9, 2, '#41261b', '#4b2d1f', .17); for (const s of [168.1, 170.9]) post(at(s, -6.1), 0, 2.5, .14, '#3a2419'); block(at(169.5, -6.5), 2.45, 3.8, .12, 1.3, '#4a2c1e'); block(at(169.5, -6.5), 2.57, 3.6, .1, .8, '#5a3424'); board(at(167.5, -6.22), 1.62, .5, .22, 190, text(['40-42'], '#e8e6de', '#222'), 220); }
    // the wall of irregular pale stone with the brown pickets on it, their tops in waves
    const [sc, sg] = canvas(256, 128); sg.fillStyle = '#9c8a6c'; sg.fillRect(0, 0, 256, 128); for (let j = 0; j < 5; j++) for (let i = -1; i < 9; i++) { const x = i * 32 + (j % 2) * 16 + hash(i + j * 9) * 8, y = j * 26 + hash(i * 3 + j) * 6, v = 170 + hash(i * 7 + j * 5) * 45 | 0; sg.fillStyle = `rgb(${v + 12},${v - 2},${v - 34})`; sg.beginPath(); sg.moveTo(x + 2, y + 3); sg.lineTo(x + 24 + hash(i) * 6, y + 1); sg.lineTo(x + 29, y + 20 + hash(j + i) * 4); sg.lineTo(x + 6, y + 24); sg.closePath(); sg.fill(); }
    const stoneT = tex(sc); stoneT.anisotropy = 4;
    const stone = (s0, s1) => run(s0, s1, -6.5, 2.2, (a, b, i) => { rod(a, b, -.15, .98, .2, '#a8977a'); sheet(lerp(a, b, .5).map((v, k) => v + N[k] * .115), .45, len(a, b), 1.1, A, stoneT, .02); const L = len(a, b); for (let q = .09; q < L; q += .17) post(lerp(a, b, q / L), .98, 1.68 + .2 * Math.sin((q / L + i % 2) * Math.PI), .13, hash(q * 11 + a[0]) > .5 ? '#4a2c1e' : '#553323'); rod(a, b, 1.1, 1.17, .08, '#38221a'); rod(a, b, 1.5, 1.57, .08, '#38221a'); post(a, .9, 1.95, .09, '#9a9a94'); solid(a, b); });
    stone(171, 187.3); planks(187.4, 191.1, 1.8, '#6a3d24', '#7a4a2c', .19); stone(191.2, 206);
    run(206, 214.5, -6.5, 2.4, (a, b) => { const L = len(a, b); rod(a, b, -.1, .25, .12, '#8a857a'); for (let q = .1; q < L; q += .19) post(lerp(a, b, q / L), .25, 1.85 + hash(q + a[0]) * .1, .15, hash(q * 5) > .5 ? '#3f261b' : '#492c1f'); solid(a, b); });

    // ================= south side
    // the rope on short stakes round the corner lot, the small notices on it
    { const P = [[6, 5.6], [9, 5.1], [13, 5], [18, 4.9], [23, 4.9], [28, 4.9], [30.5, 5.2]]; for (let i = 0; i < P.length; i++) { post(at(...P[i]), 0, 1.02, .06, '#7a6a52'); if (i) { rod(at(...P[i - 1]), at(...P[i]), .9, .915, .015, '#d8d4c6'); solid(at(...P[i - 1]), at(...P[i]), .15); } } for (const s of [11, 20.5, 35.6]) if (s < 31) board(at(s, 4.85), .8, .3, .22, 10, (g, W, H) => { g.fillStyle = '#eeece4'; g.fillRect(0, 0, W, H); g.fillStyle = '#b5302a'; g.fillRect(W * .12, H * .2, W * .76, H * .12); g.fillStyle = '#555'; g.fillRect(W * .18, H * .55, W * .64, H * .08); }); }
    // the boulders laid along the lot and along the north kerb
    const rock = (p, r, k) => { put(tint(new T.IcosahedronGeometry(r, 0).scale(1.15, .8, .95).toNonIndexed(), ['#b0aba0', '#c4c0b6', '#99948a'][k % 3]), p[0], p[1], k * 2.1, height(...p) + r * .45); addObstacle(p[0], p[1], r, 'post'); };
    for (let k = 0; k < 11; k++) rock(at(10.5 + k * .72, 6 + hash(k) * .5), .28 + hash(k + 3) * .14, k);
    for (let k = 0; k < 9; k++) rock(at(22 + k * 1.05, 6.6 + hash(k + 9) * .9), .2 + hash(k + 5) * .14, k + 1);
    for (const [s, k] of [[16, 1], [20.5, 2], [23, 0], [25.6, 1], [28.4, 2], [31, 0]]) rock(at(s, -3.2), .24 + hash(s) * .1, k);
    // the two green wheeled containers before the drive, the garage box up the paved ramp
    for (const s of [39, 40.4]) { const p = at(s, 4.9); block(p, 0, 1.25, 1.05, .95, '#3f7a3c'); block(p, 1.05, 1.32, .12, 1.02, '#356a33'); addObstacle(...p, .65, 'bin'); }
    { const c = at(35.2, 21.2), g = height(...c); block(c, 0, 9, 2.6, 5.5, '#b9b7ae', A, g); block(c, 2.6, 9.4, .18, 5.9, '#6d6a62', A, g); for (const s of [32.6, 37.4]) block(at(s, 18.4), .05, 3.2, 2.1, .12, '#8c9094'); }
    // the chain-link fence of the private car park, its posts, the gate at the sidewalk
    const chain = wire('#8a9194', 14, 1.5); run(40, 88, 11, 3, (a, b) => { sheet(lerp(a, b, .5), .85, len(a, b), 1.5, A, chain, .35); post(a, 0, 1.75, .06, '#7b8083'); solid(a, b); });
    // the poured wall with the welded mesh and the clipped cypress hedge behind it
    const mesh = wire('#4c514d', 11, 2);
    const hedge = (() => { const [c, g] = canvas(256, 128); g.fillStyle = '#20361c'; g.fillRect(0, 0, 256, 128); for (let i = 0; i < 2600; i++) { g.fillStyle = ['#2c4a24', '#38592a', '#182a15', '#44632f'][i % 4]; g.fillRect(hash(i) * 256, hash(i + 999) * 128, 3, 6); } const t = tex(c); t.wrapS = t.wrapT = T.RepeatWrapping; return t; })();
    const leaf = new T.MeshStandardMaterial({ map: hedge, roughness: 1 });
    const walled = (s0, s1) => { run(s0, s1, 10.8, 2.6, (a, b, i) => { rod(a, b, -.15, .72, .22, i % 3 ? '#b3ae9f' : '#a9a495'); sheet(lerp(a, b, .5), 1.22, len(a, b), 1, A, mesh, .35); post(a, .7, 1.82, .05, '#777c74'); solid(a, b); });
      run(s0, s1, 11.45, 1.7, (a, b, i) => { const h = 1.95 + hash(a[0]) * .5, L = len(a, b) + .15, m = lerp(a, b, .5), M = new T.Mesh(new T.BoxGeometry(L, h, .75), leaf); M.position.set(m[0], height(...m) + .3 + h / 2, m[1]); M.rotation.y = A; own.add(M); }); };
    walled(88, 146.4); walled(150.4, 208);
    // the tall egg-shaped clipped conifers in the verge before the brick wall: two west of the young tree, four east of it
    { const egg = new T.SphereGeometry(.5, 18, 16), P = egg.attributes.position, U = egg.attributes.uv;
      // a narrow top and a ragged skin: the clipped conifer's sprays, not a smooth ball
      for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), t = y / .5, k = (1 - .25 * Math.max(0, t) ** 2) * (.93 + .14 * hash(Math.round(x * 97) + Math.round(y * 89) * 7 + Math.round(z * 83) * 13)); P.setXYZ(i, x * k, y * 1.75, z * k); U.setXY(i, U.getX(i) * 3, U.getY(i) * 3); } egg.computeVertexNormals();
      const dark = new T.MeshStandardMaterial({ map: hedge, color: '#b9c4a8', roughness: 1 });
      for (const [q, k] of [[38.6, .86], [40.2, .9], [43.9, 1], [45.3, 1], [46.6, 1.02], [47.9, .97]]) { const p = at(q, -4.4), M = new T.Mesh(egg, dark); M.scale.setScalar(k); M.position.set(p[0], height(...p) + .08 + .9 * k, p[1]); M.castShadow = true; own.add(M); addObstacle(...p, .5 * k, 'bush'); } }
    // the grey sheet-metal gates of the flats' two drives
    for (const [a, b] of [[at(146.5, 10.8), at(150.3, 10.8)]]) { rod(a, b, .1, 1.9, .06, '#8d9296'); for (let t = .06; t < 1; t += .1) post(lerp(a, b, t), .1, 1.9, .05, '#767b80'); for (const y of [.12, 1.86]) rod(a, b, y, y + .07, .09, '#6c7175'); for (const p of [a, b]) post(p, 0, 2.1, .16, '#8d9296'); solid(a, b); }
    // the concrete pillar with the builder's two boards beside the path at the end
    { const p = at(205.5, 9.6); post(p, 0, 3.4, .3, '#b4b2a8'); addObstacle(...p, .2, 'post'); for (const [s, w] of [[204.3, 1.5], [202.7, 1.6]]) board(at(s, 9.7), 1.75, w, .75, 10, (g, W, H) => { g.fillStyle = '#e8e7e1'; g.fillRect(0, 0, W, H); g.fillStyle = '#9a2a24'; g.fillRect(W * .06, H * .08, W * .88, H * .1); g.fillStyle = '#555a60'; for (let k = 0; k < 6; k++) g.fillRect(W * .08, H * (.28 + k * .1), W * (.55 + hash(k) * .3), H * .04); }); }
    // the stone troughs on the sidewalk before the lattice fence
    for (const s of [89.4, 93.2, 100.8, 104.2]) { const p = at(s, -6.1); block(p, 0, 1.25, .26, .42, '#b0aa9b'); block(p, .26, 1.1, .03, .28, '#4f4a36'); addObstacle(...p, .35, 'post'); }
    // the young trees' guards: three stakes and the small name board
    for (const [s, d] of [[27, -4.2], [41.5, -4.2], [129, -4.2], [185, -4.2], [194, -4.2], [43, 5.6], [104, 5.6], [127, 5.6], [136, 5.6], [176, 5.5]]) { for (const [ds, dd] of [[-.45, -.3], [.45, -.3], [0, .45]]) post(at(s + ds, d + dd), 0, 1.45, .09, '#a98a5c'); board(at(s, d + (d < 0 ? .5 : -.5)), 1.45, .8, .18, d < 0 ? 190 : 10, (g, W, H) => { g.fillStyle = '#d9d6cc'; g.fillRect(0, 0, W, H); g.fillStyle = '#3d6a3a'; g.fillRect(W * .06, H * .3, W * .12, H * .4); }); }

    // ================= hydrants, poles, wires, lamps
    for (const [s, d, c, cap] of [[160, -4.4, '#2f7fc4', '#2a6aa8'], [199.8, -4.3, '#c32a22', '#e8e6df']]) { const p = at(s, d), g = height(...p); cyl(p, .14, .12, 0, .75, c, 10, g); cyl(p, .15, .05, .75, .16, cap, 10, g); rod([p[0] - .2, p[1]], [p[0] + .2, p[1]], .45, .58, .11, c, g); addObstacle(...p, .22, 'post'); }
    const wood = (p, h = 8.2) => { const g = height(...p); cyl(p, .15, .1, 0, h, '#6b5844', 8, g); addObstacle(...p, .18, 'post'); return [p[0], g + h - .25, p[1]]; };
    const cable = (a, b, sag = .3) => { let q = null; for (let i = 0; i <= 8; i++) { const t = i / 8, p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; if (q) face([q, p, [p[0], p[1] + .022, p[2]], [q[0], q[1] + .022, q[2]]], '#232426'); q = p; } };
    const P = [33.9, 73.8, 90, 111, 140, 167.5, 197].map(s => wood(at(s, -5.1)));
    for (let i = 1; i < P.length; i++) for (const dy of [0, -.45]) cable([P[i - 1][0], P[i - 1][1] + dy, P[i - 1][2]], [P[i][0], P[i][1] + dy, P[i][2]]);
    // the drops across the gardens from the pole by the yellow gate
    for (const [s, d, y] of [[40, -16, 6], [30, -13, 3.6], [24, -10, 5]]) { const p = at(s, d); cable(P[0], [p[0], height(...p) + y, p[1]], .15); }
    // the concrete lamp poles of the south side, their lamps reaching over the road
    const L = [97.6, 129.4, 159, 188.4].map(s => { const p = at(s, 9.2), g = height(...p), h = 9; cyl(p, .17, .11, 0, h, '#a7a294', 8, g); const q = at(s, 7.8); rod(p, q, h - .12, h - .05, .08, '#8f9599', g); block(at(s, 7.5), h - .24, .3, .15, .6, '#c9ccce', A, g); addObstacle(...p, .2, 'post'); return [p[0], g + h - .35, p[1]]; });
    for (let i = 1; i < L.length; i++) cable(L[i - 1], L[i]);
    // the lamp pole with its signs at the north corner, its bin
    const lamp = (p, hx, hz, h = 9.4) => { const g = height(...p); for (const e of [-.11, .11]) block([p[0] + e, p[1]], 0, .09, h, .22, '#99968c', 0, g); for (let y = .6; y < h; y += .8) block(p, y, .28, .2, .16, '#99968c', 0, g); const q = [p[0] + hx, p[1] + hz]; rod(p, q, h - .1, h - .02, .08, '#9aa0a4', g); block([q[0] + hx * .15, q[1] + hz * .15], h - .22, .55, .15, .3, '#c9ccce', rot(p, q), g); addObstacle(...p, .25, 'post'); };
    lamp([524.4, -597.8], -1.5, .2); lamp([529.3, -622], -1.5, .2);
    const disc = (p, y, deg, kind, s = .62) => board(p, y, s, s, deg, (g, W) => { const c = (r, f) => { g.fillStyle = f; g.beginPath(); g.arc(W / 2, W / 2, W * r, 0, 7); g.fill(); }; if (kind === '40' || kind === '30' || kind === 'truck') { c(.5, '#c0262b'); c(.39, '#f4f3ee'); g.fillStyle = '#1b1b1d'; if (kind === 'truck') { g.fillRect(W * .26, W * .4, W * .34, W * .2); g.fillRect(W * .62, W * .45, W * .13, W * .15); for (const x of [.34, .66]) { g.beginPath(); g.arc(W * x, W * .63, W * .05, 0, 7); g.fill(); } } else { g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${W * .46}px Arial`; g.fillText(kind, W / 2, W * .53); } return; } c(.5, '#c0262b'); c(.41, '#1f4f9c'); g.strokeStyle = '#c0262b'; g.lineWidth = W * .09; for (const k of kind === 'X' ? [1, -1] : [1]) { g.beginPath(); g.moveTo(W * (.5 - .29 * k), W * .21); g.lineTo(W * (.5 + .29 * k), W * .79); g.stroke(); } });
    const cross = (p, y, deg) => board(p, y, .66, .66, deg, (g, W) => { g.fillStyle = '#c9d92f'; g.fillRect(0, 0, W, W); g.fillStyle = '#1f55a8'; g.fillRect(W * .09, W * .09, W * .82, W * .82); g.fillStyle = '#f4f3ee'; g.beginPath(); g.moveTo(W / 2, W * .17); g.lineTo(W * .84, W * .78); g.lineTo(W * .16, W * .78); g.closePath(); g.fill(); g.strokeStyle = g.fillStyle = '#151517'; g.lineWidth = W * .055; g.beginPath(); g.arc(W * .53, W * .4, W * .045, 0, 7); g.fill(); g.beginPath(); g.moveTo(W * .52, W * .46); g.lineTo(W * .48, W * .6); g.lineTo(W * .39, W * .72); g.moveTo(W * .48, W * .6); g.lineTo(W * .6, W * .72); g.stroke(); });
    { const p = [524.4, -598.1]; disc(p, 3.45, 180, '40'); disc(p, 2.8, 180, 'X'); cross(p, 2.1, 180); }
    const sign = (p, h = 2.5) => { cyl(p, .035, .035, 0, h, '#8d9092', 8); addObstacle(...p, .14, 'post'); };
    const litter = p => { cyl(p, .19, .24, .25, .62, '#3f9a34', 10); cyl(p, .04, .04, 0, .3, '#50545a', 6); addObstacle(...p, .26, 'bin'); };
    litter([524.9, -597.1]);
    // the corner of the south side: no lorries, no stopping, dead end, the two green bins, the grey cabinet, the stone post
    { const p = at(10.2, 4.9); sign(p, 3.4); disc([p[0] - .04, p[1]], 3.05, 280, 'truck'); disc([p[0] - .04, p[1]], 2.38, 280, 'X'); board([p[0] - .04, p[1]], 1.7, .52, .6, 280, (g, W, H) => { g.fillStyle = '#1f55a8'; g.fillRect(0, 0, W, H); g.fillStyle = '#f4f3ee'; g.fillRect(W * .43, H * .3, W * .14, H * .6); g.fillStyle = '#c0262b'; g.fillRect(W * .24, H * .14, W * .52, H * .18); }); board([p[0] - .04, p[1]], 1.2, .52, .3, 280, text(['ZSÁKUTCA'], '#eeeee8', '#222')); litter(at(9.3, 5.2)); litter(at(9.7, 5.7)); }
    { const p = [524.3, -576.4]; block(p, 0, .5, 1.15, 1.05, '#b9b7ae'); addObstacle(...p, .5, 'bin'); cyl([525, -578.2], .12, .1, 0, .75, '#9a968c', 8); addObstacle(525, -578.2, .16, 'post'); }
    { const p = at(17.6, -3.2); sign(p, 2.6); disc([p[0] - .04, p[1]], 2.4, 280, 'P'); }
    // no-stopping discs on their little stands, the red and white chevron, the yield sign and the parked green wheeled bin by the club gate
    for (const [s, d] of [[17.4, 4.3], [25.6, 4.4]]) { const p = at(s, d); cyl(p, .24, .24, 0, .1, '#8a8a84', 12); sign(p, 1.7); disc([p[0] - .04, p[1]], 1.45, 280, 'X', .55); }
    { const p = at(87.6, -3.3); sign(p, 1); board([p[0] - .03, p[1] - .005], .72, .42, .75, 280, (g, W, H) => { g.fillStyle = '#c0262b'; g.fillRect(0, 0, W, H); g.fillStyle = '#f4f3ee'; g.beginPath(); g.moveTo(W * .95, H * .08); g.lineTo(W * .4, H * .5); g.lineTo(W * .95, H * .92); g.lineTo(W * .6, H * .92); g.lineTo(W * .05, H * .5); g.lineTo(W * .6, H * .08); g.fill(); }); }
    { const p = at(9.2, -4.4); sign(p, 2.55); board([p[0] + .05, p[1]], 2.5, .76, .68, 100, (g, W, H) => { const tri = (m, f) => { g.fillStyle = f; g.beginPath(); g.moveTo(m, m * .7); g.lineTo(W - m, m * .7); g.lineTo(W / 2, H - m); g.closePath(); g.fill(); }; tri(1, '#c0262b'); tri(W * .14, '#f4f3ee'); });
      const b = at(9.9, -4.5); block(b, 0, .6, .98, .62, '#2f6a30'); block(b, .98, .66, .09, .68, '#3c8c3a'); addObstacle(...b, .36, 'bin'); }

    // ================= the west side of the mouth
    // yield, end of the 30 zone and no stopping on the splitter; the 30 zone sign at the crossing; hydrant and pole over the road
    { const p = [512, -581.3]; sign(p, 3.3); board([p[0], p[1] + .04], 3, .7, .62, 180, (g, W, H) => { const tri = (m, f) => { g.fillStyle = f; g.beginPath(); g.moveTo(m, m * .7); g.lineTo(W - m, m * .7); g.lineTo(W / 2, H - m); g.closePath(); g.fill(); }; tri(1, '#c0262b'); tri(W * .14, '#f4f3ee'); });
      board([p[0], p[1] + .045], 2.25, .6, .72, 180, (g, W, H) => { g.fillStyle = '#eeeee8'; g.fillRect(0, 0, W, H); g.strokeStyle = '#333'; g.lineWidth = W * .03; g.strokeRect(3, 3, W - 6, H - 6); g.beginPath(); g.arc(W / 2, H * .4, W * .34, 0, 7); g.stroke(); g.fillStyle = '#444'; g.textAlign = 'center'; g.font = `700 ${W * .34}px Arial`; g.fillText('30', W / 2, H * .47); g.font = `700 ${W * .2}px Arial`; g.fillText('ZÓNA', W / 2, H * .9); g.lineWidth = W * .09; g.beginPath(); g.moveTo(W * .1, H * .82); g.lineTo(W * .9, H * .08); g.stroke(); }); disc([p[0], p[1] + .045], 1.55, 180, 'X', .55); }
    { const p = [514.8, -591.3]; sign(p, 2.6); board([p[0], p[1] - .04], 2.4, .6, .72, 10, (g, W, H) => { g.fillStyle = '#eeeee8'; g.fillRect(0, 0, W, H); g.fillStyle = '#c0262b'; g.beginPath(); g.arc(W / 2, H * .4, W * .38, 0, 7); g.fill(); g.fillStyle = '#f4f3ee'; g.beginPath(); g.arc(W / 2, H * .4, W * .29, 0, 7); g.fill(); g.fillStyle = '#222'; g.textAlign = 'center'; g.font = `700 ${W * .34}px Arial`; g.fillText('30', W / 2, H * .47); g.font = `700 ${W * .2}px Arial`; g.fillText('ZÓNA', W / 2, H * .9); }); }
    cross([515, -595.6], 2.4, 10); sign([515, -595.55], 2.2);
    lamp([516.6, -611.5], 1.5, -.3);
    for (const [x, z] of [[502.5, -595.5]]) { cyl([x, z], .14, .12, 0, .75, '#c32a22'); cyl([x, z], .15, .05, .75, .16, '#e8e6df'); addObstacle(x, z, .22, 'post'); }
    // the dry grass verge between the carriageway and the west footway, the earth verge on the east
    { const V = (q, c) => { const g = []; for (const p of q) g.push([p[0], height(...p) + .013, p[1]]); face([g[0], g[3], g[2], g[1]], c); };
      const W = [[-580, 511.2, 515.2], [-590, 512, 515], [-597, 513.6, 517.4], [-615, 515.6, 519.6], [-640, 520.6, 525.8]]; for (let i = 3; i < W.length; i++) V([[W[i - 1][1], W[i - 1][0]], [W[i - 1][2], W[i - 1][0]], [W[i][2], W[i][0]], [W[i][1], W[i][0]]], '#8d7a52');
      const E = [[-597, 525.2, 527.6], [-610, 527.4, 529.6], [-640, 534.2, 536]]; for (let i = 1; i < E.length; i++) V([[E[i - 1][1], E[i - 1][0]], [E[i - 1][2], E[i - 1][0]], [E[i][2], E[i][0]], [E[i][1], E[i][0]]], '#7e6c4e'); }

    // ================= houses
    const prism = (C, y0, y1, c, g) => { for (let i = 0; i < C.length; i++) { const a = C[i], b = C[(i + 1) % C.length]; face([[a[0], g + y0, a[1]], [b[0], g + y0, b[1]], [b[0], g + y1, b[1]], [a[0], g + y1, a[1]]], c); } };
    const Q = (s0, d0, s1, d1) => [at(s0, d0), at(s1, d0), at(s1, d1), at(s0, d1)];
    const lid = (s0, d0, s1, d1, y, c, g) => face(Q(s0, d0, s1, d1).map(p => [p[0], g + y, p[1]]), c);
    const walls = (s0, d0, s1, d1, y1, c, g, y0 = -.3) => { prism(Q(s0, d0, s1, d1), y0, y1, c, g); };
    // a hipped roof over the rectangle; along = 1: the ridge runs along the street
    const hip = (s0, d0, s1, d1, h0, h1, c, g, hipLen) => { const P3 = (s, d, y) => { const p = at(s, d); return [p[0], g + y, p[1]]; }, k = hipLen ?? (d1 - d0) / 2, m = (d0 + d1) / 2, A0 = P3(s0, d0, h0), B0 = P3(s1, d0, h0), C0 = P3(s1, d1, h0), D0 = P3(s0, d1, h0), E = P3(s0 + k, m, h1), F = P3(s1 - k, m, h1);
      face([A0, B0, F, E], c); face([D0, E, F, C0], c); face([A0, E, E, D0], c); face([B0, C0, F, F], c); };
    // a gable roof, ridge along the street
    const gable = (s0, d0, s1, d1, h0, h1, c, wall, g) => { const P3 = (s, d, y) => { const p = at(s, d); return [p[0], g + y, p[1]]; }, m = (d0 + d1) / 2; for (const d of [d0 - .4, d1 + .4]) face([P3(s0 - .3, d, h0), P3(s1 + .3, d, h0), P3(s1 + .3, m, h1), P3(s0 - .3, m, h1)], c); for (const s of [s0, s1]) face([P3(s, d0, h0), P3(s, m, h1), P3(s, m, h1), P3(s, d1, h0)], wall); };
    // a window on a wall that lies along the street at d; out = which side is outdoors (+1 south, -1 north)
    const win = (s, d, out, y, w, h, g, frame = '#4a3a30', grille) => { rod(at(s - w / 2, d + out * .02), at(s + w / 2, d + out * .02), y, y + h, .06, frame, g); rod(at(s - w / 2 + .09, d + out * .05), at(s + w / 2 - .09, d + out * .05), y + .09, y + h - .09, .05, '#2b363f', g); rod(at(s - .025, d + out * .085), at(s + .025, d + out * .085), y + .09, y + h - .09, .03, frame, g);
      if (grille) for (let q = -w / 2 + .14; q < w / 2; q += .17) post(at(s + q, d + out * .14), y, y + h, .025, grille, g); };
    const rail = (s0, s1, d, y, g, c = '#2c2d30') => { rod(at(s0, d), at(s1, d), y + 1, y + 1.06, .06, c, g); for (let s = s0; s <= s1; s += .16) post(at(s, d), y, y + 1, .022, c, g); };

    // H1 the kayak club's long shed: pale yellow, corrugated green gable roof
    { const g = height(...at(25, -16)); walls(15, -20, 35.5, -12, 2.9, '#d9c98f', g); gable(15, -20, 35.5, -12, 2.9, 4, '#5f7a64', '#d9c98f', g); for (let s = 15.5; s < 35.8; s += .5) { const y = .0; rod(at(s, -11.62), at(s, -16), 2.93 + y, 2.935 + y, .03, '#4c6553', g); } for (const s of [18, 23, 28, 32.5]) win(s, -12, 1, 1, 1.3, 1.1, g, '#6a5a44'); }
    // H2 the cream and yellow house with the white sun sails on its upper terrace
    { const g = height(...at(42.5, -20)), Y = '#e0c571', C = '#e8e2cc'; walls(37, -25, 48, -17, 6.3, C, g); walls(40, -17.2, 48, -16.9, 6.3, Y, g); hip(36.4, -25.6, 48.6, -16.3, 6.3, 8.4, '#8e4536', g, 3.6);
      block(at(42.5, -16.2), 3, 11, .22, 1.8, C, A, g); for (const s of [37.3, 40.2, 43.4, 46.6]) post(at(s, -15.4), 3.2, 4.3, .34, '#a5654a', g); rail(37.4, 46.6, -15.35, 3.2, g);
      for (const s of [39, 42.8, 46.2]) { const P3 = (q, d, y) => { const p = at(q, d); return [p[0], g + y, p[1]]; }; face([P3(s - 1.6, -16.7, 5.95), P3(s + 1.6, -16.7, 5.95), P3(s + .9, -14.9, 5.05), P3(s - .9, -14.9, 5.05)], '#e9e7df'); }
      for (const s of [39, 42.6, 46]) { win(s, -17, 1, 3.25, 1.4, 1.9, g); win(s, -17, 1, .9, 1.3, 1.3, g); } cyl(at(30.5, -14), .09, .09, 2.5, 5, '#a9adb0', 8, g); }
    // H3 the house with the steep grey slate roof, arched dormer and its balcony, far back
    { const g = height(...at(73, -39)), W = '#ded3ae', SL = '#63666c'; walls(65, -44, 82, -34, 5.2, W, g); hip(64.4, -44.6, 82.6, -33.4, 5.2, 10, SL, g, 5); walls(70, -34.4, 76, -33.2, 6.6, W, g); hip(69.5, -37, 76.5, -32.8, 6.6, 8.8, SL, g, 2);
      win(73, -33.2, 1, 5.1, 1.5, 1.4, g, '#e8e4d8'); rail(71.3, 74.7, -32.6, 4.9, g, '#3a3c40'); for (const s of [67, 70.8, 75.2, 79.5]) win(s, -34, 1, 1.4, 1.2, 1.5, g, '#e8e4d8'); for (const s of [67.5, 79]) win(s, -34, 1, 3.6, 1.1, 1.2, g, '#e8e4d8'); }
    // H6 the yellow house: dark eaves band, red tile roof with two arched dormers and their little balconies, barred windows
    { const g = height(...at(124.6, -16)), Y = '#e8c45c', BR = '#4a2a1e', TL = '#9a4232'; walls(117.8, -21.5, 131.5, -12.5, 3.35, Y, g); walls(117.5, -21.8, 131.8, -12.15, 4.25, BR, g, 3.35); hip(117.3, -22, 132, -11.9, 4.25, 8.4, TL, g, 3);
      for (const s of [121, 128.6]) { block(at(s, -12.6), 4.3, 1.8, 1.7, 1.1, BR, A, g); const m = at(s, -12.35); put(tint(new T.CylinderGeometry(.9, .9, 1.2, 14, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).toNonIndexed(), BR), m[0], m[1], A, g + 6); win(s, -12.03, 1, 4.4, 1.15, 1.7, g, '#6a4a36'); block(at(s, -11.6), 4.25, 1.9, .14, .85, BR, A, g); rail(s - .9, s + .9, -11.22, 4.35, g); }
      for (const s of [119.6, 126, 129.6]) win(s, -12.5, 1, 1, 1.4, 1.35, g, '#e8e4d8', '#5a3826'); win(123.4, -12.5, 1, .9, 1.6, 2.15, g, '#e8e4d8', '#5a3826');
      board(at(130.6, -12.42), 2.45, .8, .55, 190, (q, W, H) => { q.fillStyle = '#eeeee6'; q.fillRect(0, 0, W, H); q.fillStyle = '#4a5560'; for (let k = 0; k < 4; k++) q.fillRect(W * .12, H * (.18 + k * .18), W * .76, H * .07); });
      for (const s of [122.3, 131.2]) { const p = at(s, -12.3); cyl(p, .05, .05, 0, 3.3, '#5a3826', 6, g); } for (const s of [120, 124, 129]) { const p = at(s, -15); block(p, 6.9, .9, .08, 1.2, '#3c4650', A, g); } }
    // H7 the white house with the tiled roof and solar panels, behind the brick wall's garden
    { const g = height(...at(150, -35)), W = '#e4e0d4'; walls(145, -40, 156, -31, 5.6, W, g); gable(145, -40, 156, -31, 5.6, 9, '#b4623c', W, g); const P3 = (s, d, y) => { const p = at(s, d); return [p[0], g + y, p[1]]; }; face([P3(150, -31.2, 6.1), P3(154.8, -31.2, 6.1), P3(154.8, -34.4, 8.45), P3(150, -34.4, 8.45)].map(v => [v[0], v[1] + .09, v[2]]), '#202a3c'); for (const s of [147, 150, 153]) win(s, -31, 1, 3.4, 1.4, 1.2, g, '#e8e4d8'); }
    // H8 the cream apartment house: red tile roofs, the four-floor middle with its roof terrace, long balconies with metal rails, the green glass one at the west end
    { const g = height(...at(186, -22)), W = '#e6ddc4', ST = '#c9b692', TL = '#a8502f'; walls(172, -30, 200, -19.5, 8.6, W, g); walls(179, -20, 188, -18, 11.4, W, g); lid(179, -28, 188, -18, 11.4, '#77736a', g); walls(179, -28, 188, -20, 11.4, W, g, 8.6);
      hip(171.3, -30.6, 180, -18.9, 8.6, 11.6, TL, g, 2.5); hip(187, -30.6, 200.7, -18.9, 8.6, 11.6, TL, g, 3.5); rail(179, 188, -17.9, 11.4, g, '#9ca2a6');
      for (const y of [3, 5.8, 8.6]) { block(at(183.5, -17.3), y - .2, 9.6, .22, 1.6, W, A, g); rail(178.8, 188.2, -16.55, y, g, '#b9bec2'); }
      for (const y of [.8, 3.4, 6.2, 9]) for (const s of [181, 185.6]) win(s, -18, 1, y, 1.7, 1.55, g, '#e8e8e2');
      for (const y of [.8, 3.6, 6.4]) for (const s of [173.5, 176.8, 191, 194.5, 198]) win(s, -19.5, 1, y, 1.5, 1.35, g, '#5a3a2a');
      block(at(194, -18.7), 5.6, 9, .2, 1.6, W, A, g); rail(189.6, 198.4, -17.95, 5.8, g, '#b9bec2'); for (let s = 190; s < 198.5; s += 2) block(at(s, -18.1), 6.5, .9, .2, .22, '#c4554a', A, g);
      block(at(175, -18.6), 3, 6, .2, 1.8, W, A, g); rod(at(172, -17.75), at(178, -17.75), 3.2, 4.15, .05, '#6a9a92', g);
      for (const s of [172.2, 178.9, 188.1]) post(at(s, -19.3), 0, 8.6, .35, ST, g); }
    // the flats on the south side (the part builds their neighbour to the east): four floors, balconies with glass fronts, two glazed stair towers
    { const g = height(...at(115, 20)), W = '#e4e1d6', F = '#3a3026'; walls(88, 18, 141, 31, 13.2, W, g); lid(88, 18, 141, 31, 13.2, '#6e6c66', g); walls(100, 20, 128, 29, 14.6, W, g, 13.2); lid(100, 20, 128, 29, 14.6, '#6e6c66', g);
      for (const s of [96, 126]) { rod(at(s - 2, 17.75), at(s + 2, 17.75), .4, 14.3, .4, '#4f6a7e', g); for (let y = 1.8; y < 14; y += 1.5) rod(at(s - 2, 17.52), at(s + 2, 17.52), y, y + .07, .05, '#c6cbce', g); for (let q = -2; q <= 2; q += 1) post(at(s + q, 17.52), .4, 14.3, .07, '#c6cbce', g); block(at(s, 18.2), 14.3, 4.6, .2, 1.4, '#cfccc2', A, g); }
      for (const y of [.5, 3.7, 6.9, 10.1]) { for (const s of [91.5, 102, 108.5, 115, 121, 132, 137.5]) win(s, 18, -1, y + .2, 1.5, 2.1, g, F);
        if (y > 1) for (const [a, b] of [[100.4, 110.2], [113.4, 122.8], [130.4, 139.6]]) { block(at((a + b) / 2, 17.4), y - .05, b - a, .18, 1.2, W, A, g); rod(at(a, 16.82), at(b, 16.82), y + .15, y + 1.05, .03, '#8fa8b4', g); rod(at(a, 16.8), at(b, 16.8), y + 1.05, y + 1.1, .06, '#55595d', g); } }
      for (const s of [92, 104, 118, 134]) win(s, 31, 1, 4, 1.4, 1.5, g, F); }
  },
});
