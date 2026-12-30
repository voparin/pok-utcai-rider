// The walk on the east side of Vitorla utca and Keve utca (way 317), from the corner by house 149 past house 140 and across Kadosa utca to Monostori út. Read off the 360-degree photos of 2025-26
// (docs/utcak/keve-jarda.md). Heights and kinds from the photos; places along the walk good to about 2.5 m, across it to about 1 m. s = metres along the mapped way from the south, v = metres east of it.
export default () => {
  // the mapped way itself (map.roads[317].p, unchanged since the trace): the frame every s and v here is measured in
  const M = [[130, -92.2], [111.9, -117.8], [108.6, -125.3], [108.2, -130.8], [108.6, -133.5], [113, -163.3], [118.5, -162.6], [121.9, -184.9], [127.2, -229.3], [121.9, -229.9], [125.3, -255.8], [126.2, -263.4], [150.7, -437.8]];
  const P = (s, v = 0) => { let i = 1, a = 0, l; for (; ; i++) { l = Math.hypot(M[i][0] - M[i - 1][0], M[i][1] - M[i - 1][1]); if (s <= a + l || i === M.length - 1) break; a += l; } const t = (s - a) / l, ex = (M[i][0] - M[i - 1][0]) / l, ez = (M[i][1] - M[i - 1][1]) / l; return [+(M[i - 1][0] + ex * (s - a) - ez * v).toFixed(2), +(M[i - 1][1] + ez * (s - a) + ex * v).toFixed(2)]; };
  const row = (s, v, w) => [...P(s, v), w];

  // ---- the paving: [x, z, width]. South of Kadosa utca it runs behind the kerb of Vitorla utca, leaves it north through the parking places, passes before house 140 and comes back to the kerb of Keve utca.
  const WALK = [129.3, -91, 2, 121.4, -97.3, 2, 116.6, -103.7, 2, 113, -108.7, 2, 109.6, -113.5, 2, 106.4, -118.6, 2, 105.7, -126, 2, 106.6, -134.6, 2, 108.8, -144.7, 2, 110.7, -154.8, 2, 112, -161, 2,
    113, -163.3, 1.8, 117.3, -163.6, 1.6, 118.5, -170, 1.4, 119.6, -178, 1.4, 120.7, -185, 1.4, 120.9, -195, 1.4, 121.8, -201, 1.6, 124, -207, 2.2, 127.2, -229.3, 2.2,
    121.4, -231.6, 2.6, 122.4, -240, 2.6, 123.4, -247, 2.6, 124.6, -255.8, 2.4, 126.2, -263.4, 2,
    ...row(197, .2, 1.4), ...row(225, .2, 1.4), ...row(256.5, .2, 1.4), ...row(259, -.05, 2.7), ...row(299, -.05, 2.7), ...row(302, .2, 2.4), ...row(306, .2, 2.4), ...row(310, .7, 1.8), ...row(340, .7, 1.8), ...row(363, .7, 1.8), 151.3, -437.7, 1.8];

  // ---- the front fences north of Kadosa utca: [s0, s1, v, kind]; the map's own fence lines there run within half a metre of these
  const FENCES = [
    [199.6, 204.4, 1.35, 'wall'], [204.4, 223.4, 1.35, 'cream'], [223.4, 227, 1.5, 'bars'], [227, 249, 1.5, 'bars'], [249, 256.5, 1.5, 'stonebars'], [256.5, 264, 1.45, 'lowstone'],
    [264, 265.9, 1.45, 'blackgate'], [267.3, 270.6, 1.45, 'greengate'], [270.6, 275, 1.45, 'base'], [275, 276.3, 1.45, 'greengate'], [276.3, 290.6, 1.45, 'base'],
    [290.8, 294.6, 1.4, 'greenstone'], [294.6, 296.4, 1.4, 'browngate'], [296.6, 300, 1.4, 'greenstone'], [300.6, 301.7, 1.6, 'greenstone'],
    [305.6, 307.8, 2, 'browngate'], [308.8, 333.4, 2, 'brown'], [333.6, 336.8, 2, 'darkgate'], [337.6, 362.5, 2, 'white'],
  ];
  const PILLARS = [[266.6, 1.45, .55, 1.75, '#9a8467'], [290.8, 1.4, .4, 1.6, '#a08a6a'], [294.6, 1.4, .42, 2.05, '#a08a6a'], [296.5, 1.4, .42, 2.05, '#a08a6a'], [301.9, 1.6, .5, 2.4, '#8f7a5c'], [305.3, 1.7, .5, 2.4, '#8f7a5c'], [308.3, 2, .42, 1.9, '#8a3f30']];
  // the brown picket fence of the corner house south of Kadosa utca, its brick pillars and its gate
  const CORNER = [[157.5, 2.3, 162.3, 2.3, 'brown'], [163.3, 2.3, 174, 2.3, 'picket'], [174, 2.3, 177, 2.3, 'darkgate'], [177, 2.3, 180, 2.3, 'picket']];

  // ---- trees read one by one: all deciduous but the yew, the spruce and the thujas
  const tree = (kind, s, v, r, top, under, col) => [kind, ...P(s, v), 1, [r, top, under], ...(col ? [col] : [])];
  const RED = [.45, .2, .3], POD = [.55, .24, .12];
  const PLANTS = [
    tree('plane', 203, .95, 4.6, 14, 4), tree('birch', 213.5, 2.2, 2.4, 11, 3), tree('birch', 218.2, .95, 1.8, 9.5, 3.2), tree('thuja', 221, 4, 2, 6.5, .4),
    tree('plum', 229, -.95, 2.8, 9, 2.6, RED), tree('plum', 236, -.95, 3, 9.5, 2.8, RED), tree('plum', 243.5, -.95, 2.8, 9, 2.6, RED), tree('broad', 250.5, -.95, 3.8, 10.5, 3),
    tree('spruce', 292.5, 4.2, 2.2, 8, .6), tree('broad', 318.5, -.85, 2.2, 6.5, 2.2),
    tree('broad', 347.8, -.75, 3.1, 7.8, 2.6, POD), tree('broad', 353.5, -.75, 3, 7.5, 2.6, POD), tree('broad', 359.5, -.75, 3, 7.8, 2.6, POD), tree('broad', 364.3, -1.0, 2.4, 6.5, 2.6, POD),
    // the thuja rows of the garden at s 272-289, and the row running back beside the path of the black gate
    ...Array.from({ length: 17 }, (_, i) => 271.5 + i * 1.02).filter(s => Math.abs(s - 275.6) > .8).map((s, i) => tree('thuja', s, 2.2, .55, 4.1 + (i * 7 % 5) * .12, 0)),
    ...Array.from({ length: 6 }, (_, i) => tree('thuja', 263.4 + i * .1, 3.4 + i * 1.1, .5, 3.6 + (i % 3) * .2, 0)),
    // shrubs over and beside the fences
    ...[[207.5, 2.4, 1.5, 2.8], [210, 2.3, 1.3, 2.6], [224.8, .95, 1.15, 2.3], [258, 2.2, 1.1, 2.4], [260, 2.25, 1.2, 2.6], [262, 2.2, 1, 2.3], [255.8, -1, .55, 1]].map(([s, v, r, top]) => tree('broad', s, v, r, top, -.2)),
    ['broad', 113.6, -112.4, .5, [1.15, 1.6, -.2], [.62, .3, .14]], // the rust-brown bush beside the first path into the garden of house 149
  ];
  const HYDRANTS = [P(205.9, 1.1), [113.3, -158.6]];
  const LAMPS = [[...P(199.8, 1.2), 9, 270], [...P(267.3, 1.3), 8.4, 270], [...P(300.3, 1.3), 8.4, 270]]; // concrete lattice and square poles with a lamp

  return {
    roads: [[317, ...WALK]],
    // the paths from the walk into the garden of house 149, and the link to the crossing walk at z -133.5
    walks: [[1.4, 108.3, -109.6, 118, -110.6], [1.4, 105.9, -121.8, 123.8, -122.4], [1.4, 107.2, -134, 114, -134.6], [1.6, 106.6, -133.6, 108.8, -133.5]],
    asphalt: [ // the drives across the verge
      ...[[264, 266], [267.3, 270.6], [302, 305.4], [305.6, 307.8], [333.4, 337]].map(([a, b]) => [...P(a, -1.55), ...P(b, -1.55), ...P(b, 2), ...P(a, 2)]),
    ],
    plants: PLANTS,
    // no invented trees on the walk and in the front gardens' first metres: every tree there is one of the above
    clear: [...Array.from({ length: 50 }, (_, i) => [...P(198 + i * 3.4, .8), 3.2])],
    lowclear: [...Array.from({ length: 56 }, (_, i) => [...P(197 + i * 3, 1.2), 3.4])],
    nofences: [[...P(246, 1.8), ...P(366, 2.2), 1.6]], // the map's fence lines along this front: built here with their gates instead
    nolamps: [[135.4, -349.3], [138.1, -342.6], [132, -268.7], [143.2, -372.5]],
    lamps: LAMPS,
    hydrants: HYDRANTS,
    build({ T, put, box, tint, height, addObstacle, canvas, tex, scene }) {
      const at = (g, c, x, z, a = 0, y = 0) => put(tint(g, c), x, z, a, height(x, z) + y);
      // one run of fence between two points, by kind; everything stands on the ground under its middle
      const KIND = {
        wall: { h: 1.75, solid: ['#d9cab0', .2] }, cream: { h: 1.55, foot: [.55, '#d8c9ae'], pier: [1.55, .3, '#d8c9ae'], level: [.62, 1.45, .13, .01, '#2e2420'] },
        bars: { h: 1.45, foot: [.25, '#77736a'], pale: [.13, .025, '#23262a'], pier: [2.5, .09, '#23262a'] }, stonebars: { h: 1.55, foot: [.45, '#8d7b60'], pale: [.13, .025, '#23262a'], pier: [2.6, .42, '#9a8467', .3] },
        lowstone: { h: 1.45, foot: [.45, '#8d7b60'], pale: [.14, .022, '#1d2022'], pier: [2.4, .08, '#1d2022'] }, base: { h: 1.45, foot: [.28, '#9d988c'], pale: [.12, .025, '#1f2224'], pier: [2.4, .09, '#1f2224'] },
        blackgate: { h: 1.6, pale: [.11, .022, '#17191b'], foot: [.36, '#232629'], pier: [1, .09, '#17191b'] }, greengate: { h: 1.55, sheet: '#1f5443', pale: [.16, .03, '#16201e'], pier: [1.7, .1, '#16201e'] },
        greenstone: { h: 1.5, foot: [.42, '#86765e'], sheet: '#1e3f30', pier: [2.2, .07, '#23262a'] }, browngate: { h: 1.6, solid: ['#4a2d20', .06] }, darkgate: { h: 2.05, solid: ['#33241c', .07] },
        brown: { h: 1.75, foot: [.32, '#8a3f30'], upright: [.15, .02, '#5a3826'], pier: [3.2, .34, '#85402f', .1] }, picket: { h: 1.6, foot: [.25, '#77706a'], upright: [.085, .06, '#54382a'], pier: [2.4, .09, '#2e2420'] },
        white: { h: 1.85, foot: [.95, '#e3e1da'], pier: [2.1, .24, '#e6e4dd', .06], level: [1.02, 1.75, .14, .035, '#4d3326'] },
      };
      const run = (a, b, kind) => {
        const k = KIND[kind], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], yaw = Math.atan2(-u[1], u[0]), q = t => [a[0] + u[0] * t, a[1] + u[1] * t];
        const piece = (t, len, y, h, d, c) => at(box(len, h, d, 0, y + h / 2, 0), c, ...q(t), yaw);
        const n = Math.max(1, Math.ceil(L / 2)), l = L / n, f = k.foot?.[0] || 0;
        for (let i = 0; i < n; i++) { const t = (i + .5) * l;
          if (f) piece(t, l, 0, f, .18, k.foot[1]);
          if (k.solid) piece(t, l, f, k.h - f, k.solid[1], k.solid[0]);
          if (k.sheet) piece(t, l, f + .06, k.h - f - .2, .025, k.sheet);
          if (k.pale) for (const y of [f + .12, k.h - .2]) piece(t, l, y, .035, .035, k.pale[2]);
          if (k.upright) for (const y of [f + .2, k.h - .28]) piece(t, l, y, .06, .03, k.upright[2]);
          if (k.level) { const [y0, y1, w, g, c] = k.level; for (let y = y0; y + w <= y1 + .01; y += w + g) piece(t, l, y, w, .05, c); }
        }
        for (const P1 of [k.pale, k.upright]) if (P1) { const [step, w, c] = P1, m = Math.floor(L / step); for (let i = 0; i <= m; i++) piece((L - m * step) / 2 + i * step, k.upright === P1 ? step * .82 : w, f, k.h - f, w < .03 && k.upright !== P1 ? w : .022, c); }
        if (k.pier) { const [step, w, c, over = .05] = k.pier, m = Math.max(1, Math.round(L / step)); for (let i = 0; i <= m; i++) piece(L * i / m, w, 0, k.h + over, w, c); }
        for (let t = 0; t <= L + .01; t += L / Math.max(1, Math.ceil(L / .5))) addObstacle(...q(t), .1, 'fence');
      };
      for (const [s0, s1, v, kind] of FENCES) run(P(s0, v), P(s1, v), kind);
      for (const [s0, v0, s1, v1, kind] of CORNER) run(P(s0, v0), P(s1, v1), kind);
      run(P(180, 2.3), [136, -254.4], 'picket'); // the corner house's fence turns east along Kadosa utca
      run(P(199.6, 1.35), [133.6, -272.6], 'wall'); // and the cream wall across the road turns the same way
      for (const [s, v, w, h, c] of [...PILLARS, [162.8, 2.3, .55, 1.95, '#8c4a37']]) { const [x, z] = P(s, v); at(box(w, h, w, 0, h / 2, 0), c, x, z, -.14); at(box(w + .1, .1, w + .1, 0, h + .05, 0), '#6f6a62', x, z, -.14); addObstacle(x, z, w / 2, 'wall'); }
      // the arched canopy over the gate at s 295
      { const [a, b] = [P(293.9, 1.6), P(297.2, 1.6)], L = Math.hypot(b[0] - a[0], b[1] - a[1]), yaw = Math.atan2(-(b[1] - a[1]), b[0] - a[0]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        for (let i = 0; i < 8; i++) { const t = -1 + (i + .5) / 4; at(box(L / 8 + .03, .05, 1.1).rotateZ(Math.atan(-t * .7)).translate(t * L / 2, 2.15 + .45 * (1 - t * t), 0), '#b7ab9c', ...m, yaw); } }
      // the white garage with its roller door, s 302-305
      { const [a, b] = [P(302.2, 1.9), P(305, 1.9)], yaw = Math.atan2(-(b[1] - a[1]), b[0] - a[0]), [x, z] = P(303.6, 3);
        at(box(3.3, 2.55, 2.2, 0, 1.27, 0), '#e6e4dd', x, z, yaw); at(box(3.5, .1, 2.4, 0, 2.6, 0), '#cfccc3', x, z, yaw); const [dx, dz] = P(303.6, 1.88);
        for (let i = 0; i < 10; i++) at(box(2.1, .18, .04, 0, .1 + i * .19, 0), i % 2 ? '#d9dad8' : '#e9eae8', dx, dz, yaw);
        for (let t = 302.2; t <= 305.1; t += .4) addObstacle(...P(t, 2.2), .3, 'shed'); }
      // ---- the two round tyre-red flower tubs on three legs before the corner house
      for (const s of [159.6, 163.8]) { const [x, z] = P(s, .75), cyl = (r, h, y) => new T.CylinderGeometry(r, r * .9, h, 12).translate(0, y + h / 2, 0);
        at(cyl(.42, .26, .22), '#8e3a2c', x, z); at(cyl(.36, .06, .45), '#4a3a28', x, z); for (let i = 0; i < 3; i++) at(box(.07, .24, .07, Math.cos(i * 2.1) * .26, .12, Math.sin(i * 2.1) * .26), '#2a2c2e', x, z); addObstacle(x, z, .4, 'bin'); }
      // ---- bins: black wheelie behind the tubs, blue with yellow lid at the end of the third path, green litter bin on the signpost at the crossing
      for (const [x, z, body, lid] of [[...P(161.8, 1.7), '#1c1e1f', '#26292a'], [114.3, -135.3, '#1d3f78', '#d8b51e']]) { at(box(.56, .95, .66, 0, .55, 0), body, x, z, -.14); at(box(.62, .08, .72, 0, 1.07, 0), lid, x, z, -.14); addObstacle(x, z, .35, 'bin'); }
      { const [x, z] = P(185.4, 1.9); at(new T.CylinderGeometry(.03, .03, 1.3, 8).translate(0, .65, 0), '#9a9fa2', x, z); at(new T.CylinderGeometry(.2, .17, .52, 14).translate(0, .8, .2), '#4fae35', x, z, -1.6); at(new T.CylinderGeometry(.22, .22, .07, 14).translate(0, 1.08, .2), '#3f8f2a', x, z, -1.6); addObstacle(x, z, .22, 'bin'); }
      // ---- the white street board on two legs and its place behind the walk, south of Varsa utca
      const plate = (x, y, z, ry, w, h, text) => { const [c, g] = canvas(256); g.fillStyle = '#eeeee8'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#1b1d1f'; g.textAlign = 'center'; g.font = '700 70px Barlow Condensed'; g.save(); g.translate(128, 128); g.scale(1, w / h * .5); g.fillText(text, 0, 24, 240); g.restore();
        const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tex(c), roughness: .8, side: T.DoubleSide })); m.position.set(x, height(x, z) + y, z); m.rotation.y = ry; scene.add(m); };
      { const [x, z] = [113.1, -156]; for (const d of [-.42, .42]) { at(box(.05, .75, .05, 0, .375, 0), '#d8d8d2', x, z + d); addObstacle(x, z + d, .08, 'post'); } plate(x, .66, z, -Math.PI / 2, 1, .24, 'VITORLA UTCA'); }
      // the two "Keve utca" boards on the fences
      for (const [s, v, y] of [[201, 1.22, 1.35], [172.5, 2.18, 1.3]]) { const [x, z] = P(s, v), [x1, z1] = P(s + 1, v); plate(x, y, z, Math.atan2(z1 - z, -(x1 - x)), .7, .26, 'Keve utca'); }
      // ---- the post with two warning triangles before the white wall
      { const [x, z] = P(339, -.95), ry = Math.atan2(-(M[12][0] - M[11][0]), -(M[12][1] - M[11][1])); at(new T.CylinderGeometry(.03, .03, 2.3, 8).translate(0, 1.15, 0), '#9a9fa2', x, z); addObstacle(x, z, .08, 'post');
        for (const y of [2.05, 1.45]) { at(new T.CylinderGeometry(.36, .36, .03, 3).rotateX(Math.PI / 2).rotateZ(Math.PI).translate(0, y, .05), '#b8201c', x, z, ry); at(new T.CylinderGeometry(.24, .24, .035, 3).rotateX(Math.PI / 2).rotateZ(Math.PI).translate(0, y, .06), '#eeeee8', x, z, ry); } }
    },
  };
};
