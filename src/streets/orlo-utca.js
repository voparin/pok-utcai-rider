// Őrlő utca: the car street with bays on both sides (way 16) and the one-lane drive round the houses 1-17 (ways 52, 53).
// Read off 360-degree photos of 2025-26, checked against house corners: docs/utcak/orlo-utca.md. s along the mapped line, v across it, metres.
export default ({ on }) => {
  const lerp = (T, s, k = 1) => { let i = 1; while (i < T.length - 1 && T[i][0] < s) i++; const [a, b] = [T[i - 1], T[i]], t = Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0]))); return a[k] + (b[k] - a[k]) * t; };
  const strip = (w, a, b, f, g, d = 4) => { const n = Math.max(1, Math.ceil((b - a) / d)), o = []; for (let i = 0; i <= n; i++) { const s = a + (b - a) * i / n; o.push(...on(w, s, f(s))); } for (let i = n; i >= 0; i--) { const s = a + (b - a) * i / n; o.push(...on(w, s, g(s))); } return o; };
  const k = v => () => v;
  // [s, left joint, right joint] of the asphalt
  const E16 = [[0, -3.1, 2.9], [14, -3.1, 2.7], [24, -3.3, 2.6], [34, -2, 4], [44, -.8, 5.5], [52, -.3, 5.8], [60, .2, 6], [67, .1, 6.1], [73, -.6, 5.2], [80, -2.2, 3.9], [95, -2.5, 3.2], [110, -1.7, 4.2], [125, -3, 2.7], [140, -1.4, 4.4], [153, -1.8, 4.2], [163, -1.8, 4.1], [172, -2.1, 4], [182, -3, 2.9], [192, -3, 2.6], [200, -3.3, 2.7], [214, -3.2, 2.7], [240, -3.2, 2.4], [252, -3.4, 2], [269.7, -3, 3]];
  const L = s => lerp(E16, s), R = s => lerp(E16, s, 2);
  // [s, left edge, right edge] of the lane
  const E52 = [[10, -4.4, -.8], [62, -4.4, -.8], [80, -4.2, -1], [88, -3.7, -.5], [96, -3.8, -.7], [103, -5.1, -2.2], [118, -5, -1.8], [128, -3.6, -.6], [138, -3.2, -.3], [148, -3.4, -.3], [158, -4.8, -1.7], [168, -4, -.9], [178, -3.2, -.1], [188, -3.8, -.6], [198, -3.5, -.5], [208, -3.4, .1]];
  const l5 = s => lerp(E52, s), r5 = s => lerp(E52, s, 2);
  const row = (w, S, f, g) => S.flatMap(s => [...on(w, s, (f(s) + g(s)) / 2), +(g(s) - f(s)).toFixed(2)]);
  const deg = (w, s) => { const a = on(w, s - .5), b = on(w, s + .5); return Math.round(Math.atan2(b[0] - a[0], b[1] - a[1]) * 180 / Math.PI) + 90; }; // across the street
  const car = (w, s, v, side = 0) => [...on(w, s, v), (deg(w, s) + (side ? 90 : 0) + 360) % 360, side ? 0 : 1];
  const tee = (S, f, e) => S.map(s => { const j = f(s) + e; return [s - .06, s + .06, Math.min(j, j + e * .9), Math.max(j, j + e * .9)]; }); // the white marks between two bays
  const every = (a, b, d) => { const o = []; for (let s = a; s <= b + .01; s += d) o.push(+s.toFixed(2)); return o; };
  const poly = (w, ...P) => P.flatMap(p => on(w, ...p));
  const gridA = [ // grass pavers
    strip(16, 80.5, 94, s => R(s) + 1, k(7.2)), strip(16, 122.5, 136.5, s => R(s) + 1, k(8)),
    strip(52, 88.5, 103.5, k(-7.1), s => l5(s) - .1), strip(52, 118, 175, s => r5(s) + .4, k(4.6)),
    [-101.8, 182.6, -85.7, 184.6, -84.2, 191.6, ...on(52, 152, -3.9), ...on(52, 144.5, -3.9)], [-58, 162.6, -47.6, 163.8, ...on(52, 196.5, -4), ...on(52, 187.5, -4.2)],
  ];
  const court = [-129.6, 206.2, -124, 161.4, -118.2, 162.1, -117.4, 164.6, -119.7, 168, -122.6, 190, -124.4, 206, -123.4, 211.4, -130.6, 211.4]; // garage court of house 1-5
  const S16 = { left: [13.2, 18.5, 22, 38.5, 41.5, 48.3, 50.8, 53.4, 60, 65, 69, 72, 77, 80.9, 83.5, 86.4, 91, 104.6, 107.6, 112.8, 117, 120, 124, 127.3, 131.5, 134.3, 137.8, 143.8, 146.5, 149.2, 153.8, 169, 171.9, 174.6, 178.5, 181.1, 184.5, 187.2, 191], right: [16.8, 22.8, 26, 28.7, 31.4, 34, 36.7, 39.4, 42, 44.6, 47.3, 52, 97.4, 100.8, 104.3, 107.3, 110.2, 115.3, 138.6, 141.2, 146, 151.2, 154.1, 156.7, 177.6, 184.4, 188] };
  const slabs = [
    [1.5, -146.3, 122.3, -144.6, 129.6], [1.5, -91, 95.4, -92.2, 106.2], // to the street doors of houses 66 and 68
    [2, -137.4, 148.2, -141.2, 153.5, -141.6, 163.2, -142, 171, -142.2, 178, -143.4, 184, -143.3, 188.8, -147, 190.8, -151, 192, -158, 192.4], [1.9, -135.1, 148.6, -138, 172], [1.6, -136.6, 159, -141.3, 159.6], // west side of house 1-5
    [1.8, -117.8, 162, -112.8, 159.4, -105.3, 157.4, -99, 156.6], [2.2, ...on(16, 121.5, 8), -91.1, 127, -94.1, 151, -98.4, 155.4, -99.6, 160, -99.1, 167.2, -101.2, 168.4, -102.9, 170], // to and along house 7-11
    [1.8, -75.7, 143.4, -72.2, 142.4, -66.8, 141.5, -55.8, 139.8], [1.7, ...on(16, 163, 9.6), -52.8, 118, -53.8, 128, -54.4, 134, -55.4, 139.8, -57.2, 146.6, -58.2, 151.6, -59.5, 163, -59.3, 166], [1.6, -48.6, 118.3, -52.8, 118.1], [1.8, -54.8, 149.2, -57.7, 149.6],
  ];
  return {
    roads: [
      [16, -209.9, 124.7, 6, ...row(16, [6, 14, 24, 34, 44, 52, 60, 67, 73, 80, 88, 95, 103, 110, 118, 125, 133, 140, 153, 163, 172, 182, 192, 200, 214, 226, 240, 252, 261], L, R), -6.7, 19.5, 6],
      [52, -154.2, 137.1, 5, ...row(52, [10, 30, 50], l5, r5), -159.7, 196.9, 3.5, -159.6, 200, 3.5, -158.6, 204, 3.6, -156, 206.8, 3.6, -153.6, 207.9, 3.4, ...row(52, [84, 88, 96, 103, 111, 118, 128, 138, 148, 158, 168, 178, 188, 198, 208], l5, r5), -25.19, 173.77, 3.6],
      [53, -124.9, 215.9, 3.6, -125.5, 224, 3.1, -124.8, 236, 3, -124.7, 248.1, 3, -124.7, 262.1, 3, -125, 269, 3.2],
      [513, -79.3, 192.3, 5.5, -80.9, 186, 5.5, -75.9, 147.4, 5], // ends before the stairs of number 7
      // the pavements behind the bays; the stubs 445 and 446 across the south bays are no crossings on the photos, they lie in the pavement here
      [442, -13.3, 11.1, 2.2, -13.7, 17.6, 2.2, -15, 27.3, 2.2, ...row(16, [252, 240, 226, 217], k(-7.2), k(-5.1)), ...row(16, [206, 199], k(-9.6), k(-7.4)), ...row(16, [190, 180, 170, 153, 140, 130, 118, 104, 90, 80, 73, 67, 57, 48, 38, 28, 12], s => L(s) - 7.4, s => L(s) - 5.4), -204.4, 116.4, 2.2, -208.6, 115.5, 2.2, -213.2, 114.7, 2.2],
      [444, -16.5, 95.4, 2, -28.1, 95.1, 2, ...[[187, 9.7], [176, 10], [169.5, 8], [164, 9.4], [158, 10.4], [140, 10.4], [131, 9.2], [126, 8.7], [121.5, 6.9], [116, 9.9], [104, 10], [96, 9.7], [88, 8.4], [81, 8.2]].flatMap(([s, v]) => [...on(16, s, v), 1.8]), -142.2, 148.5, 2, -155.6, 147.5, 2, ...[[52, 12], [44, 11.7], [34, 10.4], [24, 9.3], [14, 9.7]].flatMap(([s, v]) => [...on(16, s, v), 2]), -208, 137.2, 2.2, -212, 136.4, 2.2, -216.9, 135.4, 2.2],
      [445, ...on(16, 160, 10.2), 1.8, ...on(16, 162, 9.9), 1.8], [446, ...on(16, 97, 9.75), 1.8, ...on(16, 100, 9.85), 1.8],
    ],
    ground: [
      { way: 16, grate: [[200, -.3], [246, 1], [73, .3], [163, -1]], patch: [[218, 220.4, 0, 1.5, 1]], kerb: [[9, 30, -8.45, .08], [167, 193, -7.9, .08]],
        line: [...tee(every(15, 54.5, 2.6), R, 1), ...tee([...every(38, 92, 2.6), ...every(105.8, 158, 2.6), ...every(170, 192.5, 2.6)], L, -1), ...tee([...every(97, 117, 2.6), ...every(140, 159, 2.6), ...every(174, 189, 2.6)], R, 1)] },
    ],
    gutters: [
      ...[[8, 30], [37, 92], [102, 159], [166, 199]].map(([a, b]) => strip(16, a, b, s => L(s) - .28, L)),
      ...[[12, 56], [68, 80], [94, 118], [136.5, 162], [172, 194]].map(([a, b]) => strip(16, a, b, R, s => R(s) + .28)),
      strip(16, 58, 67, R, s => R(s) + 1), strip(16, 80.5, 94, R, s => R(s) + .95), strip(16, 122.5, 136.5, R, s => R(s) + .95), strip(16, 212, 250, R, s => R(s) + .8),
      strip(52, 14, 66, r5, s => r5(s) + .3), strip(52, 118, 176, r5, s => r5(s) + .4), strip(52, 138, 156, s => l5(s) - .4, l5),
      [-123.9, 224, -123.2, 236, -123.1, 248, -123.1, 262, -122.6, 262, -122.6, 248, -122.7, 236, -123.4, 224],
      [-119.7, 168, -122.6, 190, -124.4, 206, -124.1, 206, -122.3, 190, -119.4, 168],
    ],
    walks: slabs,
    bays: [
      strip(16, 9, 30, s => L(s) - 5.2, L), strip(16, 38, 93, s => L(s) - 5.2, L), strip(16, 102.5, 158.5, s => L(s) - 5.2, L), strip(16, 164, 193.5, s => L(s) - 5.2, L),
      poly(16, [193.5, -3], [199, -3.3], [203, -4], [206, -5.2], [206, -8.8], [193.5, -8.8]), // asphalt corner
      strip(16, 206, 257, s => lerp([[206, -5.3], [214, -5.2], [226, -4.7], [240, -4.5], [252, -5], [258, -5.3]], s), L), // parallel parking
      strip(16, 13.5, 55, R, s => R(s) + 5.2), strip(16, 94, 118, R, s => R(s) + 5.2), strip(16, 136.5, 161.5, R, s => R(s) + 5.2), strip(16, 172.5, 190, R, s => R(s) + 5.2),
      strip(16, 212, 250, k(7.4), k(8.8)), strip(52, 17, 69, r5, k(4.4)), court, [-85.4, 184.2, -80, 139.4, -74.8, 140.2, -74.4, 147, -79, 185.5], ...gridA, // the last but one: from the garages of house 7-11 to the drive
    ],
    area: [strip(16, 1, 205, k(-13), k(13.5)), strip(16, 206, 258, k(-8), k(8.8)), strip(52, 6, 70, k(-6), k(8.5)), strip(52, 73, 107, k(-5), k(8)), strip(52, 113, 205, k(-13), k(9)), [-134, 147.5, -118, 162, -125, 207, -147, 205, -145, 191, -140, 192]],
    cars: [
      ...S16.left.map(s => car(16, s, L(s) - 3)), ...S16.right.map(s => car(16, s, R(s) + 3)),
      ...[[216.8, -4.1], [223, -3.9], [235.5, -3.5], [240.8, -3.5], [247.4, -3.8], [254.6, -4.1]].map(([s, v]) => car(16, s, v, 1)),
      ...[24, 26.6, 29.2, 39.5, 42.1, 44.7, 47.3, 53.5, 56.1, 60.5].map(s => car(52, s, 1.8)),
      ...[119.5, 126, 134.3, 138, 143, 146.6, 151.5, 155.4, 158.6, 162.4, 167.4].map(s => car(52, s, 2.2)),
    ],
    known: [
      // crowns the machine measured over the bays: the trunks stand behind the pavement
      [-184.2, 126.2, 'broad', [4.6, 13.5, 3.4], null, [-187.5, 116.6]], [-196, 133, 'broad', [4.6, 14, 3.4], null, [-196.3, 137.8]],
      [-97.8, 155.2, 'spruce', [3, 13.8, 1], null, [-102, 153.6]], [-101.5, 165.5, 'broad', [4, 10.6, 3], null, [-103, 160.8]], [-59.8, 149.8, 'thuja', [2.4, 9, .4], null, [-61.8, 150.5]], [-61.2, 155.8, 'broad', [2.3, 7.5, 2], null, [-61.4, 157.2]],
      [-47.5, 171.5, 'plane', [4.5, 15, 4], null, [-45.8, 168]],
      [-106.5, 100.5, 'poplar', [3.8, 30, 1.5], null, [-111.2, 98.4]], // seen over the roofs from 28 and 84 m
      [-57.2, 141.8, 'birch', [4, 15, 3.2], null, [-58.8, 142.9]],
    ],
    clear: [[-201.8, 122.2, 1.2], [-180.2, 126.2, 1], [-53.9, 135.4, 1], [-55.8, 146.8, 1], [-52.8, 145.2, 1]], // no trunk there on the photos
    lowclear: [[...on(16, 169, 6), 3.4], [-200.5, 122.6, 3.6], ...[-74, -70, -66, -62, -58].map(x => [x, 141.6, 3.2]), [-51.8, 122, 2.6], [-54, 113, 2.4], [-54.6, 131, 2.6], [-150, 191, 3], [-145.5, 188, 3], [-141.6, 181, 2.4], [-140.6, 158, 2.4], [-121, 166, 2.4],
      ...every(15, 58, 3).map(s => [...on(52, s, -6.4), 2.2]), ...every(76, 84, 3).map(s => [...on(52, s, -6), 2.2]), ...every(112, 142, 3).map(s => [...on(52, s, -7.6), 2.4])], // clipped low hedges stand here
    plants: [
      ['pine', ...on(16, 170.6, 6.1), .7, [2.9, 12, 3.4]], // on the island edged with field stones
      ['juniper', -50.8, 122.6, 1.1], ['juniper', -118.2, 168.2, 1], ['thuja', -131.8, 207.3, .7, [1.5, 4.8, -.1]],
      // the row behind the grass pavers, trunk by trunk [s, v]; poplars at its east end
      ...[[118.4, 6], [121.5, 6.3], [124.8, 6.8], [128.4, 7], [131, 6.6], [133.8, 5.9], [136.8, 6.5], [140.2, 6.6], [144.6, 5.6], [147.6, 5.7], [150.6, 7.6], [153.9, 8.4], [157, 6.2]].map(([s, v], i) => ['broad', ...on(52, s, v), .8, [2.5 + i % 3 * .3, 13.5 + i * 7 % 4 * .5, 4.2]]),
      ...[[163.4, 9.6], [166.6, 9.6], [169.5, 8.6], [173.5, 8]].map(([s, v]) => ['poplar', ...on(52, s, v), .75, [1.6, 17, 1.6]]),
      ...[[76, 2.1], [79.2, 1.7], [82, 1.6], [87.9, .8], [92, .8], [100.7, .7], [103.8, 2.6]].map(([s, v], i) => ['broad', ...on(52, s, v), .75, [2.5, 13 + i % 3 * .6, 4]]),
    ],
    earth: [[-131.8, 207.3, 1.6]],
    clipped: [[1.1, ...on(52, 13, -6.6), ...on(52, 40, -6.6)], [1.5, ...on(52, 42, -6.6), ...on(52, 52, -6.6)], [1.3, ...on(52, 77.5, -5.9), ...on(52, 86, -5.6)], [1.4, ...on(52, 115, -6.7), ...on(52, 120.4, -6.4)], [1.4, ...on(52, 120.6, -6.4), ...on(52, 142, -5)], [1.3, ...on(52, 199.5, -5.4), ...on(52, 208, -5.3)], [.8, -63.6, 139.4, -58.4, 138.7], [1.1, -63.3, 143.9, -60.2, 144.8]],
    build: ({ gridStone, T, scene, put, box, tint, height, addObstacle, canvas, tex }) => {
      { // grass pavers: concrete blocks with long slots, over the asphalt of the bays the photos show paved this way
        const P = [], U = [], I = [];
        for (const q of gridA) { const S = [], n = q.length / 2; for (let i = 0; i < n; i++) S.push(new T.Vector2(q[2 * i], q[2 * i + 1])); let g = new T.ShapeGeometry(new T.Shape(S)); const p = g.attributes.position, x = g.index, e = P.length / 3; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Z = p.getY(i); P.push(X, .012, Z); U.push((X * .992 + Z * .124) / 1.11, (Z * .992 - X * .124) / 1.11); } for (let i = 0; i < x.count; i++) I.push(e + x.getX(i)); }
        const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); G.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); G.setIndex(I);
        const M = new T.Mesh(G, new T.MeshStandardMaterial({ map: gridStone(.75), roughness: 1, color: '#b3ab9e', side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })); M.receiveShadow = true; scene.add(M); }
      const cyl = (a, b, h, n = 8) => new T.CylinderGeometry(a, b, h, n).translate(0, h / 2, 0), one = (g, c, x, z, a = 0, y) => put(tint(g.index ? g.toNonIndexed() : g, c), x, z, a, y);
      { // the paths round houses 1-17 are laid of concrete slabs half a metre wide
        const [c, g] = canvas(256); g.fillStyle = '#6d675b'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = 142 + (i * 7 + j * 11) % 5 * 5; g.fillStyle = `rgb(${v + 5},${v},${v - 11})`; g.fillRect(i * 64 + 1.5, j * 64 + 1.5, 61, 61); }
        const t = tex(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; const P = [], U = [], I = [];
        for (const [w, ...q] of slabs) { let l = 0; const n = q.length / 2; for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), dx = q[2 * b] - q[2 * a], dz = q[2 * b + 1] - q[2 * a + 1], d = Math.hypot(dx, dz); if (i) l += Math.hypot(q[2 * i] - q[2 * i - 2], q[2 * i + 1] - q[2 * i - 1]); for (const e of [-1, 1]) { P.push(q[2 * i] - dz / d * e * w / 2, .013, q[2 * i + 1] + dx / d * e * w / 2); U.push((e + 1) * w / 4, l / 2); } if (i) { const k = P.length / 3; I.push(k - 4, k - 3, k - 1, k - 4, k - 1, k - 2); } } }
        const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); G.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); G.setIndex(I);
        const M = new T.Mesh(G, new T.MeshStandardMaterial({ map: t, roughness: 1, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })); M.receiveShadow = true; scene.add(M); }
      // low rails of round timber on short posts, and the green tube rail before house 68
      const rail = (P, c, h, r, e, bars) => { for (let i = 2; i < P.length; i += 2) { const ax = P[i - 2], az = P[i - 1], dx = P[i] - ax, dz = P[i + 1] - az, l = Math.hypot(dx, dz), a = Math.atan2(dx, dz), n = Math.max(1, Math.round(l / e)); for (let j = 0; j <= n; j++) { const x = ax + dx * j / n, z = az + dz * j / n; one(cyl(r * 1.1, r * 1.1, h), c, x, z); addObstacle(x, z, .1, 'fence'); } for (let j = 0; j < n; j++) for (const b of bars) one(new T.CylinderGeometry(r, r, l / n + .12, 7).rotateX(Math.PI / 2), c, ax + dx * (j + .5) / n, az + dz * (j + .5) / n, a, height(ax + dx * (j + .5) / n, az + dz * (j + .5) / n) + b); } };
      rail([-137.9, 161, -139.4, 172], '#4a2a20', .42, .06, 2.2, [.4]); rail([-101.8, 158.2, -101.2, 161.6, -101, 164.6], '#7d6a4a', .5, .06, 1.7, [.5]); rail([...on(52, 177.5, 1.9), ...on(52, 191, 1.9)], '#3d2c22', .42, .08, 2.6, [.42]);
      rail(every(110, 124.6, 3.6).flatMap(s => on(16, s, L(s) - 8.1)), '#2c5a40', .75, .035, 1.8, [.38, .73]);
      // street name frames of white tube, two plates each
      const plate = (x, z, a, w, rows) => { const [c, g] = canvas(1024, 128 * rows.length); g.fillStyle = '#e9e7e0'; g.fillRect(0, 0, 1024, 128 * rows.length); g.fillStyle = '#2b2b2c'; g.textBaseline = 'middle'; rows.forEach(([t, n], i) => { g.fillStyle = '#4a5a94'; g.fillRect(34, i * 128 + 34, 42, 58); g.fillStyle = '#2b2b2c'; g.font = '700 74px Georgia, serif'; g.textAlign = 'center'; g.fillText(t, 500, i * 128 + 68, 760); if (n) { g.font = '700 80px Barlow, sans-serif'; g.fillText('→', 960, i * 128 + 64); } if (i) { g.fillStyle = '#8b8a86'; g.fillRect(0, i * 128 - 5, 1024, 10); } });
        const M = new T.Mesh(new T.PlaneGeometry(w - .08, .52), new T.MeshStandardMaterial({ map: tex(c), roughness: .7 })); M.position.set(x + Math.sin(a) * .03, .92, z + Math.cos(a) * .03); M.rotation.y = a; scene.add(M);
        for (const b of [box(.06, 1.25, .06, -w / 2, .62, 0), box(.06, 1.25, .06, w / 2, .62, 0), box(w + .06, .06, .06, 0, 1.25, 0), box(w - .06, .54, .02, 0, .92, 0)]) one(b, '#dcdad2', x, z, a); for (const e of [-.4, 0, .4]) addObstacle(x + Math.cos(a) * e * w, z - Math.sin(a) * e * w, .15, 'sign'); };
      plate(...on(16, 8.6, -4.5), -.55, 1.6, [['ŐRLŐ UTCA 2-30', 1], ['LŐPORMALOM UTCA', 1]]); plate(-38.8, 165.4, -.95, 1.6, [['ŐRLŐ UTCA', 0], ['LŐPORMALOM UTCA', 1]]);
      { // dead-end sign on the island at the mouth of the lane
        const x = -156.4, z = 145.4, a = Math.PI; one(cyl(.03, .03, 2.9), '#a5a9aa', x, z); for (const [b, c] of [[box(.6, .6, .02, 0, 2.6, .04), '#1f3f7f'], [box(.1, .34, .012, 0, 2.52, .057), '#eceae4'], [box(.4, .11, .012, 0, 2.73, .057), '#b3302a']]) one(b, c, x, z, a - .6); addObstacle(x, z, .06, 'post'); }
      for (const [s, v, c] of [[77.1, 6.2, '#d9b92c'], [77.9, 6.2, '#d9b92c'], [78.7, 6.15, '#2c62b0']]) { const [x, z] = on(16, s, v), a = 2.6; one(box(.56, .92, .62, 0, .54, 0), '#23272b', x, z, a); one(box(.6, .09, .72, 0, 1.04, 0), c, x, z, a); one(box(.5, .16, .16, 0, .09, -.26), '#121314', x, z, a); addObstacle(x, z, .34, 'bin'); }
      for (let i = 0; i < 11; i++) one(new T.IcosahedronGeometry(.17 + i * 5 % 4 * .03, 1).scale(1.4, .75, 1), i % 3 ? '#b9b3a6' : '#cbc6ba', ...on(16, 165.4 + i * .68, 4.75 + (i < 2 || i > 8 ? .5 : 0)), i * 1.3); // field stones round the island
      one(cyl(.075, .085, .8, 8), '#4a3a2e', -129.1, 216.1); addObstacle(-129.1, 216.1, .09, 'post'); // the dark wooden post where the paved walk leaves the street: the walk is closed to cars (three photos, 0.8 m apart)
      one(cyl(.17, .19, .62, 12), '#aaa69b', -116.7, 163.2); one(new T.SphereGeometry(.18, 12, 6, 0, 6.3, 0, 1.6).translate(0, .6, 0), '#b2aea3', -116.7, 163.2); addObstacle(-116.7, 163.2, .2, 'stone'); // concrete bollard at the end of the garage court
    },
  };
};
