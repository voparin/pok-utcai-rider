// Vízimalom sétány: the lane from Kanóc utca along the nursery fence and houses 6-12 (way 148), and the walk past the tall houses (ways 193, 192).
// Read off 360-degree photos of 2025-26, each set against the corners of the houses first: docs/utcak/vizimalom-setany.md. s along the mapped line, v across it, metres.
export default ({ on }) => {
  const lerp = (T, s, k = 1) => { let i = 1; while (i < T.length - 1 && T[i][0] < s) i++; const [a, b] = [T[i - 1], T[i]], t = Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0]))); return a[k] + (b[k] - a[k]) * t; };
  const strip = (w, a, b, f, g, d = 4) => { const n = Math.max(1, Math.ceil((b - a) / d)), o = []; for (let i = 0; i <= n; i++) { const s = a + (b - a) * i / n; o.push(...on(w, s, f(s))); } for (let i = n; i >= 0; i--) { const s = a + (b - a) * i / n; o.push(...on(w, s, g(s))); } return o; };
  const k = v => () => v, every = (a, b, d) => { const o = []; for (let s = a; s <= b + .01; s += d) o.push(+s.toFixed(2)); return o; };
  const row = (w, S, f, g) => S.flatMap(s => [...on(w, s, (f(s) + g(s)) / 2), +(g(s) - f(s)).toFixed(2)]);
  const deg = (w, s) => { const a = on(w, s - .5), b = on(w, s + .5); return Math.round(Math.atan2(b[0] - a[0], b[1] - a[1]) * 180 / Math.PI) + 90; };
  const car = (w, s, v, side = 0) => [...on(w, s, v), (deg(w, s) + (side ? 90 : 0) + 360) % 360, side ? 0 : 1];
  const poly = (w, ...P) => P.flatMap(p => on(w, ...p));
  // way 148: [s, left edge, right edge] of the asphalt
  const E = [[5, 2.3, 6.2], [12, 2.3, 6], [35, 2.4, 6], [48, 2.2, 5.7], [60, 2.1, 5.5], [70, 2, 5.4], [80, 2.1, 5.7], [89, .8, 5.6], [98, -.8, 3.4], [102, -.9, 2.7], [110, -.2, 3.1], [120, .2, 3.6], [130, .7, 4], [141, 1.2, 4.45], [147, 1.4, 4.6], [158, -3.4, 0], [165, -3.7, -.1], [180, -3.4, 0], [190, -3.3, -.3], [201, -3.8, -.6]];
  const L = s => lerp(E, s), R = s => lerp(E, s, 2);
  const slab1 = poly(148, [106.3, 3.1], [117.6, 3.5], [117.6, 8.7], [106.3, 8.3]), slab2 = strip(148, 117.6, 132, R, s => R(s) + 2.5), slab3 = poly(148, [182.5, -3.8], [196.5, -4], [196.5, -9.4], [182.5, -9.2]);
  // way 193, the walk with the cycle strip, and way 192, the lane past the bakery
  const F = [[8, -1.2, 3.6], [14, -1.5, 3.6], [22, -2, 3.8], [27, -2.2, 3.9], [31, 1, 3.9], [36.4, 1, 3.8], [40, -2.4, 3.5], [44, -2.4, 3.2], [52, -2.5, 2.4], [60, -2.5, 2.1], [70, -2.6, 2.2], [80, -2.5, 2.3], [92, -2.4, 2.4], [100, -2, 2.4], [108, -1.7, 3.5], [114, -1.7, 4.1], [121, -1.9, 4], [130, -2.5, 3.2], [140, -2.7, 2.6], [150, -3.2, 2.3], [160, -3.7, 2], [172, -3.9, 1.9], [179, -3.9, 1.9]];
  const G = [[4, -3, 1], [10, -3.4, 1.3], [16, -3.4, 1.6], [24, -3.6, 1.7], [31, -3.4, 2.4], [38, -2, 3], [45, -1, 3.1], [52, -.6, 3.4], [58, -.4, 3.9], [66, -2, 3.4]];
  const FL = s => lerp(F, s), FR = s => lerp(F, s, 2), GL = s => lerp(G, s), GR = s => lerp(G, s, 2), slab4 = strip(193, 24.5, 43, FR, k(9.4));
  const front = [[...on(193, 65, 1.8), -202, -38.7, -187.2, -36.9, -186, -38.8, ...on(193, 78.4, 4.6), ...on(193, 78, 1.8)], [...on(193, 2, 2.8), -256.8, -11.1, -242, -9.3, -241.6, -11.2, -247.5, -12.3, ...on(193, 11, 3.1)], [...on(193, 127, 2.6), -148.4, -63, -133.6, -61.3, -132, -63.4, -140.5, -64.6, ...on(193, 134, 2.4)],
    [...on(192, 2, .6), ...on(192, 10, 1), ...on(192, 15.5, 1.4), -314.1, 15, -315.9, 30.5, -321.6, 29.8, -324, 23.6],
    [...on(192, 57.5, 3.6), -272.4, -.6, -270.2, 2.6, -268, 3, -265.6, -4, ...on(192, 66, 3)], [...on(193, 45.5, 2.8), ...on(193, 47.5, 6.5), -217.6, -26, -209.5, -25, -207.4, -32.4, ...on(193, 61.5, 1.8)],
    [33, -20, 34.9, -21.5, 35, -23.4, 37, -27.1, 40, -29.3, 42.5, -31, 36, -35, 31, -33, 31.5, -27]]; // asphalt up to the shop fronts of 72, 74, 76 and 143; the last three are junction mouths
  return {
    names: { '71_3': ['8. VÍZIMALOM ST.'], '71_5': ['6. VÍZIMALOM ST.'], '71_57': ['12. VÍZIMALOM ST.'], '71_59': ['10. VÍZIMALOM ST.'] },
    roads: [
      [148, -95.5, -92.7, 6, ...row(148, [6, 14, 24, 35, 48, 60, 70, 80, 87], L, R), ...on(148, 95.5, 2.2), 4.6, ...row(148, [100, 105, 110, 120, 130, 141, 147], L, R), 31.7, -33.4, 4, ...row(148, [158, 165, 172, 180, 190, 201], L, R), 24.7, 22.7, 6],
      [193, -264.2, -12.2, 6, ...row(193, F.map(q => q[0]), FL, FR), -95.5, -92.7, 6], [192, -329.2, 19.6, 6, ...row(192, G.map(q => q[0]), GL, GR), -264.2, -12.2, 6],
    ],
    ground: [{ way: 148, grate: [[42.8, 5.9], [74.5, 4.8]], patch: [[168.5, 172.8, -1.5, -.2, 0], [84, 88.5, 3.4, 5, 0]], seam: [[13.5, 2.4, 13.5, 6], [57.5, 2.2, 57.5, 5.5]],
      kerb: [[14, 81, -1.05, .12]], pave: [[158, 195.5, -4.05, -3.65]] }],
    pavers: [slab4, strip(148, 11, 82, k(-.9), L), slab1, slab2, slab3],
    bays: [...front, strip(193, 23, 26.3, k(-7.3), s => FL(s) + .3), strip(193, 44.6, 48.3, k(-7.6), s => FL(s) + .3), strip(193, 126, 168, s => FL(s) - 2.4, s => FL(s) + .3), strip(148, 5, 11, k(-.9), L), poly(148, [3, 6.2], [12.5, 6], [12, 11.4], [3.4, 11.4]),
      poly(148, [63.5, 5.2], [69, 5.2], [68.6, 8], [66.5, 12.6], [63.2, 12.4], [62.4, 8.6]), // drive of number 8
      poly(148, [38, 5.6], [42, 5.6], [42.6, 12], [39.2, 12]), // drive of number 10
      [29.2, -8.2, 22.8, -6.6, 12, -7.6, 12, -4.4, 22.5, -3, 22.6, 4, 24.6, 4, 25, 0, 28.7, -.8]],
    nobays: [strip(148, 5, 83, k(-7), k(10)), strip(193, 22, 44, k(3), k(12))],
    area: [strip(193, 20, 48, k(-8), k(11)), strip(192, 1, 13, k(1.4), k(12)), strip(192, 28, 58, k(-3.6), k(4)), strip(148, 1, 84, k(-7), k(13)), strip(148, 104, 134, k(-3), k(10)), strip(148, 180, 199, k(-11), k(3)), strip(193, 94, 113, k(2), k(14))],
    cars: [[...on(193, 119.5, 5.8), 10, 1], [...on(193, 132, 3.8), 120, 0], car(193, 143, -4.2, 1), car(193, 24.6, -4.6), ...[29.4, 33.6, 36.6, 40].map(s => car(193, s, 6.8)), car(193, 46.4, -5), car(192, 6.4, 4.7), car(192, 9.4, 4.8), car(192, 32, -2.2, 1), car(192, 38, -.7, 1), car(192, 43.6, .1, 1), car(192, 50.4, .4, 1), ...[8.5, 18.4, 28, 36.5, 41.9, 47.2, 53, 58.4, 63.6, 73, 78.6].map(s => car(148, s, 1.15, 1)), car(148, 6, 8.9), car(148, 9, 8.9),
      car(148, 108.2, 5.9), car(148, 111, 6), car(148, 114, 6.1), car(148, 127.5, 5.2, 1), ...[184, 187, 191, 193.8].map(s => car(148, s, -6.6))],
    gutters: [[34.6, -19.5, 34.9, -21.5, 35, -23.4, 35.8, -25.4, 37, -27.1, 38.4, -28.4, 40, -29.3, 40.3, -28.9, 38.7, -28, 37.4, -26.8, 36.2, -25.2, 35.45, -23.3, 35.35, -21.4, 35.05, -19.4]], // laid bricks round the bend before house 118
    walks: [
      [2.3, ...on(193, 26, -1), ...on(193, 30.5, -2), ...on(193, 34, -2.3), ...on(193, 38, -1.8), ...on(193, 41, -1.1)], // the cycle strip goes round the great poplar on its north side
      [1.9, -186.1, -38.4, -188, -21.4], [1.9, -132.4, -62.4, -134.4, -46.2], [4.2, -264.5, 4.3, -259.6, 4.9], // along the east walls of 72 and 76, across to the passage of 74
      [1.6, ...on(148, 26.4, 5.6), -71.2, -79.8, -71.2, -76.2], [2, -71.8, -79.2, -68.6, -79, -66.4, -78.8], // number 12
      [2.4, ...on(148, 44, 5.6), -53, -80.6, -53.6, -79.2], [1.6, -54.4, -79.3, -51.2, -79, -49.4, -78.4, -34.6, -76.6, -32, -76.4], [1.1, ...on(148, 48.6, 5.4), -48, -78.6], [1.2, -49.4, -78.4, -47.4, -78.2], // number 10, the strip along the wall and the slab path to its middle door
      [2.6, -16.4, -71.4, -14.7, -75.5, ...on(148, 83.5, 5.4)], [.8, -9.2, -66, -10.6, -69.3, -14.9, -74], [1, -9.1, -66.4, -10, -57], // number 6 and the shop doors round the corner
      [1.3, -17, -71.6, -22, -72, -31, -73],
      [1.8, -313.9, 14.15, -308, 14.8], [1.1, -308, 15.2, -299.4, 16.1], // the paved strip along the bakery front
      [1.1, ...on(148, 139.5, 4.2), -5, -42.6], [1.5, ...on(148, 180.8, -3.2), ...on(148, 181.2, -12)],
    ],
    known: [
      [35, -24.5, 'broad', [4.5, 14.5, 3.4], null, [40.6, -28]], // the big tree inside the bend before house 118 (measured from -19 and -24; the machine had it on the asphalt)
      [-232.5, -29.5, 'broad', [5.5, 24, 4.5], null, [-234.2, -26.1]], [-242.5, -27.5, 'broad', [3.8, 11, 3], null, [-241.2, -25.7]], [-231.5, -39.5, 'broad', [3.4, 8.8, 2.6], null, [-233.9, -37.3]],
      ...[[-80.5, -95.5, 21], [-54.5, -91.5, 41], [-46.2, -90.8, 50.7], [-42.8, -91.2, 55], [-26.5, -88.5, 66], [-13, -87.5, 83.6]].map(([x, z, s], i) => [x, z, 'broad', [4 + i % 2 * .5, 9.5 + i % 3 * .7, 3], null, on(148, s, s > 80 ? -1.4 : -1.9)]),
      [-72.2, -85.8, 'broad', [3.6, 11, 3], null, [-74.2, -80.6]], [-68.8, -81.8, 'broad', [3.2, 10, 3], null, [-69.4, -81.4]],
      [-14.8, -74.8, 'bush', [1.8, 4.6, .4], null, [-18.6, -75.8]], [-12.2, -76.2, 'bush', [.9, 2.2, .1], null, [-9.8, -72.2]], [-8.2, -77.2, 'bush', [.8, 2.8, .1], null, [-4, -72.6]],
      [-4, -68, 'broad', [2.3, 5.8, 1.3], null, [-4.6, -62.6]], [12.2, -52.8, 'birch', [2.6, 10.5, 1.6]], [1.5, -53.5, 'spruce', [3.4, 11, .6], null, [1.2, -56]],
    ],
    plants: [
      ['broad', -228.7, -32.6, .8, [3.4, 9, 2.8]], ['broad', -204.2, -47.2, .8, [3.2, 9, 2.6]], ['broad', -203.1, -30.6, .7, [2.4, 7, 2.2]],
      ...[[62.4, 4.2], [64.4, 5], [80.6, 3.9]].map(([s, v], i) => ['bush', ...on(193, s, v), 1.2, [1.2, 1.9 + i % 2 * .3, .1]]),
      ...[34.4, 46, 59.6, 72.5, 78].map((s, i) => ['broad', ...on(148, s, -1.9), .8, [3.6, 9 + i % 3 * .6, 3]]),
      ['broad', 5.4, -78, .8, [3.4, 8.2, 2.2]], ['broad', 10.2, -72.6, .7, [3, 7.6, 1.6]], ['broad', -.6, -64.4, .8, [3, 11, 4]],
      // lilacs and hibiscus, taller than a man, between the lane and the house
      ...[[109, 5.2], [106, 5], [101, 4.6]].map(([s, v]) => ['bush', ...on(193, s, v), 1, [1, 1.3, .05]]), // the shrub bed beside the walk, s 96-112
      ...[14.6, 17.2, 20, 22.8, 29.6, 32.2, 34.8, 50.8, 53.4, 56, 58.8, 61, 71, 73.6, 76.2].map((s, i) => ['bush', ...on(148, s, 7.5 + i % 2 * .5), 1.5, [1.3, 3.4 + i * 5 % 4 * .3, .1]]),
    ],
    clear: [[36.5, -32, .6], [-284.5, 4, .6], [-64.2, -81.8, 1.2], [-56.8, -80.8, 1.2], [-43.2, -80.2, 1.2], [-27.2, -77.2, 1.2]], // tall trunks the machine put between lane and house; photos show shrubs there
    lowclear: [...every(4, 178, 3).map(s => [...on(193, s, (FL(s) + FR(s)) / 2), 3.4]), ...every(4, 66, 3).map(s => [...on(192, s, (GL(s) + GR(s)) / 2), 3.2]), ...every(26, 42, 3).map(s => [...on(193, s, 7), 3.4]), ...every(8, 86, 3).map(s => [...on(148, s, 4.2), 3.2]), ...every(98, 146, 3).map(s => [...on(148, s, 2), 3])],
    earth: [...every(6, 18, 3).map(s => [...on(148, s, -3.2), 2.1])],
    hedges: [[1.9, ...on(148, 74.5, -3.2), ...on(148, 86, -3.2)]],
    nolamps: [[-4.5, -92.9], [-181.1, -52.3], [-249.2, -21.8], [35.2, -22.6], [34.6, -16.7], [35, -12.4], [36.6, -5.7], [30.6, 12], [23.5, -42.4], [25.5, -36.7], [9.9, -57.2], [-2.4, -81.4]],
    hydrants: [[-308.1, 12.1]],
    lamps: [[-216.6, -24.8, 5.2, null], [-177.2, -56.6, 5.3, null], [-245.5, -23.6, 3.8, null], [34.6, -13, 5.2, null], [25.5, 2, 5.2, null], [25.3, -37, 5.2, null], [9.5, -56.6, 5.5, null], [-6.8, -84.2, 5.3, null], [-56, -81.4, 5, null], [-78, -83.2, 5, null], [-25.7, -76.8, 5, null]],
    build: ({ T, map, scene, put, box, tint, addObstacle, canvas, tex }) => {
      const one = (g, c, x, z, a = 0, y) => put(tint(g.index ? g.toNonIndexed() : g, c), x, z, a, y), cyl = (a, b, h, n = 8) => new T.CylinderGeometry(a, b, h, n).translate(0, h / 2, 0);
      // street name frames of white tube, two plates each, read off the photos
      const plate = (x, z, a, w, rows) => { const [c, g] = canvas(1024, 128 * rows.length); g.fillStyle = '#e9e7e0'; g.fillRect(0, 0, 1024, 128 * rows.length); g.textBaseline = 'middle'; g.textAlign = 'center'; rows.forEach((t, i) => { g.fillStyle = '#2b2b2c'; g.font = '700 74px Georgia, serif'; g.fillText(t, 512, i * 128 + 68, 960); if (i) { g.fillStyle = '#8b8a86'; g.fillRect(0, i * 128 - 5, 1024, 10); } });
        const M = new T.Mesh(new T.PlaneGeometry(w - .08, .52), new T.MeshStandardMaterial({ map: tex(c), roughness: .7 })); M.position.set(x + Math.sin(a) * .03, .92, z + Math.cos(a) * .03); M.rotation.y = a; scene.add(M);
        for (const b of [box(.06, 1.25, .06, -w / 2, .62, 0), box(.06, 1.25, .06, w / 2, .62, 0), box(w + .06, .06, .06, 0, 1.25, 0), box(w - .06, .54, .02, 0, .92, 0)]) one(b, '#dcdad2', x, z, a); for (const e of [-.4, 0, .4]) addObstacle(x + Math.cos(a) * e * w, z - Math.sin(a) * e * w, .15, 'sign'); };
      plate(31.8, 11.5, -1.9, 1.7, ['VÍZIMALOM SÉTÁNY 12 ← 2', '← SILVANUS SÉTÁNY']); plate(29.2, -26.2, 2.85, 1.5, ['13 ← 1  Silvanus sétány', '12 ← 6  Vízimalom sétány']); plate(29.2, -26.2, 2.85 - Math.PI, 1.5, ['13 ← 1  Silvanus sétány', '12 ← 6  Vízimalom sétány']);
      // warning triangles: two-way traffic, danger
      for (const [s, v, a, m] of [[12.8, 6.7, -1.45, '⇅'], [42.4, -2.1, 1.6, '!']]) { const [x, z] = on(148, s, v); one(cyl(.03, .03, 2.75), '#a5a9aa', x, z); addObstacle(x, z, .06, 'post'); const [c, g] = canvas(256); g.clearRect(0, 0, 256, 256); for (const [r, f] of [[124, '#b8352c'], [88, '#eceae4']]) { g.fillStyle = f; g.beginPath(); for (let i = 0; i < 3; i++) g[i ? 'lineTo' : 'moveTo'](128 + r * Math.sin(i * 2.0944), 150 - r * Math.cos(i * 2.0944)); g.fill(); } g.fillStyle = '#222'; g.font = '700 90px Barlow, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(m, 128, 158);
        const M = new T.Mesh(new T.PlaneGeometry(.9, .9), new T.MeshStandardMaterial({ map: tex(c), alphaTest: .5, side: T.DoubleSide, roughness: .6 })); M.position.set(x + Math.sin(a) * .04, 2.45, z + Math.cos(a) * .04); M.rotation.y = a; scene.add(M); }
      // the green slatted store with a lean roof against the north face of number 6, by the shop corner (photos from 2,-73 and 5,-70)
      { const x = -12.3, z = -67.45, a = Math.atan2(.12, -.99); one(box(1.8, 1.75, 1.15, 0, .88, 0), '#2f6b3a', x, z, a); for (let y = .2; y < 1.7; y += .16) one(box(1.7, .05, .02, 0, y, .585), '#5c9a62', x, z, a); one(box(.05, 1.7, .02, 0, .87, .6), '#1f4a28', x, z, a); one(box(1.84, .35, 1.18, 0, 1.93, 0), '#d8d6bd', x, z, a); one(box(2, .08, 1.35, 0, 2.16, 0), '#2b2f2a', x, z, a); for (const e of [-.5, .5]) addObstacle(x + Math.cos(a) * e, z - Math.sin(a) * e, .65, 'bin'); }
      // pairs of wheeled bins beside the stairs, blue lid and yellow lid
      for (const [x, z, a] of [[-66, -77.7, 0], [-49.2, -78.6, .1], [-34.8, -77.4, 0], [-18.9, -71.7, .1]]) for (const [e, c] of [[-.34, '#2c62b0'], [.34, '#d9b92c']]) { const X = x + e * Math.cos(a), Z = z - e * Math.sin(a), r = a + Math.PI; one(box(.56, .92, .62, 0, .54, 0), '#23272b', X, Z, r); one(box(.6, .09, .72, 0, 1.04, 0), c, X, Z, r); one(box(.5, .16, .16, 0, .09, -.26), '#121314', X, Z, r); addObstacle(X, Z, .34, 'bin'); }
      { const [x, z] = on(148, 68.4, .4), a = -deg(148, 68) * Math.PI / 180 + Math.PI; one(box(1.3, .95, .95, 0, .72, 0), '#8d9294', x, z, a); one(new T.CylinderGeometry(.5, .5, 1.34, 12, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).translate(0, 1.17, 0), '#9aa0a2', x, z, a); addObstacle(x - .35, z, .5, 'bin'); addObstacle(x + .35, z, .5, 'bin'); } // the tall grey container at the nursery gate
      // ---- walk past the tall houses. Yellow strip of the cyclists: one line where it is narrow, two dashed ones elsewhere
      { const P = [], I = [], dash = (w, a, b, f, g) => { const n = Math.max(1, Math.ceil((b - a) / 1.5)); for (let i = 0; i < n; i++) { const e = P.length / 3; for (const [s, d] of [[a + (b - a) * i / n, -.06], [a + (b - a) * (i + 1) / n, -.06], [a + (b - a) * (i + 1) / n, .06], [a + (b - a) * i / n, .06]]) { const [x, z] = on(w, s, f(s) + d); P.push(x, .015, z); } I.push(e, e + 2, e + 1, e, e + 3, e + 2); } };
        const inner = [[13, -.2], [26, -.4], [30.5, -1.3], [34, -1.5], [38, -1.2], [45, -.9], [52, -1.1], [92, -1.1], [104, -.5], [113, .2], [120, -.3], [128, -.7], [137, -1], [160, -2.1], [178, -2.4]], outer = [[15, -1.6], [28, -1.8], [45, -2.1], [66, -2.3], [92, -2.3], [126, -2], [137, -2.3], [160, -3.4], [178, -3.7]], at = q => s => lerp(q, s);
        for (const [a, b] of [[29, 39], [50, 65], [92, 125]]) dash(193, a, b, at(inner)); for (const [a, b] of [[14, 27], [39.4, 50], [65, 92], [125, 178]]) for (let s = a; s + 1.1 <= b; s += 2.1) dash(193, s, s + 1.1, at(inner)); for (const [a, b] of [[15, 28], [40, 50], [65, 91], [127, 178]]) for (let s = a; s + 1.1 <= b; s += 2.1) dash(193, s, s + 1.1, at(outer));
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(I); const M = new T.Mesh(g, new T.MeshStandardMaterial({ color: '#c9a53a', transparent: true, opacity: .8, depthWrite: false, roughness: 1, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 })); M.receiveShadow = true; scene.add(M); }
      // low rails of round timber on short posts
      const rail = (P, c = '#54453a', h = .45) => { for (let i = 2; i < P.length; i += 2) { const ax = P[i - 2], az = P[i - 1], dx = P[i] - ax, dz = P[i + 1] - az, l = Math.hypot(dx, dz), n = Math.max(1, Math.round(l / 2.6)), a = Math.atan2(dx, dz); for (let j = 0; j < n; j++) { const x = ax + dx * (j + .5) / n, z = az + dz * (j + .5) / n; one(new T.CylinderGeometry(.065, .075, l / n + .25, 8).rotateX(Math.PI / 2).translate(j % 2 * .1 - .05, h, 0), c, x, z, a); one(cyl(.07, .08, h + .08, 7), '#40352d', ax + dx * j / n, az + dz * j / n); for (const e of [-.8, 0, .8]) addObstacle(x + dx / l * e, z + dz / l * e, .1, 'rail'); } one(cyl(.07, .08, h + .08, 7), '#40352d', P[i], P[i + 1]); } };
      rail([[50.6, -3.3], [55, -3.6], [60, -4], [65, -4.2]].flatMap(q => on(193, ...q)), '#9a8f80'); rail([[21.5, 2.3], [26, 2.5], [31, 3], [38, 3.6], [45, 3.8], [52, 4.1], [56.5, 4.5]].flatMap(q => on(192, ...q))); rail([...on(192, 56.5, 4.5), -271.7, .6, -270.6, 3.4, -270.6, 8.3]);
      rail([-162, -55.6, -166, -53.8, -170, -52.2, -173.8, -50.8], '#6e5c48', .08); for (const [x, z] of [[-163.2, -55.1], [-170, -52.2]]) { one(cyl(.07, .08, .55, 7), '#7a6248', x, z); addObstacle(x, z, .09, 'post'); } // round logs edging the shrub bed, two stakes
      rail([[30, -5.4], [36, -5.2]].flatMap(q => on(192, ...q))); rail([[42.6, -2.1], [46, -2], [52, -1.8], [57, -1.6], [63.5, -2.4]].flatMap(q => on(192, ...q))); rail([-270.2, -14, -268.5, -15.2]);
      for (const [x, z] of [[-242.9, -27.9], [-241.7, -28.9], [-240.8, -29.5], [-239.8, -30]]) { one(cyl(.05, .06, .7, 7), '#40352d', x, z); addObstacle(x, z, .08, 'post'); }
      // red tube rail at the corner of the bakery
      { const a = on(192, 17.6, 2.1), b = on(192, 20.8, 1.9), r = Math.atan2(b[0] - a[0], b[1] - a[1]), l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; for (const y of [.35, .75]) one(box(.05, .05, l, 0, y, 0), '#8d2f27', ...m, r); for (let i = 0; i < 5; i++) { const x = a[0] + (b[0] - a[0]) * i / 4, z = a[1] + (b[1] - a[1]) * i / 4; one(box(.05, .78, .05, 0, .39, 0), '#8d2f27', x, z, r); addObstacle(x, z, .2, 'rail'); } }
      // three concrete tables with plank benches under the trees, and their bin
      for (const [x, z] of [[-236.2, -30.6], [-232, -32.9], [-229.6, -35]]) { const a = Math.atan2(.9, -.43) + Math.PI / 2; one(box(.85, .09, 1.45, 0, .74, 0), '#8f8b82', x, z, a); one(box(.42, .7, .75, 0, .35, 0), '#85817a', x, z, a); addObstacle(x, z, .6, 'table'); for (const e of [-.95, .95]) { one(box(.4, .06, 1.45, e, .45, 0), '#3f3a35', x, z, a); for (const f of [-.45, .45]) one(box(.3, .42, .16, e, .21, f), '#85817a', x, z, a); addObstacle(x + Math.cos(a) * e, z - Math.sin(a) * e, .35, 'bench'); } }
      { const [x, z] = [-231.9, -36.4]; one(box(.42, .95, .42, 0, .5, 0), '#33363a', x, z, .4); one(box(.3, .26, .02, 0, .72, .22), '#d9dad8', x, z, .4); addObstacle(x, z, .3, 'bin'); }
      // the low wall with concrete coping above the walk, the raised slab with chamber lids at its west end, the green vent post behind
      { const seg = (a, v, b, w, h = .46) => { const [x, z] = on(193, a, v), [X, Z] = on(193, b, w), l = Math.hypot(X - x, Z - z), r = Math.atan2(X - x, Z - z), m = [(x + X) / 2, (z + Z) / 2]; one(box(.36, h - .12, l, 0, (h - .12) / 2, 0), '#6b655c', ...m, r); one(box(.48, .12, l + .06, 0, h - .06, 0), '#a59f92', ...m, r); for (let i = .2; i < l; i += .4) addObstacle(x + (X - x) * i / l, z + (Z - z) * i / l, .22, 'wall'); };
        seg(109.4, -1.98, 121.5, -2.15); seg(121.5, -2.15, 122.3, -5.2); const m = on(193, 108, -3.6), a = Math.atan2(on(193, 109, -3.6)[0] - m[0], on(193, 109, -3.6)[1] - m[1]); one(box(3.3, .4, 2.5, 0, .2, 0), '#98928a', ...m, a); one(box(1.5, .02, 2.3, .7, .41, 0), '#34322f', ...m, a); for (const e of [-.5, .5]) one(new T.CylinderGeometry(.3, .3, .03, 16).translate(-1.1, .41, e), '#5e5b55', ...m, a); for (const v of [-2.3, -3.2, -4.1, -4.9]) for (const s of [107.2, 108, 108.8]) addObstacle(...on(193, s, v), .45, 'wall');
        one(cyl(.13, .13, 1.95, 14), '#1f4f33', -161.9, -66.2); one(cyl(.16, .1, .12, 14).translate(0, 1.95, 0), '#1a4029', -161.9, -66.2); one(cyl(.135, .135, .05, 14).translate(0, 1.05, 0), '#c9a24a', -161.9, -66.2); addObstacle(-161.9, -66.2, .18, 'post'); }
      // library direction board on two posts
      { const a = Math.atan2(-15.6 + 14.5, -(-269.1 + 269.8)) + Math.PI, c0 = canvas(1024, 256), g = c0[1]; g.fillStyle = '#c9c3b4'; g.fillRect(0, 0, 1024, 256); g.fillStyle = '#3a3634'; g.font = '600 66px Barlow, sans-serif'; g.textBaseline = 'middle'; g.fillText('Óbudai Múzeum és Könyvtár', 130, 82, 780); g.fillText('Platán Könyvtár', 130, 172); g.fillText('→', 920, 170); g.fillRect(30, 60, 70, 90);
        const x = -269.45, z = -15.05, r = Math.atan2(-1.1, -.7) + Math.PI, M = new T.Mesh(new T.PlaneGeometry(1.3, .34), new T.MeshStandardMaterial({ map: tex(c0[0]), roughness: .8 })); M.position.set(x + Math.sin(r) * .04, 1.55, z + Math.cos(r) * .04); M.rotation.y = r; scene.add(M); one(box(1.32, .36, .04, 0, 1.55, 0), '#6b5a48', x, z, r); for (const e of [-.66, .66]) { one(box(.08, 1.8, .08, e, .9, 0), '#3b322b', x, z, r); addObstacle(x + Math.cos(r) * e, z - Math.sin(r) * e, .08, 'sign'); } }
      // ---- shop boards read off the photos: metres from the left end of the wall seen from outside
      const face = (b, e) => { const p = map.b[b].p, n = p.length, [x1, z1, x0, z0] = [p[2 * e], p[2 * e + 1], p[(2 * e + 2) % n], p[(2 * e + 3) % n]], l = Math.hypot(x1 - x0, z1 - z0), u = [(x1 - x0) / l, (z1 - z0) / l]; return [t => [x0 + u[0] * t, z0 + u[1] * t], [-u[1], u[0]], l]; };
      const board = (b, e, t0, t1, y0, y1, draw, out = .1) => { const [P, N] = face(b, e), w = t1 - t0, h = y1 - y0, [c, g] = canvas(Math.min(2048, Math.round(w * 220)), Math.round(h * 220)); g.scale(c.width / w, c.height / h); g.textAlign = 'center'; g.textBaseline = 'middle'; draw(g, w, h); const q = P((t0 + t1) / 2), M = new T.Mesh(new T.BoxGeometry(w, h, .05), new T.MeshStandardMaterial({ map: tex(c), roughness: .7 })); M.position.set(q[0] + N[0] * out, (y0 + y1) / 2, q[1] + N[1] * out); M.rotation.y = Math.atan2(N[0], N[1]); M.castShadow = true; scene.add(M); };
      const fill = c => (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); }, say = (bg, ...L) => (g, w, h) => { fill(bg)(g, w, h); for (const [t, f, y, c, x = .5, m = .94] of L) { g.fillStyle = c; g.font = f; g.fillText(t, w * x, h * y, w * m); } };
      const SA = 'Barlow, sans-serif';
      for (const [a, b, ...t] of [[.5, 2.5, ['gyógyszertár', `500 .26px ${SA}`, .52, '#eef6e4']], [3.3, 6.1, ['pharmacy', `500 .28px ${SA}`, .52, '#eef6e4']], [8.3, 11.1, ['apotheke', `500 .28px ${SA}`, .52, '#eef6e4', .23, .42], ['gyógyszertár', `500 .28px ${SA}`, .52, '#eef6e4', .73, .5]], [11.8, 14.1]]) { board(72, 7, a, b, 2.45, 2.95, say('#5fa52f', ...t)); board(72, 7, a, b, .12, .72, fill('#1f7a3d')); }
      board(74, 7, .7, 6.2, 2.5, 3.15, say('#8f8f8c', ['PILATES', '500 .42px Georgia, serif', .52, '#2f2f30'])); board(74, 7, 8.2, 14.75, 2.42, 3.12, say('#16171c', ['INGATLANIRODA', `800 .62px ${SA}`, .36, '#f1f1ee', .56], ['www.ingatlancentral.hu', `600 .27px ${SA}`, .8, '#f1f1ee', .58], ['IC', `800 .6px ${SA}`, .48, '#f1f1ee', .07]));
      for (const [a, b] of [[8.3, 10.7], [12.7, 14.5]]) board(74, 7, a, b, .15, .85, say('#1d7fae', ['Eladó - kiadó ingatlanok', `500 .15px ${SA}`, .3, '#e8f3f8'], ['Ingatlanközvetítés', `500 .15px ${SA}`, .6, '#e8f3f8']));
      board(76, 7, 12, 14.4, 2.2, 2.9, say('#1f1d24', ['NŐI - FÉRFI - GYERMEK', `700 .2px ${SA}`, .3, '#d9d4e4'], ['FODRÁSZAT', `700 .26px ${SA}`, .72, '#d9d4e4']));
      board(118, 16, .8, 2.7, 2.25, 2.8, say('#c3cf7a', ['Ildikó kozmetika', 'italic .34px "Brush Script MT", "Snell Roundhand", cursive', .45, '#3a4030']));
      // white pilasters between the glazing of the four gable ends (head-on photos of each); metres from the left end seen from outside
      for (const [b, e, c, T0] of [[72, 7, '#dddcd4', [.2, 2.9, 6.45, 8.1, 11.55, 14.55]], [74, 7, '#d6cfae', [.25, 2.4, 6.1, 8, 10.95, 12.55, 14.6]], [76, 7, '#dddcd4', [.25, 2.55, 6.2, 8.55, 11.85, 14.55]], [143, 5, '#dddcd4', [.35, 3.7, 7.4, 9.2, 12.6, 14.65]]]) { const [P, N] = face(b, e), r = Math.atan2(N[0], N[1]); for (const t of T0) { const [x, z] = P(t); one(box(.4, 2.45, .24, 0, 1.22, 0), c, x + N[0] * .12, z + N[1] * .12, r); } }
      { const [P, N] = face(76, 7), [x, z] = P(7.4); one(cyl(.2, .2, 1.9, 12).translate(0, 2.5, 0), '#a9adae', x + N[0] * .22, z + N[1] * .22); } // the steel flue above the stair slot of 76
      // the bakery: black fascia over its part of the north front, the air conditioner, and the fin with the upright boards at the corner
      board(143, 5, 9, 14.9, 2.45, 3.05, fill('#24262a'), .06);
      { const [P, N] = face(143, 5), [x, z] = P(11.9); one(box(.85, .55, .3, 0, 2.15, 0), '#d8d8d4', x + N[0] * .2, z + N[1] * .2, Math.atan2(N[0], N[1])); }
      { const x = -314.4, z = 15.5, W = Math.atan2(-.994, -.109), side = (a, list, w) => { const [c0, g] = canvas(220, 660); g.fillStyle = '#e4e3dd'; g.fillRect(0, 0, 220, 660); g.textAlign = 'center'; g.textBaseline = 'middle'; list.forEach((word, i) => { const X = 220 * (i + .5) / list.length; g.fillStyle = '#17181a'; g.fillRect(X - 26, 140, 52, 500); g.fillStyle = '#f2f1ec'; g.font = `800 46px Barlow, sans-serif`; [...word].forEach((l, j, all) => g.fillText(l, X, 165 + j * 450 / Math.max(1, all.length - 1))); });
          const M = new T.Mesh(new T.PlaneGeometry(w, 2.45), new T.MeshStandardMaterial({ map: tex(c0), roughness: .7 })); M.position.set(x + Math.sin(a) * .356, 1.22, z + Math.cos(a) * .356); M.rotation.y = a; scene.add(M); };
        one(box(.7, 2.45, .7, 0, 1.22, 0), '#dddcd4', x, z, W); addObstacle(x, z, .4, 'wall'); side(W, ['FAGYIZÓ', 'SZENDVICS', 'CUKRÁSZDA'], .68); side(W - Math.PI / 2, ['PIZZA'], .68); }
      { const x = -201.95, z = -38.85, a = Math.atan2(-.99, -.12); for (const [w, h] of [[.7, .22], [.22, .7]]) one(box(.1, h, w, 0, 2.9, 0), '#2f9e48', x, z, a + Math.PI / 2); one(box(.06, .06, .4, 0, 2.9, 0), '#8d9092', x + .02, z + .2, 0); } // the pharmacy's green cross at the corner of 72
      const plate2 = n => (g, w, h) => { fill('#e9e8e2')(g, w, h); g.strokeStyle = '#2b2b2b'; g.lineWidth = .025; g.strokeRect(.05, .05, w - .1, h - .1); g.fillStyle = '#222'; g.font = `800 .42px ${SA}`; g.fillText(n, w / 2, h * .42); g.font = `500 .1px ${SA}`; g.fillText('Vízimolnár u.', w / 2, h * .82); };
      board(74, 6, .5, 1.2, 3, 3.7, plate2('6')); board(76, 6, .5, 1.2, 3, 3.7, plate2('10')); board(72, 6, .5, 1.2, 3, 3.7, plate2('8'));
    },
  };
};
