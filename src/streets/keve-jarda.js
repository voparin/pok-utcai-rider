// The walk on the east side of Vitorla utca and Keve utca (way 317), s 0..366: from the corner by house 149 past house 140, across Kadosa utca and up Keve utca. Read off the 360-degree photos of 2025-26
// (docs/utcak/keve-jarda.md). Places good to about 2.5 m along the walk, about 1 m across it (north of Kadosa utca the photo series disagree by up to 10 m along; the map's houses decided).
// s 300..366: heights and order from the panoramas, places anchored to the map's garage outline in the south and to the aligned cameras in the north (about 3 m).
// s = metres along the mapped way from the south, v = metres east of it.
export default () => {
  // the mapped way itself (map.roads[317].p, unchanged since the trace): the frame every s and v from s 156 on is measured in
  const M = [[130, -92.2], [111.9, -117.8], [108.6, -125.3], [108.2, -130.8], [108.6, -133.5], [113, -163.3], [118.5, -162.6], [121.9, -184.9], [127.2, -229.3], [121.9, -229.9], [125.3, -255.8], [126.2, -263.4], [150.7, -437.8]];
  const P = (s, v = 0) => { let i = 1, a = 0, l; for (; ; i++) { l = Math.hypot(M[i][0] - M[i - 1][0], M[i][1] - M[i - 1][1]); if (s <= a + l || i === M.length - 1) break; a += l; } const t = (s - a) / l, ex = (M[i][0] - M[i - 1][0]) / l, ez = (M[i][1] - M[i - 1][1]) / l; return [+(M[i - 1][0] + ex * (s - a) - ez * v).toFixed(2), +(M[i - 1][1] + ez * (s - a) + ex * v).toFixed(2)]; };
  const row = (s, v, w) => [...P(s, v), w], band = (a, b, f, g) => [...P(a, f), ...P(b, f), ...P(b, g), ...P(a, g)];

  // [x, z, width]: behind the kerb of Vitorla utca, then behind the parking places north of the crossing walk
  const WALK = [129.3, -91, 2, 124.5, -93.3, 2, 121.4, -97.3, 2, 116.6, -103.7, 2, 113, -108.7, 2, 109.6, -113.5, 2, 106.4, -118.6, 2, 105.7, -126, 2, 106.6, -134.6, 2, 108.8, -144.7, 2, 110.7, -154.8, 2, 112, -161, 2,
    113, -163.3, 1.8, 118.5, -162.6, 1.6, 118.5, -170, 1.4, 119.6, -178, 1.4, 120.7, -185, 1.4, 120.9, -195, 1.4, 121.8, -201, 1.6, 124, -207, 2.2, 127, -228.6, 2.2,
    // s 150..158: round the nose of the parking, south of the big walnut (1080815575002537, 1108382891837500)
    122.6, -229.9, 2, ...row(158, .1, 1.9),
    // before the corner house: from the kerb strip to the fence (2189790565140430, 3798501480313353)
    ...row(165, .25, 1.9), ...row(181, .25, 1.9),
    // across Kadosa utca; then behind a strip of verge, before the cream fence and the gardens (1977163446300113, 1496011798206312)
    ...row(199, .55, 1.4), ...row(251, .55, 1.4), ...row(253, .4, 1.8), ...row(262, .4, 1.8),
    // and wide, right behind the kerb (1501824228355001, 1573870463582331)
    ...row(264, -.05, 2.7), ...row(300, -.05, 2.7),
    // s 300..334: paved from the kerb to the fences, but for the grass round the young tree (990980713800406, 1494303395242013, 1279885960110905)
    ...row(301, .3, 2.8), ...row(308, .3, 2.8), ...row(309, 1.15, 1.3), ...row(316, 1.15, 1.3), ...row(317, .3, 2.8), ...row(330.5, .3, 2.8), ...row(331.5, 1, 1.6),
    // s 334..366: a strip of verge, then the walk along the white wall (1584584973105196, 2061383931170989)
    ...row(333.5, 1.4, 1.2), ...row(362, 1.55, 1.2), 152.7, -437.5, 1.4];

  // ---- the front fences, east of the walk: [s0, s1, v, kind]
  const FENCES = [
    [157.8, 159.8, 1.3, 'picket'], [160.4, 163.1, 1.3, 'pickgate'], [163.7, 169.2, 1.3, 'picket'], [169.8, 176.8, 1.35, 'brown'], [176.8, 180, 1.35, 'drive'], [180, 181, 1.35, 'brown'],
    [200.8, 204.4, 1.45, 'wall'], [204.4, 226, 1.45, 'cream'], [226.2, 227.5, 1.5, 'bars'], [227.9, 229, 1.5, 'blackgate'], [229.4, 243.8, 1.5, 'bars'], [243.8, 247.5, 1.5, 'greengate'], [248.1, 250.5, 1.5, 'bars'],
    [251, 254.5, 1.45, 'blackgate'], [254.9, 264.7, 1.45, 'lowstone'], [264.9, 267.3, 1.45, 'meshgate'], [268.5, 272, 1.45, 'greengate'],
    [272, 275.9, 1.45, 'base'], [275.9, 277.1, 1.45, 'greengate'], [277.1, 284.3, 1.45, 'base'], [284.3, 285.8, 1.45, 'greengate'], [286.3, 291.2, 1.4, 'greenstone'], [291.6, 292.8, 1.4, 'browngate'], [293.2, 300, 1.4, 'greenstone'],
  ];
  // s 300..362: [s0, v0, s1, v1, kind] (1548974419962079, 990980713800406, 1494303395242013, 1584584973105196, 2061383931170989)
  const NORTH = [[300, 1.4, 301.6, 2.05, 'greenstone'], [307.1, 2.05, 310.1, 2.05, 'planks'], [310.5, 2.05, 316.9, 2.05, 'plinth'], [317.3, 2.05, 318.7, 2.05, 'plankgate'], [319.1, 2.05, 328.6, 2.05, 'plinth'],
    [328.6, 2.05, 331.9, 2.05, 'wood'], [332.4, 2.35, 362, 2.35, 'white']];
  // [s, v, width, height, colour]: brick at the corner house, stone elsewhere
  const PILLARS = [...[160.1, 163.4, 169.5].map(s => [s, 1.3, .55, 1.5, '#824c3b']), [227.7, 1.5, .4, 1.75, '#7a6a55'], [229.2, 1.5, .4, 1.75, '#7a6a55'], [247.8, 1.5, .42, 1.75, '#8f7f66'], [250.75, 1.45, .42, 1.75, '#8f7f66'], [254.7, 1.45, .42, 1.75, '#8f7f66'],
    [267.8, 1.6, .55, 1.75, '#9a8467'], [286.05, 1.4, .45, 1.65, '#a08a6a'], [291.4, 1.4, .42, 2.05, '#a08a6a'], [293, 1.4, .42, 2.05, '#a08a6a'],
    [302, 2.2, .55, 2.75, '#9a8467'], [306.85, 2.2, .55, 2.75, '#9a8467'], // the stone corners of the white garage
    ...[310.3, 317.1, 318.95].map(s => [s, 2.05, .42, 1.85, '#85402f']), [332.15, 2.1, .42, 2.05, '#85402f']];

  // ---- trees read one by one. What the machine measured along this front (src/trees.json) is the same tree, a few metres off: KNOWN gives it its kind, size and place; PLANTS are the ones it missed
  const fix = (x, z, kind, s, v, r, top, under) => [x, z, kind, [r, top, under], null, P(s, v)];
  const KNOWN = [
    [122, -233, 'broad', [4.2, 9.5, 2], null, [124.6, -231.7]], // the walnut by the corner house's gate (1080815575002537, 1001835675552857, 1108382891837500)
    [126.5, -230, 'thuja', [1.4, 7.2, .3], null, [130.3, -230.9]], // the dark column behind it (1080815575002537)
    [129.5, -238.5, 'spruce', [2.4, 14.5, .8], null, [130.4, -239.3]], // 1080815575002537, 1498021242235957, 912037478385626
    [131.2, -269.8, 'broad', [2.4, 6.2, 2.2]], // the small round tree by Kadosa utca (1062595276740253)
    fix(131.5, -275.5, 'plane', 204, -.75, 6.5, 20, 5), fix(126.5, -279.5, 'plane', 211.8, -.95, 5.2, 18, 5), fix(128, -290, 'plane', 217.5, -.75, 3.5, 14, 5), // the three planes in the verge (4459559684321617, 1550750426862187, 1496011798206312)
    fix(134.5, -287.5, 'birch', 217.5, 4.6, 2.8, 13, 3), // the weeping birch behind the cream fence (1550750426862187, 1496011798206312)
    fix(135.8, -301.8, 'thuja', 223.5, 4.2, 2.6, 7.6, .3), // the broad dark evergreen (1496011798206312, 1147839370564607)
    fix(131, -309.5, 'broad', 233.5, -.75, 3.8, 9.6, 2.8), fix(132.5, -318.5, 'broad', 239.5, -.75, 3, 9, 2.8), // 1147839370564607, 1070345681612593
    fix(136.5, -321.5, 'broad', 249.6, -.75, 2.4, 9.5, 3.2), fix(133.5, -327.5, 'broad', 257.3, -.85, 4, 8.8, 2.8), // 1316345756534848, 1464220701463060, 1501824228355001
    [149.5, -398.5, 'pine', [3.2, 13, 5], null, P(329, 3.9)], // the tall bare-trunked pine before the beige house (1279885960110905, 1584584973105196)
  ];
  const tree = (kind, s, v, r, top, under, col) => [kind, ...P(s, v), 1, [r, top, under], ...(col ? [col] : [])], THUJA = [1.5, 1.35, .7];
  const PLANTS = [
    tree('broad', 171.3, -1.3, 3, 8, 2.2), // at the kerb beside the lamp post (1080815575002537, 4462959183992851)
    tree('broad', 221.7, 3, 1.9, 4.6, 1), // the fig over the cream fence (1977163446300113)
    tree('plum', 228, -.75, 2.6, 8.5, 2.6, [.45, .2, .3]),
    tree('spruce', 287.6, 4.2, 2.9, 10.5, 1.2),
    // the thuja rows of the garden at s 272-284, and the row running back beside the drive of the mesh gate
    ...[272.6, 273.6, 274.6, 275.4, ...Array.from({ length: 7 }, (_, i) => 277.7 + i)].map((s, i) => tree('thuja', s, 2.35, .56, s < 276 ? 5 + (i * 7 % 3) * .15 : 4.8 - (s - 277.7) * .17 + (i * 7 % 3) * .15, 0, THUJA)),
    ...Array.from({ length: 6 }, (_, i) => tree('thuja', 268.4 + i * .1, 2.9 + i * 1.1, .6, 3.8 + (i % 3) * .25, 0, THUJA)),
    // shrubs: either side of the hydrant and before the end of the cream fence in the verge; over the wall, over the cream fence, behind the bars; at the foot of the tree at s 257
    ...[[206, -.85, .85, 3.1], [209.4, -.85, .9, 3.4], [225, -.85, .9, 3.6], [202.6, 2.9, 1.2, 3.3], [204.8, 2.9, 1.2, 3.3], [215.5, 2.6, 1.1, 2.7], [217.5, 2.6, 1.1, 2.7], [219.4, 2.6, 1.1, 2.7], [232, 2.6, 1.1, 2.9], [234, 2.6, 1.1, 2.9], [236, 2.6, 1.1, 2.9], [249.3, 2.7, 1.1, 2.9],
      [256.2, -.95, .7, .95], [257.6, -1, .7, .95]].map(([s, v, r, top]) => tree('bush', s, v, r, top, -.2)),
    tree('sapling', 314.8, -.25, 2.5, 6.2, 2.1), // the young tree in the grass (990980713800406, 1494303395242013)
    tree('spruce', 339, 12, 2.2, 11, 1), tree('thuja', 335, 9.5, 1, 7, .3), // between the beige and the white house (1584584973105196, 2061383931170989)
    ...[343.5, 348, 352.5, 357.5].map(s => tree('broad', s, .1, 3, 7.6, 2.8)), // the row of golden rain trees in the verge (1584584973105196, 2061383931170989)
  ];

  return {
    roads: [[317, ...WALK]],
    asphalt: [[127.8, -92.4, 127.8, -95.2, 124.6, -95.6, 123.4, -95.6, 124, -93.4], // the corner is paved up to the hedge (1738552610750914, 908696144847958)
      band(250.6, 254.8, -1.4, 1.5), // the drive across the verge
      band(300, 308.5, -1.4, 2.15), band(316.5, 334.2, -1.4, 2.05)], // the garage drive and the gates
    known: KNOWN,
    hedges: [[2.2, ...P(255.2, 1.85), ...P(264.4, 1.85)]], // the creeper over the bars before the pink house
    noshrub: Array.from({ length: 56 }, (_, i) => [...P(198 + i * 3, 1.1), 3.3]),
    nofences: [[...P(244, 1.8), ...P(300, 1.8), 1.8], [...P(300, 2), ...P(362, 2.3), 1.8]], // the map's fence lines along this front: built here with their gates instead
    nosigns: [[125.2, -260.7]], // the rule's street-name board stood on the walk; on the photos there is none (1062595276740253, 1612778160318011)
    nolamps: [[132, -268.7], [135.4, -349.3], [138.1, -342.6], [143.2, -372.5]],
    // the paths from the walk into the garden of house 149, and the link to the crossing walk at z -133.5
    walks: [[1.4, 108.3, -109.6, 118, -110.6], [1.4, 106, -126.6, 114, -127.4, 124, -128], [1.4, 107.2, -134, 114, -134.6], [1.6, 106.6, -133.6, 108.8, -133.5]],
    // parking between Vitorla utca and the walk: the rule's bays from the garages of 140 ran across the walk
    nobays: [[114, -169, 117, -169, 117, -165, 114, -165], [117, -201, 121.5, -201, 121.5, -197, 117, -197]],
    bays: [
      [111.2, -164.8, 113.3, -177, 118.6, -177, 116.8, -164.6],
      [114.8, -190, 120.1, -190, 120.2, -196, 123, -198, 124.5, -208, 117.8, -208],
      band(158, 180.5, -3.1, -.9), // before the corner house the asphalt runs on to the kerb strip, under the flower tubs (2189790565140430)
    ],
    area: [[110.8, -157, 113.4, -177.2, 120, -177.2, 118, -157]],
    cars: [[113.8, -165.8, 82, 1], [114, -168.4, 82, 1], [114.4, -171, 82, 1], [115, -174.2, 82, 1]],
    plants: [['broad', 116.8, -112.1, 1, [1.25, 2.3, -.2], [.62, .3, .14]], // the rust-brown bush beside the first path into the garden
      ...PLANTS],
    hydrants: [[113.4, -158.8], [120, -117], P(207.5, -.7)],
    lamps: [[119.9, -189.5, 8.4, null], // the concrete pole at the walk's edge, south of the parking
      [...P(199.8, 1.15), 9, 270], [...P(268.4, 1.25), 8.4, 270], [...P(295.5, 1.2), 8.4, 270], [...P(332.8, 1.85), 8.4, 270]], // the concrete poles with a lamp north of Kadosa utca
    build({ T, put, box, tint, height, addObstacle, canvas, tex, own }) {
      const at = (g, c, x, z, a = 0, y = 0) => put(tint(g, c), x, z, a, height(x, z) + y);
      // the blue bin with a yellow lid at the end of the third path
      at(box(.56, .95, .66, 0, .55, 0), '#1d3f78', 114.3, -135.3, -.14); at(box(.62, .08, .72, 0, 1.07, 0), '#d8b51e', 114.3, -135.3, -.14); addObstacle(114.3, -135.3, .35, 'bin');
      // the "Keve utca" board in its white tube frame on two legs, behind the walk
      const [x, z] = [113.2, -157.4];
      for (const d of [-.55, .55]) { at(box(.05, .9, .05, 0, .45, 0), '#d8d8d2', x, z + d); addObstacle(x, z + d, .08, 'post'); }
      at(box(.05, .05, 1.15, 0, .9, 0), '#d8d8d2', x, z);
      const [c, g] = canvas(256); g.fillStyle = '#eeeee8'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#1b1d1f'; g.textAlign = 'center'; g.font = '700 70px serif'; g.translate(128, 128); g.scale(1, 2.2); g.fillText('KEVE UTCA', 0, 22, 240);
      const m = new T.MeshStandardMaterial({ map: tex(c), roughness: .8 });
      for (const side of [-1, 1]) { const p = new T.Mesh(new T.PlaneGeometry(1.08, .24), m); p.position.set(x + side * .012, height(x, z) + .68, z); p.rotation.y = side * Math.PI / 2; own.add(p); }

      // ---- the front fences: one run between two points, by kind; everything stands on the ground under its middle
      const KIND = {
        wall: { h: 1.85, solid: ['#d6bd9c', .2] }, cream: { h: 1.8, foot: [.62, '#d6bd9c'], pier: [2.7, .55, '#d6bd9c', .03], upright: [.14, .02, '#3a2a20'] },
        brown: { h: 1.8, foot: [.28, '#9a948a'], pale: [.13, .035, '#4d3124'], pier: [2.5, .09, '#3c271d'], sheet: '#8d6f55' },
        picket: { h: 1.3, foot: [.2, '#70483b'], pale: [.14, .085, '#55301f'] }, pickgate: { h: 1.35, pale: [.14, .085, '#55301f'] }, drive: { h: 1.8, foot: [.42, '#50352b'], pale: [.13, .035, '#4d3124'], pier: [1.6, .09, '#3c271d'], sheet: '#8d6f55' },
        bars: { h: 1.45, foot: [.3, '#8a8172'], pale: [.13, .025, '#23262a'], pier: [2.5, .09, '#23262a'] }, blackgate: { h: 1.6, pale: [.11, .022, '#17191b'], foot: [.36, '#232629'], pier: [1.8, .09, '#17191b'] },
        lowstone: { h: 1.45, foot: [.48, '#8d7b60'], pale: [.14, .022, '#1d2022'], pier: [2.4, .08, '#1d2022'] }, meshgate: { h: 1.75, foot: [.42, '#1d1f22'], pale: [.17, .012, '#202326'], pier: [1.2, .09, '#17191b'] },
        greengate: { h: 1.6, sheet: '#1f5443', pale: [.16, .03, '#16201e'], pier: [1.7, .1, '#16201e'] }, base: { h: 1.45, foot: [.3, '#9d988c'], pale: [.12, .025, '#1f2224'], pier: [2.4, .09, '#1f2224'] },
        greenstone: { h: 1.5, foot: [.45, '#86765e'], sheet: '#1e3f30', pier: [2.4, .07, '#23262a'] }, browngate: { h: 1.6, solid: ['#4a2d20', .06] },
        planks: { h: 1.9, upright: [.2, .03, '#4f3322'] }, plinth: { h: 1.75, foot: [.36, '#8a3f30'], pale: [.15, .11, '#5a3523'] }, plankgate: { h: 1.7, pale: [.12, .095, '#4a2b1d'] },
        wood: { h: 2, solid: ['#4a2f20', .07] }, white: { h: 1.85, foot: [1, '#e6e4de'], pier: [2.05, .3, '#e9e7e1', .08], level: [1.06, 1.82, .13, '#4d3326'] },
      };
      const run = (a, b, kind) => {
        const k = KIND[kind], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], yaw = Math.atan2(-u[1], u[0]), q = t => [a[0] + u[0] * t, a[1] + u[1] * t];
        const piece = (t, len, y, h, d, c) => at(box(len, h, d, 0, y + h / 2, 0), c, ...q(t), yaw);
        const n = Math.max(1, Math.ceil(L / 2)), l = L / n, f = k.foot?.[0] || 0;
        for (let i = 0; i < n; i++) { const t = (i + .5) * l;
          if (f) piece(t, l, 0, f, .18, k.foot[1]);
          if (k.solid) piece(t, l, f, k.h - f, k.solid[1], k.solid[0]);
          if (k.sheet) piece(t, l, f + .06, k.h - f - .2, .012, k.sheet);
          if (k.level) { const [y0, y1, w, c] = k.level; for (let y = y0; y + w <= y1; y += w + .025) piece(t, l, y, w, .05, c); }
          if (k.pale) for (const y of [f + .12, k.h - .2]) piece(t, l, y, .035, .04, k.pale[2]);
        }
        for (const R of [k.pale, k.upright]) if (R) { const [step, w, c] = R, m = Math.floor(L / step); for (let i = 0; i <= m; i++) piece((L - m * step) / 2 + i * step, R === k.upright ? step * .85 : w, f, k.h - f - (R === k.upright ? .08 : 0), .03, c); }
        if (k.pier) { const [step, w, c, over = .05] = k.pier, m = Math.max(1, Math.round(L / step)); for (let i = 0; i <= m; i++) piece(L * i / m, w, 0, k.h + over, w, c); }
        for (let t = 0; t <= L + .01; t += L / Math.max(1, Math.ceil(L / .5))) addObstacle(...q(t), .1, 'fence');
      };
      for (const [s0, s1, v, kind] of FENCES) run(P(s0, v), P(s1, v), kind);
      run(P(181, 1.35), [134.8, -253], 'brown'); // the corner house's fence turns east along Kadosa utca
      for (const [s, v, w, h, c] of PILLARS) { const [x, z] = P(s, v); at(box(w, h, w, 0, h / 2, 0), c, x, z, -.14); at(box(w + .1, .1, w + .1, 0, h + .05, 0), '#6f6a62', x, z, -.14); addObstacle(x, z, w / 2, 'wall'); }
      for (const [s0, v0, s1, v1, kind] of NORTH) run(P(s0, v0), P(s1, v1), kind);
      const turn = s => { const [x, z] = P(s), [x1, z1] = P(s + 1); return Math.atan2(-(z1 - z), x1 - x); }; // the turn that lays a box's length along the walk
      const on = (s, v, w, h, d, y, c) => at(box(w, h, d, 0, y + h / 2, 0), c, ...P(s, v), turn(s), 0);
      on(330.25, 2, 3.4, .07, .11, 2.02, '#17191b'); for (const s of [328.65, 330.25, 331.85]) on(s, 2, .07, 2.05, .11, 0, '#17191b'); // the black frame of the wooden gate
      // the fringe of the climber that shows over the top of the white wall: short uneven sprigs
      for (let i = 0; i < 230; i++) { const s = 332.6 + i * .128 + (i * 5 % 7) * .02, h = .05 + (i * 11 % 13) * .012; on(s, 2.35 + ((i * 7 % 5) - 2) * .045, .07 + (i * 3 % 5) * .03, h, .06 + (i % 3) * .03, 1.82 + (i * 13 % 11) * .008, ['#4f6b2a', '#61812f', '#425b24'][i * 5 % 3]); }
      // the white roller door of the garage and the dark edge of its flat roof
      for (let i = 0; i < 11; i++) on(304.5, 2.16, 2.5, .185, .06, .02 + i * .19, i % 2 ? '#dfe0de' : '#edeeec'); on(304.5, 2.18, 2.7, .1, .08, 2.11, '#b9b7b0');
      on(318.95, 1.82, .32, .24, .06, 1.15, '#1b1d1f'); // the black letter box on the gate pillar
      on(311.6, .4, .18, .42, .18, 0, '#a8a49a'); addObstacle(...P(311.6, .4), .12, 'post'); // the stone post in the grass
      // the wooden balcony at the south end of the beige house, with its red flowers
      on(319.8, 5.05, 3.2, .14, 1.2, 2.75, '#6b4a33'); on(319.8, 4.48, 3.2, .07, .07, 3.75, '#6b4a33'); for (let i = 0; i <= 14; i++) on(318.25 + i * .22, 4.48, .09, .92, .04, 2.85, '#7a573c'); on(319.8, 4.4, 2.8, .16, .16, 3.82, '#b93a34');
      // the arched canopy over the brown gate
      { const [a, b] = [P(290.2, 1.35), P(293.6, 1.35)], L = Math.hypot(b[0] - a[0], b[1] - a[1]), yaw = Math.atan2(-(b[1] - a[1]), b[0] - a[0]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        for (let i = 0; i < 8; i++) { const t = -1 + (i + .5) / 4; at(box(L / 8 + .03, .05, 1).rotateZ(Math.atan(-t * .7)).translate(t * L / 2, 2.15 + .42 * (1 - t * t), 0), '#c9c0b2', ...m, yaw); } }
      // the dense inside of the thuja columns, so that neither the sky nor the trunk shows through the leaves
      for (const [k, x, z, , [r, top]] of PLANTS) if (k === 'thuja') at(new T.ConeGeometry(r * .8, top * .93, 9).translate(0, top * .465, 0), '#3f5a22', x, z);
      // ---- the two tile-red flower tubs on three legs by the kerb before the corner house
      for (const s of [159.5, 164.3]) { const [x, z] = P(s, -1.4), cyl = (r, h, y) => new T.CylinderGeometry(r, r * .9, h, 12).translate(0, y + h / 2, 0);
        at(cyl(.38, .24, .22), '#8e3a2c', x, z); at(cyl(.32, .06, .43), '#4a3a28', x, z); for (let i = 0; i < 3; i++) at(box(.07, .24, .07, Math.cos(i * 2.1) * .24, .12, Math.sin(i * 2.1) * .24), '#6a6864', x, z); addObstacle(x, z, .36, 'bin'); }
      // ---- the green litter bin on the post of the give-way sign, in the grass north of the corner fence
      { const [x, z] = [126.9, -259.6]; at(new T.CylinderGeometry(.03, .03, 3.1, 8).translate(0, 1.55, 0), '#9a9fa2', x, z); at(new T.CylinderGeometry(.2, .17, .5, 14).translate(0, .8, .2), '#4fae35', x, z, -1.6); at(new T.CylinderGeometry(.22, .22, .07, 14).translate(0, 1.07, .2), '#3f8f2a', x, z, -1.6); addObstacle(x, z, .22, 'bin');
        // above it, towards the traffic from the south: give way, and the end of the residential area (3798501480313353, 1612778160318011)
        const sign = (y, w, h, draw) => { const [c, g] = canvas(128); g.clearRect(0, 0, 128, 128); draw(g); const face = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tex(c), alphaTest: .5, roughness: .6 })), back = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tex(c), color: '#000', emissive: '#85898b', emissiveIntensity: .45, alphaTest: .5, side: T.BackSide })), a = -.55; for (const [m, d] of [[face, .045], [back, .04]]) { m.position.set(x + Math.sin(a) * d, height(x, z) + y, z + Math.cos(a) * d); m.rotation.y = a; own.add(m); } };
        sign(2.85, .8, .7, g => { const tri = (q, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(q * 1.7, q); g.lineTo(128 - q * 1.7, q); g.lineTo(64, 126 - q * 2); g.fill(); }; tri(1, '#c3271f'); tri(14, '#f1f0ec'); });
        sign(2.2, .75, .5, g => { g.fillStyle = '#1c62ad'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#fff'; g.fillRect(74, 44, 34, 40); g.beginPath(); g.moveTo(68, 46); g.lineTo(91, 18); g.lineTo(114, 46); g.fill(); g.fillRect(20, 24, 34, 18); g.fillRect(32, 62, 12, 42); g.beginPath(); g.arc(38, 54, 8, 0, 6.3); g.fill(); g.strokeStyle = '#c3271f'; g.lineWidth = 13; g.beginPath(); g.moveTo(4, 124); g.lineTo(124, 4); g.stroke(); }); }
      // ---- "Keve utca" boards: on the corner house's fence (with the house number by the gate) and on the cream wall north of Kadosa utca
      const plate = (s, v, y, w, h, text, sub) => { const [c, g] = canvas(256); g.fillStyle = '#eeeee8'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#1b1d1f'; g.textAlign = 'center'; g.save(); g.translate(128, 128); g.scale(1, w / h); g.font = `700 ${sub ? 52 : 120}px serif`; g.fillText(text, 0, sub ? 4 : 40 * h / w, 240); if (sub) { g.font = '26px serif'; g.fillText(sub, 0, 30, 230); } g.restore();
        const [x, z] = P(s, v), [x1, z1] = P(s + 1, v), p = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tex(c), roughness: .8, side: T.DoubleSide })); p.position.set(x, height(x, z) + y, z); p.rotation.y = Math.atan2(-(z1 - z), x1 - x) + Math.PI; own.add(p); };
      plate(176.3, 1.24, 1.6, .74, .36, 'Keve utca', '23 → 17'); plate(180.5, 1.24, 1.66, .2, .2, '23');
      plate(201.6, 1.33, 1.38, .68, .28, 'Keve utca');
      plate(324, 5.45, 3.1, .55, .3, '29/B');
    },
  };
};
