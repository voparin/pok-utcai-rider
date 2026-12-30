// Palicsi utca (way 29): the lane between the villas (west) and the four-storey blocks (east). Read off 360-degree photos (gridded, straightened and side views), s 52-154; docs/utcak/sovari-palicsi.md. s along the mapped line from Monostori út (north), v to its right (west), metres.
export default ({ on }) => {
  const W = 29;
  const strip = (a, b, f, g, d = 4) => { const n = Math.max(1, Math.ceil((b - a) / d)), o = []; for (let i = 0; i <= n; i++) o.push(...on(W, a + (b - a) * i / n, f)); for (let i = n; i >= 0; i--) o.push(...on(W, a + (b - a) * i / n, g)); return o; };
  const line = (...P) => P.flatMap(([s, v]) => on(W, s, v));
  const car = (s, v) => { const a = on(W, s - .5), b = on(W, s + .5); return [...on(W, s, v), +((Math.atan2(b[0] - a[0], b[1] - a[1]) * 180 / Math.PI + 540) % 360).toFixed(1), 0]; };
  // the lane: 6 m between s 58 and 125, its west edge at the paving before the villas; outside that the machine measure stands (no better photo)
  const mid = [[58, -1.3], [66, -1.65], [80, -1.65], [95, -1.65], [110, -1.6], [118, -1.4], [132, -1.4] /* the kerb and the paving run on straight (photo 987448650942423); the machine's line flared here and lay under the stone strip */].flatMap(([s, v]) => [...on(W, s, v), 6]);
  const road = [-107.1, -469.5, 6.6, -107.7, -466.3, 6.6, -112.94, -438.04, 6.65, -114.3, -434.22, 6.89, -117.79, -427.03, 7.75, -118.96, -423.77, 7.95, -119.48, -420.98, 7.6, ...mid,
    -133.04, -330.91, 6.33, -136.54, -321.12, 7.12, -136.92, -317.52, 7.18, -135.82, -310.05, 7.26, -136.42, -305.59, 7.57, -137.11, -302.69, 7.88, -137.16, -301.43, 7.92, -137.67, -298.62, 8];
  // the pavement east of the lane (way 535, the machine's line), pushed back behind the parked row where the photos show it
  const east = [-109, -425.6, 2, -111.3, -410.7, 2, -111.59, -408.71, 2, -112.87, -406.04, 2, -113.78, -401.06, 2, -113.98, -399.96, 2, -114.17, -398.92, 2, -113.07, -396.72, 2, -112.97, -395.68, 2, -113.69, -390.7, 2, -114.09, -389.74, 2, -114.37, -387.75, 2, -114.02, -386.68, 2, -114.31, -384.69, 2, -115.2, -383.8, 2, -114.7, -382.64, 2, -114.7, -381.59, 2, -115.4, -378.62, 2, -115.39, -377.57, 2, -116.81, -372.68, 2, -116.8, -371.64, 2, -117.5, -368.67, 2, -117.49, -367.62, 2, -117.96, -365.64, 2, -118.44, -364.71, 2, -119.4, -363.89, 2, -119.88, -362.96, 2, -120.35, -360.98, 2, -119.36, -358.66, 2, -119.59, -357.67, 2, -120.07, -356.73, 2, -122, -355.1, 2, -120.91, -352.83, 2, -120.61, -351.73, 2, -121.19, -348.75, 2, -121.62, -347.8, 2, -124.41, -345.24, 2, -125.37, -340.26, 2, -125.31, -339.22, 2, -126.08, -335.23, 2, -126.02, -334.19, 2, -127.37, -327.22, 2, -127.31, -326.18, 2, -128.13, -323.24, 2, -128.08, -322.19, 2, -129.8, -313.23, 2, -129.75, -312.19, 2, -130.86, -306.35, 2, -130.48, -305.41, 2, -129.4, -303.7, 2, -131.32, -296.45, 2, -130.9, -289.4, 2];
  return {
    // way 566 goes through the gap of the brick wall into the garage court, not through the wall (photos 1422450979924126, 2140890873507371)
    roads: [[W, ...road], [535, ...east], [566, -144.3, -324.2, 1.6, -145.2, -321.4, 1.6, -143.8, -320.6, 1.6, -141.5, -320.6, 1.6, -136.5, -321.1, 1.6]],
    ground: [{ way: W, pave: [[58, 134, 1.45, 6.2]], tone: [22, 14, 6], // the grey interlocking paving from the kerb to the fences
      kerb: [[58, 128, 1.45, .07]] }],
    gutters: [strip(56, 130, 1.05, 1.35)], // the channel of set stones along the west edge
    asphalt: [strip(50, 135, 1.3, 6.2),
      strip(118, 152, -4.6, 6),
      strip(158, 166, -4.6, 4), // the lane widens to the south, cars stand on both sides // gravel before the plank fence, then the paving
      line([136, 3.6], [150, 3.6], [150, 9], [136, 9]), // the broken forecourt before the brick wall
      [-144, -327.3, -144, -319.6, -146, -320.3, -150, -322.4, -156, -323.6, -156, -327.5]], // the garage court behind it, paved to the wall (same photos)
    nobays: [strip(48, 125, -9, 9)],
    area: [strip(48, 126, -9, 9)],
    cars: [...[65, 74, 80, 86, 92, 98, 104, 116, 122].map(s => car(s, -3.7)), car(60, 3), car(67, 4.8)],
    // white walls with two grey slatted gates before the newest house (the map's lattice and net lines stand just behind them)
    fences: [['white', ...line([104, 6.4], [110.5, 6.4])], ['white', ...line([120, 6.4], [126, 6.4])]],
    // the blue spruces behind the plank fence and behind the white picket fence
    plants: [['spruce', ...on(W, 56, 9.6), 1, [2.6, 13, .8], [.82, .95, 1.1]], ['spruce', ...on(W, 61, 10.4), 1, [2.4, 12, .8], [.82, .95, 1.1]], ['spruce', ...on(W, 87, 8.8), 1, [2.2, 12, 1.2]]],
    lowclear: [...[60, 70, 92, 100, 110, 120, 128].map(s => [...on(W, s, 3.5), 2])],
    // the brick wall with its gap south-west of the lane (seen from the lane and from behind)
    build: ({ T, put, box, tint, addObstacle }) => {
      // the young conifer in its bed in the paving (s 84): no plant grows on paving, so it is drawn here
      { const [x, z] = on(W, 83.5, 3.6); put(tint(box(1.3, .05, 1.3, 0, .03, 0), '#6a5138'), x, z, .2); for (const [r, h, y] of [[.65, 1.5, .95], [.45, 1.2, 1.7]]) put(tint(new T.ConeGeometry(r, h, 9).translate(0, y, 0), '#56803a'), x, z, 0); addObstacle(x, z, .4); }
      for (const [a, b] of [[110.7, 113], [114, 119.7]]) {
        const p = on(W, a, 6.4), q = on(W, b, 6.4), L = Math.hypot(q[0] - p[0], q[1] - p[1]), r = Math.atan2(q[0] - p[0], q[1] - p[1]), x = (p[0] + q[0]) / 2, z = (p[1] + q[1]) / 2;
        for (let k = -L / 2 + .06; k < L / 2; k += .13) put(tint(box(.04, 1.65, .09, 0, .87, k), '#4a4e52'), x, z, r);
        for (const y of [.12, 1.7]) put(tint(box(.07, .08, L, 0, y, 0), '#3c4044'), x, z, r);
        for (let t = 0; t <= L; t += .5) addObstacle(p[0] + (q[0] - p[0]) * t / L, p[1] + (q[1] - p[1]) * t / L, .25);
      }
      const w = on(W, 113.5, 6.4); put(tint(box(.35, 1.9, .35, 0, .95, 0), '#e9e7e0'), w[0], w[1], 0); addObstacle(w[0], w[1], .3);
      for (const [z0, z1] of [[-328.5, -321.4], [-319.6, -314.5]]) {
        const x = -143.8, len = z1 - z0, z = (z0 + z1) / 2;
        put(tint(box(.3, .3, len, 0, .15, 0), '#8f8a80'), x, z, 0); put(tint(box(.24, 1.4, len, 0, 1, 0), '#ad7a5c'), x, z, 0); put(tint(box(.32, .08, len, 0, 1.74, 0), '#c8bda8'), x, z, 0);
        for (let a = z0; a < z1; a += .8) addObstacle(x, a + .4, .35);
      }
    },
  };
};
