// Kadosa utca, the southern edge of the estate (ways 78, 156, 593, 76, 210, 211, 171, 8): cycle lanes, set-stone channels, the fences of the family houses on the north side, the bollards, the kindergarten's gazebos, parked cars.
// Read off 360-degree photos (single-photo top views and side views), docs/utcak/kadosa-utca.md. Unlike the other files, s runs along the machine-measured line (src/roadfit.json), v to its right.

// the measured lines [x, z, width]; 210, 171 and 8 came out 8 m wide (the fit's limit), the lane lines show 6.4
const R = {
  210: [[217.12, -251.49], [199.83, -253.57], [192.76, -254.21], [177.27, -255.26], [168.37, -256.58], [159.29, -260.6], [148, -262.95], [136.57, -264.26], [126.44, -265.32], [120.45, -265.26]],
  211: [[233.37, -251.72], [217.12, -251.49]],
  171: [[380.51, -229.86], [369.02, -231.63], [352.81, -235.62], [330.43, -238.01], [321.56, -239.56], [303.33, -241.93], [289.99, -243.32], [268.41, -245.69], [254.71, -249.03], [233.37, -251.72]],
  8: [[449.23, -222.06], [432.26, -222.71], [421.47, -225.05], [412.41, -225.16], [403.41, -225.73], [396.47, -226.55], [389.31, -228.02], [384.29, -229.01], [380.51, -229.86]],
  78: [[-137.67, -298.62], [-145.25, -297.48], [-155.8, -294.17], [-162.7, -293.38], [-171.95, -292.55], [-185.49, -293.7], [-195.51, -296.16], [-210.77, -295.34], [-216.08, -293.56], [-226.34, -290.54], [-230.88, -289.15], [-238, -285.41], [-247.53, -279.99], [-260.34, -274.31], [-271.66, -266.74], [-283.44, -261.24], [-295.98, -255.84], [-304.88, -254.2], [-310.09, -249.89], [-315.43, -241.42], [-319.44, -226.27], [-324.96, -210.52], [-328.25, -193.18]],
  156: [[-137.67, -298.62], [-124.84, -294.6], [-97.44, -291.04], [-78.06, -288.8], [-69.79, -287.11]],
};
const length = w => R[w].slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - R[w][i][0], p[1] - R[w][i][1]), 0);
const at = (w, s, v = 0) => { const P = R[w]; let i = 1; for (; ; i++) { const [ax, az] = P[i - 1], [bx, bz] = P[i], l = Math.hypot(bx - ax, bz - az); if (s <= l || i === P.length - 1) { const ex = (bx - ax) / l, ez = (bz - az) / l; return [+(ax + ex * s - ez * v).toFixed(2), +(az + ez * s + ex * v).toFixed(2)]; } s -= l; } };
const band = (w, a, b, f, g) => { const n = Math.max(1, Math.ceil((b - a) / 2)), o = []; for (let i = 0; i <= n; i++) o.push(...at(w, a + (b - a) * i / n, f)); for (let i = n; i >= 0; i--) o.push(...at(w, a + (b - a) * i / n, g)); return o; };
const car = (w, s, v, across) => { const a = at(w, s - .5), b = at(w, s + .5); return [...at(w, s, v), +((Math.atan2(b[0] - a[0], b[1] - a[1]) * 180 / Math.PI + (across ? 450 : 360)) % 360).toFixed(1), across ? 1 : 0]; };
// the north side of the eastern half (ways 210, 171, 8 run westwards): a point v metres north of the line at easting x
const north = (x, v = 6.5) => { const w = x > 380.51 ? 8 : x > 233.37 ? 171 : x > 217.12 ? 211 : 210, P = R[w]; let i = 1; while (i < P.length - 1 && P[i][0] > x) i++; const [ax, az] = P[i - 1], [bx, bz] = P[i]; return [x, +(az + (bz - az) * (x - ax) / (bx - ax) - v).toFixed(2)]; };
const run = (a, b, v) => { const n = Math.max(1, Math.ceil(Math.abs(b - a) / 4)); return Array.from({ length: n + 1 }, (_, i) => north(a + (b - a) * i / n, v)).flat(); };

export default () => ({
  roads: [210, 211, 171, 8].map(w => [w, ...R[w].flatMap(p => [...p, 6.4])]),
  gutters: [
    // the row of set stones along the south edge of the eastern half
    band(210, 0, length(210), -3.2, -2.75), band(211, 0, length(211), -3.2, -2.75), band(171, 0, length(171), -3.2, -2.75), band(8, 0, length(8), -3.2, -2.75),
    // the loop at the west end: on the north side, and on both between the perpendicular rows
    band(78, 76, 170, 2.65, 3.1), band(78, 100, 170, -3.1, -2.65),
  ],
  // paved where cars stand beside the road (top views), and the drives through the verge to the gates
  // behind the set stones the south side is paved (top views); the north side is verge
  asphalt: [band(210, 0, 44, -4.3, -3.1), band(171, 0, 124, -4.3, -3.1), band(8, 0, length(8), -4.3, -3.1), band(210, 51, 68, -8.2, -3), band(171, 139, 148, -8.2, -3), [311.5, -233.2, 316.6, -233.2, 316.6, -230.3, 311.5, -230.3], [258.2, -241.8, 263.2, -241.8, 263.2, -239, 258.2, -239], // the last two: under measured cars that stood on the 8 m road's apron
    [...run(256, 250.5, 3), ...run(250.5, 256, 6.1)], [...run(341, 335.5, 3), ...run(335.5, 341, 6.1)]],
  area: [band(210, 51, 68, -8.2, -3.2), band(171, 124, 148, -8.2, -3.2), band(210, 70, 84, 3.2, 6.2)],
  cars: [...[53, 60, 65].map(s => car(210, s, -5.6, 1)), car(171, 143, -5.6, 1), car(210, 77, 4.6, 0)],
  pavers: [band(210, 72, 83, 3.25, 6.1)],
  fences: [
    // way 8 (x 450-381): dark board fences (own, in build), then iron bars with a brick footing
    ['basebars', ...run(404, 383, 6.6)],
    // way 171: iron bars with growth behind, the brown gate, brown bars west of the clipped hedge
    ['bars', ...run(369, 353, 6.5)], ['brownbars', ...run(341, 335.5, 6.6)], ['brownbars', ...run(322, 318, 6.5)],
    ['bars', ...run(256, 250.5, 6.6)],
  ],
  clipped: [[1.8, ...north(352, 7), ...north(341.5, 7)], [1.7, ...north(335, 6.8), ...north(322.5, 6.8)],
    // the tall hedge behind the grey board fence
    [2.3, ...north(289.8, 7.3), ...north(277, 7.3)], [2.3, ...north(277, 7.3), ...north(262, 7.3)], [2.3, ...north(250, 7.3), ...north(257, 7.3)]],
  hedges: [[1.6, ...run(186, 180, 9.2)], [1.6, ...run(172, 160, 9.2)]], // behind the verge trees, open at the big one
  build: ({ T, scene, put, box, tint, canvas, tex, addObstacle, height }) => {
    const rod = (a, b, h, y, t, c) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); put(tint(box(l, h, t, 0, y + h / 2, 0), c), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(a[1] - b[1], b[0] - a[0])); };
    const line = (P, e, f) => { for (let i = 2; i < P.length; i += 2) { const ax = P[i - 2], az = P[i - 1], L = Math.hypot(P[i] - ax, P[i + 1] - az), n = Math.max(1, Math.round(L / e)); for (let j = 0; j < n; j++) { const q = t => [ax + (P[i] - ax) * t / n, az + (P[i + 1] - az) * t / n]; f(q(j), q(j + 1)); for (const t of [.25, .75]) addObstacle(...q(j + t), .5, 'fence'); } } };
    const post = ([x, z], w, h, c) => { put(tint(box(w, h, w, 0, h / 2, 0), c), x, z, 0); addObstacle(x, z, w / 2); };
    // boards lying flat between square posts on a concrete footing
    const boards = (P, h, board, postC, foot, bw, gap) => line(P, 2.6, (a, b) => { rod(a, b, .4, -.05, .18, foot); for (let y = .42; y + bw <= h; y += bw + gap) rod(a, b, bw, y, .04, board); post(a, .24, h + .06, postC); post(b, .24, h + .06, postC); });
    boards(run(292, 256.5, 6.5), 1.55, '#8f949a', '#aaa7a0', '#a5a29a', .11, .05); // grey louvres before the white house
    boards(run(250, 236, 6.5), 1.6, '#3d3f42', '#9a8f8b', '#9a918c', .42, .03);   // the stone house
    boards(run(447, 434, 6.6), 1.6, '#474543', '#8d877c', '#a39d92', .16, .05);
    boards(run(432, 405.5, 6.6), 1.6, '#474543', '#8d877c', '#a39d92', .16, .05);
    for (const x of [428.5, 415]) line(run(x + 1.6, x - 1.6, 6.55), 4, (a, b) => rod(a, b, 1.7, 0, .3, '#c4c1ba')); // the grey wall panels with letter boxes
    // the low wall of quarried stone at the corner of the side street
    line(run(202, 160, 6.6), 3, (a, b) => { rod(a, b, .55, -.05, .35, '#a89c86'); rod(a, b, .07, .5, .42, '#bcb4a2'); });
    // the brick gate with its small roof, and the cream wall west of it
    for (const x of [156.5, 153.5]) post(north(x, 6.5), .55, 1.9, '#8a5a42');
    rod(north(157.2, 6.5), north(152.8, 6.5), .14, 1.9, 1, '#5a3a30'); rod(north(155.8, 6.6), north(154.2, 6.6), 1.6, 0, .08, '#3b2a22');
    line(run(150, 130, 6.6), 3, (a, b) => { rod(a, b, 1.45, -.05, .2, '#cdbf9e'); rod(a, b, .08, 1.4, .28, '#8a5a42'); });
    // the fence of brick piers with dark panels cut in an irregular web
    const [c, g] = canvas(256); g.clearRect(0, 0, 256, 256); g.strokeStyle = '#2b2c2e'; g.lineWidth = 18; g.strokeRect(0, 0, 256, 256);
    for (const [a, b, d, e] of [[0, 70, 110, 0], [30, 256, 90, 0], [0, 180, 256, 110], [60, 0, 170, 256], [110, 0, 80, 120], [80, 120, 200, 256], [140, 0, 256, 190], [170, 100, 256, 30], [0, 130, 80, 120], [120, 190, 256, 200]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(d, e); g.stroke(); }
    const web = new T.MeshStandardMaterial({ map: tex(c), alphaTest: .2, side: T.DoubleSide, roughness: .8 });
    line(run(318, 303.5, 6.5), 3.6, (a, b) => { rod(a, b, .7, -.05, .24, '#9c7b62'); post(a, .42, 1.75, '#9c7b62'); post(b, .42, 1.75, '#9c7b62');
      const x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, m = new T.Mesh(new T.PlaneGeometry(Math.hypot(b[0] - a[0], b[1] - a[1]) - .45, .95), web); m.position.set(x, 1.13, z); m.rotation.y = Math.atan2(a[1] - b[1], b[0] - a[0]); m.castShadow = true; scene.add(m); });
    // the cycle lanes of the eastern half: a broken white line 1.9 m from the middle on both sides, and the painted bicycles
    const flat = (pts, y, m) => { const P = [], U = [], I = []; for (const [q, uv] of pts) { P.push(q[0], y, q[1]); U.push(...uv); } for (let i = 0; i < pts.length / 4; i++) { const e = i * 4; I.push(e, e + 1, e + 2, e, e + 2, e + 3); } const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); G.setIndex(I); G.computeVertexNormals(); if (G.attributes.normal.getY(0) < 0) { G.setIndex(I.reduce((o, _, i) => (i % 3 ? o : [...o, I[i], I[i + 2], I[i + 1]]), [])); G.computeVertexNormals(); } const M = new T.Mesh(G, m); M.receiveShadow = true; M.userData.cls = 'ground'; scene.add(M); };
    const paint = o => new T.MeshStandardMaterial({ color: '#e4e2da', transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6, ...o });
    const dash = [];
    for (const w of [210, 211, 171]) for (let s = .5; s + 1.4 < length(w); s += 2.7) for (const v of [-1.9, 1.9]) for (const [a, b, d] of [[s, -.06, 0], [s + 1.4, -.06, 0], [s + 1.4, .06, 0], [s, .06, 0]]) dash.push([at(w, a, v + b), [d, d]]);
    flat(dash, .02, paint({ opacity: .8 }));
    const [bc, bg] = canvas(128); bg.clearRect(0, 0, 128, 128); bg.strokeStyle = '#fff'; bg.lineWidth = 6; bg.lineCap = 'round';
    for (const x of [30, 98]) { bg.beginPath(); bg.arc(x, 82, 24, 0, 6.29); bg.stroke(); } bg.beginPath(); for (const [a, b, d, e] of [[30, 82, 52, 46], [52, 46, 86, 46], [86, 46, 62, 82], [62, 82, 30, 82], [52, 46, 62, 82], [86, 46, 98, 82], [52, 46, 48, 34], [86, 46, 82, 30]]) { bg.moveTo(a, b); bg.lineTo(d, e); } bg.stroke();
    const bike = paint({ map: tex(bc), opacity: .85 }), marks = [[210, 3, -1], [210, 15, 1], [210, 28, 1], [210, 28, -1], [171, 8, 1], [171, 65, -1], [171, 70, 1], [171, 80, 1], [171, 95, 1]];
    for (const [w, s, side] of marks) { const v = 2.5 * side, L = .8 * side, W = .45 * side; flat([[at(w, s - L, v - W), [0, 0]], [at(w, s + L, v - W), [1, 0]], [at(w, s + L, v + W), [1, 1]], [at(w, s - L, v + W), [0, 1]]], .021, bike); }
    // the yellow zigzag that keeps a place free on the south side of the loop
    const yellow = [], seg = (p, q) => { const dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz), n = [-dz / l * .06, dx / l * .06]; yellow.push([[p[0] - n[0], p[1] - n[1]], [0, 0]], [[q[0] - n[0], q[1] - n[1]], [0, 0]], [[q[0] + n[0], q[1] + n[1]], [0, 0]], [[p[0] + n[0], p[1] + n[1]], [0, 0]]); };
    const Z = [[159, -3.3], [159, -6.2], [166, -6.2], [166, -3.3], [159, -3.3], [161, -6.2], [163, -3.3], [165, -6.2], [166, -3.3]].map(([s, v]) => at(78, s, v)); for (let i = 1; i < Z.length; i++) seg(Z[i - 1], Z[i]);
    flat(yellow, .022, new T.MeshStandardMaterial({ color: '#d8b21c', roughness: 1, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }));
    // the green posts between the carriageway and the pavement by the bus stop
    for (let s = 28; s <= 58; s += 1.7) { const [x, z] = at(156, s, 4.15); put(tint(box(.09, .95, .09, 0, .47, 0), '#2e4a3e'), x, z, 0); put(tint(box(.14, .1, .14, 0, .99, 0), '#2e4a3e'), x, z, 0); addObstacle(x, z, .08); }
    // the three wooden gazebos with red roofs in the kindergarten's garden
    for (const x of [109.5, 105, 100.5]) { const z = -248.6;
      for (const [a, b] of [[-1.2, -1], [1.2, -1], [-1.2, 1], [1.2, 1]]) { put(tint(box(.14, 2.1, .14, a, 1.05, b), '#6e3b26'), x, z, 0); addObstacle(x + a, z + b, .12); }
      for (const k of [-1, 1]) put(tint(box(1.75, .09, 2.5, 0, 0, 0).rotateZ(-k * .48).translate(k * .76, 2.45, 0), '#9a4430'), x, z, 0);
      put(tint(box(1.6, .08, .8, 0, .76, 0), '#7a4a2e'), x, z, 0); for (const b of [-.65, .65]) put(tint(box(1.6, .07, .28, 0, .45, b), '#7a4a2e'), x, z, 0); addObstacle(x, z, .8); }
    // the signs: residential area at the Keve utca corner, the lane sign with 40 by the western end of the cycle lanes (both seen from the west half)
    const sign = (x, z, ry, draw, y, w, h) => { const [c, g] = canvas(128); g.clearRect(0, 0, 128, 128); draw(g); const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tex(c), side: T.DoubleSide, alphaTest: .5 })); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); };
    const pole = (x, z, h) => { put(tint(box(.07, h, .07, 0, h / 2, 0), '#8b8e90'), x, z, 0); addObstacle(x, z, .1); };
    pole(114.4, -259.6, 2.6); sign(114.4, -259.55, Math.PI / 2, g => { g.fillStyle = '#1c5aa8'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(66, 36); g.lineTo(90, 16); g.lineTo(114, 36); g.lineTo(114, 62); g.lineTo(66, 62); g.fill(); g.fillRect(14, 22, 38, 18); g.fillRect(30, 62, 14, 44); g.beginPath(); g.arc(37, 52, 8, 0, 6.3); g.arc(88, 80, 7, 0, 6.3); g.fill(); g.fillRect(82, 88, 12, 26); g.beginPath(); g.arc(56, 108, 7, 0, 6.3); g.fill(); }, 2.6, .9, .9);
    const [sx, sz] = [128, -262.1]; pole(sx, sz, 3);
    sign(sx - .06, sz, -Math.PI / 2, g => { g.fillStyle = '#1c5aa8'; g.fillRect(14, 0, 100, 128); g.fillStyle = g.strokeStyle = '#fff'; g.lineWidth = 9; for (const x of [40, 88]) { g.beginPath(); g.moveTo(x, 118); g.lineTo(x, 24); g.stroke(); g.beginPath(); g.moveTo(x - 12, 32); g.lineTo(x, 10); g.lineTo(x + 12, 32); g.fill(); } g.lineWidth = 4; g.setLineDash([14, 10]); g.beginPath(); g.moveTo(64, 8); g.lineTo(64, 120); g.stroke(); g.setLineDash([]); for (const x of [78, 100]) { g.beginPath(); g.arc(x, 92, 10, 0, 6.3); g.stroke(); } }, 2.75, .7, .9);
    sign(sx - .06, sz, -Math.PI / 2, g => { g.fillStyle = '#c81e1e'; g.beginPath(); g.arc(64, 64, 62, 0, 6.3); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 64, 48, 0, 6.3); g.fill(); g.fillStyle = '#111'; g.font = 'bold 58px Arial'; g.textAlign = 'center'; g.fillText('40', 64, 85); }, 1.9, .65, .65);
  },
});
