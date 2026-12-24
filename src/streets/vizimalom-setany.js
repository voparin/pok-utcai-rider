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
  return {
    names: { '71_3': ['8. VÍZIMALOM ST.'], '71_5': ['6. VÍZIMALOM ST.'], '71_57': ['12. VÍZIMALOM ST.'], '71_59': ['10. VÍZIMALOM ST.'] },
    roads: [
      [148, -95.5, -92.7, 6, ...row(148, [6, 14, 24, 35, 48, 60, 70, 80, 87], L, R), ...on(148, 95.5, 2.2), 4.6, ...row(148, [100, 105, 110, 120, 130, 141, 147], L, R), 31.7, -33.4, 4, ...row(148, [158, 165, 172, 180, 190, 201], L, R), 24.7, 22.7, 6],
    ],
    ground: [{ way: 148, grate: [[42.8, 5.9], [74.5, 4.8]], patch: [[168.5, 172.8, -1.5, -.2, 0], [84, 88.5, 3.4, 5, 0]], seam: [[13.5, 2.4, 13.5, 6], [57.5, 2.2, 57.5, 5.5]],
      kerb: [[14, 81, -1.05, .12]], pave: [[158, 200, -4.05, -3.65]] }],
    pavers: [strip(148, 11, 82, k(-.9), L), slab1, slab2, slab3],
    bays: [strip(148, 5, 11, k(-.9), L), poly(148, [3, 6.2], [12.5, 6], [12, 11.4], [3.4, 11.4]),
      poly(148, [63.5, 5.2], [69, 5.2], [68.6, 8], [66.5, 12.6], [63.2, 12.4], [62.4, 8.6]), // drive of number 8
      poly(148, [38, 5.6], [42, 5.6], [42.6, 12], [39.2, 12]), // drive of number 10
      [29.2, -8.2, 22.8, -6.6, 12, -7.6, 12, -4.4, 22.5, -3, 22.6, 4, 24.6, 4, 25, 0, 28.7, -.8]],
    nobays: [strip(148, 5, 83, k(-7), k(10))],
    area: [strip(148, 1, 84, k(-7), k(13)), strip(148, 104, 134, k(-3), k(10)), strip(148, 180, 199, k(-11), k(3))],
    cars: [...[8.5, 18.4, 28, 36.5, 41.9, 47.2, 53, 58.4, 63.6, 73, 78.6].map(s => car(148, s, 1.15, 1)), car(148, 6, 8.9), car(148, 9, 8.9),
      car(148, 108.2, 5.9), car(148, 111, 6), car(148, 114, 6.1), car(148, 127.5, 5.2, 1), ...[184, 187, 191, 193.8].map(s => car(148, s, -6.6))],
    walks: [
      [1.6, ...on(148, 26.4, 5.6), -71.2, -79.8, -71.2, -76.2], [2, -71.8, -79.2, -68.6, -79, -66.4, -78.8], // number 12
      [2.4, ...on(148, 44, 5.6), -53, -80.6, -53.6, -79.2], [1.6, -54.4, -79.3, -51.2, -79, -49.4, -78.4, -34.6, -76.6, -32, -76.4], [1.1, ...on(148, 48.6, 5.4), -48, -78.6], [1.2, -49.4, -78.4, -47.4, -78.2], // number 10, the strip along the wall and the slab path to its middle door
      [2.6, -16.4, -71.4, -14.7, -75.5, ...on(148, 83.5, 5.4)], [.8, -9.2, -66, -10.6, -69.3, -14.9, -74], [1, -9.1, -66.4, -10, -57], // number 6 and the shop doors round the corner
      [1.3, -17, -71.6, -22, -72, -31, -73],
      [1.1, ...on(148, 139.5, 4.2), -5, -42.6], [1.5, ...on(148, 180.8, -3.2), ...on(148, 181.2, -12)],
    ],
    known: [
      ...[[-80.5, -95.5, 21], [-54.5, -91.5, 41], [-46.2, -90.8, 50.7], [-42.8, -91.2, 55], [-26.5, -88.5, 66], [-13, -87.5, 83.6]].map(([x, z, s], i) => [x, z, 'broad', [4 + i % 2 * .5, 9.5 + i % 3 * .7, 3], null, on(148, s, s > 80 ? -1.4 : -1.9)]),
      [-72.2, -85.8, 'broad', [3.6, 11, 3], null, [-74.2, -80.6]], [-68.8, -81.8, 'broad', [3.2, 10, 3], null, [-69.4, -81.4]],
      [-14.8, -74.8, 'bush', [1.8, 4.6, .4], null, [-18.6, -75.8]], [-12.2, -76.2, 'bush', [.9, 2.2, .1], null, [-9.8, -72.2]], [-8.2, -77.2, 'bush', [.8, 2.8, .1], null, [-4, -72.6]],
      [-4, -68, 'broad', [2.3, 5.8, 1.3], null, [-4.6, -62.6]], [12.2, -52.8, 'birch', [2.6, 10.5, 1.6]], [1.5, -53.5, 'spruce', [3.4, 11, .6], null, [1.2, -56]],
    ],
    plants: [
      ...[34.4, 46, 59.6, 72.5, 78].map((s, i) => ['broad', ...on(148, s, -1.9), .8, [3.6, 9 + i % 3 * .6, 3]]),
      ['broad', 5.4, -78, .8, [3.4, 8.2, 2.2]], ['broad', 10.2, -72.6, .7, [3, 7.6, 1.6]], ['broad', -.6, -64.4, .8, [3, 11, 4]],
      // lilacs and hibiscus, taller than a man, between the lane and the house
      ...[14.6, 17.2, 20, 22.8, 29.6, 32.2, 34.8, 50.8, 53.4, 56, 58.8, 61, 71, 73.6, 76.2].map((s, i) => ['bush', ...on(148, s, 7.5 + i % 2 * .5), 1.5, [1.3, 3.4 + i * 5 % 4 * .3, .1]]),
    ],
    clear: [[-64.2, -81.8, 1.2], [-56.8, -80.8, 1.2], [-43.2, -80.2, 1.2], [-27.2, -77.2, 1.2]], // tall trunks the machine put between lane and house; photos show shrubs there
    lowclear: [...every(8, 86, 3).map(s => [...on(148, s, 4.2), 3.2]), ...every(98, 146, 3).map(s => [...on(148, s, 2), 3])],
    earth: every(6, 18, 3).map(s => [...on(148, s, -3.2), 2.1]),
    hedges: [[1.9, ...on(148, 74.5, -3.2), ...on(148, 86, -3.2)]],
    nolamps: [[35.2, -22.6], [34.6, -16.7], [35, -12.4], [36.6, -5.7], [30.6, 12], [23.5, -42.4], [25.5, -36.7], [9.9, -57.2], [-2.4, -81.4]],
    lamps: [[34.6, -13, 5.2, null], [25.5, 2, 5.2, null], [25.3, -37, 5.2, null], [9.5, -56.6, 5.5, null], [-6.8, -84.2, 5.3, null], [-56, -81.4, 5, null], [-78, -83.2, 5, null], [-25.7, -76.8, 5, null]],
    build: ({ T, scene, put, box, tint, addObstacle, canvas, tex }) => {
      const one = (g, c, x, z, a = 0, y) => put(tint(g.index ? g.toNonIndexed() : g, c), x, z, a, y), cyl = (a, b, h, n = 8) => new T.CylinderGeometry(a, b, h, n).translate(0, h / 2, 0);
      // street name frames of white tube, two plates each, read off the photos
      const plate = (x, z, a, w, rows) => { const [c, g] = canvas(1024, 128 * rows.length); g.fillStyle = '#e9e7e0'; g.fillRect(0, 0, 1024, 128 * rows.length); g.textBaseline = 'middle'; g.textAlign = 'center'; rows.forEach((t, i) => { g.fillStyle = '#2b2b2c'; g.font = '700 74px Georgia, serif'; g.fillText(t, 512, i * 128 + 68, 960); if (i) { g.fillStyle = '#8b8a86'; g.fillRect(0, i * 128 - 5, 1024, 10); } });
        const M = new T.Mesh(new T.PlaneGeometry(w - .08, .52), new T.MeshStandardMaterial({ map: tex(c), roughness: .7 })); M.position.set(x + Math.sin(a) * .03, .92, z + Math.cos(a) * .03); M.rotation.y = a; scene.add(M);
        for (const b of [box(.06, 1.25, .06, -w / 2, .62, 0), box(.06, 1.25, .06, w / 2, .62, 0), box(w + .06, .06, .06, 0, 1.25, 0), box(w - .06, .54, .02, 0, .92, 0)]) one(b, '#dcdad2', x, z, a); for (const e of [-.4, 0, .4]) addObstacle(x + Math.cos(a) * e * w, z - Math.sin(a) * e * w, .15, 'sign'); };
      plate(31.8, 11.5, -1.9, 1.7, ['VÍZIMALOM SÉTÁNY 12 ← 2', '← SILVANUS SÉTÁNY']); plate(29.2, -26.2, 2.85, 1.5, ['Silvanus sétány', 'Vízimalom sétány']);
      // warning triangles: two-way traffic, danger
      for (const [s, v, a, m] of [[12.8, 6.7, -1.45, '⇅'], [42.4, -2.1, 1.6, '!']]) { const [x, z] = on(148, s, v); one(cyl(.03, .03, 2.75), '#a5a9aa', x, z); addObstacle(x, z, .06, 'post'); const [c, g] = canvas(256); g.clearRect(0, 0, 256, 256); for (const [r, f] of [[124, '#b8352c'], [88, '#eceae4']]) { g.fillStyle = f; g.beginPath(); for (let i = 0; i < 3; i++) g[i ? 'lineTo' : 'moveTo'](128 + r * Math.sin(i * 2.0944), 150 - r * Math.cos(i * 2.0944)); g.fill(); } g.fillStyle = '#222'; g.font = '700 90px Barlow, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(m, 128, 158);
        const M = new T.Mesh(new T.PlaneGeometry(.9, .9), new T.MeshStandardMaterial({ map: tex(c), alphaTest: .5, side: T.DoubleSide, roughness: .6 })); M.position.set(x + Math.sin(a) * .04, 2.45, z + Math.cos(a) * .04); M.rotation.y = a; scene.add(M); }
      // pairs of wheeled bins beside the stairs, blue lid and yellow lid
      for (const [x, z, a] of [[-66, -77.7, 0], [-49.2, -78.6, .1], [-34.8, -77.4, 0], [-18.9, -71.7, .1]]) for (const [e, c] of [[-.34, '#2c62b0'], [.34, '#d9b92c']]) { const X = x + e * Math.cos(a), Z = z - e * Math.sin(a), r = a + Math.PI; one(box(.56, .92, .62, 0, .54, 0), '#23272b', X, Z, r); one(box(.6, .09, .72, 0, 1.04, 0), c, X, Z, r); one(box(.5, .16, .16, 0, .09, -.26), '#121314', X, Z, r); addObstacle(X, Z, .34, 'bin'); }
      { const [x, z] = on(148, 68.4, .4), a = -deg(148, 68) * Math.PI / 180 + Math.PI; one(box(1.3, .95, .95, 0, .72, 0), '#8d9294', x, z, a); one(new T.CylinderGeometry(.5, .5, 1.34, 12, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).translate(0, 1.17, 0), '#9aa0a2', x, z, a); addObstacle(x - .35, z, .5, 'bin'); addObstacle(x + .35, z, .5, 'bin'); } // the tall grey container at the nursery gate
      for (const [s, v] of [[83.2, .1], [86, .4]]) { const [x, z] = on(148, s, v - 1); one(box(1.1, .16, .8, 0, .06, 0), '#b9b3a6', x, z, .1); one(box(.8, .04, .55, 0, .15, 0), '#5d6a60', x, z, .1); } // raised chamber lids
      for (const [x, z, r] of [[-1.2, -72.6, .3], [-1.9, -72.2, .2], [...on(148, 104.6, 4.3), .4], [...on(148, 103.6, 4.5), .25]]) one(new T.IcosahedronGeometry(r, 1).scale(1.3, .75, 1), '#a89f8c', x, z, x);
    },
  };
};
