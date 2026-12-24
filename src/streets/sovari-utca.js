// Sóvári utca (ways 530, 30): family houses with their fences, ditch and set-stone channel on the east, the parked row along the blocks on the west. Read off photos (gridded and side views); docs/utcak/sovari-palicsi.md. s along each mapped line from the north, v to its right (west), metres.
export default ({ on }) => {
  const W = 30, N = 530;
  const strip = (w, a, b, f, g, d = 4) => { const n = Math.max(1, Math.ceil((b - a) / d)), o = []; for (let i = 0; i <= n; i++) o.push(...on(w, a + (b - a) * i / n, f)); for (let i = n; i >= 0; i--) o.push(...on(w, a + (b - a) * i / n, g)); return o; };
  const line = (w, ...P) => P.flatMap(([s, v]) => on(w, s, v));
  const car = (w, s, v) => { const a = on(w, s - .5), b = on(w, s + .5); return [...on(w, s, v), +((Math.atan2(b[0] - a[0], b[1] - a[1]) * 180 / Math.PI + 540) % 360).toFixed(1), 0]; };
  const row = [10.29, -411.94, 7, ...[[10, 1.3], [20, 1.3], [35, 1.2], [50, 1.2], [65, 1.2], [80, 1.1], [95, 1], [108, .8]].flatMap(([s, v]) => [...on(W, s, v), 6.6]), -6.54, -295.53, 6.97, -7.48, -288.59, 6.98, -8.34, -280.53, 7.77];
  const north = [19, -456, 6.6, 18, -453, 6.4, ...[[10, .9], [18, 1.2], [28, 1.2], [38, 1.2]].flatMap(([s, v]) => [...on(N, s, v), 5.7]), 10.29, -411.94, 6.6];
  // the concrete-lined ditch before the fences; the drives to the gates cross it
  const DITCH = [[W, 22, 35], [W, 41, 45], [W, 51, 77], [W, 84, 98], [N, 7, 34]];
  return {
    roads: [[W, ...row], [N, ...north]],
    ground: [{ way: W, seam: [[2, 1.4, 45, 1.5], [60, .9, 114, .8]] }],
    // the row of set stones along the east edge, both lengths of the street
    gutters: [strip(W, 4, 114, -2.1, -1.8), strip(N, 6, 40, -1.65, -1.35)],
    asphalt: [
      strip(W, 7, 20, -6.2, -1.9), // the paved forecourt where cars stand at an angle before the first fence
      strip(W, 36, 39.5, -5.3, -1.9), strip(W, 46, 49.5, -5.3, -1.9), strip(W, 79, 82, -5.3, -1.9), strip(W, 100, 106, -5.3, -1.9), // drives to the gates
      [5.4, -417, 11, -417, 11, -431, 7.6, -431], // the paved front of the restaurant
      [-24, -422.6, 6, -422.6, 6, -419.4, -24, -419.4], // gravel forecourt behind the shops on the side street
    ],
    nobays: [strip(W, 2, 118, -9, 9), strip(N, 8, 42, -7, 8)],
    area: [strip(W, 2, 117, -9, 9), strip(N, 8, 42, -7, 8)],
    cars: [...[13, 19, 25, 30, 36, 41, 47, 62, 68, 74, 80, 86, 92, 98, 103, 108].map(s => car(W, s, 3.55)),
      [...on(W, 11.5, -4), 81, 1], [...on(W, 16, -4.1), 81, 1], // on the forecourt, at an angle
      ...[18, 24, 30, 36].map(s => car(N, s, 3.3))],
    fences: [
      ['stonestake', ...line(W, [2, -6.3], [20, -6.3], [22, -5.4])],
      ['stonebars', ...line(W, [35.5, -5.4], [40, -5.4])], ['stonebars', ...line(W, [45, -5.4], [58, -5.4], [70, -5.4], [84, -5.4])],
      ['bars', ...line(W, [84, -5.4], [92, -5.4], [100, -5.4])], ['net', ...line(W, [108, -5.2], [118, -5.2])],
      ['stonebars', ...line(N, [35, -5.8], [46, -5.8])],
    ],
    hedges: [[1.5, ...line(W, [22.5, -5.7], [29, -5.7], [34.5, -5.7])], [1.5, ...line(W, [40.5, -5.7], [44.5, -5.7])],
      [1.2, ...line(W, [86, 8], [96, 8], [110, 8])]], // the clipped hedge behind the west pavement
    clipped: [[1.9, ...on(N, 5, -5.2), ...on(N, 33, -5.2)]], // the tall thuja hedge at the corner
    lowclear: [[3, -390, 1.3], ...[6, 12, 18, 24, 30].map(s => [...on(N, s, -3.6), 1.4]), ...[25, 32, 53, 60, 67, 74, 88, 95].map(s => [...on(W, s, -3.6), 1.3])],
    build: ({ put, box, tint, addObstacle }) => {
      // the canopy on posts before the restaurant's front (photos of s 16-30); its name board is in src/signs.js
      const a = [6.5, -425.2], b = [5.5, -417.4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / L, nz = -(b[0] - a[0]) / L, ry = Math.atan2(nx, nz);
      const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
      put(tint(box(L, .1, 1.7, 0, 2.3, .85), '#3f2e27'), mx, mz, ry);
      for (const t of [.04, .5, .96]) { const x = a[0] + (b[0] - a[0]) * t + nx * 1.6, z = a[1] + (b[1] - a[1]) * t + nz * 1.6; put(tint(box(.1, 2.3, .1, 0, 1.15, 0), '#3f2e27'), x, z, ry); addObstacle(x, z, .12); }
      for (const [w, a, b] of DITCH) for (let s = a; s < b - .1; s += 2) {
        const e = Math.min(b, s + 2), v = w === N ? -3.1 : -3.8, p = on(w, s, v), q = on(w, e, v), L = Math.hypot(q[0] - p[0], q[1] - p[1]), r = Math.atan2(q[0] - p[0], q[1] - p[1]), x = (p[0] + q[0]) / 2, z = (p[1] + q[1]) / 2;
        put(tint(box(.55, .02, L, 0, .02, 0), '#3f3d36'), x, z, r);
        for (const k of [-.38, .38]) put(tint(box(.22, .07, L - .05, k, .035, 0), '#98958b'), x, z, r);
      }
      // the wheeled bins behind the shops (side street)
      for (const [x, c] of [[-21.6, '#d8b91f'], [-20.6, '#2f6b3a'], [-19.6, '#2f6b3a'], [-18.5, '#2b5f9e']]) { put(tint(box(.75, 1.05, .8, 0, .53, 0), c), x, -421.6, 0); put(tint(box(.8, .08, .85, 0, 1.1, 0), c), x, -421.6, 0); }
    },
  };
};
