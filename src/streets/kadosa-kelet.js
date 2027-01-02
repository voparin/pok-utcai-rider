// Kadosa utca east of Nánási út (x 470…705): the carriageway, the grass-paver bays of both sides, the crushed-stone verges towards the Danube, the trees one by one, the food court's
// pavilions, the white apartment house behind the south hedge, the long yellow house with green shutters on a raised terrace.
// The old white house behind the planes of the north side is drawn by src/part.js from src/part.json (house 26); it is not drawn again here.
// Read off the panoramas of photos/cross (2025-09 … 2026-10), docs/utcak/kadosa-kelet.md. Wall planes were fixed by parallax between two or more panoramas (good to about 1 m).

// the middle of the carriageway [x, z]; 5.6 m of asphalt
const LINE = [[470, -221.5], [500, -218.5], [547, -213.2], [596, -208.5], [650, -203], [705, -196]];
const zr = x => { let i = 1; while (i < LINE.length - 1 && x > LINE[i][0]) i++; const [a, b] = LINE[i - 1], [c, d] = LINE[i]; return b + (d - b) * (x - a) / (c - a); };
const P = (x, v) => [+x.toFixed(2), +(zr(x) + v).toFixed(2)]; // v: metres south of the middle
const strip = (a, b, v0, v1) => { const n = Math.ceil((b - a) / 5), o = []; for (let i = 0; i <= n; i++) o.push(...P(a + (b - a) * i / n, v0)); for (let i = n; i >= 0; i--) o.push(...P(a + (b - a) * i / n, v1)); return o; };
const row = (a, b, v) => { const n = Math.max(1, Math.ceil((b - a) / 5)); return Array.from({ length: n + 1 }, (_, i) => P(a + (b - a) * i / n, v)).flat(); };
// the retaining wall of the yellow house
const wz = x => -191.3 + .117 * (x - 652);
// The thickets of both sides as the panoramas of 2026-10-13 show them: a continuous mass, so only its front line, depth and make-up are measured,
// the single stems inside it are not (their places are good to 2-3 m). The same numbers at every start.
const hash = k => Math.abs(Math.sin(k * 12.9898) * 43758.5453) % 1;
const band = (a, b, v, step, s0, s1, gaps = []) => { const o = []; for (let x = a; x <= b; x += step) { const k = x * 7 + v * 13; if (!gaps.some(([g, h]) => x > g && x < h)) o.push(['bush', ...P(x + hash(k) * .8 - .4, v + hash(k + 1) * 1.2 - .6), s0 + hash(k + 2) * (s1 - s0)]); } return o; };
const THICKET = [
  // north: shrubs and young growth from the bay ends back, the lane at x 572…579 and the camper's place left open
  ...band(548, 668, -9.3, 1.8, 1.6, 2.4, [[571.5, 580], [590, 600]]), ...band(549, 667, -11.8, 2.1, 1.9, 2.9, [[571.5, 580], [589, 600]]), ...band(550, 666, -15, 3, 2.2, 3.2, [[570, 581]]),
  // young columnar poplars, yellow, thick together between x 549 and 571
  ...[[549.5, -13], [553, -15.5], [556.5, -12.5], [560, -16], [563.5, -13.5], [567, -15], [570, -12], [581.5, -14], [585, -16]].map(([x, v]) => ['poplar', ...P(x, v), 1, [1.6, 11 + hash(x) * 5, .8]]),
  // the tall poplars standing above and behind them
  ...[[552, -22], [563, -21], [567, -25], [584, -24], [590, -31], [597, -29], [622, -20], [640, -21]].map(([x, v]) => ['poplar', ...P(x, v), 1, [2.3, 19 + hash(x) * 4, 2]]),
  // the dense dark yews with red creeper beyond the barrier, broad trees with their crowns to the ground, the ivy-covered trunk
  ...[[601, -10.5, 9], [604.5, -12, 11], [608, -10, 8.5]].map(([x, v, h]) => ['spruce', ...P(x, v), 1, [3, h, .2]]),
  ...[[616, -11, 10], [622, -10, 12], [629, -11.5, 9], [636, -10.5, 11], [642, -12, 13], [657, -11, 10]].map(([x, v, h]) => ['broad', ...P(x, v), 1, [4.2, h, .6]]),
  // south: shrubs behind the slat fence below the apartment house
  ...band(549, 578, 13, 3.2, 1.8, 2.6),
  ...Array.from({ length: 17 }, (_, i) => ['thuja', ...P(550 + i * 1.7, 11.3 + hash(i) * .9), .55 + hash(i + 5) * .35]), // dark evergreen and dark green growth
];

// parked where the newest panoramas show them, noses to the pavilions or the hedge
const SOUTH = [489, 492.5, 499, 502, 505.5, 510, 512.5, 518, 521.5, 533, 536.5, 546.5, 551, 568, 573, 577.5, 580.5, 599, 602, 605.5];
const NORTH = [488.3, 492.5, 497, 500.8, 504.5, 507.5, 512, 516, 520.5];

export default () => ({
  // way 515: a mapped footway that runs through the parking bays; on the photos there is no walk there, the walk is behind the bays
  roads: [[372, ...LINE.flatMap(p => [...p, 5.6])], [515, 597, -208, 0, 597, -202, 0, 562, -205, 0]],
  // the paved drive into Római WellnessOtthon II with its barrier island: no walk, a forecourt
  plaza: [[471, -184.1, 496, -183.8, 496, -178.8, 471, -179.1]],
  pavers: [strip(484, 545.5, -7.8, -2.8), strip(552, 578, -7.8, -2.8), strip(484.5, 588, 2.8, 7.8)],
  // the two marked disabled bays of the north side beyond x 579 are asphalt; the mouth of the barrier lane to the south
  asphalt: [strip(579, 590, -7.2, -2.8), strip(591.2, 596, 2.8, 9), strip(591.2, 596, -7, -2.8)],
  // the crushed-stone verges where cars stand, from the barriers to the bank
  bays: [[573, -215.5, 577.6, -215, 577.6, -231, 573, -231.5], strip(596, 663, -6.6, -2.8), strip(663, 700, -7.8, -2.8), strip(596, 635, 2.8, 8.5), [...row(635, 690, 2.8), 690, +(wz(690) - .2).toFixed(2), 635, +(wz(635) - .2).toFixed(2)]],
  walks: [[1.4, ...row(484.5, 588, 8.6)], [3, 622.8, +zr(622.8).toFixed(2), 623.5, -196.8]],
  area: [strip(483, 590, -8.2, -2.8), strip(483, 590, 2.8, 8.2), strip(590, 701, -7, -2.8), strip(590, 701, 2.8, 14)],
  // Cars on the verges below the yellow house and by the toilets. Those seen around x 619…642 are left out: the terrain falls 9 % there and no car may stand on a slope.
  // neighbours get different bodies (hatchback, crossover, saloon, city car, estate, family van)
  carmix: [...[SOUTH, NORTH].flatMap((L, j) => L.map((x, i) => [...P(x, j ? -5.35 : 5.35), [0, 5, 1, 6, 2, 7][(i + j * 3) % 6]])), [...P(681, 5.4), 0], [...P(687.5, 5.4), 5], [...P(685.2, -4.8), 0], [...P(689.3, -5.3), 5]],
  cars: [...SOUTH.map(x => [...P(x, 5.35), 354, 1]), ...NORTH.map(x => [...P(x, -5.35), 354, 1]),
    [...P(681, 5.4), 354, 1], [...P(687.5, 5.4), 340, 1], [...P(685.2, -4.8), 354, 1], [...P(689.3, -5.3), 354, 1]],
  repaint: [[1051016888, { rc: '#7a6a5c' }]], // the shed's weathered roof
  nopart: [265940290], // the promenade's data has the yellow house too, as a plain white one: this file draws it instead (its solid footprint stays)
  outlines: [[480, 485, -237.9, 502, -237.9, 502, -232.3, 494.5, -232.3, 494.5, -231, 485, -231], [481, 510.3, -237, 525, -237, 525, -230.6, 510.3, -230.6]], // the house as drawn: its body for collisions and the small map
  ownhouses: [221, 480, 481],
  // the machine planted trees and shrubs in the parking bays, in the car park behind the hedge of Nánási út and in the pavilions: none of it is on the photos
  clear: [[478.5, -210.5, 3], [486.5, -210.5, 3.5], [506.5, -210.5, 3.5], [503, -212, 4], [504.5, -225.5, 3], [519.5, -224.5, 3], [487.5, -233.5, 3], [478.2, -236.8, 2], [479.5, -231.5, 3], [495.5, -233.5, 3],
    ...[500, 512, 524, 536, 548, 560, 572, 584].flatMap(x => [[...P(x, -5.3), 3.2], [...P(x, 5.3), 3.2]])],
  plants: [
    // the food court: two ivy-clad poplars at the corner, the trunks between the pavilions, the bare spruce
    ['broad', 493.5, -229, .7, [3.6, 10, 3.2]], ['broad', 509, -227.6, .8, [3.8, 12, 3.4]], ['broad', 515.5, -227.8, .8, [3.6, 12.5, 3.6]],
    ['spruce', 525, -230, 1, [1.6, 13, 2]], ['broad', 542.5, -225.5, .8, [3.8, 11, 3]], ['broad', ...P(545.5, -6), .25, [1.3, 3.8, 1.6]],
    ...THICKET,
    ...[[554, -13, 18, 'poplar'], [564, -12, 16, 'broad'], [574, -17, 12, 'broad'], [587, -13, 18, 'poplar'], [614, -9, 12, 'plane'], [626, -9, 12, 'broad'], [632, -10.5, 18, 'poplar'], [638, -9, 11, 'plane'], [650, -8.8, 15, 'poplar']]
      .map(([x, v, h, k]) => [k, ...P(x, v), 1, [k === 'poplar' ? 2.2 : 4, h, k === 'poplar' ? 1.5 : 2.2]]),
    ['plane', 669, -209.4, 1, [5, 17, 4.5]], ['plane', 674, -209, .9, [4.5, 15, 4.5]], ['plane', 686.4, -209.3, 1.1, [5.5, 18, 6]], ['spruce', 683.6, -210.8, .5, [1.5, 6, .3], [.17, .27, .3]], ['broad', 680, -210.3, .7, [2.8, 7, .8]], ['broad', 663, -212, .7, [3.5, 8, 1.5]], ['broad', 701, -206, .9, [4.5, 11, 2.5]],
    // south: the screen of trees and shrubs between the bays' pavement and the apartment house
    ...[[492, 11, 7, 'broad'], [499, 11.5, 8, 'broad'], [506, 11, 7.5, 'broad'], [513, 12, 9, 'broad'], [521, 11, 6, 'broad'], [529, 11.5, 6.5, 'broad'], [537, 12, 7, 'broad'], 
      [580, 12, 9, 'broad']].map(([x, v, h, k]) => [k, ...P(x, v), .7, [2.9, h, 1.4]]),
    ['spruce', ...P(585.5, 12), 1, [2.6, 11.5, 1]], ['spruce', ...P(599, 11.5), 1, [2.2, 10, 1]], ['broad', ...P(593, 9.8), .5, [1.9, 5.5, 1.8]], ['broad', ...P(609, 10), .9, [4, 10, 3]], ['broad', ...P(615, 10.5), .9, [4, 11, 2.5]],
    ['willow', 628, -192.6, .9, [3.6, 9, 2]], ['broad', 692.5, -186.5, .9, [4.5, 11, 1.5]], ['broad', 698, -190, .7, [3.5, 8, 1]],
  ],
  hedges: [[1.3, ...row(486, 548, 9.9)], [.7, ...row(549, 578, 9.7)]],
  lamps: [[482.6, -216, 9, 180], [543.5, -205.6, 9, 180], [573, -202.6, 9, 180], [591.4, -203.2, 9, 180], [636, -195.8, 9, 180], [665.5, -193.6, 9, 180], [695.5, -190.8, 9, 180]],

  build: ({ T, scene, own, put, box, tint, quad, canvas, tex, addObstacle, height, photo }) => {
    const rot = (a, b) => Math.atan2(a[1] - b[1], b[0] - a[0]), len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    // a slab along a -> b, from y0 to y1 above the ground g, t thick
    const rod = (a, b, y0, y1, t, c, g = height((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)) => put(tint(box(len(a, b), y1 - y0, t, 0, (y1 - y0) / 2, 0), c), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, rot(a, b), g + y0);
    const post = (x, z, y0, y1, w, c, g = height(x, z)) => put(tint(box(w, y1 - y0, w, 0, (y1 - y0) / 2, 0), c), x, z, 0, g + y0);
    const block = (x, z, y0, w, h, d, c, a = 0, g = height(x, z)) => put(tint(box(w, h, d, 0, h / 2, 0), c), x, z, a, g + y0);
    const face = (pts, c) => put(quad(pts, c), 0, 0, 0, 0);
    const tri = (a, b, c, col) => face([a, b, c, c], col);
    // a painted board: centre, height of its middle above the ground, size, compass bearing its face looks at
    const board = (x, z, y, w, h, deg, draw, px = 160) => { const [c, g] = canvas(Math.round(w * px), Math.round(h * px)); draw(g, c.width, c.height); const M = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tex(c), roughness: .7, transparent: true, alphaTest: .05 })); M.position.set(x, height(x, z) + y, z); M.rotation.y = Math.PI - deg * Math.PI / 180; own.add(M); };
    const words = (bg, fg, lines, size = .5) => (g, W, H) => { if (bg) { g.fillStyle = bg; g.fillRect(0, 0, W, H); } g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; const n = lines.length; lines.forEach((s, i) => { let f = H / n * (size * 1.6); g.font = `700 ${f}px Arial`; const m = g.measureText(s).width; if (m > W * .94) g.font = `700 ${f * W * .94 / m}px Arial`; g.fillText(s, W / 2, H * (i + .5) / n); }); };

    // ---- the crushed stone of the verges east of the barriers
    { const M = new T.MeshStandardMaterial({ map: photo.pebble, color: new T.Color(.92, .85, .72), roughness: 1, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
      const sheet = (a, b, f, g2) => { const n = Math.ceil((b - a) / 2), V = [], U = [], I = []; for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; for (const [j, z] of [f(x), g2(x)].entries()) { V.push(x, .009, z); U.push(x / 2, z / 2); if (i && j) { const e = i * 2 + 1; I.push(e - 3, e - 2, e, e - 3, e, e - 1); } } }
        const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(V, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(V.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); G.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); G.setIndex(I); const m = new T.Mesh(G, M); m.receiveShadow = true; m.userData.cls = 'ground'; scene.add(m); };
      sheet(596, 700, x => zr(x) - 6.6, x => zr(x) - 2.8); sheet(596, 635, x => zr(x) + 2.8, x => zr(x) + 8.5); sheet(635, 690, x => zr(x) + 2.8, x => wz(x) - .15); }
    // painted disabled bays: the wheelchair ones at the corner and by the north barrier
    for (const [x, v] of [[485.3, -5.3], [582, -5.2], [586.5, -5.2]]) { const [X, Z] = P(x, v); for (const d of [-1.7, 1.7]) { const M = new T.Mesh(new T.PlaneGeometry(.12, 4.4).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: '#dddbd2', roughness: 1, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 })); M.position.set(X + d, .017, Z); M.rotation.y = .11; scene.add(M); }
      const [c, g] = canvas(96); g.clearRect(0, 0, 96, 96); g.strokeStyle = g.fillStyle = '#e6e3da'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.arc(44, 62, 24, .6, 5.3); g.stroke(); g.beginPath(); g.arc(46, 14, 8, 0, 7); g.fill(); g.beginPath(); g.moveTo(46, 26); g.lineTo(46, 52); g.lineTo(68, 52); g.lineTo(78, 76); g.stroke();
      const S = new T.Mesh(new T.PlaneGeometry(1.2, 1.2).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: tex(c), transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 })); S.position.set(X, .018, Z); S.rotation.y = .11; scene.add(S); }

    // ================= the long yellow house (x 638…686) on its terrace, photos from 637…695
    { const g = height(660, -192), A = [635, wz(635)], B = [689.5, wz(689.5)], n = [.116, -.993]; // n: towards the street
      const on = (x, out = 0) => [x + n[0] * out, wz(x) + n[1] * out];
      // retaining wall 2 m with its coping, iron railing to 3.1 m
      rod(on(635), on(689.5), -.1, 2, .35, '#cdc3a4', g); rod(on(635, .05), on(689.5, .05), 1.94, 2.06, .45, '#b3aa92', g);
      for (const y of [2.18, 3.08]) rod(on(635), on(682), y, y + .05, .05, '#4c4f4c', g);
      for (let x = 635; x < 682; x += .16) post(...on(x), 2.06, 3.1, .03, '#4c4f4c', g);
      const hash = k => Math.abs(Math.sin(k * 12.9898) * 43758.5453) % 1; // the same leaves at every start
      for (let i = 0; i < 620; i++) { const x = 682 + hash(i + 1) * 7.5, t = hash(i + 700), y = .1 + t * (1.5 + .5 * Math.sin(x * 3.1)), [X, Z] = on(x, .2 + (i % 4) * .012); block(X, Z, y, .2, .16, .03, ['#46572f', '#546632', '#384a28'][i % 3], rot(A, B) + (hash(i + 90) - .5) * .7, g); } // ivy on the east end of the wall
      // the house: front 0.6 m behind the wall face, eaves 6 m, low dark roof with its ridge along the street. Its depth, its east end behind the
      // tower (the river verandas there are drawn by src/part.js) and the ridge at 8.8 m are those of src/part.json (house 265940290).
      const C = [638, wz(638) + .6], D = [682, wz(682) + .6], D2 = [682, wz(682) + 3.6], D3 = [689.7, wz(689.7) + 3.6], E = [688.3, -168.6], F = [638, -173.8];
      for (const [a, b] of [[C, D], [D, D2], [D2, D3], [D3, E], [E, F], [F, C]]) rod(a, b, 0, 6, .25, '#dccd97', g);
      const h = 6, r = 8.8, m0 = [638, -182], m1 = [682, -178.5], m2 = [689.4, -177.9], V = (p, y) => [p[0], g + y, p[1]], e0 = [637.6, wz(637.6) + .15], e1 = [682.2, wz(682.2) + .15], f0 = [637.6, -173.4], f1 = [688.6, -168.2];
      face([V(e0, h - .05), V(e1, h - .05), V(m1, r), V(m0, r)], '#4a4a48'); face([V([682, D2[1] - .3], h - .05), V([689.9, D3[1] - .3], h - .05), V(m2, r), V(m1, r)], '#4a4a48'); face([V(f0, h - .05), V(f1, h - .05), V(m2, r), V(m0, r)], '#4a4a48');
      tri(V(C, h), V(F, h), V(m0, r), '#dccd97'); tri(V(D3, h), V(E, h), V(m2, r), '#dccd97'); tri(V([682, e1[1]], h), V([682, D2[1]], h), V(m1, r), '#dccd97');
      rod([637.6, wz(637.6) + .15], [682.2, wz(682.2) + .15], h - .2, h - .02, .12, '#6d7263', g); // gutter
      // skylights on the street slope, chimneys
      for (const x of [650.5, 655, 661, 668, 673.5]) face([[x, g + 6.62, wz(x) + 2.4], [x + 1, g + 6.62, wz(x + 1) + 2.4], [x + 1, g + 7.04, wz(x + 1) + 3.5], [x, g + 7.04, wz(x) + 3.5]].map(([a, b, c]) => [a, b + .06, c]), '#20262c');
      for (const [x, d, t] of [[650, 4.6, 8.1], [665.5, 6.2, 8.2], [666.2, 6.2, 8]]) block(x, wz(x) + d, 7, .45, t - 7, .45, '#bdb6a6', 0, g);
      // doors onto the terrace with green louvred shutters: [x, width, open (glass seen) or closed]
      const front = (x, out) => [x + n[0] * out, wz(x) + .6 + n[1] * out], pane = (x, w, y0, y1, out, c) => rod(front(x - w / 2, out), front(x + w / 2, out), y0, y1, .05, c, g);
      for (const [x, w, open] of [[642, 3.4, 1], [645.6, 3.4, 1], [649.7, 1.8, 0], [653.5, 1.8, 0], [657.7, 3.4, 1], [662.7, 3, 0], [666.4, 3.6, 1], [670.7, 2.5, 1], [674.1, 2.3, 1]]) {
        pane(x, w, 2.05, 4.4, .14, '#c9bb86');
        if (open) { pane(x, w * .46, 2.05, 4.35, .17, '#8a5a2c'); for (const d of [-.11, .11]) pane(x + d * w, w * .19, 2.2, 4.2, .2, '#2b3a40'); for (const d of [-.37, .37]) { pane(x + d * w, w * .25, 2.05, 4.35, .2, '#5f8f6c'); for (let y = 2.25; y < 4.25; y += .22) pane(x + d * w, w * .22, y, y + .05, .23, '#456f52'); } }
        else for (const d of [-.25, .25]) { pane(x + d * w, w * .46, 2.05, 4.35, .2, '#5f8f6c'); for (let y = 2.25; y < 4.25; y += .22) pane(x + d * w, w * .4, y, y + .05, .23, '#456f52'); } }
      for (const [x, y] of [[643.4, 5.2], [647.3, 5.2], [648.2, 4.85], [648.2, 5.45], [649.6, 5.6], [667.6, 5.35], [668.6, 5], [671.7, 5.3], [676.3, 5.2], [678.4, 5.2], [679.6, 5.2]]) { const [X, Z] = front(x, .32); block(X, Z, y - .28, .82, .56, .3, '#dad9d2', rot(C, D), g); const [a, b] = front(x - .12, .49); post(a, b, y - .21, y + .21, .02, '#6a6c6a', g); block(a, b, y - .2, .4, .4, .03, '#55585a', rot(C, D), g); block(a, b, y - .14, .28, .28, .05, '#8a8d8b', rot(C, D), g); }
      for (const x of [650.8, 664.3]) rod(front(x - .05, .2), front(x + .05, .2), 2, 5.9, .1, '#8d8a7c', g); // downpipes
      // the green two-storey veranda tower at the east end, gable to the street
      { const x0 = 681.9, x1 = 686.5, y = 9.0, G = '#6f9e84', G2 = '#5a8a70', f = x => on(x, -.1), back = x => on(x, -3.4), vx = (p, h2) => [p[0], g + h2, p[1]];
        for (const x of [x0 + .1, x0 + 1.2, x1 - 1.2, x1 - .1]) for (const s of [f, back]) post(...s(x), 2, 7.8, .16, G, g);
        for (const s of [f, back]) { for (const [a, b] of [[5.2, 5.4], [6.35, 6.5], [7.55, 7.85]]) rod(s(x0), s(x1), a, b, .14, G, g);
          for (let x = x0 + .25; x < x1 - .1; x += .76) { const p = s(x), q = s(x + .72); face([vx(p, 5.4), vx(p, 5.47), vx(q, 6.35), vx(q, 6.28)], G); face([vx(p, 6.35), vx(p, 6.28), vx(q, 5.4), vx(q, 5.47)], G); } }
        for (const x of [x0, x1]) { rod(f(x), back(x), 5.2, 5.45, .14, G, g); rod(f(x), back(x), 6.35, 6.5, .12, G, g); rod(f(x), back(x), 7.55, 7.85, .14, G, g); }
        rod(f(x0), back(x0), 5.25, 5.35, .1, G2, g); face([vx(f(x0), 5.22), vx(f(x1), 5.22), vx(back(x1), 5.22), vx(back(x0), 5.22)], G2);
        const mid = (x0 + x1) / 2, a = on(x0 - .45, .35), b = on(x1 + .45, .35), m = on(mid, .35), a2 = on(x0 - .45, -3.9), b2 = on(x1 + .45, -3.9), m2 = on(mid, -3.9);
        face([vx(a, 7.75), vx(m, y), vx(m2, y), vx(a2, 7.75)], '#4b4d50'); face([vx(b, 7.75), vx(m, y), vx(m2, y), vx(b2, 7.75)], '#4b4d50');
        for (const s of [f, back]) tri(vx(s(x0), 7.82), vx(s(x1), 7.82), vx(s(mid), y - .05), G);
        for (const [p, q] of [[a, m], [m, b]]) face([vx(p, p === m ? y : 7.75), vx(q, q === m ? y : 7.75), vx(q, (q === m ? y : 7.75) - .18), vx(p, (p === m ? y : 7.75) - .18)], '#8ab79d'); }
      // the open green pergola at the west end
      for (const x of [631.5, 634, 636.5]) for (const o of [-1.2, -3.6]) post(...on(x, o), 1.2, 4.9, .14, '#5f8f74', g);
      for (const o of [-1.2, -3.6]) { rod(on(631.2, o), on(638, o), 4.75, 4.95, .14, '#5f8f74', g); for (let x = 631.5; x < 637; x += 1.25) { const p = on(x, o), q = on(x + 1.25, o); face([[p[0], g + 3.9, p[1]], [p[0], g + 4, p[1]], [q[0], g + 4.75, q[1]], [q[0], g + 4.65, q[1]]], '#5f8f74'); } }
      face([[on(631, -1)[0], g + 4.98, on(631, -1)[1]], [on(638, -1)[0], g + 5.4, on(638, -1)[1]], [on(638, -4)[0], g + 5.4, on(638, -4)[1]], [on(631, -4)[0], g + 4.98, on(631, -4)[1]]], '#55585a'); }
    // west of the terrace: low wall with iron bars, then the two brown gates between stone posts
    { const L = [[627.3, -194], [635, wz(635)]]; rod(...L, -.1, 1.15, .3, '#bdb49a'); for (let t = 0; t <= 1; t += .03) post(...lerp(...L, t), 1.15, 1.95, .03, '#3c3430'); rod(...L, 1.9, 1.95, .05, '#3c3430');
      for (const [x, z] of [[621.6, -194.8], [625.3, -194.5], [627.3, -194.2]]) { post(x, z, -.1, 1.85, .45, '#b9b09a'); addObstacle(x, z, .25, 'post'); }
      for (const [a, b] of [[[621.8, -194.8], [625.1, -194.55]], [[625.5, -194.45], [627.1, -194.25]]]) { rod(a, b, .1, 1.75, .06, '#4e2d20'); for (let t = .08; t < 1; t += .1) post(...lerp(a, b, t), .1, 1.8, .07, '#3f2318'); }
      for (let t = 0; t <= 1; t += .1) addObstacle(...lerp([621.6, -194.8], [635, wz(635)], t), .35, 'fence'); }

    // the two hired toilets before the shed are drawn by src/part.js; here the grey of their walls seen from the street and the pink and green corner posts, as the photos show them
    for (const z of [-203.8, -202.6]) { block(691.66, z, 0, .03, 2.2, 1.08, '#868b8f'); block(691.66, z, 1.1, .05, .09, .8, '#62666a'); } block(692.2, -202.04, 0, 1.03, 2.2, .03, '#868b8f');
    for (const [z, c] of [[-203.8, '#c8548a'], [-202.6, '#8aa84a']]) for (const d of [-.53, .53]) post(691.65, z + d, 0, 2.2, .07, c);
    // the shed behind them (house 26 of src/part.json): its corrugated roof is weathered brown, with ribs and rust stains on the slope to the street
    { const hsh = k => Math.abs(Math.sin(k * 12.9898) * 43758.5453) % 1, g = height(688, -212), A = [671.2, -213.9], B = [703.2, -210.1], A2 = [671.85, -219.5], B2 = [703.9, -215.7];
      const at = (u, t, up) => [A[0] + (B[0] - A[0]) * u + (A2[0] - A[0]) * t, g + 3.3 + 2.4 * t + up, A[1] + (B[1] - A[1]) * u + (A2[1] - A[1]) * t];
      for (let u = .012; u < .99; u += .022) face([at(u, .02, .07), at(u + .006, .02, .07), at(u + .006, .98, .07), at(u, .98, .07)], '#5d5148');
      for (let i = 0; i < 110; i++) { const u = hsh(i + 1) * .95, t = hsh(i + 200) * .9, w = .006 + hsh(i + 400) * .03, d = .03 + hsh(i + 600) * .09; face([at(u, t, .08), at(u + w, t, .08), at(u + w * .8, t + d, .08), at(u + w * .1, t + d * .8, .08)], ['#6b4a34', '#8a735c', '#54453a'][i % 3]); } }
    // the plane with the pale, patched bark that stands before it
    { const x = 686.4, z = -209.3, g = height(x, z); put(tint(new T.CylinderGeometry(.3, .42, 8, 10).translate(0, 4, 0).toNonIndexed(), '#cbc4ae'), x, z, 0, g); for (let i = 0; i < 30; i++) { const h = k => Math.abs(Math.sin(k * 12.9898) * 43758.5453) % 1, a = h(i + 3) * 6.283, y = .2 + h(i + 40) * 7.2, r = .43 - y * .014; put(tint(new T.BoxGeometry(.16, .3 + h(i + 9) * .3, .02).toNonIndexed(), ['#8f8a72', '#a8a288', '#e2ddc8'][i % 3]), x + Math.sin(a) * r, z + Math.cos(a) * r, a, g + y); } addObstacle(x, z, .45, 'post'); }

    // ================= the white apartment house behind the south hedge (map building 221): five floors, flat roof, photos from 543, 558, 576, 589
    { const p = [[559.3, -192.3], [563.9, -192.8], [564.2, -194.5], [583, -194.9], [597.8, -194], [607.6, -187.9], [607.1, -173.3], [583.4, -176.8], [568.5, -174], [559.8, -173.7], [558.9, -184.7]], g = height(582, -184), H = 14.7, W = '#e3e0d6';
      for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; rod(a, b, 0, H, .25, W, g); rod(a, b, H, H + .12, .4, '#8f8d87', g); }
      const shape = new T.Shape(p.map(q => new T.Vector2(q[0], q[1]))), G = new T.ShapeGeometry(shape).rotateX(Math.PI / 2); put(tint(G.toNonIndexed(), '#77746e'), 0, 0, 0, g + H - .1);
      const wz2 = x => x < 583 ? -194.5 - (x - 564.2) / 18.8 * .4 : -194.9 + (x - 583) / 14.8 * .9, win = (x, w, y0, y1) => { const z = wz2(x) - .16; rod([x - w / 2, z], [x + w / 2, z], y0, y1, .06, '#4a382c', g); rod([x - w / 2 + .09, z - .03], [x + w / 2 - .09, z - .03], y0 + .09, y1 - .09, .06, '#56676f', g); };
      for (const f of [0, 2.9, 5.8, 8.7, 11.6]) { for (const x of [566.6, 578.2, 588.6, 593.5]) win(x, 1.2, f + .9, f + 2.4);
        // the recessed balconies with their two posts and glass rails
        const z = wz2(584); rod([582, z - .14], [586.4, z - .14], f + .15, f + 2.75, .03, '#8d8a80', g); win(583.2, 1, f + .15, f + 2.3); win(585.2, 1, f + .15, f + 2.3);
        block(584.2, z - .55, f, 4.4, .14, .9, '#d8d5cb', 0, g); rod([582, z - 1], [586.4, z - 1], f + .14, f + 1.1, .03, '#7d949c', g); rod([582, z - 1], [586.4, z - 1], f + 1.1, f + 1.16, .06, '#55585a', g); for (const x of [582.05, 584.2, 586.35]) post(x, z - .95, f, f + 2.9, .14, W, g);
        if (f < 11) for (const x of [570, 573]) win(x, 1.4, f + .9, f + 2.4); }
      // the glazed bay of the top floor
      rod([568, wz2(568) - .2], [574.6, wz2(574.6) - .2], 11.1, 13.8, .1, '#6f8994', g); for (let x = 568; x <= 574.7; x += 1.1) post(x, wz2(x) - .28, 11.1, 13.8, .07, '#c8ccca', g);
      // the west end: balconies, and the metal sun roof over the top terrace
      for (const f of [2.9, 5.8, 8.7, 11.6]) { const a = [558.95, -184.6], b = [559.3, -192.2], q = (t, o) => { const s = lerp(a, b, t); return [s[0] - o, s[1]]; };
        rod(q(.05, .7), q(.95, .7), f, f + .14, 1.4, '#cfccc3', g); rod(q(.05, 1.35), q(.95, 1.35), f + .14, f + 1.15, .05, '#69777c', g); for (const t of [.2, .7]) { rod(q(t - .09, .15), q(t + .09, .15), f + .14, f + 2.3, .06, '#4d5d66', g); } }
      for (let t = 0; t <= 1; t += .125) { const s = lerp([558.95, -184.6], [559.3, -192.2], t); post(s[0] - 1.3, s[1], 11.7, 15.2, .08, '#9aa0a2', g); rod([s[0] - 1.4, s[1]], [s[0] + 1.5, s[1]], 15.15, 15.22, .08, '#9aa0a2', g); } }

    // ================= the food court's pavilions, one storey, flat roofs
    { const cabin = (x0, x1, z0, z1, H, c, roof) => { const g = height((x0 + x1) / 2, z0); for (const [a, b] of [[[x0, z0], [x1, z0]], [[x1, z0], [x1, z1]], [[x1, z1], [x0, z1]], [[x0, z1], [x0, z0]]]) rod(a, b, 0, H, .15, c, g); block((x0 + x1) / 2, (z0 + z1) / 2, H, x1 - x0 + .3, .18, z0 - z1 + .3, roof, 0, g); return g; };
      // the white café with the Aperol awning and three pictures on its street side
      cabin(485, 494.5, -231, -237.9, 2.85, '#e8e6de', '#3c3a36');
      rod([484.4, -231], [484.4, -238], 2.35, 2.75, 1, '#e6dcc2'); for (const z of [-232.2, -234.5, -236.8]) board(483.87, z, 2.55, 1.5, .3, 270, words('#e6dcc2', '#b0521e', ['APEROL']), 200);
      for (const z of [-232.4, -234.5, -236.6]) { rod([484.86, z - .75], [484.86, z + .75], .55, 2.15, .04, '#d9b54a'); rod([484.82, z - .6], [484.82, z + .6], .68, 2.02, .04, '#cfc1a4'); rod([484.8, z - .25], [484.8, z + .25], 1, 1.6, .04, '#8a5a34'); }
      for (const x of [486.6, 489.6, 492.6]) { rod([x - .75, -230.9], [x + .75, -230.9], .55, 2.25, .05, '#d9b54a'); rod([x - .62, -230.86], [x + .62, -230.86], .7, 2.1, .05, '#2b2620'); }
      block(488, -234, 3.02, .9, .55, .5, '#d6d6d0'); board(485.4, -235.6, 3.45, .8, .6, 270, words('#24386b', '#fff', ['lavazza']), 150);
      for (const z of [-232.3, -234.6, -236.9]) { post(483, z, 0, .72, .07, '#3a3c3e'); block(483, z, .72, .7, .04, .7, '#4a4c4e'); for (const d of [-.6, .6]) { block(483, z + d, .42, .45, .06, .45, '#eeeeea'); block(483, z + d * 1.32, .48, .45, .42, .05, '#eeeeea'); post(483, z + d, 0, .42, .06, '#cfcfca'); } addObstacle(483, z, .6, 'post'); }
      // the green ice-cream pavilion: white double door, blue round sign, the cone drawn in white
      const g = cabin(494.5, 502, -232.3, -238, 2.85, '#3f5a2a', '#22251f');
      for (const x of [494.6, 501.9]) post(x, -232.2, 0, 2.85, .14, '#eceae4', g);
      rod([496.3, -232.18], [498.6, -232.18], 0, 2.35, .06, '#eceae4', g); for (const [a, b] of [[496.42, 497.38], [497.52, 498.48]]) rod([a, -232.14], [b, -232.14], .12, 2.22, .05, '#33454c', g);
      board(498.1, -232.08, 1.55, .7, .7, 180, (q, W, H) => { q.fillStyle = '#8fc6e8'; q.beginPath(); q.arc(W / 2, H / 2, W / 2 - 2, 0, 7); q.fill(); words(null, '#1d4b6e', ['Bagetto'], .35)(q, W, H); }, 200);
      board(500.3, -232.15, 1.45, 1.2, 1.9, 180, (q, W, H) => { q.strokeStyle = '#f4f2ea'; q.lineWidth = 7; for (const [x, y] of [[.33, .3], [.67, .3], [.5, .16]]) { q.beginPath(); q.arc(W * x, H * y, W * .17, 0, 7); q.stroke(); } q.beginPath(); q.moveTo(W * .2, H * .4); q.lineTo(W * .5, H * .92); q.lineTo(W * .8, H * .4); q.closePath(); q.stroke(); }, 120);
      // the open terrace between the pavilions
      for (const x of [503, 506.5, 510]) for (const z of [-232, -236]) post(x, z, 0, 2.7, .1, '#26282a'); for (const z of [-232, -236]) rod([502.5, z], [510.3, z], 2.65, 2.82, .12, '#26282a'); for (let x = 503; x <= 510; x += .9) rod([x, -231.8], [x, -236.2], 2.8, 2.86, .08, '#33261c');
      rod([502.2, -236.8], [510.3, -236.8], 0, 2.6, .12, '#2c2e30');
      // the dark pavilions: a screen of wooden slats, black with three small white-framed windows, a glazed door
      cabin(510.3, 525, -230.6, -237, 2.9, '#1f2022', '#17181a');
      for (let y = .15; y < 2.7; y += .2) rod([510.3, -230.48], [513.5, -230.48], y, y + .13, .06, '#6b4c34');
      for (const x of [514.8, 516.8, 518.8]) { rod([x - .62, -230.5], [x + .62, -230.5], 1.75, 2.35, .06, '#e8e8e2'); rod([x - .53, -230.46], [x + .53, -230.46], 1.82, 2.28, .06, '#1c262c'); }
      rod([520.8, -230.5], [523.6, -230.5], 0, 2.4, .05, '#3a4a52'); for (const x of [520.8, 522.2, 523.6]) post(x, -230.45, 0, 2.45, .08, '#111213'); }
    // the trailers standing in the north bays on 2026-10-13
    { const trailer = (x, v, L, W, H, deg, body, side) => { const [X, Z] = P(x, v), a = (90 - deg) * Math.PI / 180; block(X, Z, .45, L, H, W, body, a); block(X, Z, .3, L + .05, .2, W + .05, '#2c2e30', a); const d = deg * Math.PI / 180, fx = Math.sin(d), fz = -Math.cos(d);
          for (const s of [-1, 1]) { block(X - fz * s * (W / 2 - .1), Z + fx * s * (W / 2 - .1), 0, .62, .62, .22, '#18191a', a); } rod([X + fx * L / 2, Z + fz * L / 2], [X + fx * (L / 2 + 1.1), Z + fz * (L / 2 + 1.1)], .45, .55, .1, '#8b8e90');
          for (let t = -L / 2 + .3; t <= L / 2 - .2; t += .7) addObstacle(X + fx * t, Z + fz * t, W / 2, 'post'); if (side) side(X, Z, fx, fz, W, H); };
      trailer(524.6, -5.6, 3, 2, 2.3, 174, '#a4602c', (X, Z) => { for (let y = .7; y < 2.7; y += .2) block(X, Z, y, 2.03, .04, 3.03, '#6e3c1c', .1); });
      trailer(531.8, -5.7, 3.4, 2.1, 2.3, 354, '#e9eae8', (X, Z) => { block(X, Z + 1.75, 2, 1.1, .5, .25, '#cfd2d2', -.1); board(X + .1, Z + 1.9, 1.4, 1.1, 1.1, 180, words('#6b2430', '#f0e8dc', ['SMOKIN’', 'MONKIES']), 100); });
      const monos = (x, v, c, deg) => trailer(x, v, 3.6, 2, 2.1, deg, c, (X, Z, fx, fz) => { for (const s of [-1, 1]) board(X - fz * s * 1.02, Z + fx * s * 1.02, 1.55, 3.3, 1.7, Math.atan2(-fz * s, -fx * s) * 180 / Math.PI, words(c, '#fff', ['LOS', 'MONOS', 'MEXICAN KITCHEN'], .55), 90); });
      monos(537.8, -5.5, '#e0661d', 20); monos(534.8, -9.6, '#e8b81a', 75); }
    // the grey cloth screen on wooden posts at the food court's entrance, the containers
    { const a = P(553.5, -9), b = P(557, -9.2); rod(a, b, .25, 1.35, .04, '#a9a69c'); for (const q of [a, b]) { post(...q, 0, 1.7, .14, '#8a6a44'); addObstacle(...q, .15, 'post'); } }
    for (const [x, v, c, w] of [[553.4, -4.1, '#2f5c38', 1.3], [554.9, -4.2, '#2f5c38', 1.3], [552.2, -3.5, '#dcae18', .65]]) { const [X, Z] = P(x, v); block(X, Z, .12, w, w > 1 ? 1.1 : .95, w > 1 ? 1.05 : .7, c, -.1); block(X, Z, w > 1 ? 1.22 : 1.07, w + .06, .1, w > 1 ? 1.1 : .75, w > 1 ? '#27492e' : '#c39a12', -.1); addObstacle(X, Z, w / 2, 'bin'); }
    // the camper behind the north barrier
    { const [X, Z] = [594.6, zr(594.6) - 10.9]; block(X, Z, .5, 2.3, 2.1, 5.2, '#e9e9e4', .1); block(X - .2, Z + 2.9, .5, 2.2, 1.5, 1.3, '#dfdfda', .1); block(X - .15, Z + 2.6, 2.3, 2.25, .55, 1.7, '#e9e9e4', .1); block(X - .22, Z + 3.57, 1.35, 1.9, .55, .04, '#2a3236', .1); block(X, Z, 1.6, 2.34, .5, 2.4, '#38444c', .1); for (const d of [-1.7, 2.6]) for (const s of [-1, 1]) block(X + s * 1.05 - d * .1, Z + d, 0, .25, .7, .7, '#17181a', .1); for (let d = -2.4; d <= 3.4; d += 1) addObstacle(X, Z + d, 1.1, 'post'); }
    // the red-white barriers, arms raised: north of the road and on the drive south
    for (const v of [-4.2, 4.4]) { const [x, z] = P(590.6, v); block(x, z, 0, .35, 1.15, .35, '#d8561f'); for (let y = 1.15; y < 4.9; y += .36) post(x, z, y, y + .36, .12, Math.round((y - 1.15) / .36) % 2 ? '#c4372a' : '#eeeae0'); addObstacle(x, z, .25, 'post'); }

    // the brown slat fence behind the pavement below the apartment house (seen on the panorama at 561,-210)
    for (let x = 550; x < 578; x += 2.5) { const a = P(x, 10.4), b = P(x + 2.45, 10.4); for (let y = .15; y < 1.75; y += .2) rod(a, b, y, y + .15, .04, '#4f3826'); post(...a, 0, 1.85, .1, '#3b2b1e'); addObstacle(...P(x + 1.2, 10.4), 1.2, 'fence'); }

    // the courtyard's bins behind the north bays: two big green containers and the small yellow and green ones beside them
    for (const x of [551.8, 553.4]) { block(x, -218.4, .12, 1.35, 1.05, 1.05, '#4c8f4a'); block(x, -218.4, 1.17, 1.4, .14, 1.1, '#5a9d56'); addObstacle(x, -218.4, .7, 'bin'); }
    for (const [x, c] of [[548.9, '#e0b41e'], [549.6, '#2c6b45'], [550.3, '#2c6b45']]) { block(x, -218.4, .05, .56, .95, .62, c); block(x, -218.4, 1, .6, .08, .7, c); addObstacle(x, -218.4, .34, 'bin'); }

    // the lane that leads north between the thickets, its crowd barrier, and the white banner behind them
    { const M = new T.MeshStandardMaterial({ map: photo.pebble, color: new T.Color(.9, .83, .7), roughness: 1, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), V = [], U = [], I = [];
      for (let i = 0; i <= 8; i++) for (const x of [573, 577.6]) { const z = zr(575) - 2.8 - i * 2; V.push(x, .009, z); U.push(x / 2, z / 2); } for (let i = 0; i < 8; i++) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
      const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(V, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(V.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); G.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); G.setIndex(I); scene.add(new T.Mesh(G, M)); }
    { const A = P(578, -5.5), B = P(579.4, -12.5); for (const y of [.25, 1.05]) rod(A, B, y, y + .05, .05, '#b9bcbe'); for (let t = 0; t <= 1; t += .04) post(...lerp(A, B, t), .25, 1.05, .025, '#b9bcbe'); for (let t = 0; t <= 1; t += .1) addObstacle(...lerp(A, B, t), .2, 'fence'); }
    for (const x of [562.3, 565.9]) post(x, zr(x) - 8.7, 0, 5.6, .12, '#8a8c8e'); board(564.1, zr(564) - 8.6, 4.7, 3.6, 1.5, 180, words('#eeeae4', '#b3332c', ['▼ ▼ ▼ ▼ ▼', '—————'], .5), 80);

    // ================= signs
    const pole = (x, z, h = 2.6) => { post(x, z, 0, h, .07, '#9a9d9e'); addObstacle(x, z, .08, 'post'); };
    const disabled = (g, W, H) => { g.fillStyle = '#1d4e9e'; g.fillRect(0, 0, W, H); g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.font = `700 ${H * .5}px Arial`; g.fillText('P', W * .12, H * .5); g.lineWidth = W * .06; g.beginPath(); g.arc(W * .62, H * .72, W * .17, .7, 5.4); g.stroke(); g.beginPath(); g.arc(W * .66, H * .36, W * .06, 0, 7); g.fill(); g.beginPath(); g.moveTo(W * .65, H * .45); g.lineTo(W * .65, H * .65); g.lineTo(W * .82, H * .65); g.lineTo(W * .9, H * .82); g.stroke(); };
    for (const [x, v, deg] of [[485, -8.1, 180], [589, -8.9, 180]]) { const [X, Z] = P(x, v); pole(X, Z); board(X, Z + .05, 2.35, .6, .6, deg, disabled); }
    { const roundSign = (g, W, H) => { g.fillStyle = '#c4271f'; g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 1, 0, 7); g.fill(); g.fillStyle = '#fff'; };
      const noEntry = (g, W, H) => { roundSign(g, W, H); g.fillRect(W * .2, H * .42, W * .6, H * .16); }, closed = (g, W, H) => { roundSign(g, W, H); g.beginPath(); g.arc(W / 2, H / 2, W * .37, 0, 7); g.fill(); };
      { const [X, Z] = P(551.6, -8.4); pole(X, Z, 2.3); board(X, Z + .05, 2.2, .6, .6, 180, noEntry); }
      pole(700.4, -201.8); board(700.45, -201.8, 2.45, .65, .65, 90, closed); board(700.45, -201.8, 1.95, .55, .28, 90, words('#f4f2ea', '#111', ['kivéve', 'célforgalom']), 260);
      pole(480.7, -246.5); board(480.65, -246.5, 2.55, .6, .6, 270, (g, W, H) => { closed(g, W, H); g.fillStyle = '#222'; g.fillRect(W * .25, H * .4, W * .36, H * .2); g.fillRect(W * .63, H * .44, W * .12, H * .16); }); board(480.65, -246.5, 1.95, .55, .55, 270, (g, W, H) => { g.fillStyle = '#1d4e9e'; g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 1, 0, 7); g.fill(); g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = W * .1; g.beginPath(); g.moveTo(W / 2, H * .82); g.lineTo(W / 2, H * .35); g.stroke(); g.beginPath(); g.moveTo(W / 2, H * .12); g.lineTo(W * .72, H * .42); g.lineTo(W * .28, H * .42); g.fill(); }); }
    // blue dead-end sign with its plate at the corner
    pole(477.3, -214.3); board(477.25, -214.3, 2.6, .6, .6, 270, (g, W, H) => { g.fillStyle = '#1d4e9e'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; g.fillRect(W * .44, H * .34, W * .12, H * .5); g.fillStyle = '#c4271f'; g.fillRect(W * .24, H * .18, W * .52, H * .16); }); board(477.25, -214.3, 2.05, .6, .4, 270, words('#f4f2ea', '#222', ['—————', '————']), 120);

  },
});
