// Sulyok utca: the narrow street between the pitched-roof houses 53 and 54 (north), 50 and 84 (south), and the small park closed by stone bollards in its middle (ways 40 and 42).
// Read off 360-degree photos of 2025-26 set plumb and tied to the house fronts and doors: docs/utcak/sulyok-utca.md. Positions are x, z in metres.
export default () => {
  const N = z => 57.85 - (z - 65) * .12; // middle of the northern asphalt, halfway between the two fronts
  const MID = [[130, 46.95], [136, 46.3], [143, 45.7], [150, 44.9], [156, 44.35], [163, 43.4], [168, 42.85], [173, 42.4]], S = z => { let i = 1; while (i < MID.length - 1 && MID[i][0] < z) i++; const [a, b] = [MID[i - 1], MID[i]]; return a[1] + (b[1] - a[1]) * (z - a[0]) / (b[0] - a[0]); };
  const F53 = z => 51.8 - (z - 40.1) * .1181, F54 = z => 69.2 - (z - 45.5) * .121, F50 = z => 39.1 - (z - 127.5) * .121, F84 = z => 56.2 - (z - 129.9) * .119; // the four fronts
  const strip = (a, b, f, g) => { const n = Math.max(1, Math.ceil((b - a) / 5)), o = []; for (let i = 0; i <= n; i++) { const z = a + (b - a) * i / n; o.push(f(z), z); } for (let i = n; i >= 0; i--) { const z = a + (b - a) * i / n; o.push(g(z), z); } return o.map(v => +v.toFixed(2)); };
  const H = 1.42, G = 1.87, gut = (a, b, m) => [strip(a, b, z => m(z) - G, z => m(z) - H), strip(a, b, z => m(z) + H, z => m(z) + G)];
  const slab = (P, w = .55) => { const L = [], R = []; P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l * w, nz = (b[0] - a[0]) / l * w; L.push(p[0] + nx, p[1] + nz); R.unshift(p[0] - nx, p[1] - nz); }); return [...L, ...R].map(v => +v.toFixed(2)); };
  const row = (Z, m, w) => Z.flatMap(z => [+m(z).toFixed(2), z, w]);
  const W = 3.2, west = (f, ...Z) => Z.map(z => [+(f(z) + W).toFixed(2), z, 97, 1]), east = (f, ...Z) => Z.map(z => [+(f(z) - W).toFixed(2), z, 277, 1]);
  return {
    roads: [
      [40, 62.28, 26.16, 7, 61.95, 31, 6, 61.4, 34.6, 3.3, ...row([38, 44, 50, 60, 70, 77.6], N, 3.02), 56.2, 78.6, 0, 47, 129, 0, ...row([129.6, 136, 143, 150, 156, 163, 170], S, 3.02), 42.4, 173, 3.4, 42.3, 177.5, 5, 42.13, 182.97, 7], // 0: no carriageway through the park
      [42, 49.3, 127.4, 0, 75.5, 107, 0, 55.2, 78.6, 0],
    ],
    gutters: [...gut(35.2, 77.6, N), ...gut(130, 171.5, S), // flush gutters of pale blocks
      slab([[40.1, 89.6], [38.5, 87.3], [36.2, 83.6], [34.2, 79.3]]), slab([[34.9, 116], [32.6, 115.4], [29.9, 114.9], [27.7, 113.6], [27.4, 111.2], [28, 107.6]]), slab([[68, 95], [69.6, 94], [71.3, 93]]), slab([[62.4, 119.4], [64, 120.9], [66.2, 121.9], [69.3, 122.2], [72.3, 122.2]])], // slab paths of the park
    walks: [
      [2.7, 56.3, 77.4, 55.5, 79, 53.5, 81.5, 50, 84.8, 45.5, 87.7, 41, 90.5, 37, 93.7, 33.8, 97.2, 32.2, 100.5, 31.8, 104, 33, 108, 35.6, 112, 39, 116, 42.5, 119.8, 45.6, 123.5, 46.9, 127, 46.95, 130],
      [2.7, 32.4, 100.2, 27.8, 100.8],
      [2.7, 54.8, 80, 57.5, 82.5, 60.8, 87, 63.8, 91, 66, 94.5, 68.3, 99, 71, 103, 73.4, 105.8, 75.5, 107],
      [2.7, 75.5, 107, 73.5, 109.2, 70, 111.8, 66, 115, 61.5, 118.5, 57, 121.8, 52.5, 125, 48.8, 127.6, 47, 129],
    ],
    bays: [strip(47, 78, z => F53(z), z => F53(z) + 1.2), strip(51.5, 83.3, z => F54(z) - 1.2, z => F54(z)), strip(127.7, 159.5, z => F50(z), z => F50(z) + 1.2), strip(130.2, 161.5, z => F84(z) - 1.2, z => F84(z)), // concrete apron along the garages
      strip(163.2, 166.2, z => S(z) + 1.8, z => F84(z))], // drive to the glazed door of house 84
    pavers: [strip(47, 78.2, z => F53(z), z => N(z) - G), [F54(51), 51, F54(83.4), 83.4, 60.6, 82.6, 58.8, 80, 58, 77.6, N(65) + G, 65, N(51) + G, 51].map(v => +v.toFixed(2))], // north: the rule of src/geo.js finds no road opposite the last garages
    area: [[...strip(44, 83.5, z => F53(z) - .5, z => F54(z) + .5)], [...strip(126.5, 168, z => F50(z) - .5, z => F84(z) + .5)]],
    cars: [...west(F53, 56, 61, 75), ...east(F54, 52.6, 62.2, 77), ...west(F50, 129.4, 143, 148, 159.4), ...east(F84, 136, 143.4, 158.6)], // where a car stood most often on the photos
    ground: [{ way: 40, grate: [[27.3, 1]] }],
    known: [
      [49, 80.2, 'thuja', [3, 12, .4], null, [49.2, 82]],
      [60.5, 41.5, 'birch', [2.8, 13, 2.8], null, [57.4, 43.4]], [53.5, 40.5, 'birch', [2.8, 14.4, 3], null, [54.8, 40.8]], [47.5, 164.5, 'thuja', [1.8, 5.5, .2], [.65, .72, .65], [50.4, 161.9]],
      [60.5, 81.5, 'birch', [2.8, 11, 2.7], null, [60.8, 81.3]], [37.2, 166.8, 'birch', [3, 14, 2], null, [37.6, 169.4]],
      [35, 100, 'broad', null, null, [33.3, 93.8]], [39.5, 94, 'birch', [3.4, 15.8, 3.4], null, [43.9, 87.7]], [29, 106, 'plane', [4.6, 15.6, 3.4], null, [30, 111.3]], [36.5, 116.5, 'birch', [3.2, 14.8, 3.4], null, [33.9, 118]], [45.5, 119.5, 'broad', [4, 9.5, 2], [1.5, 1.3, .6], [44.3, 117.2]], [39.5, 108.5, 'plane', [4, 11, 2.6], null], [62, 121, 'broad', [4, 11, 2.4], null, [57, 119.2]], // the open lawn of the park has no big tree in its middle
    ],
    plants: [
      ['plane', 45.6, 168.2, 1, [4.6, 16, 3.6]], ['broad', 41.1, 163, .4, [1.7, 5, 1.5]], // the plane beside the road north of the crossing path; a young tree opposite
      ['broad', 55.3, 127.5, 1.2, [5, 21, 4.5]], ['bush', 71.3, 106.9, 1.5, null], // the old poplar at the southern entrance; round bush between the two paths
      ...[[40, 97.3], [62, 103.5], [55.3, 116.8]].map(([x, z]) => ['broad', x, z, .3, [.9, 3.4, 1.5], [1.5, 1, .6]]), // young trees between stakes
      ['broad', 54.1, 57.6, .75, [2.9, 9.5, 2.9]], // ash among the pavers before house 53
      ['thuja', 63.6, 71.6, .8, [.75, 5.6, .1]], ['thuja', 60.6, 71.5, .8, [1, 4.6, .1], [1.25, 1.2, .6]], ['thuja', 52.3, 154, .7, [.9, 4.2, .1]],
      ['thuja', 63, 55.2, .8, [1.05, 3.5, .1], [.7, .75, .7]], ['thuja', 62.6, 59.8, .8, [1.05, 3.5, .1], [.7, .75, .7]],
      ...[[39.6, 151], [39.4, 155], [41.1, 136.2], [40.9, 140]].map(([x, z]) => ['bush', x, z, .6, null]), ['bush', 59.6, 82, .8, null, [1.5, .9, .5]], ['bush', 53.6, 130.2, 1.2, null, [1.35, .95, .5]],
    ].map(p => p[4] === null ? [p[0], p[1], p[2], p[3], [p[3] * 1.1, p[3] * 1.6, 0], p[5]] : p),
    earth: [[54.1, 57.6, .9], [60.6, 71.5, 1.3], [63, 55.2, 1.3], [62.6, 59.8, 1.3], [63.6, 71.6, .9], [39.6, 151, .9], [39.4, 155, .9], [41.1, 136.2, .9], [40.9, 140, .9], [52.3, 154, .7]],
    lowclear: [[49.2, 81, 2.4], [45.6, 168.2, 1.6], [69.9, 103.8, .8], [49.4, 164.9, 2], [43.1, 148.9, 1], [44, 142.7, 1]],
    clear: [[40.8, 163.8, .3], [48.5, 113.5, 1.5], [42.5, 103, 1.5], [62, 109, 1.5], [71.5, 110.5, 1], [59.8, 129.2, 1], [39.2, 151.8, .6], [39.2, 155.8, .6], [37.8, 161.2, 2]], // no tree stands on the pavers there
    hedges: [[1.4, 51.5, 47.2, 54.6, 46.6, 57.3, 45.4], [1.4, 57.6, 41, 58.4, 39.2], [1.3, 40.4, 126.6, 43.6, 128], [.8, 48.6, 140.9, 53.6, 141.5], [1, 46.2, 173.4, 47.3, 178.2]],
    clipped: [[1.1, 46.9, 153.6, 52.4, 154.3], [1.1, 46.6, 156.5, 52, 157.2]],
    nobenches: [[33.6, 97.7]], // the bench at 37.4, 92.4 measured twice; it stood on the path
    nolamps: [[63.8, 40.6], [59.6, 66.1], [48.5, 141.7], [61.8, 125.4], [47.9, 150]],
    lamps: [[47.7, 152.6, 6, null], [67.8, 92.8, 5.4, null]],
    build: ({ T, scene, put, box, tint, addObstacle, map, canvas, tex, rng }) => {
      const cyl = (a, b, h, n = 10) => new T.CylinderGeometry(a, b, h, n).translate(0, h / 2, 0), one = (g, c, x, z, a = 0) => put(tint(g.index ? g.toNonIndexed() : g, c), x, z, a);
      { // glazed garage doors at the ends of the fronts; metres from the left end of the wall seen from outside, photos 60,44; 42.8,163.6
        const mat = (frame, pane) => { const [c, g] = canvas(256); g.fillStyle = frame; g.fillRect(0, 0, 256, 256); for (const x of [10, 134]) for (let k = 0; k < 4; k++) { g.fillStyle = pane; g.fillRect(x + 5, 10 + k * 61, 102, 50); } return new T.MeshStandardMaterial({ map: tex(c), roughness: .5 }); };
        const B = 38.35 / 14, green = mat('#3b2b24', '#5c6b62'), red = mat('#5a2f24', '#59625f'), dark = mat('#33271f', '#4d5553'), frost = mat('#4c2d20', '#8d9690');
        for (const [id, e, M, k] of [[53, 8, green, 13], [53, 8, dark, 12], [54, 5, red, 0], [54, 5, red, 1], [50, 5, dark, 0], [50, 5, dark, 1], [84, 8, frost, 13]]) { const p = map.b[id].p, n = p.length, A = [p[e * 2], p[e * 2 + 1]], E = [p[(e * 2 + 2) % n], p[(e * 2 + 3) % n]], L = Math.hypot(E[0] - A[0], E[1] - A[1]), ux = (E[0] - A[0]) / L, uz = (E[1] - A[1]) / L, m = (k + .5) * B, x = E[0] - ux * m + uz * .05, z = E[1] - uz * m - ux * .05, q = new T.Mesh(new T.BoxGeometry(2.36, 2.3, .1), M); q.position.set(x, 1.17, z); q.rotation.y = Math.atan2(uz, -ux); scene.add(q); } }
      for (const [x, z] of [[40, 97.3], [62, 103.5], [55.3, 116.8]]) for (let k = 0; k < 3; k++) { const a = k * 2.094 + .4; one(cyl(.03, .035, 1.7, 6), '#8a6d4c', x + Math.cos(a) * .32, z + Math.sin(a) * .32); one(box(.55, .06, .03, 0, 1.55, .16), '#7d6245', x, z, a); }
      one(cyl(.035, .035, .95, 6), '#23282a', 38.7, 96); one(cyl(.2, .13, .5).translate(0, .3, 0), '#2a5f9e', 38.7, 96); one(cyl(.23, .23, .04).translate(0, .78, 0), '#33383a', 38.7, 96); addObstacle(38.7, 96, .22, 'bin'); // litter bin with a bag
      // a rough boulder at the northern entrance of the park
      one(new T.IcosahedronGeometry(.34, 1).scale(1.3, .8, 1).translate(0, .16, 0), '#a49f92', 51.3, 80.9, .6); addObstacle(51.3, 80.9, .4, 'stone');
      { // street names in frames of white tube
        const plate = (t, w) => { const [c, g] = canvas(512); g.fillStyle = '#eceae2'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#23211f'; g.font = 'bold 150px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.save(); g.translate(256, 256); g.scale(480 / Math.max(480, g.measureText(t).width), 2); g.fillText(t, 0, 0); g.restore(); return new T.MeshStandardMaterial({ map: tex(c), roughness: .7 }); };
        for (const [x, z, a, t] of [[63.7, 41.7, -.45, 'SULYOK UTCA'], [39.2, 168, 0, 'Sulyok utca 1-8 →']]) { for (const b of [box(.06, 1.1, .06, -.5, .55, 0), box(.06, 1.1, .06, .5, .55, 0), box(1.06, .06, .06, 0, 1.1, 0)]) one(b, '#dcdad2', x, z, a); const q = new T.Mesh(new T.BoxGeometry(.92, .26, .025), plate(t)); q.position.set(x, .85, z); q.rotation.y = a; scene.add(q); addObstacle(x, z, .45, 'sign'); } }
      // green standpipe on a concrete foot and the two shafts beside it
      one(box(.5, .22, .5, 0, .11, 0), '#96928a', 66.6, 36.9, .1); one(cyl(.1, .1, 2.6), '#1f4a35', 66.6, 36.9); one(cyl(.12, .12, .12).translate(0, 2.6, 0), '#17382a', 66.6, 36.9); addObstacle(66.6, 36.9, .3, 'post');
      for (const [x, z] of [[67, 38.1], [68.4, 37.2]]) { one(box(1.25, .22, 1.25, 0, .11, 0), '#a8a398', x, z, .1); one(box(.85, .02, .85, 0, .225, 0), '#4b4a46', x, z, .1); addObstacle(x, z, .6, 'box'); }
      for (const [x, z, a] of [[63.4, 42.9, .4], [63.3, 44.7, .2], [65.8, 39.7, .3]]) { one(box(.5, .3, .34, 0, .15, 0), '#a5603f', x, z, a); one(box(.42, .02, .26, 0, .3, 0), '#4c3c2c', x, z, a); addObstacle(x, z, .28, 'stone'); } // terracotta blocks used as planters
      { // perennials in the bed between the lamp and the glazed garages of house 54
        const r = rng(4042); for (let i = 0; i < 46; i++) { const z = 43.8 + r() * 4.6, x = 62.9 + r() * 3.4, h = .3 + r() * .35; for (let k = 0; k < 5; k++) one(box(.035, h, .012, 0, h / 2, 0).rotateZ((k - 2) * .22), ['#5d7a3c', '#6f8a48', '#4e6b36'][i % 3], x, z, r() * 6.28); } }
    },
  };
};
