// Arató Emil tér (walks 34, 35, 136): the car park west of the school, the clipped hedge of the nursery, posts, benches and flags.
// Read off 360-degree photos of 2025-26 laid on a world grid: docs/utcak/arato-emil-ter.md. Metres, x east, z south.
export default () => {
  const HEDGE = [[-49.8, -152.3, -38.6, -150.6], [-36.6, -150.3, -28, -148.8], [-28, -148.8, -21.9, -147.8], [-19.9, -147.5, -6, -145.9]];
  // what the machine stood there as tall shrubs: along the nursery the photos show the clipped hedge, east of walk 136 grass, pampas and bare trunks
  const HIGH = [[-49.8, -152.8], [-48.3, -152.1], [-46.7, -151.9], [-45.5, -151.7], [-44.2, -150.8], [-42.2, -151.2], [-40.8, -151.2], [-39.2, -151], [-36.8, -150.2], [-35.8, -148.8], [-33.3, -149.3], [-32.2, -150.2], [-31.2, -148.2], [-29.4, -149.4], [-28.2, -147.8], [-26.2, -147.8], [-23.2, -147.8], [-21.2, -147.2], [-19.8, -146.8], [-16.2, -146.2], [-13.8, -146.8], [-12.2, -146.8], [-10.8, -145.8], [-9.2, -145.2], [-7.8, -145.8], [-6.2, -145.8], [-49.8, -151.2]];
  const OPEN = [[4.8, -135.8], [5.2, -137.8], [6.2, -135.8], [6.8, -137.2], [6.3, -140.6], [7.2, -133.8], [9.2, -143.8], [12.8, -139.2], [13.8, -134.8], [14.2, -138.8], [15.2, -137.2], [16.2, -134.2], [16.2, -135.8], [17.8, -133.8], [17.8, -136.2], [19.2, -135.2], [19.8, -132.2], [20.8, -135.2]];
  return {
    // the car park: asphalt from the lane to the three posts at the school forecourt, the walk along the kerbed bed going south
    asphalt: [[-41, -187.5, -33, -188, -27, -187.5, -22.6, -186.6, -20.4, -182.6, -19, -182.2, -15.6, -181.4, -15.6, -177.2, -17.8, -177.1, -17.8, -168, -19.6, -168, -23, -168.5, -30, -170, -32.6, -173, -33.2, -180.3, -41, -180.3]],
    // walk 35 crosses the car park on the map: nothing but asphalt lies there, so only its last stretch stays a walk
    // way 34 is a 2.6 m concrete walk west of way 136 on the photos (-51,-156 and -14,-150), not the 4 m of its class: the posts and the bin beside it stand on the grass
    roads: [[34, -75.8, -158.3, 2.6, 1.8, -147.6, 2.6, 1.8, -147.6, 4, 97.4, -135.2, 4, 104.2, -134.1, 4], [35, -38.5, -184.6, 0, -30.2, -182.9, 0, -26.8, -180.3, 0, -20.7, -172.9, 0, -17.6, -169.4, 4, 1.8, -147.6, 4]],
    area: [[-30.5, -188, -16, -188, -16, -168, -30.5, -168]],
    cars: [[-21, -176.3, 90, 1], [-21.3, -173.4, 90, 1], [-20.8, -170.6, 90, 1], [-28.9, -178.2, 40, 0], [-26.9, -184.4, 150, 1], [-24.3, -183.7, 150, 1]],
    walks: [[1.5, -37.6, -154.3, -37.6, -143], [1.5, -20.9, -137.3, -20.9, -150.6]], // the ways through the hedge into the nursery's yard and to its door
    clipped: HEDGE.map(h => [1.05, ...h]),
    lowclear: [...HIGH.map(([x, z]) => [x, z, .6]), ...OPEN.map(([x, z]) => [x, z, .6])],
    // two young trees by walk 136 with the crown from head height up; the staked young tree north of walk 34
    known: [[13.2, -132.8, 'broad', [2.8, 8, 2.8]], [11.2, -139.2, 'broad', [2.8, 8, 2.8]]],
    plants: [['golden', 30.4, -149.5, .5, [1.1, 3.8, 1.7]]],
    build: ({ T, map, put, box, tint, addObstacle, door }) => {
      const flat = g => g.index ? g.toNonIndexed() : g, cyl = (r, h, x = 0, y = 0, z = 0) => new T.CylinderGeometry(r, r, h, 8).translate(x, y + h / 2, z);
      const one = (c, g, x, z, a = 0) => put(tint(flat(g), c), x, z, a);
      // the nursery's ground floor as walk 34 sees it: salmon render, pale and ochre bands, small high windows (u: metres along the wall from its first corner)
      const SA = '#bd7b6c', GP = '#bfa49a', WH = '#d8d4cc', OC = '#c6a76c', BE = '#b7ab8c', FR = '#e4e2dc', GL = '#2f3537';
      const b = map.b[111], wall = e => { const p = b.p, n = p.length, i = e * 2, ax = p[i], az = p[i + 1], L = Math.hypot(p[(i + 2) % n] - ax, p[(i + 3) % n] - az), ux = (p[(i + 2) % n] - ax) / L, uz = (p[(i + 3) % n] - az) / L; return { L, nx: uz, nz: -ux, turn: Math.atan2(uz, -ux), at: (u, o) => [ax + ux * u + uz * o, az + uz * u - ux * o] }; };
      const lay = (w, u, o, g, c) => { const [x, z] = w.at(u, o); put(tint(flat(g), c), x, z, w.turn, b.base ?? 0); };
      const band = (w, u0, u1, c, o = .03, y0 = .3, y1 = 4.45) => lay(w, (u0 + u1) / 2, o, box(u1 - u0, y1 - y0, .02, 0, (y0 + y1) / 2, 0), c);
      const pane = (w, u, W, y0 = 2, y1 = 3.05) => { lay(w, u, .06, box(W, y1 - y0, .04, 0, (y0 + y1) / 2, 0), FR); const n = W > 1.2 ? 2 : 1; for (let i = 0; i < n; i++) lay(w, u + ((i + .5) / n - .5) * W, .085, box(W / n - .12, y1 - y0 - .12, .02, 0, (y0 + y1) / 2, 0), GL); };
      const leaf = (w, u, c, W = .9) => { lay(w, u, .06, box(W, 2.3, .05, 0, 1.15, 0), c); lay(w, u, .095, box(W - .3, .9, .02, 0, 1.6, 0), GL); };
      for (const e of [3, 4, 5, 6, 7, 8, 9, 10, 11]) { const w = wall(e); band(w, 0, w.L, e === 9 ? BE : SA, .015); }
      const N = wall(5); for (const [u0, u1, c] of [[7.25, 8, GP], [8, 9.55, WH], [9.55, 10.3, '#cf8f80'], [10.3, 11.75, OC], [11.75, 13.7, WH]]) band(N, u0, u1, c);
      for (const [u, W] of [[7.45, .75], [9.9, .75], [17.3, 1.8], [18.6, .55]]) pane(N, u, W);
      const W7 = wall(7); band(W7, 3.6, W7.L, BE); pane(W7, .7, .8); pane(W7, 6, .7); leaf(W7, 3.25, FR, .75);
      const E = wall(9); leaf(E, 3, '#9a6a38', 1.2); leaf(E, 4.3, FR, 1); band(E, 2, 5, '#c98a45', .045, 2.45, 3.6); lay(E, 3.1, .5, box(1.8, .07, 1, 0, 2.55, 0), '#5b5e5c'); { const [x, z] = E.at(3, 0); door(x, z, E.nx, E.nz); }
      const W11 = wall(11); band(W11, 6.6, W11.L, BE); pane(W11, 3, .65, 1.95, 2.8); pane(W11, 5.75, .55, 1.95, 2.8); leaf(W11, 7.7, FR, .85);
      // posts with a ball head: three at the end of the car park, two by the nursery; two black ones at the east end of walk 34
      for (const [x, z] of [[-15.6, -178], [-15.4, -180.4], [-50.4, -156.55], [-52.4, -156.85]]) { one('#173c2b', cyl(.045, .95), x, z); one('#173c2b', new T.SphereGeometry(.07, 8, 6).translate(0, 1, 0), x, z); addObstacle(x, z, .07, 'post'); }
      for (const [x, z] of [[92.7, -132.8], [94.1, -133.5]]) { one('#1d1e20', cyl(.05, .9), x, z); addObstacle(x, z, .07, 'post'); }
      // the kerb stones of the raised bed between the car park and the forecourt
      for (const [ax, az, bx, bz] of [[-17.75, -177.1, -15.5, -176.7], [-17.75, -177.1, -17.75, -170]]) { const L = Math.hypot(bx - ax, bz - az), n = Math.round(L / .9), a = Math.atan2(-(bz - az), bx - ax);
        for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t; one(i % 2 ? '#77746d' : '#827f77', box(L / n - .03, .22, .16, 0, .11, 0), x, z, a); addObstacle(x, z, .12, 'wall'); } }
      // the two painted benches at the edge of the red exercise pad: the one with triangles looks east, the blue one south
      for (const [x, z, a, c] of [[16.8, -93, Math.PI / 2, ['#e6d79c', '#3f8fc4', '#d64a32']], [22.7, -91.6, 0, ['#2f7fc0', '#49a0d8', '#2a68a8']]]) {
        [-.2, -.06, .08].forEach((d, i) => one(c[i], box(1.8, .045, .12, 0, .45, d), x, z, a));
        [.6, .74, .88].forEach((y, i) => one(c[(i + 1) % 3], box(1.8, .12, .04).rotateX(-.16).translate(0, y, -.3 - i * .022), x, z, a));
        for (const s of [-.7, .7]) { one('#2c2624', box(.09, .44, .4, s, .22, -.05), x, z, a); one('#2c2624', box(.07, .55, .07, s, .68, -.36), x, z, a); }
        for (const s of [-.6, 0, .6]) addObstacle(x + Math.cos(a) * s, z - Math.sin(a) * s, .35, 'bench');
      }
      // stakes round the young tree
      for (const [x, z] of [[30.4, -149.5]]) for (const k of [0, 2.1, 4.2]) one('#8a6a48', cyl(.035, 1.5), x + Math.cos(k) * .35, z + Math.sin(k) * .35);
      // the raised concrete cover with an iron lid north of walk 34
      one('#8f8c83', box(2, .3, 1.7, 0, .15, 0), 49.2, -144.4, -.13); one('#5d5049', box(.8, .03, .7, -.3, .315, 0), 49.2, -144.4, -.13); for (const s of [-.6, 0, .6]) addObstacle(49.2 + s, -144.4 - s * .13, .8, 'wall');
      // two flags on slanting poles over the corner of the nursery, and the round emblem between them and the corner
      const pole = (x, z, cs) => { const t = .75, L = 1.5, dir = [0, Math.cos(t), -Math.sin(t)]; put(tint(flat(new T.CylinderGeometry(.022, .022, L, 6).translate(0, L / 2, 0).rotateX(-t)), '#d9d9d6'), x, z, 0, 2.6);
        cs.forEach((c, i) => put(tint(flat(box(.03, .2, .5)), c), x, z + dir[2] * 1.2, 0, 2.6 + dir[1] * L - .12 - i * .2)); };
      pole(-56.5, -151.06, ['#4a3a86', '#4a3a86', '#4a3a86']); pole(-57.2, -151.14, ['#c8362e', '#e9e8e2', '#3f7d46']);
      one('#d8d5cb', new T.CylinderGeometry(.22, .22, .04, 16).rotateX(Math.PI / 2).translate(0, 3.05, 0), -55.98, -150.99, -.12);
    },
  };
};
