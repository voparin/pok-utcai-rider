// Városfal utca (ways 1, 577, 186), read off the 360 photos of 2025-26: top-down and side views tied to the mapped line.
// s = metres along the way as mapped, v = metres to its right; on way 1 (east to west) v > 0 is north.
export default ({ on }) => {
  const W = 1, line = (...q) => q.flatMap(([s, v]) => on(W, s, v)), rect = (s0, s1, v0, v1) => line([s0, v0], [s1, v0], [s1, v1], [s0, v1]);
  const strip = (s0, s1, v0, v1) => { const a = [], b = []; for (let s = s0; ; s = Math.min(s1, s + 8)) { a.push(on(W, s, v0)); b.unshift(on(W, s, v1)); if (s >= s1) break; } return [...a, ...b].flat(); };
  const dir = (s, w = W) => { const [a, b] = on(w, s - 1, 0), [c, d] = on(w, s + 1, 0); return [(c - a) / Math.hypot(c - a, d - b), (d - b) / Math.hypot(c - a, d - b)]; };
  const deg = (s, w = W) => { const [x, z] = dir(s, w); return +(Math.atan2(x, z) * 180 / Math.PI).toFixed(1); };
  // the north pavement: the machine's line up to s 215 (parking strip in front of it), behind the kerb from there west, as on every photo
  const WALK = [446.8, 216.1, 439.89, 217.97, 436.67, 217.8, 422.92, 221.78, 418.25, 224.07, 411.63, 226.73, 404, 229.41, 391.37, 232.82, 376.66, 236.23, 366.41, 236.73, 357.63, 238.94, 339.4, 244, 275.1, 263, 267.82, 265.95, 255.1, 267.9];
  const north = []; for (let i = 0; i < WALK.length; i += 2) north.push(WALK[i], WALK[i + 1], 1.5);
  for (let s = 232; s <= 701; s += 9) north.push(...on(W, s, 4.65), 2); north.push(...on(W, 701, 4.65), 2);
  const quads = (w, s0, s1, v0, v1) => Array.from({ length: 5 }, (_, i) => { const a = s0 + (s1 - s0) * i / 5, b = s0 + (s1 - s0) * (i + 1) / 5; return [...on(w, a, v0), ...on(w, b, v0), ...on(w, b, v1), ...on(w, a, v1)]; }); // short pieces that follow a bend
  const gravel = [[-438.5, 179, -404.5, 179, -404.5, 186.5, -438.5, 186.5], ...quads(186, 27, 56, -5.8, -2.9), ...quads(186, 27, 61, 2.9, 7.5), [-340, 219.3, -321, 219.3, -321, 226, -340, 226],
    [...on(577, 68, 2.4), ...on(577, 96, 2.4), ...on(577, 96, 5), ...on(577, 68, 5)]];
  const posts = [78, 81, 84, 87, 90, 112, 115, 141, 144, 147, 150, 153, 162, 165, 168, 171, 174, 177, 180, 183, 186];
  const STAKED = [[445, -5], [462, -6], [486, -5.2], [522, -6.2], [540, -8.5], [573, -5], [604, -8.5], [622, -16.5], [634, -16.5], [672, -18.5], [676, -18.5], [687, -18.5], [702, -18.5]];
  return {
    roads: [
      [577, -305.1, 201.6, 5, -313.2, 210.8, 5, -317.2, 213.9, 5, -322.8, 215.2, 5, -328.9, 214.3, 5, -335.6, 212.1, 5, -346.9, 206.2, 5, -386.2, 181.8, 5, -397.96, 178.39, 5.8],
      [257, ...north],
    ],
    gutters: [strip(344, 700, 3.3, 3.65)],
    asphalt: [[-314, 209, -308, 202, -306, 195, -300, 193, -296, 200, -296, 212, -303, 216.5, -312, 217.5]], // the wide mouth where the street turns into Vízimolnár utca
    walks: [
      [2.2, 416.6, 224.5, 417.6, 215, 419, 207], // to the house north of the street, photos from 416,230
      [2, ...line([133, -3.3], [133, -12])], // to the brick house at number 2
      [2.4, ...line([203, -3.3], [203, -9.8])], // to the second porch house
      [6.2, ...line([98.9, -3.3], [98.9, -9.3])], [4.2, ...line([91.2, -3.3], [91.2, -8.2])], // the paved drive to the gate and the apron of the porch
      [2.2, 163, 301, 161.5, 305, 160, 311, 161, 322], // asphalt path into the field
      [1.7, ...[308, 318, 328, 338, 348, 358, 368, 379].flatMap(s => on(W, s, -4.45))], // the asphalt pavement behind the south kerb, from the path to the bend of the fence
    ],
    bays: gravel,
    clear: [[-424, 179.5, 1], [-416.4, 179.5, 1], [-431.7, 180.8, 1], [-426.5, 186.5, 1], [-419, 171.7, 1]], // the top-down views show bare ground where the machine set trunks among the parked cars
    lowclear: [[-329.5, 218, 2.5], [...on(W, 490, -6), 3], [...on(W, 495, -6), 3.5], ...STAKED.map(([s, v]) => [...on(W, s, v), 3])], // the sawn trunks and the staked young trees stand in the open
    area: [rect(200, 300, -3, 8.5), [-445, 166, -404, 166, -404, 188, -445, 188], [-343, 217.5, -318, 217.5, -318, 228, -343, 228], [...on(577, 68, 1), ...on(577, 96, 1), ...on(577, 96, 8), ...on(577, 68, 8)]],
    cars: [
      ...[210, 221.5, 228, 236, 253, 260, 275, 292].map(s => [...on(W, s, s < 218 ? 1.5 : 2.25), deg(s), 0]), // the row against the north kerb, the places taken on most days of 2025-26
      [...on(W, 196, -2.35), deg(196), 0], // the van opposite Vízimolnár utca (photos of one day)
      ...[[-436, 184], [-433, 184], [-428.5, 183.6], [-424, 183.3], [-419.5, 183.2], [-413.5, 183.4], [-409.5, 183.6], [-406, 183.8]].map(([x, z]) => [x, z, 354, 1]),
      ...[31, 36, 41, 49, 54].map(s => [...on(186, s, -4.3), deg(s, 186), 0]), // on the north verge (photo 401,182)
      [-325, 222.6, 12, 1], [-330.5, 223, 8, 1], [-336.5, 222.4, 6, 1],
      ...[72, 80, 88].map(s => [...on(577, s, 3.7), 238, 0]),
    ],
    // along the middle: not paint but repair patches, pale with a tarred edge, one dash after another (s 200-232, 380-500; none seen elsewhere)
    ground: [{ way: W, grate: [[714.5, -1.4], [714.5, -.4]], kerb: [[308, 380, -3.35]],
      patch: [[202, 204], [218.5, 222], [225, 231], [381.5, 386], [389, 393], [396, 403], [432.5, 436.5], [438.5, 442.5], [448, 451.5], [454.5, 456.5], [462, 468.5], [471.5, 478], [479, 482], [488, 490.5], [493, 495.5]].flatMap(q => [q, q]).map(([a, b]) => [a, b, -.17, .17, 1]) }],
    nolamps: [[-35.8, 277.3]], // the machine took the white tyre for a short lamp post
    fences: [['bars', 140, 312, 157, 312, 157, 323, 140, 323, 140, 312], ['greennet', 108.6, 316.5, 92, 316.5]],
    build({ T, own, height, put, box, tint, rng, addObstacle }) {
      const r = rng(577), turn = s => { const [x, z] = dir(s); return Math.atan2(-z, x); };
      const at = (s, v, g, c, y, a = turn(s)) => { const [x, z] = on(W, s, v); put(tint(g, c), x, z, a, y ?? height(x, z)); };
      // low wooden posts that keep cars off the south verge
      for (const s of posts) { at(s, -3.9, box(.13, .75, .13, 0, .36, 0), '#6b5540'); addObstacle(...on(W, s, -3.9), .08, 'post'); }
      // young trees, each between three stakes tied with boards
      for (const [s, v] of STAKED) { const [x, z] = on(W, s, v), y = height(x, z); for (let i = 0; i < 3; i++) { const a = i * 2.094 + .5, b = a + 2.094; put(tint(box(.065, 2.2, .065, 0, 1.1, 0), '#a5875f'), x + Math.cos(a) * .36, z + Math.sin(a) * .36, 0, y);
        const dx = (Math.cos(b) - Math.cos(a)) * .36, dz = (Math.sin(b) - Math.sin(a)) * .36; put(tint(box(Math.hypot(dx, dz), .065, .03, 0, 2.14, 0), '#95764f'), x + Math.cos(a) * .36 + dx / 2, z + Math.sin(a) * .36 + dz / 2, Math.atan2(-dz, dx), y); }
        put(tint(box(.045, 3.3, .045, 0, 1.65, 0), '#7a6e5c'), x, z, 0, y);
        for (let k = 0; k < 260; k++) { const h = 2.5 + r() * 1.6, w = (.7 - Math.abs(h - 3.3) * .45) * Math.sqrt(r()), a = r() * 6.283; put(tint(new T.CircleGeometry(.075, 5).rotateX(r() * 3).rotateY(r() * 6).translate(Math.cos(a) * w, h, Math.sin(a) * w).toNonIndexed(), ['#5f7d35', '#728c3c', '#4d6c2c'][k % 3]), x, z, 0, y); }
        addObstacle(x, z, .42, 'post'); }
      // sandy gravel where the cars stand beside the road (drawn over the parking ground)
      const sand = new T.MeshStandardMaterial({ color: '#8d8272', roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: T.DoubleSide });
      for (const p of gravel) { const q = [[p[0], p[1]], [p[2], p[3]], [p[4], p[5]], [p[6], p[7]]], P = [], I = [], n = 10, m = 4;
        for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const u = i / n, w = j / m, x = (q[0][0] * (1 - u) + q[1][0] * u) * (1 - w) + (q[3][0] * (1 - u) + q[2][0] * u) * w, z = (q[0][1] * (1 - u) + q[1][1] * u) * (1 - w) + (q[3][1] * (1 - u) + q[2][1] * u) * w; P.push(x, height(x, z) + .025, z); }
        for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; I.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(I); const M = new T.Mesh(g, sand); M.receiveShadow = true; own.add(M); }
      // brick porch houses with tiled roofs and glazed double doors in front of numbers on the south side
      const porch = (s0, s1, v) => { const s = (s0 + s1) / 2, L = s1 - s0, d = 2.4;
        at(s, v - d / 2, box(L, 2.55, d, 0, 1.27, 0), '#8c4a39'); for (const [e, c] of [[1, '#5d3a31'], [-1, '#6b453a']]) at(s, v - d / 2, box(L + .7, .09, d / 2 + .55, 0, 0, 0).rotateX(e * .3).translate(0, 2.92, e * (d / 4 + .2)), c); at(s, v - d / 2, box(L, .35, d * .5, 0, 2.72, 0), '#8c4a39'); at(s, v + .06, box(L + .3, .2, .1, 0, 2.62, 0), '#a2422f');
        for (const [a, w] of [[-L * .02, 1.9], [L * .27, 1.6]]) { at(s + a, v + .02, box(w, 2.15, .05, 0, 1.08, 0), '#2f3a3d'); for (const e of [-w / 2, 0, w / 2]) at(s + a + e, v + .06, box(.07, 2.15, .04, 0, 1.08, 0), '#b9bcb8'); at(s + a, v + .06, box(w, .07, .04, 0, 2.15, 0), '#b9bcb8'); }
        for (let t = s0; t <= s1; t += .5) addObstacle(...on(W, t, v - d / 2), 1, 'wall'); };
      porch(86.6, 93.8, -8.3); porch(199.4, 206.4, -10);
      // the garage gate beside the first porch: brick pillars and a barred gate
      for (const s of [95.3, 102.4]) { at(s, -9.3, box(.55, 2.3, .55, 0, 1.15, 0), '#8c4a39'); at(s, -9.3, box(.7, .12, .7, 0, 2.36, 0), '#6b453a'); addObstacle(...on(W, s, -9.3), .35, 'wall'); }
      for (let s = 95.7; s < 102; s += .16) at(s, -9.3, box(.025, 1.6, .025, 0, .88, 0), '#8f9593');
      for (const y of [.15, .95, 1.66]) at(98.85, -9.3, box(6.6, .05, .05, 0, y, 0), '#8f9593');
      // the fenced box of the gas or power cabinet in the field
      { const x = 149, z = 319; put(tint(box(1.5, 1.5, .7, 0, .75, 0), '#8fa0a6'), x, z, .05); put(tint(box(1.6, .1, .8, 0, 1.55, 0), '#73848a'), x, z, .05); addObstacle(x, z, .8, 'wall'); }
      // utility poles: three wooden ones and the concrete A-frame, with the wires between them
      const POLES = [[400, -10, 0], [450, -6.2, 0], [489, -6.5, 0], [518, -9, 1]];
      for (const [s, v, a] of POLES) { if (!a) at(s, v, box(.24, 8.6, .24, 0, 4.3, 0), '#5a4534'); else for (const e of [-1, 1]) at(s, v, box(.24, 9.2, .3, 0, 4.6, 0).rotateZ(e * .11).translate(e * 1.05, 0, 0), '#a7a49b');
        for (const e of a ? [-1.05, 1.05] : [0]) addObstacle(...on(W, s + e, v), .2, 'post'); }
      for (let i = 1; i < POLES.length; i++) { const [a, b] = on(W, POLES[i - 1][0], POLES[i - 1][1]), [c, d] = on(W, POLES[i][0], POLES[i][1]), L = Math.hypot(c - a, d - b); for (const y of [8.45, 8.1]) put(tint(box(L, .02, .02, 0, y, 0), '#2a2a2a'), (a + c) / 2, (b + d) / 2, Math.atan2(-(d - b), c - a), height((a + c) / 2, (b + d) / 2)); }
      // the heap of sawn trunks behind a wire fence on concrete posts
      for (let i = 0; i < 70; i++) { const k = i < 34 ? 0 : i < 56 ? 1 : 2, s = 490 + r() * 7 - k * .2, v = -7.6 - r() * (1.8 - k * .5), R = .16 + r() * .17, g = new T.CylinderGeometry(R, R * 1.05, .8 + r() * 1.1, 7).rotateZ(1.571).rotateY(r() * 3.1).rotateZ((r() - .5) * .3).translate(0, R + k * .45, 0).toNonIndexed(); at(s, v, g, ['#6a5a45', '#7d6c53', '#574a3a', '#8a7a62'][i % 4]); }
      for (let s = 489; s <= 498; s += 1) addObstacle(...on(W, s, -8.4), .9, 'wall');
      for (const s of [478, 482, 486, 490, 494, 498]) at(s, -6.8, box(.1, 1.35, .1, 0, .66, 0).rotateZ((r() - .5) * .14), '#8f8a80');
      for (const y of [.55, .95, 1.25]) at(488, -6.8, box(20, .012, .012, 0, y, 0), '#4a4a48');
      // half of a white-painted tractor tyre beside the north pavement (photos 44,281 and 35,284 west of the mapped zero)
      { const [a, b] = dir(520); put(tint(new T.TorusGeometry(.8, .22, 8, 20, Math.PI), '#d6d4cc'), -34.6, 276.9, Math.atan2(a, b)); addObstacle(-34.6, 276.9, .8, 'post'); }
      // the wheeled bin with a blue lid standing at the kerb by the tyre (26-05-20, seen from both ways)
      { const x = -32, z = on(W, 509, 3.9)[1], a = turn(509); put(tint(box(.58, .92, .68, 0, .54, 0), '#23262a'), x, z, a); put(tint(box(.62, .09, .73, 0, 1.04, 0), '#2a6fb4'), x, z, a); for (const e of [-.26, .26]) put(tint(box(.07, .2, .2, e, .1, -.28), '#111111'), x, z, a); addObstacle(x, z, .4, 'post'); }
      // loose concrete slabs on the bare ground and three concrete troughs
      for (const [s, v, w, d] of [[447, -4.9, 2.6, 1.4], [450.5, -5.2, 2.2, 1.5], [454, -4.7, 2.8, 1.3], [458, -5.4, 2.4, 1.6], [461.5, -4.8, 2.2, 1.3], [452, -6.8, 2, 1.2]]) at(s, v, box(w, .05, d, 0, .025, 0), '#a39f94', undefined, turn(s) + (r() - .5) * .3);
      for (const s of [447.6, 449.2, 450.8]) { at(s, -7.6, box(1.4, .45, .6, 0, .22, 0), '#9b978d'); at(s, -7.6, box(1.2, .04, .42, 0, .46, 0), '#4d4638'); }
    },
  };
};
