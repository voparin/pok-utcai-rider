// Varsa utca (ways 19, 31, 150, 522), read off 360-degree photos of 2025-26 set plumb and tied to the garage pitch of houses 140, 141, 145 and 149.
// A = 19 (between 145 and 149, v > 0 is west), B = 150 (along the south walls of 140 and 141, v > 0 is south), C = 522 (before 140, v > 0 is east; the parallel lane 31 is given in the same frame)
const A = 19, B = 150, C = 522;
export default ({ on }) => {
  const line = (w, ...q) => q.flatMap(([s, v]) => on(w, s, v)), rect = (w, a, b, c, d) => line(w, [a, c], [b, c], [b, d], [a, d]), deg = { [A]: 6, [B]: 97, [C]: 8.5 };
  const lane = (w, ...q) => q.flatMap(([s, v, k]) => [...on(w, s, v), k]), along = (w, v, list) => list.map(s => [...on(w, s, v), 180 - (w === C ? 171.5 : w === A ? 6 : 97), 0]);
  const GW = [[17.5, 23.2], [28.2, 39.6], [44.6, 56.1], [61.1, 66.8]], GE = [[20.6, 26.2], [31.2, 42.5], [47.4, 58.7], [63.7, 69.3]]; // garage groups of 149 and 145
  return {
    roads: [
      [A, ...lane(A, [-2, -1.3, 4.6], [4, -1.5, 3.4], [18, -1.2, 3.05], [68, -1.2, 3.05], [78, -.7, 3.5], [86, -.4, 4.4]), 189.71, -83.47, 5, 189.6, -75.5, 5, 187.71, -66.18, 6],
      [B, 111.57, -183.64, 7.98, ...lane(B, [9, 1.4, 3.4], [35, 1.42, 3.05], [62, 1.3, 3.1], [73, 1, 3.4], [79, -1.2, 5.2], [88, -1.4, 5.4], [96, .6, 4.4], [102, 2.7, 3.05], [122, 2.7, 3.05], [131, 1.4, 3.2], [146, 1.4, 3.3]), 262.15, -166.46, 5, 268.29, -165.48, 8],
      [C, ...lane(C, [-1, .3, 6], [4, .3, 5.5], [10, .4, 5.4], [36, .4, 5.4], [42, -.3, 5.4], [60, -.3, 5.4], [65, 0, 5.2]), 200.36, -246.89, 7, 200.4, -250.38, 8, 199.83, -253.57, 8],
      [31, ...lane(C, [65, 0, 5.2], [65, 11, 5.2], [63, 14.6, 5.2], [59, 15.5, 5.1], [4, 15.5, 5.1], [-1, 15.4, 5.6])],
      [362, 193, -246.3, 1.6, ...lane(C, [66, -9, 1.4], [44, -9.3, 1.4], [35, -8.3, 1.4], [4, -8.1, 1.4]), ...on(B, 72.5, -.2), 1.4],
      [363, 222.4, -243, 1.4, ...lane(C, [66, 24.3, 1.2], [17, 24.3, 1.2], [8, 22.6, 1.2]), ...on(B, 101, 1.6), 1.2],
    ],
    gutters: [rect(A, 17, 69, .2, .55), rect(A, 14, 69, -3.05, -2.7), rect(B, 9, 62, -.4, 0), rect(B, 9, 54, 2.9, 3.3), rect(B, 100, 124, 4.2, 4.6), rect(B, 100, 124, 1.0, 1.35), rect(B, 129, 147, -.5, -.1), rect(B, 129, 147, 2.9, 3.25)],
    pavers: [rect(B, 19, 39, -4, -.4), rect(B, 43, 62, -4, -.4), rect(B, 9.8, 52, 3.3, 8.6), rect(B, 111.5, 121.5, -7.2, 1), rect(B, 136, 148, -6, -.5)],
    walks: [[2, ...line(C, [17.1, -13.4], [17.1, -8.3])], [2, ...line(C, [49.4, -13.6], [49.4, -9.4])]], // to the two recessed doors of 140
    nobays: [rect(A, 68.5, 82, .2, 2.6), rect(B, 101, 122, 2.5, 4.7), rect(B, 6, 150, -9, 10), rect(C, 0, 68, -14, 30)],
    bays: [rect(A, 68.5, 82, .2, 2.6), rect(B, 101, 122, 2.5, 4.7), rect(C, 8.7, 30, -7.5, -2.2), rect(C, 35, 51.5, -8.6, -2.6), rect(C, 54, 66, -8.3, -2.9), rect(C, 6, 66, 17.9, 23.8), rect(B, 39, 43, -6, 0)],
    area: [rect(A, 2, 88, -14, 10), rect(B, 8, 150, -9, 10), rect(C, 0, 72, -14, 30)],
    cars: [...[9.5, 12, 14.7, 17.3, 19.7, 21.8, 25, 27.8, 30.2, 32.8, 39.3, 45.5].map(s => [...on(B, s, 5.9), 352.5, 1]),
      ...[10.4, 13, 18.9, 22.4, 28.8, 45.6, 55.3, 57.9, 60.5, 64.6].map(s => [...on(C, s, -5.1), 278.5, 1]), ...[8.3, 11, 13.8, 16.6, 26, 34.2, 36.8, 39.4, 42, 50.4, 53, 55.6, 62.4, 65].map(s => [...on(C, s, 21), 98.5, 1]),
      ...[20.2, 30.6, 34, 37.4, 63.6].map(s => [...on(A, s, 5.9), 276, 1]), ...[35.6, 39.2, 49.6, 52.6].map(s => [...on(A, s, -8.2), 96, 1]), ...along(A, 1.5, [71.5, 78.5]), ...along(B, 3.6, [105, 118]), ...along(C, 1.95, [7, 13, 23, 32]), ...along(C, 1.5, [55]), ...along(C, 13.9, [8, 16, 22, 31, 41, 48, 57])],
    ground: [{ way: B, grate: [[41, -.6]] }, { way: C, tone: [10, 5, -4], pave: [[68.3, 69, 3, -3], [72, 73, 3, -3], [24.7, 27.7, -2.2, -3.1], [39.6, 45.1, -3, -4], [46.3, 51, -3, -4], [18.3, 24.3, 19.1, 18.1], [27.7, 32.7, 19.1, 18.1], [43.9, 49, 19.1, 18.1], [56.3, 59, 19.1, 18.1]], patch: [[28.6, 30.6, 1.6, .2, 1], [48.4, 50, 1, -.4, 0]],
      line: [[12.6, 12.72, 19.9, 19.1], [15.2, 15.32, 19.9, 19.1], [27.3, 27.42, 19.9, 19.1], [37.4, 37.52, 19.9, 19.1], [42.3, 42.42, 19.9, 19.1], [53.6, 53.72, 19.9, 19.1]] }],
    clipped: [[1.7, ...on(A, 31, -7.9), ...on(A, 31, -10.3)], ...[31, 31.9, 32.8].map(s => /* s 33.7 left out: parked cars on the photo (2026-12-25) */ [1.95, ...on(C, s, -3.6), ...on(C, s, -7.2)]), ...[36.7, 37.6].map(s => [2, ...on(C, s, 25.7), ...on(C, s, 27.5)]), ...[1.6, 2.45, 3.3, 4.15].map(v => [.95, ...on(B, 63.4, -v), ...on(B, 70.4, -v)])],
    plants: [['pine', ...on(A, 30, -5.6), 1, [3, 11.5, 4]], ['broad', ...on(A, 46.2, -5.3), 1, [2.3, 5.8, 1.6]], ['thuja', ...on(A, 46.7, -8.1), 1, [.6, 2.4, 0]], ['thuja', ...on(A, 59.8, -6.6), 1, [2.3, 8.6, .5]], ['birch', ...on(A, 57.3, 2.7), 1, [2.6, 9.5, 2.6]],
      ['thuja', 183.4, -173.6, 1, [1.2, 3.4, 0]], ['thuja', 189, -172.4, 1, [1.4, 10.5, .8]], ['pine', 174.6, -173.8, 1, [3, 11, 3]], ['broad', 123.6, -170.2, 1, [4.2, 11, 2.8]],
      ['spruce', ...on(C, 15.5, 26.7), 1, [2.3, 13, 1]], ['spruce', ...on(C, 9, 27), 1, [2.2, 12.5, 1]],
      ['juniper', 220, -174.6, 1, [1.9, 1.4, -.4]], ['juniper', 217.6, -174, 1, [1.5, 1.4, -.4]], ['juniper', 229.8, -174, 1, [1.8, 1.4, -.4]], ['juniper', 236.3, -172.8, 1, [1.5, 1.4, -.4]]],
    known: [[127.5, -170.5, 'willow', [4.8, 13, 1.6], null, [132.8, -168.1]], [181.8, -180.2, 'thuja', [1.3, 9, .6]], [212.5, -179.5, 'spruce', [2.3, 13, 1], null, on(C, 4.6, 26)], [224.8, -177.2, 'spruce', [3, 14, .8], null, [234.2, -173.6]],
      [239.5, -167.5, 'birch', [3.2, 10, 1.7]], [195.8, -235.2, 'birch', [2.8, 9.5, 1.8], null, [189.8, -241.3]], [210.5, -230, 'pine', [4.6, 17, 2.4]], [196.8, -106.8, 'pine', [3, 9.5, 2.4], null, [201.9, -106.2]]],
    clear: [[196.2, -94.2, .6], [197.8, -89.8, .6]],
    lowclear: [[...on(C, 40, 27), 2.4], ...[4, 10, 16, 22, 28, 34, 40, 46, 52, 58].map(s => [...on(C, s, 7.7), 5]), ...[68, 73, 78, 83].map(s => [...on(A, s, -6), 3.2])], // the island and the lawn at the south end are bare under the trees
    lamps: [[184, -182, 7.5, null], [...on(C, 39.5, 25.3), 8.4, 270]], binhouses: [[229.8, -165.1, '#cfc6b0', 277]],
    hedges: [[.9, ...on(B, 131, -1.7), ...on(B, 135, -1.7)]],
    build({ T, own, scene, map, height, put, box, tint, canvas, tex, rng, addObstacle }) { const r = rng(19);
      const sheet = (w, list, m, y = .012) => { const P = [], U = [], I = []; for (const [a, b, c, d] of list) { const n = Math.max(1, Math.ceil((b - a) / 1.5)), k = Math.max(1, Math.ceil((d - c) / 1.5)); for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const s = a + (b - a) * i / n, t = a + (b - a) * (i + 1) / n, v = c + (d - c) * j / k, q = c + (d - c) * (j + 1) / k, e = P.length / 3; for (const [g, u] of [[s, q], [t, q], [t, v], [s, v]]) { const [x, z] = on(w, g, u); P.push(x, y, z); U.push(g / 2.4, u / 2.4); } I.push(e, e + 1, e + 2, e, e + 2, e + 3); } }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); const M = new T.Mesh(g, new T.MeshStandardMaterial({ map: m, roughness: 1, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 })); M.receiveShadow = true; scene.add(M); };
      const paint = f => { const [c, g] = canvas(512); f(g); const t = tex(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t; };
      const concrete = paint(g => { g.fillStyle = '#968d7e'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${r() < .5 ? '50,46,38' : '172,162,144'},.05)`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 30 + r() * 70, 20 + r() * 50, 0, 0, 7); g.fill(); } for (let i = 0; i < 9000; i++) { const v = r() * 255 | 0; g.fillStyle = `rgba(${v},${v * .95 | 0},${v * .85 | 0},.12)`; g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 3); } });
      sheet(A, [...GW.map(([a, b]) => [a, b, .55, 2.1]), ...GE.map(([a, b]) => [a, b, -4.5, -3.05])], concrete); // the plain concrete crossing in front of every garage group
      sheet(B, [[15.6, 38.8, -6.7, -5.4], [43.2, 66, -6.7, -5.4], [111.4, 129, -8.3, -7.2]], concrete); // sill along the garages of 140 and 141
      sheet(C, [[15.5, 16.8, -7.4, -2.3]], concrete);
      // flush concrete strips between the bays of the two lanes before 140 and 141
      const strip = (w, s0, v0, s1, v1) => { const [a, b] = on(w, s0, v0), [c, d] = on(w, s1, v1), L = Math.hypot(c - a, d - b), n = Math.max(1, Math.round(L)), t = Math.atan2(-(d - b), c - a); for (let k = 0; k < n; k++) put(tint(box(L / n - .03, .1, .1, 0, -.02, 0), k % 2 ? '#a39c8e' : '#979083'), a + (c - a) * (k + .5) / n, b + (d - b) * (k + .5) / n, t); };
      for (const s of [15.4, 17.6, 24.6, 27.8, 35.2, 39.4, 45.2, 51.4, 54.1]) strip(C, s, -7.4, s, -2.7); for (const s of [18.2, 27.6, 32.8, 43.8, 49.1, 56.2, 58.8]) strip(C, s, 19.2, s, 23.6); for (const [a, b] of [[8.7, 30], [35, 51.5], [54, 66]]) strip(C, a, -7.5 - (a > 34 ? 1.1 : 0), b, -7.5 - (a > 34 ? 1.1 : 0));
      // beds beside the stairs, edged with rough stones: [way, s0, s1, v0, v1]
      for (const [s0, s1, v0, v1] of [[26, 28, .9, 4.4], [42.4, 44.4, .9, 4.2], [56.3, 58.3, .9, 3.8], [29, 31, -6.8, -4.2], [45.4, 47.2, -7.6, -4.4], [58.9, 60.8, -7.8, -4.4]]) { const m = (s0 + s1) / 2, q = (v0 + v1) / 2, a = (s1 - s0) / 2, b = (v1 - v0) / 2, n = Math.round((a + b) * 3.4), green = s0 !== 29;
        { const g = new T.SphereGeometry(1, 14, 6, 0, 6.29, 0, 1.57).scale(b, .16, a).toNonIndexed(), [x, z] = on(A, m, q); put(tint(g, green ? '#5b4c39' : '#7a6a4c'), x, z, -.1); }
        for (let i = 0; i < n; i++) { const w = i / n * 6.283, [x, z] = on(A, m + Math.sin(w) * a, q + Math.cos(w) * b), k = .11 + r() * .09; put(tint(new T.IcosahedronGeometry(k, 0).scale(1.3, .8, 1).toNonIndexed(), ['#8f8778', '#9c9383', '#7d7567'][r() * 3 | 0]), x, z, r() * 6.28, height(x, z) + k * .35); }
        if (green && v0 > 0) for (let i = 0; i < 60; i++) { const w = r() * 6.283, d = Math.sqrt(r()) * .85, [x, z] = on(A, m + Math.sin(w) * a * d, q + Math.cos(w) * b * d), l = .14 + r() * .22, y = height(x, z) + .1; for (let j = 0; j < 4; j++) put(tint(new T.PlaneGeometry(.09, l).translate(0, l / 2, 0).toNonIndexed().rotateX(.2 + r() * .8), ['#4f6f33', '#63843c', '#3f5d2b'][i % 3]), x, z, r() * 6.28, y); } }
      // walls: at(u, o) is u metres from the left end seen from outside, o metres in front
      const wall = (id, e) => { const p = map.b[id].p, n = p.length, a = [p[e * 2], p[e * 2 + 1]], b = [p[(e * 2 + 2) % n], p[(e * 2 + 3) % n]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L; return { L, turn: Math.atan2(uz, -ux), y: map.b[id].base ?? 0, at: (u, o) => [b[0] - ux * u + uz * o, b[1] - uz * u - ux * o] }; };
      const S = wall(140, 7), W = wall(140, 6), E = wall(141, 6), lay = (w, u, o, g, c) => { const [x, z] = w.at(u, o); put(tint(g, c), x, z, w.turn, w.y); };
      // hall doors in open recesses: dark walls, a brown glazed door at the back, a lamp over it
      for (const [w, u] of [[S, S.L / 2], [W, 12.1], [W, 44.6], [E, 12], [E, 47.3]]) { const d = 1.5; lay(w, u, -d, box(1.86, 2.36, .06, 0, 1.18, 0), '#4a2c22'); for (const s of [-1, 1]) { lay(w, u, -d + .05, box(.62, .95, .03, s * .44, 1.55, 0), '#39423f'); lay(w, u, -d + .05, box(.62, .7, .03, s * .44, .55, 0), '#5a372a'); lay(w, u, -d / 2, box(.06, 2.36, d, s * .93, 1.18, 0), '#8b8272'); } lay(w, u, -d / 2, box(1.9, .06, d, 0, 2.33, 0), '#7b7365'); lay(w, u, -d / 2, box(1.86, .1, d, 0, 0, 0), '#8d8576'); lay(w, u, -d / 2, box(.22, .1, .22, 0, 2.26, 0), '#e4e0d0'); }
      // glazed garage doors: red-brown frames, two leaves of four panes
      const units = (w, e, n0, before) => (w.L - e) / n0, glazed = (w, u, wide, c, pane) => { lay(w, u, .03, box(wide * .86, 2.32, .06, 0, 1.16, 0), c); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) lay(w, u, .065, box(wide * .86 / 4 - .1, .46, .02, (i - 1.5) * wide * .86 / 4, .32 + j * .56, 0), j ? pane : c); };
      { const g = units(W, 8.4, 18), h = units(E, 8.4, 17); for (const u of [1.5 * g, 4.5 * g + 2.7, 9.5 * g + 5.7, 13.5 * g + 5.7, 16.5 * g + 8.4]) glazed(W, u, g, '#8a4434', '#5d625d'); glazed(E, 4.5 * h + 2.7, h, '#7a3026', '#565b58'); glazed(S, 8.5 * (S.L - 2.7) / 18, 2.69, '#a8542c', '#6a6a5e'); }
      // rope on low stakes along the lawn, a pair of posts at the footpath, wheeled bins at the tip of the island
      { let o; for (let s = 66.5; s < 78; s += 2.2) { const [x, z] = on(A, s, -3.7), y = height(x, z); put(tint(box(.08, .75, .08, 0, .37, 0), '#6a543c'), x, z, .3); addObstacle(x, z, .08, 'post'); if (o) { const L = Math.hypot(x - o[0], z - o[1]); put(tint(box(L, .025, .025, 0, .6, 0), '#c9bfa8'), (x + o[0]) / 2, (z + o[1]) / 2, Math.atan2(-(z - o[1]), x - o[0])); } o = [x, z]; } }
      for (const [s, v] of [[129.2, 3.9], [131.8, 4.2]]) { const [x, z] = on(B, s, v); put(tint(box(.16, .85, .16, 0, .42, 0), '#5a4634'), x, z); addObstacle(x, z, .12, 'post'); }
      for (const [x, z] of [on(C, 6.2, 9.8), on(C, 6.3, 10.7)]) { put(tint(box(.56, .9, .62, 0, .56, 0), '#23282b'), x, z, .15); put(tint(box(.6, .07, .7, 0, 1.04, 0), '#e0b41e'), x, z, .15); addObstacle(x, z, .35, 'bin'); }
      // lanterns beside the recesses of 140, little brick troughs on the sill before its southern garages
      { const g = (S.L - 2.7) / 18; for (const u of [8 * g, 9 * g, 9 * g + 2.7]) { lay(S, u, .5, box(1.05, .26, .32, 0, .16, 0), '#cfc9bd'); lay(S, u, .5, box(.95, .02, .22, 0, .295, 0), '#4b3f2f'); for (let i = 0; i < 16; i++) lay(S, u + r() * .8 - .4, .5, new T.PlaneGeometry(.05, .2).translate(0, .38, 0).toNonIndexed().rotateY(r() * 6), i % 4 ? '#5d7a3c' : '#c9a43a'); const [x, z] = S.at(u, .5); addObstacle(x, z, .3, 'post'); } }
      for (const u of [10.4, 46.3]) { lay(W, u, .12, box(.2, .42, .14, 0, 2.72, 0), '#a04a30'); lay(W, u, .06, box(.05, .05, .14, 0, 2.98, 0), '#a04a30'); }
    },
  };
};
