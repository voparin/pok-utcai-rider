// Silvanus sétány (ways 32, 37, 172): the 3-4 m one-way lane between two gutters of set stones, and the parking places of grass paving blocks beside it.
// Read off 360-degree photos of 2025-26 (straightened ground and gridded views): docs/utcak/silvanus-setany.md. s along the mapped line, v to its right, metres.
export default ({ on }) => {
  const strip = (w, a, b, f, g, d = 4) => { const n = Math.max(1, Math.ceil((b - a) / d)), o = []; for (let i = 0; i <= n; i++) o.push(...on(w, a + (b - a) * i / n, f)); for (let i = n; i >= 0; i--) o.push(...on(w, a + (b - a) * i / n, g)); return o; };
  // the lane as [x, z, width]; P: stations [s, middle, width] on a way, a plain triple is a point at a bend
  const line = (w, ...P) => P.map(p => p.length === 3 ? p : [...on(w, p[0], p[1]), p[2] ?? p[3]]);
  const at = (w, s, v, wd) => [...on(w, s, v), wd];
  const L32 = [[31.7, -33.4, 4], at(32, 9, 2.5, 4), at(32, 18, 2.5, 4), [59, -33.2, 3.8], [63.8, -36.8, 3.5], at(32, 36, 2.6, 3.3), at(32, 50, 2.6, 3.3), [68.5, -69, 3.3], [68.9, -71.5, 3.3], [70, -73.4, 3.4], [71.9, -74.7, 3.5] /* the corner is a sweep, not a point (photos 1404794541790916, 4496558840610548) */, [74.5, -75.3, 3.5], [82, -75.5, 3.5],
    ...[[100, 5], [115, 5], [130, 5], [150, 4.6], [170, 4.5], [190, 4.6], [205, 4.5]].map(([s, v]) => at(32, s, v, 3.5)), [214.5, -58.3, 3.5], [218.6, -54.8, 3.5], [219.6, -48, 3.5],
    at(32, 252, -.2, 3.5), at(32, 265, -.2, 3.5), at(32, 279, -.2, 3.5), [216.4, -1.5, 3.8], [219.5, 1.3, 3.8], [225, 2, 3.8],
    ...[[304, 5, 3.8], [322, 5, 3.8], [334, 4.6, 3.6], [348, 3.2, 3.4], [362, 1.8, 3], [376, 0, 2.8], [400, 0, 2.8], [430, .5, 3.2], [445, 1.8, 3.5], [456, 1.4, 3.5], [470, 0, 3.4], [484, -.6, 3.2], [500, 0, 3.2], [520, 0, 3], [540, .5, 3], [556, .4, 3], [572, -1.2, 3], [588, -1.5, 3], [610, -1.5, 3]].map(([s, v, w]) => at(32, s, v, w)), [418, 229, 4]];
  const c366 = at(32, 366, 1.5, 3), c454 = at(32, 454, 1.5, 3.4), c476 = at(32, 476, -.3, 3.3), c566 = at(32, 566, -.8, 3);
  const L37 = [c454, at(37, 10, -2.2, 3.3), at(37, 28, -2.2, 3.2), at(37, 45, -2.2, 3.2), at(37, 62, -2.2, 3.2), [285.6, 72.4, 3.4], at(37, 78, -1.5, 3.3), at(37, 95, -1.5, 3.3), at(37, 110, -1.5, 3.3), c366];
  const L172 = [c476, at(172, 8, -2, 3.2), at(172, 22, -2.4, 3.2), at(172, 40, -2.4, 3.2), at(172, 55, -2, 3.2), [361.6, 161.2, 3.6], at(172, 82, -.3, 3), at(172, 100, -.3, 3), at(172, 118, -.3, 3), c566];
  // gutters of set stones on both edges, left out where a side road or a drive opens
  const GAP = [[31.7, -33.4, 5], [56, -36, 4.5], [72, -77, 5, -1] /* open on the outer side only: the inner row runs round the corner */, [134, -74, 8], [190, -68, 6], [219, -57, 8], [217, 0, 7], [277, 6, 7], [288, 14, 8], [305, 31, 4], [354, 79, 7], [368, 93, 6], [424, 150, 8], [424, 166, 6], [361, 161, 5], [287, 71, 5], [418, 229, 4]];
  const gutters = [];
  for (const L of [L32, L37, L172]) for (const side of [-1, 1]) {
    let a = [], b = [];
    const end = () => { if (a.length > 2) gutters.push([...a.flat(), ...b.reverse().flat()]); a = []; b = []; };
    for (let i = 0; i + 1 < L.length; i++) {
      const [x, z, w] = L[i], [X, Z, W] = L[i + 1], l = Math.hypot(X - x, Z - z), ux = (X - x) / l, uz = (Z - z) / l, n = Math.ceil(l / 1.5);
      for (let k = 0; k <= n; k++) { const t = k / n, px = x + (X - x) * t, pz = z + (Z - z) * t, h = (w + (W - w) * t) / 2, q = (d) => [+(px - uz * side * d).toFixed(2), +(pz + ux * side * d).toFixed(2)];
        if (GAP.some(([gx, gz, r, only]) => (!only || only === side) && Math.hypot(px - gx, pz - gz) < r)) { end(); continue; }
        a.push(q(h - .02)); b.push(q(h + .42)); }
    }
    end();
  }
  // parking places of grass paving blocks: [way, s0, s1, v0, v1], all read off the photos
  const GRID = [[32, 4, 20, -8, .1], [32, 33, 68, -4.3, .5], [32, 80, 124, -2.2, 2.8], [32, 150, 212, -2.4, 2.6], [32, 247, 260, -7, -2.4], [32, 290, 332, -2.2, 2.6],
    [32, 582, 620, -8.3, -3.5], [32, 580, 628, .6, 7.4], [37, 30, 57, 0, 5], [37, 82, 110, .8, 5.6], [172, 20, 45, -9.4, -4.4], [172, 78, 122, -7.2, -2.3], [172, 80, 116, 1.7, 6]];
  // way 37: the machine stood these rows along the kerb or left them out; read off the straightened ground
  const car = (w, s, v) => { const a = on(w, s - .5, v), b = on(w, s + .5, v); return [...on(w, s, v), +((Math.atan2(b[0] - a[0], b[1] - a[1]) * 180 / Math.PI + 450) % 360).toFixed(1), 1]; };
  return {
    roads: [[32, ...L32.flat()], [37, ...L37.flat()], [172, ...L172.flat()]],
    gutters,
    // the mouth of the side road by the yellow school-warning board is wider than the two lanes that meet
    asphalt: [[126, -69, 134, -69.6, 150, -67.6, 150, -65.6, 146, -64, 136, -64.2, 126, -64.6]],
    // two cars stand along the right edge of the mouth, clear of the lane
    cars: [...[298, 301, 303.6, 308.6, 311.6, 321, 323.6, 327.6].map(s => car(32, s, .2)), [129.2, -65.6, 82, 0], [134.6, -65, 82, 0], ...[32, 35, 38, 41.4, 44.4, 47, 50, 53, 55.5].map(s => car(37, s, 2.8)), ...[86.5, 89.1, 92, 94.6, 99, 105].map(s => car(37, s, 3.4))],
    // no car east of the lane where the photos show shrubs
    area: [[218.8, -22, 232, -22, 232, -4, 218.8, -4], [141, -71, 144.5, -71, 144.5, -67.5, 141, -67.5], [126, -69, 137, -69, 137, -64.5, 126, -64.5], strip(37, 24, 57, .4, 5.6), strip(37, 82, 112, .6, 6.2), strip(32, 286, 332, -3.2, 3)], // shrubs; the island with the sign
    // concrete strips across the grass blocks to the two doors of house 1528
    // the young blue spruce by the house and the old one inside the bend (both measured from two photos each)
    known: [[43.5, -29.5, 'spruce', [1.7, 3.8, .2], null, [46.5, -30.6]]],
    lowclear: [[56.2, -39.2, 2.6]], // no shrub under the old spruce on the photos
    plants: [['spruce', 55.2, -37.2, 1, [2.4, 8, .4]]], earth: [[55.2, -37.2, 1.4], [46.5, -30.6, 1.2]],
    walks: [[1.6, 411.2, 203, 420.4, 203], [1.6, 413.2, 186, 421.4, 186]],
    pavers: GRID.map(([w, a, b, f, g]) => strip(w, a, b, f, g)),
    build: ({ T, scene, put, box, tint, addObstacle, canvas, tex }) => {
      const one = (g, c, x, z, a = 0) => put(tint(g.index ? g.toNonIndexed() : g, c), x, z, a), cyl = (a, b, h) => new T.CylinderGeometry(a, b, h, 7).translate(0, h / 2, 0);
      // the low rail of round timber on short posts beside the lane, south of the parking row near the bend
      const P = [202, 205.5, 209, 212.5].map(s => on(32, s, 7.3));
      P.forEach(([x, z], i) => { one(cyl(.07, .08, .55), '#40352d', x, z); addObstacle(x, z, .09, 'rail'); if (!i) return; const [X, Z] = P[i - 1], l = Math.hypot(x - X, z - Z), a = Math.atan2(x - X, z - Z);
        one(new T.CylinderGeometry(.065, .07, l + .2, 8).rotateX(Math.PI / 2).translate(0, .5, 0), '#8a7458', (x + X) / 2, (z + Z) / 2, a); for (const t of [.25, .5, .75]) addObstacle(X + (x - X) * t, Z + (z - Z) * t, .1, 'rail'); });
      // street name frame of white tube on the island, seen by who comes from the west
      const [x, z, a] = [145, -71.3, -1.75], w = 1.3, [c, g] = canvas(1024, 160); g.fillStyle = '#e9e7e0'; g.fillRect(0, 0, 1024, 160); g.fillStyle = '#2b2b2c'; g.font = '700 84px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SILVANUS SÉTÁNY', 512, 86, 960);
      const M = new T.Mesh(new T.PlaneGeometry(w - .08, .24), new T.MeshStandardMaterial({ map: tex(c), roughness: .7 })); M.position.set(x + Math.sin(a) * .03, .75, z + Math.cos(a) * .03); M.rotation.y = a; scene.add(M);
      for (const b of [box(.06, 1, .06, -w / 2, .5, 0), box(.06, 1, .06, w / 2, .5, 0), box(w + .06, .06, .06, 0, 1, 0), box(w - .06, .26, .02, 0, .75, 0)]) one(b, '#dcdad2', x, z, a); for (const e of [-.4, 0, .4]) addObstacle(x + Math.cos(a) * e * w, z - Math.sin(a) * e * w, .15, 'sign');
    },
  };
};
