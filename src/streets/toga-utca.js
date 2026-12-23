// Tóga utca: the car street between the pitched-roof houses (way 4), the narrow lane across it (71), the footpath-wide slope behind Lőpormalom utca (523) and the street of family houses (173).
// Read off 360-degree photos of 2025-26 set plumb, checked against house corners and doors: docs/utcak/toga-utca.md. s along the mapped line, v across it, metres.
export default ({ on }) => {
  const lerp = (T, s) => { let i = 1; while (i < T.length - 1 && T[i][0] < s) i++; const [a, b] = [T[i - 1], T[i]], t = Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0]))); return a[1] + (b[1] - a[1]) * t; };
  const MID4 = [[8, -.9], [18, -1.45], [62, -1.5], [78, -1.4], [92, -1.05], [108, -1.2], [125, -1.55], [140, -1.5], [150, -1]], W4 = [[8, 6.2], [18, 5.5], [62, 5.5], [92, 5.8], [125, 5.5], [140, 5.6], [150, 7]]; // asphalt between the two gutters
  const MID7 = [[14.6, .6], [20, 1.1], [44, 1.1], [50.7, 1.3], [66, 1.2], [75, 1.4], [84, 2], [96, 2.3], [108, 2], [117, 1.2], [126.6, 0]], HALF7 = 1.7;
  const east = s => lerp(MID4, s) + lerp(W4, s) / 2, west = s => lerp(MID4, s) - lerp(W4, s) / 2, X = [121.7, 114.3];
  const cells = (a, b, f, g, d = 1.5) => { const o = [], n = Math.max(1, Math.round((b - a) / d)); for (let i = 0; i < n; i++) { const s = a + (b - a) * i / n, t = a + (b - a) * (i + 1) / n, m = (s + t) / 2; o.push([s, t, f(m), g(m)]); } return o; };
  const strip = (w, a, b, f, g) => { const n = Math.max(1, Math.ceil((b - a) / 5)), o = []; for (let i = 0; i <= n; i++) { const s = a + (b - a) * i / n; o.push(...on(w, s, f(s))); } for (let i = n; i >= 0; i--) { const s = a + (b - a) * i / n; o.push(...on(w, s, g(s))); } return o; };
  const row = (w, S, f, g) => S.flatMap(s => [...on(w, s, f(s)), g(s)]), k = v => () => v;
  const MIDL = [[232, 90.2], [238, 87.9], [245, 88.2], [253, 89], [258, 88.9], [262, 88.65], [268, 88.15], [272, 87.7], [282, 86.7]], EDGE = 1.75, line = z => 92.1 - (z - 228.4) * .1007; // way 173: middle of the asphalt by z; the mapped line for the s, v grid
  const side = (a, b, f, g) => cells(a, b, s => line(s + 228.4) - lerp(MIDL, s + 228.4) + f, s => line(s + 228.4) - lerp(MIDL, s + 228.4) + g); // strips measured from the middle of the road, + is west
  const nose = (s, v) => [...on(4, s, v), 83, 1];
  return {
    roads: [
      [4, 112.89, 190.3, 8, ...row(4, [8, 18, 40, 62], s => lerp(MID4, s), s => lerp(W4, s)), ...X, 5.6, ...row(4, [92, 108, 125, 140, 150], s => lerp(MID4, s), s => lerp(W4, s)), 134.3, 35.9, 8],
      [71, 75.5, 107, 3.2, ...row(71, [14.6, 20, 32, 44], s => lerp(MID7, s), k(3.4)), ...X, 3.4, ...row(71, [66, 75, 84, 96, 108, 117], s => lerp(MID7, s), k(3.4)), 201.1, 122.5, 4.4],
      [523, 95.9, 189.2, 3.6, 98.9, 191.8, 3.5, 99, 196.8, 3.2, 97.5, 202.7, 3.2, 95.2, 207.6, 3.2, 93.6, 214.6, 3.2, 92.6, 223, 3.4, 92.1, 228.4, 3.4],
      [173, 91.9, 228.2, 3.4, 90.2, 232, 3.4, 87.9, 238, 3.4, 88.2, 245, 3.5, 89, 253, 3.5, 88.9, 258, 3.5, 88.65, 262, 3.5, 88.15, 268, 3.5, 87.7, 272, 3.6, 86.7, 282, 3.9, 85.9, 290, 4.6, 85.2, 297.4, 6, 84.5, 303.9, 6.6], // starts apart from 523: two stone bollards close the way to cars
      // the two pavements: behind the bays, along the garages. Way 429 goes on along Malomkerék utca: up to z 46 the values are those of malomkerek-utca.js, keep them the same
      [429, 153.3, -70.2, 2.2, 151.2, -58, 1.5, ...row(17, [86], k(4.75), k(1.4)), ...row(17, [70, 45], k(4.7), k(1.3)), ...row(17, [20], k(4.85), k(1.45)), ...row(17, [6], k(4.9), k(1.5)), 140.43, 40.72, 2, 139.7, 46.3, 2.2, ...row(4, [138, 84], k(8.65), k(1.9)), 131.5, 114.3, 1.9, ...row(4, [73, 14], k(8.65), k(1.9)), 123.1, 183.1, 2.2, 122.1, 191.5, 2.2, 121.3, 196.6, 2.2],
      [448, 122.7, 44.1, 2, ...row(4, [136, 86], k(-9.75), k(1.4)), 114.6, 112.1, 1.4, ...row(4, [61, 19], k(-10.9), k(1.4)), 105.1, 180.3, 2.2, 103.8, 188.9, 2.2, 103, 194.4, 2.2],
    ],
    ground: [
      { way: 4,        kerb: [[14, 75, 7.45, .05], [82, 142, 7.45, .05]], grate: [[46.4, -3.95]], patch: [[79.6, 81.2, -1.3, .4, 1], [31.5, 36.7, 2.6, 7.2, 1], [94.8, 100, 2.9, 7.2, 1]], seam: [[58, -4, 58.3, 1.1], [46.6, -4, 47.2, .8]] },
      { way: 71,        seam: [[58, -.4, 58.1, 2.8], [63.5, -.4, 63.6, 2.8], [70, .3, 78, 1.2]] },
      { way: 173, tone: [-10, -10, -12], pave: [...side(18, 43.5, EDGE, EDGE + 2.9), ...side(8, 44, -EDGE - .5, -EDGE), ...side(8, 44, -EDGE - 2.4, -EDGE - .85)], patch: [[38, 41.5, -.6, 1.4, 1], [43, 44.6, .1, 1.1, 0], [62, 65.5, -1.6, 1.6, 1]], seam: [[46.2, -1.6, 46.2, 1.8]] },
    ],
    gutters: [ // pale concrete blocks, level with the asphalt
      strip(4, 14, 75, east, s => east(s) + 1), strip(4, 82, 142, east, s => east(s) + .95), strip(4, 18, 62.5, s => west(s) - .7, west), strip(4, 83, 137, s => west(s) - .7, west),
      ...[[18, 36, 1], [18, 36, -1], [53, 100, -1], [53, 84, 1]].map(([a, b, e]) => strip(71, a, b, s => lerp(MID7, s) + e * HALF7 - (e < 0 ? .4 : 0), s => lerp(MID7, s) + e * HALF7 + (e < 0 ? 0 : .4))),
    ],
    walks: [[1.5, ...[237, 245, 253, 258, 262, 268, 272].flatMap(z => [lerp(MIDL, z) + EDGE + 1.62, z])]],
    bays: [
      strip(4, 14, 75, s => east(s) - .1, k(7.35)), strip(4, 82, 142, s => east(s) - .1, k(7.35)), // sunken asphalt bays, nose-in, on the east side only
      strip(4, 14, 74, k(7.7), k(9.6)), strip(4, 84, 140, k(7.7), k(9.6)), // the pavement behind them
      strip(4, 18, 62, k(-11.5), k(-10.3)), strip(4, 85, 137, k(-10.3), k(-9.2)), // asphalt walk along the garages
      strip(71, 65, 98, s => lerp(MID7, s) - HALF7 - 2.4, s => lerp(MID7, s) - HALF7), // pavement of house 9
      strip(173, 44, 52, k(1.8), k(6.6)),
    ],
    area: [strip(4, 13.5, 146, k(-12.5), k(14)), strip(71, 15, 122, k(-5), k(8)), strip(173, 1, 66, k(-6), k(8))],
    cars: [
      ...[21.5, 28.7, 31.3, 38.3, 40.8, 43.3, 45.8, 48.3, 54, 57, 63, 65.5, 84.5, 88.5, 94.3, 98.6, 101.5, 108.5, 112.3, 114.9, 121.8, 124.3, 130.6, 133.1, 137.5].map(s => nose(s, 4.95)), // where a car stood most often on the photos of all years
      ...[31, 48, 59.3, 92, 114, 120].map(s => nose(s, -7.7)), // on the grass pavers before the garages
      [...on(71, 76.6, 4.5), 277, 0], [...on(71, 91, -1.7), 187, 1], [...on(71, 94, -1.7), 187, 1], [...on(71, 28, -3), 187, 1],
      [88.75, 239.6, 180, 0], [89.75, 256.4, 184, 0], [...on(173, 46, 4.3), 96, 1], [...on(173, 49.6, 4.3), 96, 1],
    ],
    known: [
      [118.1, 104.3, 'pine', [3.2, 12.5, 2.2], null], [107, 176.5, 'thuja', [2.9, 15, .8], null], [116.2, 123.2, 'willow', [3.2, 7.5, .8], [.95, 1, .62], [113.4, 121.4]], [126.5, 51.5, 'spruce', [3, 11.5, .3], null],
      [132.5, 117.5, 'broad', [4.2, 14.5, 4.2], [1.15, 1.2, .6], [132, 121.4]], [132.5, 112.5, 'broad', [3.8, 7.4, 1.7], [1.25, 1.15, 2.6]], // ash-leaved maple; the silver oleaster at the crossing
      [92.5, 201.5, 'birch', [2.6, 15, 3], null], [93.5, 194.5, 'birch', [2.6, 14.5, 3], null], [86, 200.5, 'spruce', [2.8, 13, .4], null], [99.2, 228.2, 'broad', [3.6, 12.4, 2], null, [97.8, 227]],
      [85.8, 228.2, 'broad', [4.8, 11.5, 3], null], [84.8, 241.8, 'broad', [2, 6.6, 1.7], null], [81.8, 274.2, 'broad', [4.2, 11, 2.6], null], [181.5, 119.5, 'broad', [3.8, 16, 3], null], [172.5, 127.5, 'broad', [4.4, 15, 3], null],
    ],
    plants: [
      ['bush', 154.9, 122.9, 1.5, [1.6, 3.4, 0], [1.2, 1.3, .6]], // broad-leaved evergreen at the corner of house 7
      ['spruce', 131.8, 125.4, .6, [1.6, 8, .4]], // the thujas in cut-outs of the grass pavers are missing: src/geo.js knows no such cut-outs for a street file
      ...[121.6, 124.4, 126.6].map(s => ['bush', ...on(4, s, -7.4), 1.05]),
      ['broad', ...on(71, 60, 4.6), .5, [1.9, 4.2, 1.1], [1.3, 1, 1.15]], ['birch', 90.8, 211.2, .9, [2, 11, 2.6]], ['birch', 94.6, 202.6, .95, [2, 13, 3]], ['broad', 86.9, 233.9, .55, [1.9, 6.2, 1.7], [1.25, 1.15, .5]], ['broad', 86.6, 249, .55, [1.9, 6.5, 1.8]], ['broad', 86, 264.9, .55, [2, 6.6, 1.8]], ['broad', 84.7, 270.6, .45, [1.3, 4.6, 1.5], [1.2, 1.15, .55]],
      ...[253.4, 255.8, 258.2, 261, 263.4, 265.8, 268.2].map((z, i) => ['thuja', lerp(MIDL, z) + EDGE + 3.3, z, .8, [1.25, 6 + (i * 7 % 4) * .25, .2]]), ...[97.5, 100.2, 102.9].map(x => ['thuja', x, 272.6, .8, [1.5, 6.6, .2]]),
    ],
    clear: [[151.8, 121.6, 3.2]], lowclear: [[85.6, 253, 2.8]],
    clipped: [[2, ...on(4, 44.6, -5.7), ...on(4, 44.6, -9.8)], [2.3, ...on(4, 26.5, -5.7), ...on(4, 26.5, -9.8)]],
    hedges: [[.8, 95.3, 194.5, 95.4, 199.5], [1.2, 102.6, 194.5, 102.4, 201]],
    lamps: [[125.6, 143.8, 8.4, -97], [138.9, 55.6, 8.4, -97]],
    hydrants: [[93.5, 231.2]],
    build: ({ T, put, box, tint, addObstacle }) => {
      const cyl = (a, b, h, n = 9) => new T.CylinderGeometry(a, b, h, n).translate(0, h / 2, 0), one = (g, c, x, z, a = 0) => put(tint(g.index ? g.toNonIndexed() : g, c), x, z, a);
      // two worn stone bollards where the path meets the street of the family houses, and a block at the crossing
      for (const [x, z] of [[91.7, 227.4], [90.5, 227.2]]) { one(cyl(.13, .21, .42), '#b9b2a0', x, z); one(new T.SphereGeometry(.135, 9, 5).scale(1, .6, 1).translate(0, .41, 0), '#b9b2a0', x, z); addObstacle(x, z, .2, 'stone'); }
      one(cyl(.17, .2, .62), '#a59e8c', 117.1, 117.4); addObstacle(117.1, 117.4, .2, 'stone');
      for (let i = 0; i < 7; i++) one(new T.IcosahedronGeometry(.16 + (i % 3) * .03, 1).scale(1.4, .7, 1).translate(0, .07, 0), '#a8a294', 88.9 - i * .42, 228.2 + i * .85, i); // lumps along the western edge
      for (const [x, z, a] of [[93.6, 229.4, .3], [92.9, 231.4, .5], [91.3, 234.4, .4]]) { one(box(.5, .3, .34, 0, .15, 0), '#a5603f', x, z, a); one(box(.42, .02, .26, 0, .3, 0), '#4c3c2c', x, z, a); addObstacle(x, z, .28, 'stone'); } // terracotta blocks used as planters
      one(box(1.15, 1.3, .42, 0, .72, 0), '#c9c8c0', 85.6, 232.2, 1.45); one(box(1.2, .14, .46, 0, .07, 0), '#8f8b82', 85.6, 232.2, 1.45); addObstacle(85.6, 232.2, .6, 'box'); // cable cabinet
      one(box(.95, 1.05, .36, 0, .55, 0), '#aeb0a6', 132.8, 111.6, .12); addObstacle(132.8, 111.6, .5, 'box');
      for (const [s, v] of [[56.5, 3.6], [58.2, 3.7], [60, 3.6], [61.6, 3.7], [116.2, 3.4], [117.5, 3.3], [118.8, 3.1], [120, 3]]) one(new T.IcosahedronGeometry(.24, 1).scale(1.5, .8, 1).translate(0, .08, 0), '#a49f92', ...on(71, s, v), s); // field stones along the southern edge
      // low lamps standing in the gutter strip beside the grass pavers: concrete post, round head on a short arm to the road
      for (const [x, z, a] of [[148.1, 121.4, 3.02], [98.8, 114.2, 3.02]]) { one(cyl(.06, .11, 5.3, 8), '#a7a49c', x, z); one(new T.CylinderGeometry(.03, .03, .4, 6).rotateX(1.2).translate(0, 5.36, .18), '#8d9294', x, z, a); one(new T.CylinderGeometry(.16, .24, .12, 12).translate(0, 5.42, .45), '#c9cbc8', x, z, a); addObstacle(x, z, .12, 'post'); }
      // concrete poles with a stay: they carry the wires of the family houses
      const pole = (x, z) => { for (const s of [-1, 1]) one(box(.06, 8.4, .2, s * .1, 4.2, 0), '#8f8b83', x, z); for (let i = 0; i < 13; i++) one(box(.16, .16, .18, 0, .4 + i * .66, 0), '#8f8b83', x, z); addObstacle(x, z, .2, 'post'); };
      const stay = (x, z, X, Z) => { const d = Math.hypot(X - x, Z - z), l = Math.hypot(d, 7.6), t = Math.atan2(d, 7.6), a = Math.atan2(X - x, Z - z); one(box(.18, l, .16, 0, l / 2, 0).rotateX(t), '#8a867e', x, z, a); addObstacle(x, z, .2, 'post'); };
      pole(85.1, 255.6); stay(85.1, 257.6, 85.1, 255.8); stay(94.6, 274.2, 92.4, 273.5);
      // grated channel between the gutter and the eastern pavement
      for (let z = 236.6; z < 272; z += 1.2) { const x = lerp(MIDL, z) + EDGE + .68, X = lerp(MIDL, z + 1.2) + EDGE + .68; one(box(.34, .03, Math.hypot(1.2, X - x) + .01, 0, .012, 0), '#262523', (x + X) / 2, z + .6, Math.atan2(X - x, 1.2)); }
      // dead-end sign at the top of the slope, facing Lőpormalom utca
      { const x = 96.6, z = 195.6; one(cyl(.03, .03, 2.7), '#8d9294', x, z); one(box(.6, .6, .02, 0, 2.4, -.04), '#1f4f8f', x, z); one(box(.1, .34, .012, 0, 2.33, -.057), '#eceae4', x, z); one(box(.4, .11, .012, 0, 2.53, -.057), '#b3302a', x, z); addObstacle(x, z, .06, 'post'); }
      // garden walls: low concrete footing, posts, upright boards; measured 2 m high on the west side
      const wall = (P, { post, board, foot, h, f, w, e }) => { for (let i = 2; i < P.length; i += 2) { const ax = P[i - 2], az = P[i - 1], dx = P[i] - ax, dz = P[i + 1] - az, L = Math.hypot(dx, dz), n = Math.max(1, Math.round(L / e)), l = L / n, a = Math.atan2(-dz, dx);
        for (let j = 0; j <= n; j++) one(box(w, h + .1, w, 0, (h + .1) / 2, 0), post, ax + dx * j / n, az + dz * j / n, a);
        for (let j = 0; j < n; j++) { const x = ax + dx * (j + .5) / n, z = az + dz * (j + .5) / n, m = Math.round((l - w) / .19); one(box(l, f + .3, .22, 0, (f - .3) / 2, 0), foot, x, z, a); for (let q = 0; q < m; q++) one(box(.15, h - f - .06 - (q * 7 % 3) * .02, .03, -(l - w) / 2 + (q + .5) * (l - w) / m, f + .03 + (h - f) / 2, 0), board, x, z, a); for (let t = -l / 2 + .4; t < l / 2; t += .8) addObstacle(x + dx / L * t, z + dz / L * t, .42, 'fence'); } } };
      wall([84.5, 245.4, 83.8, 255.5, 83.3, 264.5, 82.8, 272.2], { post: '#d9d6ce', board: '#453026', foot: '#96928a', h: 2, f: .6, w: .32, e: 2.7 });
      wall([93.2, 252.6, 93.2, 258, 92.95, 262, 92.45, 268, 92, 272], { post: '#3a2b22', board: '#35271f', foot: '#a39f95', h: 1.6, f: .55, w: .1, e: 2.4 });
      wall([92.2, 246.6, 93.2, 252.6], { post: '#23292a', board: '#2f6b55', foot: '#8f8c84', h: 1.7, f: .5, w: .07, e: 2.3 }); // iron bars backed with green cloth
    },
  };
};
