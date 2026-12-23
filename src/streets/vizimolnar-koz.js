// Vízimolnár köz: the lane between Vízimolnár utca and Lőpormalom utca (way 367) and its branch to the east (way 368).
// Read off 360-degree photos corrected for the lean of the camera; every number is in the street grid (s along, v to the right, metres).
// On way 367 the photos fit the house walls to about a metre. On way 368 they stand 1.3 m too far north against both house rows (north wall 0.3-2 m farther, south wall 1.1-1.9 m nearer), so its readings are moved 1.3 m south.
export default ({ on }) => {
  const A = 367, B = 368, a = (s, v) => on(A, s, v), b = (s, v) => on(B, s, v), poly = (f, ...q) => q.flatMap(([s, v]) => f(s, v)), row = (way, ...q) => [way, ...q.flatMap(p => p.length === 3 && p[0] < 140 ? [...on(way, p[0], p[1]), p[2]] : p.slice(1))];
  const NODE = ['at', 195.28, 167.88, 5]; // the fork, shared by both ways
  // edges of the branch: north and south outer edge of the paver borders
  const N = s => s < 32 ? -3 : s < 46 ? -3 - (s - 32) / 14 * .2 : -3.2, S = s => s < 32 ? 1.3 : s < 46 ? 1.3 - (s - 32) / 14 * .65 : .65;
  const BORDER = [ // two rows of pale blocks: [way, [s, outer edge, inner edge] ...]
    [A, [14, -2.5, -1.92], [60, -2.48, -1.9], [88.5, -2.45, -1.87]], [A, [9, 2.2, 1.62], [47, 2.25, 1.67]], [A, [57.4, 3.75, 3.2], [58.8, 2.75, 2.2], [60.5, 2.15, 1.6], [62.5, 1.95, 1.37], [84, 1.95, 1.37], [92, 2.4, 1.82], [101, 2.5, 1.92], [120.5, 2.45, 1.87]],
    [B, [10.5, N(10), N(10) + .56], [32, N(32), N(32) + .56], [46, N(46), N(46) + .56], [66, N(60), N(60) + .56]], [B, [9.6, S(10), S(10) - .56], [20, S(20), S(20) - .56]], [B, [24.6, S(25), S(25) - .56], [31, S(31), S(31) - .56]], [B, [39.4, S(39.4), S(39.4) - .56], [46.6, S(46.6), S(46.6) - .56]], [B, [54.6, .65, .09], [66, .65, .09]]];
  const GRID = [ // grass pavers on asphalt bays: the south side of the branch
    poly(b, [10, 1.2], [19.8, 1.2], [19.8, 6.2], [10, 6.2]), poly(b, [25, 1.2], [30.6, 1.2], [30.6, 5.8], [25, 5.8]), poly(b, [40, .8], [46.3, .6], [46.3, 5.8], [40, 5.8]), poly(b, [55.4, .6], [63.4, .6], [63.4, 5.4], [55.4, 5.4])];
  const THUJA = [ // [s, v, crown radius, top] beside the walks to the doors
    ...[[16.9, 5], [16.9, 7.6], [19.8, 5], [19.8, 7.6]].map(q => [...q, .3, 2.3]), [44.5, -9.6, .7, 2.6], [47.1, -9.4, .8, 2.8], [47.1, -7.8, .8, 2.9], [47.1, -6.4, .7, 2.6],
    [60.6, -9.2, .7, 2.4], [60.6, -7, .9, 2.8], [63.5, -9.2, .8, 2.7], [63.5, -6.8, 1, 3.3], [77.9, -8.8, .7, 2.6], [77.9, -7, .7, 2.6], [80.9, -8.4, .8, 2.7]];
  return {
    roads: [
      row(A, ['at', 206.37, 71.84, 7.45], ['at', 205.5, 80.5, 5.2], [15, -.15, 4.7], [36, -.15, 4.7], [47, -.1, 4.8], ['at', 200.48, 122.43, 5.2], [60, -.25, 4.4], [86, -.3, 4.4], [92, 0, 4.7], NODE, [106, .5, 4], [120, .4, 4.1], ['at', 191.8, 193, 4.2], ['at', 191.27, 198.35, 4.15]),
      row(B, NODE, [8, -.85, 4.4], [32, -.85, 4.3], [46, -1.25, 3.9], [66, -1.3, 3.9], [73, -2.1, 4], ['at', 273.91, 176.74, 4.31])],
    ground: [
      { way: A, patch: [[42.6, 46, .2, 1.6, 0]], seam: [[56, -1.9, 56, 1.5], [52.5, 4.2, 61, 3.6], [64.6, -1.9, 64.6, 1.3], [88, -1.9, 88, 1.9], [92.6, -1.8, 92.6, 1.9]], grate: [[11, -2.2], [29.6, -2.1], [31.2, -1.7]] },
      { way: B, seam: [[42.6, -2.7, 42.6, .1], [47, -1.7, 65, -1.6]], grate: [[26.2, 1], [55.6, .3]] }],
    walks: [[1.6, ...a(114, 2.2), ...a(114.4, 8), ...a(115, 13)]], // round the south corner of number 6 to the parking of Lőpormalom utca
    bays: [poly(a, [63, 1.6], [76.2, 1.6], [76.2, 7.2], [64.6, 7.2]), poly(a, [18, -2.2], [29.6, -2.2], [29.6, -7.6], [18, -7.6]),
      poly(a, [55, 1.2], [55.4, 5.9], [57.4, 3.75], [58.8, 2.75], [60.5, 2.15], [62.6, 1.9], [62.6, 1.2]), poly(a, [45.5, 1.6], [45.5, 2.3], [47.7, 2.5], [48.4, 3.6], [50, 3.6], [50, 1.6]), // the two corners at Tóga utca are rounded, asphalt up to the border
      ...GRID],
    area: [poly(a, [9, -2.3], [9, -1], [9, 11], [47, 11.2], [62, 8], [77, 8], [77, 12], [112, 12], [112, 2], [98, -2.5], [82, -2.5], [82, -11.6], [36, -11.6], [36, -2.5], [30, -8], [17.5, -8], [17.5, -2.5]), poly(b, [10, -8.6], [62, -9.4], [66, -3], [64, 6], [40, 6.6], [33, 6.6], [10, 7]), poly(b, [70.5, -4], [74.5, -4], [74.5, -.6], [70.5, -.6])],
    cars: [
      [...a(20.4, -5), 84, 1], [...a(23.4, -5), 84, 1], [...a(26.6, -5.1), 84, 1], [...a(12.8, 7.4), 84, 1], [...a(24.2, 7), 84, 1], [...a(29.8, 6.6), 84, 1],
      [...a(52, -8.4), 83, 1], [...a(72, -8.5), 83, 1], ...[65.4, 68, 70.5, 73].map(s => [...a(s, 4.5), 83, 1]), [...a(97, 8.2), 82, 1], [...a(107.4, 7.6), 82, 1],
      [...b(14, -5.9), 352, 1], [...b(30, -6), 352, 1], [...b(39.4, -6.1), 352, 1], [...b(42.4, -6.1), 352, 1], [...b(48.2, -6.4), 352, 1], [...b(57.2, -6.6), 352, 1],
      [...b(16.8, 3.7), 352, 1], [...b(41.4, 3.4), 352, 1], [...b(44.4, 3.4), 352, 1], [...b(57.4, 3.1), 352, 1]],
    known: [
      [189.5, 137.5, 'broad', [3.6, 10, 3.4]], [185.5, 136.5, 'broad', [4, 10, 3]], [196.8, 127.8, 'broad', [4.2, 7.9, 1.9], null, [195, 129]], [189.5, 145, 'broad', [4.6, 10, 2.6], null, [191.6, 145.4]], [198.2, 173.8, 'birch', [3.2, 13, 2.8]], [197.2, 182, 'birch', [3, 13, 2.4]], [234.8, 180.2, 'broad', [3.6, 9.5, 2.2]], [210.2, 96.2, 'broad', [3.4, 6.6, .9]]],
    plants: [
      ...THUJA.map(([s, v, r, t]) => ['thuja', ...a(s, v), t / 8, [r, t, -.2]]),
      ...[[193.2, 154.3], [189.7, 154.2], [187.3, 154.4], [190.2, 150.9]].map(([x, z]) => ['pine', x, z, .62, [1.7, 8.2, 2.3]]), ['thuja', 193.7, 150.9, .5, [.95, 4.4, -.2]]], // conifers with bare trunks on both sides of the walk to the north door of house 47
    clear: [], lowclear: [[...a(41, 5.5), 3.6], [...a(44.6, 5.5), 3.6], [...a(30.6, -2.6), 1], [...a(114.2, 5), 1.6], [...a(114.6, 9), 1.6], [...a(43.7, -4.4), 1]],
    hedges: [[1.7, ...a(89.5, -3.6), ...a(94.4, -4.2)], [2.4, ...b(5, 3), ...b(8.8, 2.8)], [2, ...b(47.6, 1.8), ...b(52, 1.8)], [1.5, ...a(57.8, 5.6), ...a(61.6, 3.4)]],
    nolamps: [[205.4, 99], [201.4, 144.1]], lamps: [[...a(30.6, -2.95), 5.2, null], [...a(76.6, -3.45), 5.2, null]],
    hydrants: [[206.3, 114.2]],
    build: ({ T, scene, own, map, photo, mergeGeometries, height, tex, canvas, box, tint, put, addObstacle, rng }) => {
      const r = rng(367);
      { // grass pavers: concrete blocks with long slots, laid over the asphalt of the bays the photos show paved this way
        const [c, g] = canvas(256); for (let j = 0; j < 4; j++) for (let i = -1; i < 3; i++) { const v = 168 + r() * 22 | 0; g.fillStyle = `rgb(${v + 5},${v},${v - 10})`; g.fillRect(i * 128 + (j % 2) * 64, j * 64, 128, 64); g.fillStyle = ['#5d5a3c', '#66683f', '#574f3a'][r() * 3 | 0]; g.fillRect(i * 128 + (j % 2) * 64 + 23, j * 64 + 21, 82, 22); } // the same stone and slot as the ground shader draws in front of the garages
        const t = tex(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; const P = [], U = [], I = [];
        for (const q of GRID) { const [x0, z0, x1, z1, x2, z2, x3, z3] = q, n = 5, m = 4, e = P.length / 3; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const u = i / n, v = j / m, x = (x0 + (x1 - x0) * u) * (1 - v) + (x3 + (x2 - x3) * u) * v, z = (z0 + (z1 - z0) * u) * (1 - v) + (z3 + (z2 - z3) * u) * v; P.push(x, .012, z); U.push((x * .992 + z * .124) / 1.2, (z * .992 - x * .124) / 1.6); if (i && j) { const k = e + j * (n + 1) + i; I.push(k - n - 2, k - n - 1, k, k - n - 2, k, k - 1); } } }
        const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); G.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); G.setIndex(I); const M = new T.Mesh(G, new T.MeshStandardMaterial({ map: t, roughness: 1, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })); M.receiveShadow = true; scene.add(M); }
      { // the borders
        const [c, g] = canvas(128); g.fillStyle = '#6f695d'; g.fillRect(0, 0, 128, 128); for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) { const v = 148 + r() * 26 | 0; g.fillStyle = `rgb(${v + 6},${v},${v - 13})`; g.fillRect(i * 64 + 2, j * 32 + 2, 60, 28); }
        const t = tex(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; const P = [], U = [], I = [];
        for (const [w, ...q] of BORDER) { let first = true; for (let i = 1; i < q.length; i++) { const n = Math.ceil((q[i][0] - q[i - 1][0]) / 1.5); for (let k = i > 1 ? 1 : 0; k <= n; k++) { const m = [0, 1, 2].map(j => q[i - 1][j] + (q[i][j] - q[i - 1][j]) * k / n), e = P.length / 3; for (const j of [1, 2]) { const p = on(w, m[0], m[j]); P.push(p[0], .013, p[1]); U.push(j - 1, m[0] / .8); } if (!first) I.push(e - 2, e - 1, e + 1, e - 2, e + 1, e); first = false; } } }
        const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); G.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); G.setIndex(I); const M = new T.Mesh(G, new T.MeshStandardMaterial({ map: t, roughness: 1, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })); M.receiveShadow = true; scene.add(M); }
      { // the shrub garden with two leaning trees before number 10, south of its walk (photos 202,111; 201,117): the garages behind it have no paving in front, though the map rule lays some
        const q = [[38.4, 2.35], [47.75, 2.45], [47.75, 8.8], [38.4, 8.8]].map(p => a(...p)), G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(q.flatMap(p => [p[0], .012, p[1]]), 3)); G.setAttribute('normal', new T.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); G.setAttribute('uv', new T.Float32BufferAttribute(q.flatMap(p => [p[0] / 2.4, p[1] / 2.4]), 2)); G.setIndex([0, 1, 2, 0, 2, 3]);
        const M = new T.Mesh(G, new T.MeshStandardMaterial({ map: photo.ground, color: '#b09a92', roughness: 1, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })); M.receiveShadow = true; scene.add(M);
        const L = [[], []], puff = (list, x, y, z, R, H, n, size) => { for (let i = 0; i < n; i++) { const u = r() * 6.28, w = Math.acos(1 - 2 * r()), k = .55 + r() * .45, g = new T.PlaneGeometry(size, size).rotateZ(r() * 6.28).rotateX((r() - .5) * 1.8).rotateY(r() * 6.28); list.push(g.translate(x + Math.cos(u) * Math.sin(w) * R * k, Math.max(y + Math.cos(w) * H * k, height(x, z) + .12), z + Math.sin(u) * Math.sin(w) * R * k)); } };
        for (let s = 39.2; s < 46.4; s += 1.15) for (let v = 3.3; v < 8.4; v += 1.2) { const [x, z] = a(s + (r() - .5) * .5, v + (r() - .5) * .5), h = .75 + r() * .5; puff(L[0], x, height(x, z) + h * .55, z, .8, h * .6, 26, .6); addObstacle(x, z, .5, 'hedge'); }
        for (const [s, v, dx, dz, h] of [[41.6, 4.4, .9, .5, 7.6], [44.4, 5, 1.1, -.4, 8.2]]) { const [x, z] = a(s, v), y = height(x, z), A0 = new T.Vector3(x, y - .1, z), B0 = new T.Vector3(x + dx, y + h * .62, z + dz), d = B0.clone().sub(A0); put(tint(new T.CylinderGeometry(.08, .15, d.length(), 7).translate(0, d.length() / 2, 0).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize())).toNonIndexed(), '#6d6355'), A0.x, A0.z, 0, A0.y); addObstacle(x, z, .2, 'tree'); for (const [ox, oy, oz] of [[0, 0, 0], [1.3, -.5, .6], [-1.2, -.3, .8], [.2, .9, -.9], [-.6, .3, -1.3], [.7, -.9, -1.2]]) puff(L[1], B0.x + ox, B0.y + oy, B0.z + oz, 1.5, 1.1, 34, 1.1); }
        [['leaf_poplar', '#b9d08a'], ['leaf_broad', '#d8e6a8']].forEach(([k, c], i) => { for (const g of L[i]) { const N = g.attributes.normal; for (let j = 0; j < N.count; j++) N.setXYZ(j, 0, .9, .3); } own.add(new T.Mesh(mergeGeometries(L[i]), new T.MeshStandardMaterial({ map: photo[k], alphaTest: .4, color: c, roughness: 1, side: T.DoubleSide }))); }); }
      { // glazed wooden garage doors with brown frames, two leaves (photos 202,111; 204,105; 193,181; 224,170); metres from the left end of the wall seen from outside
        const [c, g] = canvas(256); g.fillStyle = '#7a4a30'; g.fillRect(0, 0, 256, 256); for (const x of [10, 134]) for (let k = 0; k < 4; k++) { g.fillStyle = k < 3 ? '#39434a' : '#6b3f29'; g.fillRect(x + 6, 12 + k * 61, 100, 50); } g.fillStyle = '#40281a'; g.fillRect(126, 0, 4, 256);
        const M = new T.MeshStandardMaterial({ map: tex(c), roughness: .5 });
        for (const [id, e, up, ...ms] of [[52, 5, 0, 1.44, 4.32, 7.2], [47, 5, 0, 1.5, 4.35], [48, 6, .1, 2.25], [48, 7, .66, 1.4]]) { const p = map.b[id].p, n = p.length, A = [p[e * 2], p[e * 2 + 1]], B = [p[(e * 2 + 2) % n], p[(e * 2 + 3) % n]], L = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / L, uz = (B[1] - A[1]) / L; for (const m of ms) { const x = B[0] - ux * m + uz * .05, z = B[1] - uz * m - ux * .05, q = new T.Mesh(new T.BoxGeometry(2.36, 2.3, .1), M); q.position.set(x, 1.17 + up, z); q.rotation.y = Math.atan2(uz, -ux); scene.add(q); } } }
      // rough white stones along the rounded corner of the green island at Tóga utca
      const E = [[56, 5.6], [57.2, 4.1], [58.6, 3.1], [60.3, 2.5], [62.4, 2.15]].map(q => a(...q)); for (let i = 1; i < E.length; i++) for (let k = 0; k < 4; k++) { const t = (k + r() * .4) / 4, x = E[i - 1][0] + (E[i][0] - E[i - 1][0]) * t, z = E[i - 1][1] + (E[i][1] - E[i - 1][1]) * t, s = .13 + r() * .1; put(tint(new T.IcosahedronGeometry(s, 0).scale(1.4, .8, 1).toNonIndexed(), ['#c9c5ba', '#b7b2a6', '#d6d3ca'][k % 3]), x, z, r() * 6.28, height(x, z) + s * .4); }
      // street name frame of white tube; the words on its plate cannot be read on any photo, so it is left blank
      for (const [x, z, t] of [[...a(116.6, 4.9), .3]]) { for (const g of [box(.06, 1.25, .06, -.5, .62, 0), box(.06, 1.25, .06, .5, .62, 0), box(1.06, .06, .06, 0, 1.25, 0), box(.94, .26, .02, 0, 1.05, 0)]) put(tint(g, '#dcdad2'), x, z, t); addObstacle(x, z, .45, 'sign'); }
    },
  };
};
