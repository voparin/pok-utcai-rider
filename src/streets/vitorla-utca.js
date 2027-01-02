// Vitorla utca: the wide end by house 149 (way 175), the single 3 m lane before houses 149, 145, 146 and 148 (way 22) and its mouth at Nánási út (way 200).
// Read off 360-degree photos of 2025-26, fixed to house walls and corners: docs/utcak/vitorla-utca.md. s along the mapped line, v to its right (south on way 22), metres.
export default ({ on }) => {
  const A = 22, B = 175, C = 200;
  const lerp = (T, s, k = 1) => { let i = 1; while (i < T.length - 1 && T[i][0] < s) i++; const [a, b] = [T[i - 1], T[i]], t = Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0]))); return a[k] + (b[k] - a[k]) * t; };
  const strip = (w, a, b, f, g, d = 4) => { const n = Math.max(1, Math.ceil((b - a) / d)), o = [], F = typeof f === 'number' ? () => f : f, G = typeof g === 'number' ? () => g : g; for (let i = 0; i <= n; i++) { const s = a + (b - a) * i / n; o.push(...on(w, s, F(s))); } for (let i = n; i >= 0; i--) { const s = a + (b - a) * i / n; o.push(...on(w, s, G(s))); } return o; };
  // [s, middle of the lane, width]
  const E = [[4, -1, 4.2], [10, -1.2, 3.2], [30, -1.2, 3], [62, -.8, 3.1], [70, -.6, 3.3], [80, -.2, 3], [95, 0, 3], [120, 0, 3], [150, -.4, 3.2], [165, -.6, 3], [210, -.6, 3], [237, -1, 3.6], [250, -2, 3.2], [265, -2.2, 3.3], [280, -1.8, 3.3], [292, -.8, 3.4], [310, -.6, 3.5]];
  const mid = s => lerp(E, s), L = s => mid(s) - lerp(E, s, 2) / 2, R = s => mid(s) + lerp(E, s, 2) / 2;
  const line = (w, ...P) => P.flatMap(p => on(w, ...p)), deg = (w, s) => { const a = on(w, s - .5), b = on(w, s + .5); return Math.atan2(b[0] - a[0], b[1] - a[1]) * 180 / Math.PI + 90; };
  const car = (w, s, v, side = 0) => [...on(w, s, v), +((deg(w, s) + (side ? 90 : 0) + 720) % 360).toFixed(1), side ? 0 : 1];
  const every = (a, b, d) => { const o = []; for (let s = a; s <= b + .01; s += d) o.push(+s.toFixed(2)); return o; };
  const gridA = [strip(A, 19, 55.4, s => R(s) + .55, 5.7), strip(A, 83.5, 155.6, s => R(s) + .55, 6.4), strip(A, 155.6, 162.6, s => R(s) + .55, 6.1), strip(A, 267, 315, s => R(s) + .5, 6.2), line(A, [55.4, 1], [60.2, 1.4], [60.4, 13], [55.4, 13])];
  const mouths = [ // asphalt where the side streets open: wider than the two lanes that meet
    line(A, [3, -1.5], [14.8, -1.5], [14.8, 1], [13.8, 4.2], [11.5, 6.8], [9.5, 8], [5, 3], [3.5, .5]), // Malomkerék utca: the corner is paved between the two lanes (photos from s 8 and 10)
    line(A, [58.5, -2.4], [61, -7], [71, -7], [72.5, -3.6], [76, -1.8], [76, 1.2], [72.4, 2.2], [70.6, 5], [70, 12], [61, 12], [60.8, 2.4], [58.5, .8]), // Varsa utca
    line(A, [143.5, -1.8], [146.6, -4.6], [147.4, -9], [154.6, -9], [155.6, -4.6], [158.5, -2], [158.5, 0], [143.5, 0]), // Pákász utca
    line(A, [176.5, -1], [189.5, -1], [189.5, .9], [186.6, 4.4], [186.2, 9], [180.2, 9], [179.8, 4.4], [176.5, .9]), // Váci Mihály tér
    line(A, [203.5, -1], [216.5, -1], [216.5, .9], [213.6, 4.6], [213.4, 10], [207.4, 10], [206.4, 4.6], [203.5, .9]), // road beside the kindergarten
    line(A, [228.5, -2.4], [236, -3.8], [237.8, -9], [242.2, -9], [243.6, -4.4], [247, -3.6], [247, 0], [228.5, 0]), // Csónakház utca
  ];
  return {
    asphalt: mouths,
    roads: [[A, 122.97, -88.12, 6.5, ...E.flatMap(([s, , w]) => [...on(A, s, mid(s)), w]), ...on(A, 316.4, .3), 4.6]],
    ground: [
      { way: A, pave: [[.4, 8.2, -2.75, -2.3]], patch: [[27, 31, -2.7, -1.2, 0], [36, 39, -1.2, .3, 0], [84, 93, -1.5, 1.5, 0], [95.5, 103, -.5, .3, 1], [103, 104.6, -1.5, 1.5, 1], [88.5, 90.5, -1.5, 0, 1]], grate: [[210.3, -.1], [208, 2.8]] },
      { way: A, pave: [[222.4, 225.8, -2.4, 1]], tone: [44, 2, -14] }, // red strip across the lane by the kindergarten
      { way: B, pave: [[9, 40, -16.4, -9]], tone: [24, 6, -14] }, // brown blocks: the parking place opposite house 149
      { way: B, pave: [[38.5, 48.5, -6.4, 1.6]], tone: [30, 2, -11], kerb: [[4, 36, -1.05, .1], [49, 72, -5.35, .08]] },
    ],
    gutters: [...[[19, 60], [84, 179], [187, 204]].map(([a, b]) => strip(A, a, b, R, s => R(s) + .55)), ...[[9, 15], [90, 120], [166, 180], [186, 200]].map(([a, b]) => strip(A, a, b, s => L(s) - .4, L)), strip(A, 267, 312, R, s => R(s) + .45)],
    bays: [...gridA, strip(B, 9, 40, -16.4, -9)],
    nobays: [strip(A, 12, 59, -1, 9.5), strip(A, 78, 165, .4, 9.5), strip(A, 262, 316, 0, 9.5)],
    area: [strip(A, -1, 12, -3, 3), strip(B, 0, 44, -5.8, 1), strip(A, 12, 55.4, -1, 9.5), line(A, [55.4, -1], [74, -1], [74, 13.6], [55.4, 13.6]), strip(A, 78, 165, -1, 9), strip(A, 262, 314, -1, 9)],
    cars: [...[4.2, 6.8, 9.5, 12].map(v => car(A, 57.9, v, 1)), ...[[4.6, -2.6], [10, -2.6], [31, -2.3], [37, -1.4]].map(([s, v]) => car(B, s, v, 1)), ...[28, 33, 39, 44.5, 48.5, 51, 53.5].map(s => car(A, s, 3.2)), ...[86.8, 90, 96.5, 99, 101.5, 104, 106.5, 109.5, 112, 114.5, 117, 121, 123.5, 126, 131, 134, 136.5, 139, 141.5, 144.2, 146.8, 149.4, 152, 154.6, 157, 159.5].map(s => car(A, s, R(s) + 2.7)), ...[296.4, 299.6, 303.8, 306.8, 311.6].map(s => car(A, s, R(s) + 2.8))],
    // paths to the street doors: 149, then 145, 146, 148
    walks: [[2, ...line(A, [11.6, -1.8], [11.8, -11.8])], [2, ...line(A, [39.6, -2], [39.8, -12.2])], [2, ...line(A, [90, -.8], [89.8, -9.9])], [2, ...line(A, [103, -.8], [103.4, -9.9])], [2, ...line(A, [122.4, -.8], [122.5, -9.9])], [1.9, ...line(A, [133.8, -.8], [134, -14])],
      [2, ...line(A, [182.6, -1.5], [182.6, -11.2])], [2, ...line(A, [198, -1.5], [197.8, -11.2])], [2, ...line(A, [213.4, -1.6], [214.2, -11.2])], [1.9, ...line(A, [240.4, .2], [242, 5], [244, 10])], [2, ...line(A, [260.4, -3.4], [259.6, -10.9])]],
    hydrants: [on(A, 236, 2.6)],
    nolamps: [[196.8, -81.2], [205.8, -81.2], [212.5, -79.6], [263.2, -81], [275.4, -78.3], [282.2, -79.2], [311, -77.1]],
    lamps: [[...on(A, 24, -4.9), 6, null], [...on(A, 183.8, -3.4), 6, null], [...on(A, 262.3, -5.4), 6, null], [265, -77.8, 5, null]],
    clipped: [[1.5, ...on(A, -.6, -3.3), ...on(A, 9.4, -3.3)], [1.5, ...on(B, 3.2, 1.75), ...on(B, 9, 1.75)], [.9, ...on(A, 19, -4.4), ...on(A, 31, -4.2)], [1, ...on(A, 217, 2.4), ...on(A, 231, 2.2)], [.8, ...on(A, 248, 1.2), ...on(A, 260, 1)], [.8, ...on(A, 125, -3.2), ...on(A, 131.6, -3.2)], [1.1, ...on(A, 159.6, -3.6), ...on(A, 170, -3.4)], [1.1, ...on(A, 171, -3.4), ...on(A, 180.4, -3.4)], [1.6, ...on(A, 303, -4.4), ...on(A, 314, -4.2)]],
    fences: [
      ['redwood', ...line(A, [17, -7], [26, -7])], ['oldwood', ...line(A, [31, -8.6], [37.6, -8.6])],
      ['stake', ...line(A, [92.2, -6.2], [97.4, -6.2])], ['greennet', ...line(A, [98, -4.4], [101.6, -4.4])],
      ['greenslat', ...line(A, [115, -3.6], [121, -3.6])], ['oldwood', ...line(A, [171, -8.6], [178.4, -8.6])], ['stake', ...line(A, [184.4, -8], [184.4, -5.2], [196.6, -5.2])], ['lattice', ...line(A, [205, -9], [211, -9])], ['stake', ...line(A, [262, -7.4], [272, -7.4])],
    ],
    lowclear: [...every(248, 260, 2).map(s => [...on(A, s, 1.2), 1.7]), ...every(160, 180, 2).map(s => [...on(A, s, -3.6), 1.6]), ...every(125, 131, 2).map(s => [...on(A, s, -3.2), 1.6]), ...every(20, 57, 2.5).map(s => [...on(A, s, 3.4), 2.6]), ...every(84, 155, 2.5).map(s => [...on(A, s, 4.4), 2.6]), ...every(156, 162, 2).map(s => [...on(A, s, 4), 2.6]), ...every(268, 314, 2.5).map(s => [...on(A, s, 4), 2.8]), ...every(1, 9, 2).map(s => [...on(A, s, -3.4), 1.5]), ...every(3, 9, 1.5).map(s => [...on(B, s, 1.75), 1.2]), ...every(10, 13, 1.5).flatMap(s => [-3, -5, -7].map(v => [...on(A, s, v), 1.7])), ...every(19, 31, 2).map(s => [...on(A, s, -4.6), 1.6]), ...every(103.5, 121, 2).map(s => [...on(A, s, -3.8), 1.4]),
      ...every(214, 231, 2).map(s => [...on(A, s, 4), 1.8]), ...[39.7, 89.9, 103.2, 122.4, 133.9, 182.6, 197.9, 213.8, 260].flatMap(s => [-3, -5, -7, -9].map(v => [...on(A, s, v), 1.9])), ...every(171, 197, 2).map(s => [...on(A, s, -5.4), 1.2])],
    known: [[301.8, -76.2, 'pine', [3, 11.5, 3], null, on(A, 179.8, -6.6)], [418.5, -54.5, 'silver', [5, 14, 4], null, on(A, 297, 7.4)], [410.5, -53.5, 'silver', [5, 13, 4], null, on(A, 289, 7.4)], [400.5, -55.5, 'broad', [4.6, 13.7, 3], null, on(A, 278.6, 7.4)], [221.2, -86.8, 'broad', [2.6, 7.5, 2.4]], [227.2, -85.2, 'plum', [2.4, 6.1, 1.6], [.75, .38, .55], on(A, 106.6, -6.4)], [266.8, -85.2, 'plum', null, [.75, .38, .55]], [269.8, -89.8, 'plum', null, [.75, .38, .55]], [270.8, -85.2, 'broad'], [143.2, -94.8, 'thuja', [2.2, 9.8, .3], null, on(A, 15.5, -7)], [153.2, -93.8, 'spruce', [3, 13.4, .8], null, on(A, 28.8, -7.2)]],
    plants: [['thuja', ...on(A, 115.4, -7.2), 1, [2.5, 11, .2]], ['thuja', ...on(A, 119.2, -7.2), 1, [2.2, 10, .2]], ['birch', ...on(A, 97.4, -7.4), .8], ['willow', ...on(A, 153, 8), .75, [3.4, 9, 1.6]], ['thuja', ...on(A, 187, 2.6), .7, [1, 4, -.1]]],
    clear: [[...on(A, 57.9, 8), 2.4], [295.5, -71.5, .8], [351.5, -64.5, .8], [381.5, -60.5, .8], [280.2, -81.2, 1.6]],
    build: ({ map, photo, gridStone, T, scene, put, box, tint, height, addObstacle, canvas, tex, own }) => {
      const one = (g, c, x, z, a = 0, y) => put(tint(g.index ? g.toNonIndexed() : g, c), x, z, a, y), cyl = (a, b, h, n = 8) => new T.CylinderGeometry(a, b, h, n).translate(0, h / 2, 0), yaw = (w, s) => -Math.atan2(...(([a, b]) => [b[1] - a[1], b[0] - a[0]])([on(w, s - .5), on(w, s + .5)]));
      { // grass pavers of concrete with long slots, worn and half filled with earth
        const P = [], U = [], I = [];
        for (const q of gridA) { const n = q.length / 2, e = P.length / 3; for (let i = 0; i < n; i++) { const X = q[2 * i], Z = q[2 * i + 1]; P.push(X, .012, Z); U.push((X * .992 + Z * .122) / 1.11, (Z * .992 - X * .122) / 1.11); } for (let i = 0; i < n / 2 - 1; i++) { const a = e + i, b = e + i + 1, c = e + n - 2 - i, d = e + n - 1 - i; I.push(a, b, c, a, c, d); } }
        const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); G.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); G.setIndex(I);
        const M = new T.Mesh(G, new T.MeshStandardMaterial({ map: gridStone(.45), roughness: 1, color: '#b3ab9e', side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })); M.receiveShadow = true; scene.add(M); }
      // small sheds beside the paths: s, v of the middle, wall colour, side of the louvred door (1 east, -1 west), roof
      const shed = (s, v, c, side, roof, l = '#e4e0d6') => { const [x, z] = on(A, s, v), a = yaw(A, s); one(box(1.5, 2.35, 2.2, 0, 1.17, 0), c, x, z, a); one(box(1.75, .1, 2.45, 0, 2.4, 0), roof, x, z, a); one(box(.05, 1.95, 1.7, side * .77, 1.05, 0), l, x, z, a); for (let i = 0; i < 12; i++) one(box(.03, .05, 1.56, side * .8, .22 + i * .15, 0), '#b9b5aa', x, z, a); addObstacle(x, z, 1.1, 'shed'); };
      shed(87.9, -8, '#b9c2ad', 1, '#3a3634'); shed(105.6, -7.6, '#a9b7a0', -1, '#4d6b46'); shed(124.8, -7.8, '#a9b7a0', -1, '#4d6b46'); shed(180.7, -8.2, '#3f6f44', 1, '#35503a'); shed(200, -8.4, '#3f6f44', -1, '#35503a'); shed(216.2, -8.6, '#4a7a3f', -1, '#35503a'); shed(257.8, -8, '#4d8a55', 1, '#2f3230');
      { // near-black fence of level boards before house 145
        const n = 5, a = yaw(A, 109); for (let i = 0; i < n; i++) { const s = 105.6 + 1.85 * (i + .5), [x, z] = on(A, s, -3.7); for (let k = 0; k < 10; k++) one(box(1.8, .145, .03, 0, .16 + k * .165, k % 2 ? .02 : -.02), k % 2 ? '#2b2826' : '#332f2c', x, z, a); one(box(.09, 1.8, .09, -.92, .9, 0), '#242120', x, z, a); for (const e of [-.6, 0, .6]) addObstacle(...on(A, s + e, -3.7), .3, 'fence'); } }
      { // glazed street doors: a grid of panes in a painted frame
        const wall = (b, i) => { const p = map.b[b].p, n = p.length / 2, a = [p[2 * i], p[2 * i + 1]], e = [p[2 * ((i + 1) % n)], p[2 * ((i + 1) % n) + 1]], l = Math.hypot(e[0] - a[0], e[1] - a[1]), ux = (e[0] - a[0]) / l, uz = (e[1] - a[1]) / l, nx = uz, nz = -ux; return { y: map.b[b].base ?? height(...a), t: Math.atan2(nx, nz), at: (q, d) => [e[0] - ux * q + nx * d, e[1] - uz * q + nz * d] }; };
        for (const [b, i, q, frame, glass] of [[149, 21, 4.7, '#6b4a30', '#c9b98e'], [149, 21, 31.8, '#dfddd5', '#5b666a'], [145, 8, 7.4, '#d9d8d0', '#4d5658'], [145, 8, 21.35, '#c9cac4', '#4d5658'], [145, 8, 40.3, '#d9d8d0', '#4d5658'], [146, 11, 9.05, '#e2e0d8', '#5b666a'], [146, 11, 24.75, '#e2e0d8', '#5b666a'], [146, 11, 40.85, '#e2e0d8', '#5b666a'], [148, 9, 7.45, '#dcdad2', '#2b3236']]) {
          const W = wall(b, i); one(box(1.66, 2.2, .05, 0, 1.1, 0), frame, ...W.at(q, .05), W.t, W.y); for (const e of [-1, 1]) for (let r = 0; r < 4; r++) one(box(.62, .42, .02, e * .4, .36 + r * .5, 0), glass, ...W.at(q, .08), W.t, W.y); } }
      { // glazed terraces against the ground floor: a light frame, two bars across, a flat roof
        const G = new T.MeshStandardMaterial({ color: '#a9b4b2', transparent: true, opacity: .45, roughness: .3, depthWrite: false, side: T.DoubleSide });
        for (const [s0, s1, v0, v1, c] of [[188, 194, -11.7, -9.2, '#e2e0d8'], [107.4, 113.4, -10.3, -8, '#dcdad2'], [262.4, 268, -11, -8.6, '#dcdad2'], [268, 273, -11, -8.6, '#a5552f']]) { const m = (s0 + s1) / 2, l = s1 - s0, a = yaw(A, m), n = Math.round(l / 1.2), [x, z] = on(A, m, v1), [X, Z] = on(A, m, (v0 + v1) / 2);
          for (let i = 0; i <= n; i++) one(box(.07, 2.35, .07, -l / 2 + l * i / n, 1.17, 0), c, x, z, a); for (const y of [.08, .85, 2.3]) one(box(l, .07, .07, 0, y, 0), c, x, z, a); one(box(l + .2, .05, v1 - v0 + .2, 0, 2.38, 0), '#c9c6bb', X, Z, a); for (const e of [-1, 1]) for (const y of [.08, .85, 2.3]) one(box(.07, .07, v1 - v0, e * l / 2, y, 0), c, X, Z, a);
          const M = new T.Mesh(new T.PlaneGeometry(l, 2.2), G); M.position.set(x, height(x, z) + 1.2, z); M.rotation.y = a; own.add(M); for (let e = .3; e < l; e += .8) addObstacle(...on(A, s0 + e, v1), .4, 'fence'); } }
      { // creeper over the recessed west bay of house 146, open round the windows
        const p = map.b[146].p, F = [286.5, -90.7], K = [297.1, -89.5], l = Math.hypot(K[0] - F[0], K[1] - F[1]), ux = (K[0] - F[0]) / l, uz = (K[1] - F[1]) / l, nx = -uz, nz = ux, base = map.b[146].base ?? height(...F), M = new T.MeshStandardMaterial({ map: photo.leaf_ivy, alphaTest: .4, color: '#c3d69a', roughness: .9, side: T.DoubleSide }), rnd = (n => () => (n = n * 16807 % 2147483647) / 2147483647)(146);
        for (let t = .3; t < 6.2; t += .55) for (let y = .3; y < 13.6; y += .55) { const f = y % 2.8; if (f > .6 && f < 2.5 && (t > .9 && t < 2.9 || t > 3.5 && t < 5.1)) continue; const w = .55 * (1.5 + rnd() * .7), g = new T.PlaneGeometry(w, w), U = g.attributes.uv, u0 = rnd(), v0 = rnd(); for (let i = 0; i < U.count; i++) U.setXY(i, u0 + U.getX(i) * w / 1.5, v0 + U.getY(i) * w / 1.5); own.add(new T.Mesh(g.rotateZ(rnd() * 6.28).rotateX((rnd() - .5) * .5).rotateY(Math.atan2(nx, nz) + (rnd() - .5) * .5).translate(F[0] + ux * t + nx * .16, base + y, F[1] + uz * t + nz * .16), M)); } }
      for (const [s, v] of [[156.6, -8.4], [157.8, -9.4], [158.8, -8.2], [159.8, -9.6], [158, -11]]) { // clump of giant reed
        const [x, z] = on(A, s, v); for (let i = 0; i < 26; i++) { const k = i * 37 % 26 / 26, t = i * 2.4, h = 2.4 + k * 1.6, X = x + Math.cos(t) * (.2 + k * .5), Z = z + Math.sin(t) * (.2 + k * .5); one(new T.CylinderGeometry(.014, .02, h, 5).translate(0, h / 2, 0), '#8f9a58', X, Z);
          for (let j = 0; j < 7; j++) one(new T.PlaneGeometry(.06, .62).translate(0, .3, 0).rotateX(.7 + j % 3 * .25).rotateY(j * 2.2 + i).translate(0, h * (.3 + j * .1), 0), ['#6f8a45', '#7f9a50', '#5f7a3d'][j % 3], X, Z); } addObstacle(x, z, .7, 'bush'); }
      const post = (s, v, h = 2.6, w = A) => { const [x, z] = on(w, s, v); one(cyl(.03, .03, h), '#a5a9aa', x, z); addObstacle(x, z, .08, 'post'); return [x, z]; };
      { // yellow board of children crossing on the lamp by the first door of 146
        const [x, z] = on(A, 183.8, -3.4), [c, g] = canvas(256, 384); g.fillStyle = '#e3d400'; g.fillRect(0, 0, 256, 384); g.fillStyle = '#1d1d1a'; g.textAlign = 'center'; g.font = '700 46px Barlow'; g.fillText('VIGYÁZZ!', 128, 62); g.font = '700 38px Barlow'; g.fillText('gyermekek', 128, 350); const tri = (r, f) => { g.fillStyle = f; g.beginPath(); for (let i = 0; i < 3; i++) g.lineTo(128 + r * Math.cos(-Math.PI / 2 + i * 2.0944), 215 + r * Math.sin(-Math.PI / 2 + i * 2.0944)); g.closePath(); g.fill(); }; tri(110, '#c8201c'); tri(76, '#fff');
        for (const [d, r] of [[.12, Math.PI / 2], [-.12, -Math.PI / 2]]) { const M = new T.Mesh(new T.PlaneGeometry(.5, .75), new T.MeshStandardMaterial({ map: tex(c), roughness: .7 })); M.rotation.y = yaw(A, 184) + r; M.position.set(x + d, height(x, z) + 2.6, z); own.add(M); } }
      for (const [s, v] of [[18, 9.6], [175, 7]]) { const [x, z] = on(A, s, v); one(cyl(.17, .17, 2.2, 14), '#1f5a3c', x, z); one(cyl(.21, .21, .16, 14).translate(0, 2.1, 0), '#184a31', x, z); addObstacle(x, z, .2, 'post'); }
      for (const [s, v] of [[168.6, 1.9], [170, 2.6], [171.4, 2.1], [172.8, 3.2]]) { const [x, z] = on(A, s, v); one(cyl(.42, .44, .22, 16), '#a39c8e', x, z); addObstacle(x, z, .45, 'stone'); } // concrete covers of shafts
      for (const [s, v, r] of [[227.6, -4.9, .42], [228.8, -4.6, .3], [229.8, -4.8, .55], [231.2, -4.7, .32], [232.2, -4.9, .3], [193, -3, .3], [196.4, -2.9, .26], [201, -3, .3], [204.6, -3.1, .34]]) { const [x, z] = on(A, s, v); one(new T.IcosahedronGeometry(r, 1).scale(1.3, .75, .9), s % 2 > 1 ? '#857d70' : '#968e80', x, z, s); addObstacle(x, z, r, 'stone'); } // field stones on the edge
      { const [x, z] = on(A, 214, 4.9 + 1.4), a = yaw(A, 214); one(box(1.1, 1.3, .6, 0, .65, 0), '#8f9492', x, z, a); addObstacle(x, z, .6, 'box'); }
      const plate = (s, v, a, w, rows, way = A) => { const [x, z] = on(way, s, v), [c, g] = canvas(1024, 128 * rows.length); g.fillStyle = '#e9e7e0'; g.fillRect(0, 0, 1024, 128 * rows.length); g.textBaseline = 'middle'; rows.forEach(([t, n], i) => { g.fillStyle = '#2b2b2c'; g.font = '700 74px Georgia, serif'; g.textAlign = 'center'; g.fillText(t, 480, i * 128 + 68, 800); if (n) { g.font = '700 80px Barlow, sans-serif'; g.fillText('→', 960, i * 128 + 64); } });
        const M = new T.Mesh(new T.PlaneGeometry(w - .08, .26 * rows.length), new T.MeshStandardMaterial({ map: tex(c), roughness: .7 })); M.position.set(x + Math.sin(a) * .03, height(x, z) + .92, z + Math.cos(a) * .03); M.rotation.y = a; scene.add(M);
        for (const b of [box(.06, 1.25, .06, -w / 2, .62, 0), box(.06, 1.25, .06, w / 2, .62, 0), box(w + .06, .06, .06, 0, 1.25, 0), box(w - .06, .27 * rows.length, .02, 0, .92, 0)]) one(b, '#dcdad2', x, z, a); for (const e of [-.4, 0, .4]) addObstacle(x + Math.cos(a) * e * w, z - Math.sin(a) * e * w, .15, 'sign'); };
      plate(14, 7.4, Math.PI - .05, 1.7, [['VITORLA UTCA', 0], ['VÁCI MIHÁLY TÉR', 1]], C);
      plate(230.4, -7.2, .12, 1.5, [['CSÓNAKHÁZ UTCA 14-1', 0]]);
      plate(189, 3.4, Math.PI - .12, 1.6, [['VÁCI MIHÁLY TÉR 4-1', 1]]);
    },
  };
};
