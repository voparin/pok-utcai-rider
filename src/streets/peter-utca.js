// Péter utca (way 15): the family-house end by Városfal utca and the lane among the blocks north of Őrlő utca.
// Read off 360-degree photos of 2025-26 (straightened ground and gridded views): docs/utcak/peter-utca.md. s along the mapped line from the south, v to its right (east), metres.
export default ({ on }) => {
  const W = 15;
  const strip = (a, b, f, g, d = 4) => { const n = Math.max(1, Math.ceil((b - a) / d)), o = []; for (let i = 0; i <= n; i++) o.push(...on(W, a + (b - a) * i / n, f)); for (let i = n; i >= 0; i--) o.push(...on(W, a + (b - a) * i / n, g)); return o; };
  const line = (...P) => P.flatMap(([s, v]) => on(W, s, v));
  // [s, middle, width] of the asphalt: 5 m between the kerbs by the family houses, 6.4 m where the cars stand along the right side among the blocks
  const L = [[0, 0, 6], [12, .3, 5.4], [22, .5, 5], [40.8, .5, 5], [60, .5, 5], [80, .5, 5], [100, .5, 5.1], [115.99, .4, 5.6], [128, 0, 6], [137, .8, 6.4], [155, .8, 6.4], [173, .8, 6.4], [181, .6, 6.4], [189.4, 0, 6.2], [199, 0, 6.2], [207, 0, 6], [216, 0, 6]];
  const row = L.flatMap(([s, v, w]) => [...on(W, s, v), w]); row.splice(0, 2, -233.5, 250.4); row.splice(-3, 2, -228.2, 51.2);
  const edge = s => { let i = 1; while (i < L.length - 1 && L[i][0] < s) i++; const [a, b] = [L[i - 1], L[i]], t = (s - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * t + (a[2] + (b[2] - a[2]) * t) / 2; };
  // the pavement east of the street (way 285): right behind the kerb; behind the parked cars in the north
  const E = [-222.7, 247.8, 2.2, -226, 244.5, 2.2, -226.9, 240.8, 2.2, ...[[21, 4.3], [40, 4.1], [60, 4.1], [80, 4.1], [100, 4.2], [114, 4.3], [122, 5], [130, 5], [137, 5], [150, 5], [165, 5], [181, 5], [189.4, 4.6]].flatMap(([s, v]) => [...on(W, s, v), s > 120 ? 1.8 : 2.2]),
    -202.5, 61, 2.2, -204, 58.1, 2.2, -209.6, 54, 2.2, -217.7, 50.1, 2.2, -222.3, 48.8, 2.2, -227.1, 47.4, 2.2];
  const car = (s, v) => { const a = on(W, s - .5), b = on(W, s + .5); return [...on(W, s, v), +((Math.atan2(b[0] - a[0], b[1] - a[1]) * 180 / Math.PI + 540) % 360).toFixed(1), 0]; };
  return {
    roads: [[W, ...row], [285, ...E]],
    ground: [{ way: W,
      patch: [[18, 20.5, .8, 2.4, 0], [24, 27.5, -.5, .4, 1], [38, 43, -1.4, .8, 1], [50, 53.5, .3, 1.8, 1], [61, 64.5, -1.2, -.2, 1], [82, 85.5, -.3, 1, 1], [120, 124, -1.5, .5, 1], [196, 200, -.8, 1.2, 1]],
      grate: [[58, .8], [79.5, 1.5]],
      kerb: [[22, 39, -2.02, .08], [43, 108, -2.02, .08], [108, 121, -2.3, .08], [134, 186, -2.42, .08], [14, 40, 3.02, .08], [56, 121, 3.02, .08], [134, 186, 4.02, .08]] }],
    // the channel of set stones on the right, and the band of them laid across the mouth at Városfal utca
    gutters: [strip(57, 108, 2.62, 3), line([12.4, -2.3], [12.4, 3], [13.8, 3], [13.8, -2.3])],
    asphalt: [
      // the rounded corners at the mouth of Őrlő utca
      line([120, 3], [123.5, 3.9], [124.8, 5.2], [125.2, 7.5], [128, 7.5], [128, 3]), line([136, 3.5], [133, 4.3], [131.5, 5.4], [131, 7.5], [128, 7.5], [128, 3]),
      line([50, 2.8], [55.5, 2.8], [55.5, 6], [50, 6]), // the drive to the gate of the field
      line([22, 2.9], [22, 3.4], [108, 3.4], [108, 2.9]),
    ],
    walks: [[1.2, ...line([21, -4.2], [21.4, -9.5])], [1.5, ...line([18.8, 5.2], [18.6, 10], [19, 14])]], // the two paths of grey paving blocks
    nobays: [strip(2, 214, -9, 9)],
    area: [strip(2, 214, -9, 9)],
    // cars along the right side, where most days' photos have them; at the north end along the left
    cars: [...[24, 30, 36, 42, 46.8, 59.5, 65, 80].map(s => car(s, 2)), ...[137, 142.7, 148.4, 154, 160, 166, 171.7, 177.5, 183.3].map(s => car(s, edge(s) - 1.05)), car(199.5, -2), car(205, -2)],
    // ivy-grown bushes stand back from the pavement; none on it
    lowclear: [[-208.6, 76.2, 2.6], ...[88, 92, 96, 100, 104, 108, 112].map(s => [...on(W, s, 4.2), 1.6]), ...[30, 40, 55, 70, 85].map(s => [...on(W, s, -3.4), 1.2])],
    nolamps: [[-229.6, 225.8], [-222.3, 223.8], [-232.2, 233.1], [-233.7, 237.8]], // sign posts and the lattice pole below, not lamps
    fences: [
      ['basenet', ...line([22, -10], [22, -4.55], [32, -4.55], [44, -4.55], [55, -4.55])],
      ['basebars', ...line([89, -4.5], [94.5, -4.5])], ['basebars', ...line([98.5, -4.5], [112, -4.5])],
      ['basenet', ...line([112.5, -4.7], [119, -4.7])],
      ['net', ...line([24, 7.6], [36, 7.6], [49, 7.6])],
      ['basebars', ...line([56, 5.9], [70, 5.9], [84, 5.9], [96, 5.9])], ['redwood', ...line([96.3, 5.9], [99.5, 5.9])],
    ],
    hedges: [[1.3, ...line([112.5, -5.3], [119, -5.3])]],
    plants: [
      ['broad', ...on(W, 44, 9.3), 1, [3.2, 10.5, 1.8], [1, 1.08, .72]], ['broad', ...on(W, 61, 8.2), 1, [3.4, 10, 1.4], [1, 1.08, .72]],
      ['spruce', -221.2, 146.6, 1, [2.2, 9.5, .6], [.82, .95, 1.1]], ['thuja', -225.6, 167.5, 1, [1.3, 8, .2]], ['thuja', -227.6, 165.8, 1, [1.4, 9, .2]],
      ['plum', -227.8, 187.4, 1, [1.6, 5.5, 1.4]], ['broad', -229.8, 189.6, .5, [1.3, 4.6, .8], [1.1, 1.15, .75]],
      ['broad', -235.8, 230.4, .4, [1, 4.6, 1.9], [1.1, 1.12, .75]], ['broad', -245, 240, .4, [1, 4.8, 1.9], [1.1, 1.12, .75]],
    ],
    build: ({ T, put, box, tint, addObstacle }) => {
      const one = (g, c, x, z, a = 0) => put(tint(g.index ? g.toNonIndexed() : g, c), x, z, a), cyl = (a, b, h, n = 8) => new T.CylinderGeometry(a, b, h, n).translate(0, h / 2, 0);
      const wood = '#5a4534', conc = '#a7a49b';
      // the wooden pole with its concrete strut on the corner of the mouth
      { const x = -226, z = 239.5, X = -224.3, Z = 239.9, d = Math.hypot(X - x, Z - z), l = Math.hypot(d, 7), a = Math.atan2(x - X, z - Z);
        one(cyl(.11, .15, 8.6), wood, x, z); one(cyl(.11, .14, 8.6), wood, x, z + .34); one(box(.24, l, .24, 0, l / 2, 0).rotateX(Math.atan2(d, 7)), conc, X, Z, a); one(box(.3, .9, .3, 0, .45, 0), '#8f8b83', X, Z, a); addObstacle(x, z, .28, 'post'); addObstacle(X, Z, .2, 'post'); }
      // the concrete lattice pole by the first house, and the wooden pole across the street further on
      { const [x, z] = on(W, 24.5, -4.9); for (const s of [-1, 1]) one(box(.07, 8.6, .22, s * .11, 4.3, 0), '#aba89f', x, z, .2); for (let i = 0; i < 13; i++) one(box(.17, .17, .2, 0, .4 + i * .66, 0), '#aba89f', x, z, .2); one(box(.26, .36, .03, 0, 2.2, .14), '#e9e7e0', x, z, .2); addObstacle(x, z, .2, 'post'); }
      { const [x, z] = on(W, 76, 4.8); one(cyl(.1, .15, 8.4), wood, x, z); addObstacle(x, z, .16, 'post'); }
      // the dark slatted fence on a dark footing before the white house with the mansard roof, gate and letter boxes at its north end
      const P = line([55.6, -4.45], [66, -4.45], [76, -4.45], [88.6, -4.45]);
      for (let i = 2; i < P.length; i += 2) { const ax = P[i - 2], az = P[i - 1], dx = P[i] - ax, dz = P[i + 1] - az, len = Math.hypot(dx, dz), a = Math.atan2(-dz, dx), x = ax + dx / 2, z = az + dz / 2, n = Math.floor(len / .14);
        one(box(len, .5, .2, 0, .25, 0), '#3a3c40', x, z, a); for (let q = 0; q < n; q++) one(box(.1, 1.35, .03, -len / 2 + (q + .5) * len / n, 1.18, 0), '#2c2f34', x, z, a); for (const y of [.62, 1.7]) one(box(len, .05, .02, 0, y, -.03), '#24272b', x, z, a);
        for (let t = 0; t <= len; t += .7) addObstacle(ax + dx * t / len, az + dz * t / len, .1, 'fence'); }
      { const [x, z] = on(W, 80, -4.4), a = Math.atan2(on(W, 81, 0)[0] - on(W, 79, 0)[0], on(W, 81, 0)[1] - on(W, 79, 0)[1]) - Math.PI / 2; one(box(2.6, 1.75, .08, 0, .88, .08), '#33363b', x, z, a); for (const [e, y] of [[-.9, 1.25], [-.5, 1.25], [.6, 1.15]]) one(box(.3, .26, .04, e, y, .14), '#c9ccd0', x, z, a); }
      // green gate leaves in the black bar fence of the yellow house
      for (const s of [95.2, 96.5, 97.8]) { const [x, z] = on(W, s, -4.5), q = on(W, s + .5, -4.5), a = Math.atan2(-(q[1] - z), q[0] - x); for (let e = -.55; e <= .56; e += .11) one(box(.03, 1.5, .03, e, .8, 0), '#1f4a37', x, z, a); for (const y of [.12, 1.5]) one(box(1.24, .06, .05, 0, y, 0), '#1f4a37', x, z, a); addObstacle(x, z, .6, 'fence'); }
      // young trees of the park held by stakes, each with a green watering bag
      for (const [x, z] of [[-235.8, 230.4], [-245, 240]]) { for (const [e, f] of [[-.35, -.3], [.35, -.3], [0, .38]]) one(box(.07, 1.9, .07, e, .95, f), '#8a7458', x, z); one(cyl(.22, .34, .55, 10), '#2f5b3a', x, z); addObstacle(x, z, .42, 'post'); }
      // the three concrete bollards at the north corner
      for (const s of [195.4, 197.6, 199.6]) { const [x, z] = on(W, s, -4.4); one(cyl(.09, .16, .55), '#b9b4a8', x, z); one(new T.SphereGeometry(.13, 8, 6).translate(0, .62, 0), '#b9b4a8', x, z); addObstacle(x, z, .16, 'post'); }
      // the pink and black post numbered 112 behind the pavement
      { const x = -208.7, z = 75.8, a = 1.7; one(box(.5, 1, .22, 0, .5, 0), '#1c1c1f', x, z, a); one(box(.5, 1.2, .2, 0, 1.6, 0), '#d61f6c', x, z, a); one(box(.52, .24, .24, 0, 2.32, 0), '#1c1c1f', x, z, a); addObstacle(x, z, .3, 'post'); }
    },
  };
};
