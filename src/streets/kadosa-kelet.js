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
// parked where the newest panoramas show them, noses to the pavilions or the hedge
const SOUTH = [489, 492.5, 499, 502, 505.5, 510, 512.5, 518, 521.5, 533, 536.5, 546.5, 551, 568, 573, 577.5, 580.5, 599, 602, 605.5];
const NORTH = [488.3, 492.5, 497, 500.8, 504.5, 507.5, 512, 516, 520.5];

export default () => ({
  // way 515: a mapped footway that runs through the parking bays; on the photos there is no walk there, the walk is behind the bays
  roads: [[372, ...LINE.flatMap(p => [...p, 5.6])], [515, 597, -208, 0, 597, -202, 0, 562, -205, 0]],
  pavers: [strip(484, 545.5, -7.8, -2.8), strip(552, 578, -7.8, -2.8), strip(484.5, 588, 2.8, 7.8)],
  // the two marked disabled bays of the north side beyond x 579 are asphalt; the mouth of the barrier lane to the south
  asphalt: [strip(579, 590, -7.2, -2.8), strip(591.2, 596, 2.8, 9), strip(591.2, 596, -7, -2.8)],
  // the crushed-stone verges where cars stand, from the barriers to the bank
  bays: [strip(596, 663, -6.6, -2.8), strip(663, 700, -6.4, -2.8), strip(596, 635, 2.8, 8.5), [...row(635, 690, 2.8), 690, +(wz(690) - .2).toFixed(2), 635, +(wz(635) - .2).toFixed(2)]],
  walks: [[1.4, ...row(484.5, 588, 8.6)], [3, 622.8, +zr(622.8).toFixed(2), 623.5, -195.8], [5, 471, -181.6, 496, -181.3]],
  area: [strip(483, 590, -8.2, -2.8), strip(483, 590, 2.8, 8.2), strip(590, 701, -7, -2.8), strip(590, 701, 2.8, 14)],
  cars: [...SOUTH.map(x => [...P(x, 5.35), 354, 1]), ...NORTH.map(x => [...P(x, -5.35), 354, 1]),
    // on the verges: the white van at the gate, the cars below the yellow house and by the toilets
    [...P(619, 5.6), 340, 1], [...P(641.5, 5.3), 300, 1], [...P(681, 5.4), 354, 1], [...P(687.5, 5.4), 340, 1], [...P(685, -4.6), 84, 0], [...P(622, -4.5), 84, 0]],
  nopart: [265940290], // the promenade's data has the yellow house too, as a plain white one: this file draws it instead (its solid footprint stays)
  footprints: [
    [481.6, -283, 484.6, -283.4, 485, -277.4, 482, -277], // the fruit stall
  ],
  ownhouses: [221, 386, 393, 480, 481, 483],
  // the machine planted trees and shrubs in the parking bays, in the car park behind the hedge of Nánási út and in the pavilions: none of it is on the photos
  clear: [[478.5, -210.5, 3], [486.5, -210.5, 3.5], [506.5, -210.5, 3.5], [503, -212, 4], [504.5, -225.5, 3], [519.5, -224.5, 3], [484.5, -190.5, 5], [487.5, -233.5, 3], [478.2, -236.8, 2], [479.5, -231.5, 3], [495.5, -233.5, 3],
    [482, -146, 6], [482, -156, 6], [482, -166, 6], [482, -174, 4.5], [486, -181, 4], [481, -138, 5], [487, -150, 4], [487, -162, 4],
    ...[500, 512, 524, 536, 548, 560, 572, 584].flatMap(x => [[...P(x, -5.3), 3.2], [...P(x, 5.3), 3.2]])],
  plants: [
    // the food court: two ivy-clad poplars at the corner, the trunks between the pavilions, the bare spruce
    ['poplar', 482, -228.8, .7, [1.3, 12, .5]], ['poplar', 486, -228.4, .75, [1.4, 13.5, 1]], ['broad', 493.5, -229, .7, [3.6, 10, 3.2]], ['broad', 509, -227.6, .8, [3.8, 12, 3.4]], ['broad', 515.5, -227.8, .8, [3.6, 12.5, 3.6]],
    ['spruce', 525, -230, 1, [1.6, 13, 2]], ['broad', 542.5, -225.5, .8, [3.8, 11, 3]], ['broad', ...P(545.5, -6), .25, [1.3, 3.8, 1.6]],
    // the thick wood behind the north bays
    ...[[554, -13, 18, 'poplar'], [559, -10, 17, 'poplar'], [564, -12, 16, 'broad'], [569, -10.5, 18, 'poplar'], [574, -13, 12, 'broad'], [581, -10, 10, 'broad'], [587, -13, 18, 'poplar'], [598, -10, 9, 'broad'], [603, -9.5, 14, 'broad'],
      [608, -10.5, 18, 'poplar'], [614, -9, 12, 'plane'], [620, -10.5, 17, 'poplar'], [626, -9, 12, 'broad'], [632, -10.5, 18, 'poplar'], [638, -9, 11, 'plane'], [644, -10, 15, 'broad'], [650, -8.5, 15, 'poplar'], [657, -9.5, 9, 'broad'],
    ].map(([x, v, h, k]) => [k, ...P(x, v), 1, [k === 'poplar' ? 2.2 : 4, h, k === 'poplar' ? 1.5 : 2.6]]),
    ['plane', 669, -209.4, 1, [5, 17, 4.5]], ['plane', 674, -209, .9, [4.5, 15, 4.5]], ['plane', 687.4, -207, 1.1, [5.5, 18, 5]], ['spruce', 681.5, -212, .7, [1.8, 8, .8]], ['broad', 663, -212, .7, [3.5, 8, 1.5]], ['broad', 701, -206, .9, [4.5, 11, 2.5]],
    // south: the screen of trees and shrubs between the bays' pavement and the apartment house
    ...[[492, 11, 7, 'broad'], [499, 11.5, 8, 'broad'], [506, 11, 7.5, 'broad'], [513, 12, 9, 'broad'], [521, 11, 6, 'broad'], [529, 11.5, 6.5, 'broad'], [537, 12, 7, 'broad'], [552, 11.5, 6, 'broad'],
      [559, 11.5, 8, 'broad'], [566, 12, 8.5, 'broad'], [573, 11.5, 8, 'broad'], [580, 12, 9, 'broad']].map(([x, v, h, k]) => [k, ...P(x, v), .7, [2.9, h, 1.4]]),
    ['spruce', ...P(585.5, 12), 1, [2.6, 11.5, 1]], ['spruce', ...P(599, 11.5), 1, [2.2, 10, 1]], ['broad', ...P(593, 9.8), .5, [1.9, 5.5, 1.8]], ['broad', ...P(609, 10), .9, [4, 10, 3]], ['broad', ...P(615, 10.5), .9, [4, 11, 2.5]],
    ['willow', 628, -192.6, .9, [3.6, 9, 2]], ['broad', 692.5, -186.5, .9, [4.5, 11, 1.5]], ['broad', 698, -190, .7, [3.5, 8, 1]],
    // Nánási út: the two bare-crowned trees behind the hedge and the big ones over the corner house
    ['broad', 480.5, -163, .6, [3.6, 6.5, 2]], ['broad', 481, -151, .7, [3.6, 7, 2]], ['broad', 478.6, -190.5, .9, [3.8, 10, 2.6]], ['broad', 478.2, -205.5, .5, [1.8, 5, 1.6]],
  ],
  hedges: [[1.3, ...row(486, 556, 9.9)]],
  clipped: [[1.3, 475.9, -141, 475.9, -177.5], [1.2, 480.3, -263, 480.6, -276], [1.2, 480.8, -289.5, 481, -296]],
  nolamps: [[479, -252.2], [478.7, -245.4], [476.4, -239.3], [477.5, -227.4], [480.5, -311.9], [468.5, -193.9]],
  lamps: [[543.5, -205.6, 9, 180], [573, -202.6, 9, 180], [591.4, -203.2, 9, 180], [636, -195.8, 9, 180], [665.5, -193.6, 9, 180], [695.5, -190.8, 9, 180]],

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

    // the two mobile toilets and the bin on the north verge
    for (const [x, c] of [[689.3, '#5e8f5c'], [690.6, '#a2323e']]) { block(x, -207.4, 0, 1.15, 2.25, 1.15, '#c9ccc8', .08); block(x, -206.8, .1, .9, 2.05, .04, c, .08); block(x, -207.4, 2.25, 1.2, .1, 1.2, '#e2e4e0', .08); addObstacle(x, -207.4, .65, 'post'); }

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

    // ================= the corner house of Nánási út 41–43: the north half pink plaster with a half-hipped gable to the street, the south half bare brick with its gable to the south
    { const g = height(487, -196), V = (x, y, z) => [x, g + y, z];
      const PK = '#cbb2a2', BR = '#a98a68', TL = '#7c4434';
      // north half: walls 4.7 m, ridge east–west at 8.9 m
      const a = [480.8, -203.7], b = [494.7, -202.6], c = [494.1, -195.6], d = [480.6, -195.7];
      for (const [p, q] of [[a, b], [b, c], [d, a]]) rod(p, q, 0, 4.7, .25, PK, g);
      // the street gable with its big four-light window, the sides of the hood tiled
      face([V(480.75, 4.7, -203.2), V(480.75, 7.6, -201.6), V(480.75, 7.6, -198), V(480.75, 4.7, -196.3)], PK); tri(V(480.75, 7.6, -201.6), V(480.75, 8.9, -199.8), V(480.75, 7.6, -198), '#6a4a38');
      for (const [z0, z1, z2] of [[-203.9, -201.9, -200], [-195.6, -197.7, -199.6]]) { face([V(480.3, 4.55, z0), V(480.3, 7.75, z1), V(482.2, 8.9, z2), V(494.5, 8.9, z2)], TL); face([V(480.3, 4.55, z0), V(482.2, 8.9, z2), V(494.5, 8.9, z2), V(494.5, 4.55, z0)], TL);
        rod([480.33, z0], [480.33, z0 + .01], 4.5, 4.6, .1, '#5a3a2c', g); }
      face([V(480.3, 7.75, -201.9), V(480.3, 9.05, -199.8), V(481.6, 9.05, -199.8), V(482.2, 8.9, -200)], '#6e3c2e'); face([V(480.3, 7.75, -197.7), V(480.3, 9.05, -199.8), V(481.6, 9.05, -199.8), V(482.2, 8.9, -199.6)], '#6e3c2e');
      tri(V(494.7, 4.7, -202.6), V(494.4, 8.85, -199.4), V(494.1, 4.7, -195.6), PK);
      const west = (z0, z1, y0, y1, o, col) => rod([480.7 - o, z0], [480.7 - o, z1], y0, y1, .05, col, g);
      west(-201.55, -198.65, 5, 7.3, .06, '#c9bfae'); for (const [z0, z1] of [[-201.45, -200.85], [-200.73, -200.13], [-200.01, -199.41], [-199.29, -198.75]]) west(z0, z1, 5.12, 7.18, .1, '#2a3336');
      west(-200.3, -199.1, 1.1, 2.75, .06, '#d6d0c0'); west(-200.2, -199.2, 1.2, 2.65, .1, '#2a3336'); west(-199.72, -199.68, 1.2, 2.65, .12, '#d6d0c0'); west(-202.7, -201.7, 0, 2.2, .1, '#5a3c2a'); post(480.55, -203.3, 0, 4.6, .1, '#8d8a80', g);
      // south half: brick, gable to the south with its ridge north–south, the long slope to the east
      const e = [479.8, -188], f = [493.4, -187], h = [494, -195.6], i = [480.5, -195.7];
      rod(e, f, 0, 3.8, .3, BR, g); rod(e, i, 0, 5.6, .3, BR, g); rod(f, h, 0, 3.8, .3, BR, g);
      tri(V(479.8, 3.8, -187.95), V(484.2, 8.4, -187.65), V(493.4, 3.8, -187), BR); face([V(479.8, 3.8, -187.95), V(479.8, 5.6, -187.95), V(484.2, 8.4, -187.65), V(484.2, 3.8, -187.65)], BR);
      face([V(479.4, 5.5, -187.6), V(484.2, 8.55, -187.3), V(485, 8.55, -196), V(480.2, 5.5, -196)], '#5d4438'); face([V(484.2, 8.55, -187.3), V(493.9, 3.75, -186.6), V(494.4, 3.75, -196), V(485, 8.55, -196)], '#5d4438');
      tri(V(480.5, 5.6, -195.7), V(485, 8.4, -195.7), V(494, 3.8, -195.6), BR);
      for (const [x, y0, y1, w] of [[487.8, 1.2, 2.2, .8], [483.6, 5.2, 5.75, .18], [484.3, 5.2, 5.75, .18]]) rod([x - w / 2, -187.45 + (x - 484) * .07], [x + w / 2, -187.45 + (x - 484) * .07], y0, y1, .08, '#2b251f', g);
      block(482.2, -189.2, 6.4, .5, 2.3, .5, '#7d6350', 0, g); }
    // its white bar fence with green frame and the lattice gate, along the pavement
    { const run2 = [[476.3, -209.3], [476.9, -199.2]]; for (const y of [.12, 1.55]) rod(...run2, y, y + .06, .05, '#3f6a4c'); for (let t = .03; t < 1; t += .055) post(...lerp(...run2, t), .12, 1.6, .045, '#dcdcd4'); for (const t of [0, 1]) post(...lerp(...run2, t), 0, 1.7, .08, '#3f6a4c');
      rod([476.9, -199.2], [477, -197.6], .1, 1.75, .04, '#7d8a7c'); post(477, -197.6, 0, 1.8, .08, '#3f6a4c'); for (let t = 0; t <= 1; t += .07) addObstacle(...lerp([476.3, -209.3], [477, -197.6], t), .2, 'fence');
      board(476.33, -206.5, 1.35, .45, .3, 270, words('#ece9dc', '#222', ['Kadosa u.']), 300); }

    // ================= Római WellnessOtthon II: the named beam over the drive, the brown gatehouse, the red barriers
    { const G = '#6b4f3c';
      for (const z of [-187.2, -172.4]) { post(496, z, 0, 4.4, .6, G); addObstacle(496, z, .4, 'post'); }
      rod([496, -188], [496, -171.6], 4.35, 5.4, .5, '#4a3a30'); board(495.7, -180, 4.87, 10.5, .8, 270, words(null, '#f0ede4', ['Római WellnessOtthon II.'], .55), 90);
      rod([496.3, -175.4], [496.3, -166], 0, 3.3, .5, '#8a6448'); rod([496.3, -175.4], [496.3, -166], 3.3, 3.45, .8, '#5d4a3c');
      // two barrier posts on the island, the arms raised so that the drive stays open
      for (const [x, z] of [[480.6, -181.4], [485.5, -181.4]]) { block(x, z, 0, .35, 1.1, .35, '#d8561f'); post(x, z, 1.1, 4.1, .1, '#e8e4da'); for (let y = 1.5; y < 4; y += .7) post(x, z, y, y + .3, .11, '#c4372a'); addObstacle(x, z, .25, 'post'); }
      for (const [a, b] of [[[482, -186.6], [492, -186.3]], [[482, -176.6], [492, -176.3]]]) { for (const y of [.55, 1]) rod(a, b, y, y + .05, .05, '#d5d8d6'); for (let t = 0; t <= 1.01; t += .2) { const q = lerp(a, b, t); post(...q, 0, 1.05, .06, '#d5d8d6'); } for (let t = 0; t <= 1; t += .07) addObstacle(...lerp(a, b, t), .25, 'fence'); }
      block(476.4, -186.3, 0, .35, 1.05, .3, '#5c5f50'); addObstacle(476.4, -186.3, .2, 'post'); }
    for (const z of [-179.2, -180.3]) { block(475.4, z, 0, .7, 1.05, .6, '#232527'); block(475.4, z, 1.05, .75, .1, .65, '#2b5ea8'); addObstacle(475.4, z, .4, 'bin'); }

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

    // ================= signs
    const pole = (x, z, h = 2.6) => { post(x, z, 0, h, .07, '#9a9d9e'); addObstacle(x, z, .08, 'post'); };
    const disabled = (g, W, H) => { g.fillStyle = '#1d4e9e'; g.fillRect(0, 0, W, H); g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.font = `700 ${H * .5}px Arial`; g.fillText('P', W * .12, H * .5); g.lineWidth = W * .06; g.beginPath(); g.arc(W * .62, H * .72, W * .17, .7, 5.4); g.stroke(); g.beginPath(); g.arc(W * .66, H * .36, W * .06, 0, 7); g.fill(); g.beginPath(); g.moveTo(W * .65, H * .45); g.lineTo(W * .65, H * .65); g.lineTo(W * .82, H * .65); g.lineTo(W * .9, H * .82); g.stroke(); };
    for (const [x, v, deg] of [[485, -8.1, 180], [584.5, -7.6, 180]]) { const [X, Z] = P(x, v); pole(X, Z); board(X, Z + .05, 2.35, .6, .6, deg, disabled); }
    { const roundSign = (g, W, H) => { g.fillStyle = '#c4271f'; g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 1, 0, 7); g.fill(); g.fillStyle = '#fff'; };
      const noEntry = (g, W, H) => { roundSign(g, W, H); g.fillRect(W * .2, H * .42, W * .6, H * .16); }, closed = (g, W, H) => { roundSign(g, W, H); g.beginPath(); g.arc(W / 2, H / 2, W * .37, 0, 7); g.fill(); };
      { const [X, Z] = P(551.6, -8.4); pole(X, Z, 2.3); board(X, Z + .05, 2.2, .6, .6, 180, noEntry); }
      pole(700.4, -201.8); board(700.45, -201.8, 2.45, .65, .65, 90, closed); board(700.45, -201.8, 1.95, .55, .28, 90, words('#f4f2ea', '#111', ['kivéve', 'célforgalom']), 260);
      pole(477.6, -244.2); board(477.55, -244.2, 2.55, .6, .6, 270, (g, W, H) => { closed(g, W, H); g.fillStyle = '#222'; g.fillRect(W * .25, H * .4, W * .36, H * .2); g.fillRect(W * .63, H * .44, W * .12, H * .16); }); board(477.55, -244.2, 1.95, .55, .55, 270, (g, W, H) => { g.fillStyle = '#1d4e9e'; g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 1, 0, 7); g.fill(); g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = W * .1; g.beginPath(); g.moveTo(W / 2, H * .82); g.lineTo(W / 2, H * .35); g.stroke(); g.beginPath(); g.moveTo(W / 2, H * .12); g.lineTo(W * .72, H * .42); g.lineTo(W * .28, H * .42); g.fill(); }); }
    // blue dead-end sign with its plate at the corner
    pole(477.3, -214.3); board(477.25, -214.3, 2.6, .6, .6, 270, (g, W, H) => { g.fillStyle = '#1d4e9e'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; g.fillRect(W * .44, H * .34, W * .12, H * .5); g.fillStyle = '#c4271f'; g.fillRect(W * .24, H * .18, W * .52, H * .16); }); board(477.25, -214.3, 2.05, .6, .4, 270, words('#f4f2ea', '#222', ['—————', '————']), 120);

    // ================= the corner furniture of Nánási út north of Kadosa utca
    const stand = (x0, z0, x1, z1, n = 5) => { for (let i = 0; i < n; i++) { const q = lerp([x0, z0], [x1, z1], i / (n - 1)); for (const d of [-.18, .18]) post(q[0] + d, q[1], 0, .65, .04, '#c4c8c8'); block(q[0], q[1], .62, .4, .04, .04, '#c4c8c8'); addObstacle(...q, .25, 'post'); } };
    stand(478.3, -224.4, 481.6, -224.8); stand(478.6, -241.6, 482.2, -241.4);
    // cash machine, the green information board
    block(479.2, -230.2, 0, .75, 1.7, .6, '#d9b12a'); block(478.82, -230.2, .9, .04, .55, .45, '#27343c'); board(478.8, -230.2, 1.92, .6, .35, 270, words('#e8c21e', '#14365c', ['ATM']), 220); addObstacle(479.2, -230.2, .45, 'post');
    for (const z of [-228.3, -227.2]) post(479.6, z, 0, 2, .08, '#2f4a32'); board(479.55, -227.75, 1.45, 1.3, 1.05, 270, (g, W, H) => { g.fillStyle = '#1f2a20'; g.fillRect(0, 0, W, H); g.fillStyle = '#9ec43a'; g.fillRect(6, 6, W - 12, H - 12); g.fillStyle = '#eef0e4'; for (let i = 0; i < 4; i++) g.fillRect(W * .55, H * (.14 + i * .2), W * .36, H * .15); g.fillRect(W * .1, H * .2, W * .36, H * .66); });
    // the green bench and the green-and-yellow telephone booth
    block(479, -246.4, .42, .45, .06, 1.9, '#3f8a46'); block(479.25, -246.4, .62, .06, .25, 1.9, '#3f8a46'); for (const d of [-.8, .8]) post(479, -246.4 + d, 0, .42, .1, '#5a5c58'); addObstacle(479, -246.4, .55, 'bench');
    { const x = 479.4, z = -243.6; for (const a of [-.45, .45]) for (const b of [-.45, .45]) post(x + a, z + b, 0, 2.35, .1, '#24503a'); block(x, z, 0, 1, .12, 1, '#24503a'); block(x, z, 2.2, 1.1, .3, 1.1, '#24503a'); block(x, z, 2.5, .8, .18, .8, '#d9b92a'); for (const [dx, dz, w, d] of [[0, -.45, .82, .03], [0, .45, .82, .03], [.45, 0, .03, .82]]) { block(x + dx, z + dz, .12, w, .55, d, '#d9b92a'); block(x + dx, z + dz, .7, w, 1.45, d, '#6f8f92'); } addObstacle(x, z, .65, 'post'); }
    // the tall black sign of the courtyard with its name plates (only one name could be read)
    post(481.2, -258.2, 0, 4.6, .14, '#202224'); post(481.2, -256.9, 0, 4.6, .14, '#202224'); block(481.2, -257.55, .9, .16, 3.7, 1.25, '#26282a'); addObstacle(481.2, -257.55, .75, 'post');
    ['', '', '', '', 'VIRÁG', ''].forEach((s, i) => board(481.1, -257.55, 4.2 - i * .52, 1.1, .4, 270, words(['#4f9a3c', '#e8e6de', '#e8c21e', '#e8e6de', '#e3c9d2', '#e8e6de'][i], '#3a1f24', [s || ' ']), 120));
    // the raised red-white barrier of the side road
    block(486.6, -248.2, 0, .3, 1.05, .3, '#c4372a'); rod([486.6, -248.4], [486.6, -253.6], 3.5, 3.62, .09, '#e8e4da'); for (let z = -248.6; z > -253.4; z -= 1) rod([486.62, z], [486.62, z - .45], 3.49, 3.63, .1, '#c4372a'); post(486.6, -248.3, 1.05, 3.6, .1, '#c4372a'); addObstacle(486.6, -248.2, .2, 'post');
    // the fruit stall "Dióbél" with its striped awning and chalk boards
    { const g = height(483, -280); for (const [a, b] of [[[484.7, -283.3], [485, -277.4]], [[481.8, -283], [484.7, -283.3]], [[482, -277], [485, -277.4]]]) rod(a, b, 0, 2.6, .12, '#1d1c1a', g); block(483.2, -280.2, 2.6, 3.5, .2, 6.6, '#232220', .05, g);
      for (let z = -283; z < -277.2; z += .6) { rod([481.2, z], [481.2, z + .3], 2.2, 2.45, .5, '#e8e4da', g); rod([481.2, z + .3], [481.2, z + .6], 2.2, 2.45, .5, '#b8382e', g); }
      for (const z of [-282, -280.6, -279.2, -277.8]) { block(482.4, z, 0, .9, .8, 1.1, '#6a4a2e', 0, g); block(482.4, z, .8, .8, .18, 1, ['#b8382e', '#c99a2e', '#4a7a32', '#8a5a2c'][Math.round(-z * 10 / 14) % 4], 0, g); addObstacle(482.4, z, .55, 'post'); }
      board(480.9, -283.4, .75, .8, 1, 270, words('#181816', '#f0e8d0', ['Dióbél', 'EXTRA']), 120); board(481.1, -276.6, 1.3, .9, .65, 270, words('#181816', '#f0e8d0', ['Dióbél', '3598'], .5), 140); }
    // the two advertising boards on posts
    for (const [z0, z1, bg, fg, s] of [[-304, -301.2, '#eef0f2', '#1b4f8c', ['KAJAK-KENU', 'KÖLCSÖNZŐ']], [-300.4, -297, '#e07a34', '#fff', ['Önkiszolgáló', 'kutyamosó', 'és mosoda']]]) { for (const z of [z0 + .2, z1 - .2]) { post(486, z, 0, 2.9, .1, '#4a4c4e'); addObstacle(486, z, .1, 'post'); } board(485.9, (z0 + z1) / 2, 2.25, z1 - z0, 1.3, 270, words(bg, fg, s, .5), 100); }
    board(485.9, -302.6, 1.15, 2.2, .7, 270, words('#123a24', '#9fd25a', ['SPORT- ÉS KALANDTÁBOR']), 100);
    // the long printed hoarding of the café at its car park
    rod([485.1, -326], [485.1, -311], 0, 2.9, .12, '#b9a67e'); for (const [z, c] of [[-324.5, '#e6e2d6'], [-321, '#d8c25a'], [-317.5, '#e6e2d6'], [-314, '#d8c25a']]) rod([485.01, z - 1.4], [485.01, z + 1.4], .15, 1.95, .04, c);
    board(484.98, -318.5, 2.45, 14.8, .8, 270, words('#a7c23a', '#fff', ['Cziniel   •   TORTÁK   •   Állandó BRUNCH kínálat   •   SÓS & ÉDES sütik   •   P → Parkoló'], .5), 90);
    for (let z = -326; z <= -311; z += .8) addObstacle(485.1, z, .4, 'fence');

    // ================= the confectioner's house (map building 393): low grey house under a brown tiled hip roof with a flat dormer band to the street
    { const p = [[492.2, -323.8], [492.6, -334.3], [492.9, -340.4], [494.5, -340.3], [494.9, -348.7], [505.9, -348.2], [505.5, -338.8], [506.8, -338.7], [506.1, -323.2]], g = height(499, -336), W = '#cfcdc6', TL = '#6e4232';
      for (let i = 0; i < p.length; i++) rod(p[i], p[(i + 1) % p.length], 0, 3.6, .25, W, g);
      const V = (x, y, z) => [x, g + y, z], e = [[491.7, -323.4], [492.4, -348.9], [507, -348.4], [506.6, -322.8]], r0 = V(499.5, 6.7, -330), r1 = V(499.8, 6.7, -342);
      face([V(e[0][0], 3.5, e[0][1]), r0, r1, V(e[1][0], 3.5, e[1][1])], TL); face([V(e[3][0], 3.5, e[3][1]), r0, r1, V(e[2][0], 3.5, e[2][1])], TL); tri(V(e[0][0], 3.5, e[0][1]), V(e[3][0], 3.5, e[3][1]), r0, TL); tri(V(e[1][0], 3.5, e[1][1]), V(e[2][0], 3.5, e[2][1]), r1, TL);
      block(495, -333.5, 4, 3.4, 1.9, 9, '#8e8f92', .03, g); block(495, -333.5, 5.9, 3.7, .12, 9.3, '#54565a', .03, g); for (const z of [-336.5, -333.5, -330.5]) { rod([493.22, z - .9], [493.28, z + .9], 4.5, 5.55, .05, '#e8e8e4', g); rod([493.18, z - .8], [493.24, z + .8], 4.58, 5.47, .05, '#3c4a52', g); }
      const zf = x => -323.8 - (x - 492.2) * 10.5 / .4; // the street wall runs from (492.2,-323.8) to (492.9,-340.4)
      for (const [z, w, h] of [[-326, 1.1, 2.5], [-329.6, 2.4, 2.6], [-332.8, 2.4, 2.6], [-336, 2.4, 2.6], [-339, 1.6, 2.6]]) { const x = 492.2 + (-323.8 - z) * .042 - .16; rod([x, z - w / 2], [x, z + w / 2], .1, h, .05, '#26282a', g); rod([x - .03, z - w / 2 + .12], [x - .03, z + w / 2 - .12], .22, h - .12, .05, '#3f5058', g); }
      board(492.0, -341, 3.1, 1.6, .7, 270, words('#1c1c1e', '#f0ede4', ['Cziniel']), 140);
      for (const [x, z] of [[488, -340], [488, -343.4], [488, -346.8], [490.3, -345]]) { post(x, z, 0, 2.3, .07, '#dcdcd6', g); put(tint(new T.ConeGeometry(1.45, .5, 8).translate(0, .25, 0).toNonIndexed(), '#eeeae0'), x, z, 0, g + 2.15); post(x, z, 0, .72, .5, '#4a4644', g); addObstacle(x, z, .5, 'post'); } }

    // ================= overhead: the wooden poles with their wires and the strings of lime-green lamp shades
    const wire = (a, b, sag, lamps) => { const n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 1.2)); let q = null; for (let i = 0; i <= n; i++) { const t = i / n, p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t];
          if (q) face([q, p, [p[0], p[1] + .025, p[2]], [q[0], q[1] + .025, q[2]]], '#2a2b2c');
          if (lamps && i && i < n) put(tint(new T.CylinderGeometry(.11, .24, .24, 8).toNonIndexed(), '#a9d63a'), p[0], p[2], 0, p[1] - .2); q = p; } };
    for (const [x, z, h] of [[476.9, -231.2, 8], [478.6, -259.5, 7.5], [480.4, -300.5, 7.5]]) { put(tint(new T.CylinderGeometry(.11, .15, h, 8).translate(0, h / 2, 0).toNonIndexed(), '#8a7458'), x, z, 0, height(x, z)); addObstacle(x, z, .17, 'post'); }
    { const x = 479.3, z = -285.6, a = [x, height(x, z) + 7, z - 1.6], b = [x, height(x, z), z + .6]; face([a, b, [b[0] + .2, b[1], b[2]], [a[0] + .2, a[1], a[2]]], '#7c6648'); addObstacle(x, z + .6, .15, 'post'); } // the strut leaning on the pole
    const Y = (x, z, y) => [x, height(x, z) + y, z];
    wire(Y(476.9, -231.2, 5), Y(481.2, -257.5, 4.7), .5, 1); wire(Y(481.2, -257.5, 4.7), Y(478.6, -282, 4.9), .5, 1); wire(Y(476.9, -231.2, 4.9), Y(486.6, -252.5, 4.4), .5, 1);
    for (const [a, b] of [[[476.9, -231.2], [478.6, -259.5]], [[478.6, -259.5], [480.4, -300.5]], [[476.9, -231.2], [477.2, -211.1]]]) for (const [dy, dx] of [[0, -.3], [0, .3], [.7, 0]]) wire(Y(a[0] + dx, a[1], 6.7 + dy), Y(b[0] + dx, b[1], 6.7 + dy), .3, 0);
  },
});
