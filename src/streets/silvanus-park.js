// Silvanus sétány's car-free walk across the park (way 355), between the two arms of way 32. Read off the 360-degree photos of 2025-26, the cameras solved against houses 112, 113 and 122
// (docs/utcak/silvanus-park.md). Good to about 1 m; the playground's far side to about 3 m. s = metres along the walk from the west hoop, v = metres south-west of it.
export default ({ on }) => {
  const W = 355, O = [229.2, -42.3], D = [.733, .68], N = [-.68, .733], P = (s, v) => [+(O[0] + D[0] * s + N[0] * v).toFixed(2), +(O[1] + D[1] * s + N[1] * v).toFixed(2)];
  const WALK = -.25, ALONG = Math.atan2(-D[1], D[0]), FACE = Math.atan2(-N[0], -N[1]); // the walk's centre; a box's x along the walk; a seat looking at the walk
  const HOOPS = [[[229.74, -42.87], [228.73, -41.73]], [[274.73, -3.23], [273.63, -2.05]], [[272.72, -.97], [271.79, .19]]]; // white tube hoops with black bands: one at the west end, two at the east
  const GATE = [P(20.4, -2.5), P(23.5, -2.5)], NW = [245.3, -43.7];
  const TREES = [ // kind, x, z, size, [crown radius, top, underside], colour
    ['pine', 238.2, -51, .9, [2.8, 12, 3.5]], ['pine', 241.1, -50.8, .9, [2.8, 12, 3]], ['pine', 236.5, -55, .8, [2.6, 10, 3]],
    ['poplar', 247.5, -43.9, .8, [1.1, 7.5, 1.6]], ['poplar', 243.8, -36.7, .9, [1.7, 8.7, 2]],                       // the two upright maples inside the fence
    ['broad', 253.3, -35.5, 1, [4.6, 8, 2.4]],                                                                        // the big leaning tree of the playground, its pods rusty by late summer
    ['broad', ...P(26.5, -4.2), .5, [1.6, 3.6, 1.6]], ['broad', ...P(29.8, -4), .5, [1.5, 3.3, 1.5]],                 // small trees inside the fence, south end
    ['broad', ...P(15.1, 4.9), .35, [.7, 3, 1.6]], ['broad', ...P(19.1, 4.9), .35, [.75, 3.1, 1.6]], ['broad', ...P(34.2, 4.3), .35, [.7, 3, 1.6]], ['broad', ...P(38.3, 5), .35, [.8, 3.2, 1.6]], // young trees in stake frames
    ['broad', 232.4, -28.6, .55, [1.5, 4.2, 1.5]], ['broad', 256.1, -9.3, .8, [2.6, 7, 2.3]],
    ['cedar', 244.6, -18.2, 1], ['broad', 268, .5, .5, [2.6, 5, .1], [1.8, 1.7, 1.7]] /* the oleaster's low boughs */, ['silver', 268.4, .2, 1, [3.6, 8.5, 1.2], [3.4, 2.9, 2.2]], ['spruce', 280.9, -10.7, .8, [2.6, 10, .5], [.8, 1, 1.25]],
  ];
  const BUSH = [[229.9, -35.9, 1.8, 3.4], [228.2, -34.8, 1.7, 3], [231.4, -34, 1.3, 2.3], [228, -37.8, 1.1, 1.8]]; // the big shrub of the triangle island: x, z, radius, top
  const BENCH = [ // x, z, back (three boards, from the top), seat (three slats, from the front), frame, painted shapes on the back
    [237.4, -30.4, ['#e8c22c', '#d8586a', '#c9414a'], ['#b9a6b8', '#c9a9b4', '#d8586a'], '#2a4a86', ['#eee9dc', '#e8d14a', '#eee9dc']],
    [240.2, -27.7, ['#9fd4b4', '#e9ece4', '#9fd4b4'], ['#a9d4e4', '#e9ece4', '#9fd4b4'], '#2a4a86', ['#202426', '#202426']],
    [243.2, -25, ['#b4d8e6', '#e9ece4', '#e79ab0'], ['#e8c22c', '#e9ece4', '#b4d8e6'], '#1c1f22', ['#2f6b3a', '#2f6b3a', '#2f6b3a']],
    [246.1, -22.6, ['#e9ece4', '#bcdbea', '#efe6b4'], ['#e9ece4', '#bcdbea', '#efe6b4'], '#2a3a4a', []],
    [248.9, -20.1, ['#2f62a8', '#2f62a8', '#2f62a8'], ['#e8d99a', '#2f62a8', '#2f62a8'], '#1c1f22', ['#eadfa8', '#eadfa8', '#eadfa8', '#eadfa8']],
  ];
  const BINS = [[235.2, -34.5], [252.6, -18.9]];
  const RAILS = [[[225.7, -51.7], [230, -47.7]], [[228.8, -38.2], [226.5, -37.4], [224.3, -38.8], [223.4, -41.5], [223.8, -43]]]; // low round-timber rails
  const STONES = [[268.2, 2.2, .42], [269, 2.7, .3], [267.7, 3, .28], [269.3, 1.8, .22], [268.7, 3.4, .2], [276.2, -1.5, .2], [278.1, .2, .24]];
  return {
    roads: [[W, ...P(-13.9, WALK), 3, ...P(-9, WALK), 3, ...P(30, WALK), 3, ...P(59, WALK), 3, 275.5, .5, 3, 278.3, 3.2, 3.2, 280.8, 8.6, 3.2]],
    asphalt: [ // the two mouths, to the inner edge of way 32
      [218.4, -54.2, 220, -54, 221.2, -53.4, 222.8, -52, 224.4, -51, 228, -46.6, ...P(-1.5, -1.9), ...P(-1.5, 1.2), ...P(-6, 1.3), 222, -47.2, 220.8, -48.6, 220.1, -50, 219.2, -51.2, 218.2, -52.2],
      [...P(57, -1.75), 275, 0, 278.2, 2.4, 282, 6, 285, 8.6, 282.5, 9, 276, 6.6, 267, 5.6, 267, 4.4, 269.6, 3.6, 271.6, 1.2, ...P(57, 1.3)],
    ],
    fences: [['greennet', ...NW, ...P(18, -22), 261.2, -40.4, 263.8, -34.6, ...P(31.2, -2.6), ...GATE[1]], ['greennet', ...GATE[0], ...P(11.5, -2.55), ...NW]],
    clear: [[278.5, 6.5, 1.5] /* a tree of the canopy map on the paved mouth */, ...TREES.map(([, x, z]) => [x, z, 3.2]), ...Array.from({ length: 13 }, (_, i) => [...P(i * 5, 1), 4.5])], // every tree along the walk is placed from the photos above
    lowclear: [...Array.from({ length: 20 }, (_, i) => [...P(-8 + i * 4, 0), 7])],
    plants: [...TREES, ...BUSH.map(([x, z, r, top]) => ['broad', x, z, .5, [r, top, -.2], [.95, 1, .8]])],
    nobenches: [[247.7, -25.9], [242.2, -31.7], [251, -37.5], [245.8, -41.5], [259.5, -49.8]], // machine-found: the five real ones stand on the other side of the walk
    nolamps: [[229.2, -51.6], [235.4, -44.1], [231.4, -36.8], [238.9, -33], [244.7, -37.3], [255, -28], [261.6, -19.7], [278.7, -2.1]],
    lamps: [[227.2, -51.4, 5.8, null], [243.8, -32.8, 4.9, null], [259.4, -18.4, 5.8, null], [276.3, -2.8, 5.8, null]],
    build({ T, scene, height, addObstacle, canvas, tex, box, tint, put }) {
      const at = (g, c, x, z, a = 0, y = 0) => put(tint(g, c), x, z, a, height(x, z) + y);
      const cyl = (r, h, y = 0, s = 8) => new T.CylinderGeometry(r, r, h, s).translate(0, y + h / 2, 0);
      const pipe = (a, b, r, c, s = 8) => { const A = new T.Vector3(...a), d = new T.Vector3(...b).sub(A), l = d.length(); put(tint(new T.CylinderGeometry(r, r, l, s).translate(0, l / 2, 0).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())).translate(0, A.y, 0), c), A.x, A.z, 0, height(A.x, A.z)); };
      const along = (a, b, step, f) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / step); for (let i = 0; i <= n; i++) f(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n); };
      // ---- the hoops: 0.78 m high, white with a black band on each leg and in the middle of the top
      const WHITE = '#e6e5df', BLACK = '#1b1d1f';
      for (const [a, b] of HOOPS) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], q = (t, y) => [a[0] + u[0] * t, y, a[1] + u[1] * t], R = .11, H = .78;
        for (const t of [0, L]) { pipe(q(t, 0), q(t, .24), .03, WHITE); pipe(q(t, .24), q(t, .46), .032, BLACK); pipe(q(t, .46), q(t, H - R), .03, WHITE); at(box(.12, .02, .12), '#6b6d6c', ...[q(t, 0)[0], q(t, 0)[2]]); }
        for (const [t, k] of [[0, 1], [L, -1]]) { const C = i => q(t + k * R * (1 - Math.cos(i * Math.PI / 6)), H - R + R * Math.sin(i * Math.PI / 6)); for (let i = 0; i < 3; i++) pipe(C(i), C(i + 1), .03, WHITE); }
        pipe(q(R, H), q(L / 2 - .15, H), .03, WHITE); pipe(q(L / 2 - .15, H), q(L / 2 + .15, H), .032, BLACK); pipe(q(L / 2 + .15, H), q(L - R, H), .03, WHITE);
        along(a, b, .25, (x, z) => addObstacle(x, z, .08, 'rail')); }
      // ---- the playground gate: two leaves of steel tube and mesh with a brace each, posters and white boards
      { const [a, b] = GATE, G = '#8d9294', m = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], p = (t, y) => [m(t)[0], y, m(t)[1]];
        for (const t of [0, 1]) pipe(p(t, 0), p(t, 1.65), .04, G);
        for (const [s, e] of [[.02, .49], [.51, .98]]) { for (const y of [.12, .85, 1.55]) pipe(p(s, y), p(e, y), .022, G); for (const t of [s, e]) pipe(p(t, .12), p(t, 1.55), .022, G); pipe(p(s, .12), p(e, .85), .014, G); for (let i = 1; i < 9; i++) pipe(p(s + (e - s) * i / 9, .12), p(s + (e - s) * i / 9, 1.55), .005, G, 4); }
        const turn = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); at(box(.6, .42, .03), '#3f7a46', ...m(.27), turn, .9); at(box(.45, .55, .02), WHITE, ...m(.72), turn, .75); for (const t of [-.14, -.26]) at(box(.3, .42, .02), WHITE, ...m(t), turn, .8);
        along(a, b, .4, (x, z) => addObstacle(x, z, .12, 'fence')); }
      // ---- the five painted benches, each with its own colours
      for (const [x, z, back, seat, frame, dots] of BENCH) { const g = [], add = (q, c) => g.push([q, c]);
        seat.forEach((c, i) => add(box(1.75, .045, .12, 0, .45, .08 - i * .14), c)); back.slice().reverse().forEach((c, i) => add(box(1.75, .13, .04).rotateX(-.2).translate(0, .6 + i * .145, -.29 - i * .03), c));
        dots.forEach((c, i) => add(box(.17 + i % 2 * .09, .09, .012).rotateZ(i % 2 ? .6 : -.5).rotateX(-.2).translate(-.65 + (i + .5) * 1.3 / dots.length, .745 + (i % 2) * .07, -.29), c));
        for (const s of [-.72, .72]) { add(box(.07, .45, .07, s, .22, .13), frame); add(box(.07, .45, .07, s, .22, -.2), frame); add(box(.06, .06, .44, s, .42, -.04), frame); add(box(.06, .62, .05).rotateX(-.2).translate(s, .72, -.34), frame); }
        for (const [q, c] of g) at(q, c, x, z, FACE); for (const s of [-.55, .55]) addObstacle(x + Math.cos(FACE) * s, z - Math.sin(FACE) * s, .35, 'bench'); }
      // ---- the two bins: dark square cases with a slot under the lid
      for (const [x, z] of BINS) { at(box(.34, .82, .34, 0, .41, 0), '#24282a', x, z, ALONG); at(box(.28, .1, .28, 0, .87, 0), '#0e0f10', x, z, ALONG); at(box(.38, .08, .38, 0, .96, 0), '#2c3133', x, z, ALONG); addObstacle(x, z, .22, 'bin'); }
      // ---- drinking fountain and the dog sign on its tripod
      { const [x, z] = [239.3, -38.4]; at(box(.17, 1.05, .17, 0, .52, 0), '#2a2e30', x, z, ALONG); at(box(.05, .05, .16, 0, .78, .14), '#9ea3a5', x, z, ALONG); addObstacle(x, z, .14, 'post'); }
      { const [x, z] = [240.8, -36.2], y = height(x, z), a = Math.atan2(-.95, -.32); // looks back up the walk
        for (const [dx, dz] of [[-.35, .1], [.35, -.1], [0, -.45]]) pipe([x + dx, 0, z + dz], [x, 1.25, z], .025, '#2f3a34');
        const [c, g] = canvas(256); g.fillStyle = '#eeeee9'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#1b1d1f'; g.textAlign = 'center'; g.font = '700 27px Barlow Condensed'; ['A PARKBAN', 'A PÓRÁZHASZNÁLAT', 'KÖTELEZŐ!'].forEach((t, i) => g.fillText(t, 128, 34 + i * 30)); g.strokeStyle = '#3a5f8a'; g.lineWidth = 4; g.beginPath(); g.ellipse(118, 180, 40, 26, 0, 0, 6.3); g.moveTo(158, 165); g.arc(172, 148, 18, 2, 8); for (const q of [90, 105, 130, 145]) { g.moveTo(q, 200); g.lineTo(q - 3, 232); } g.stroke();
        const M = new T.Mesh(new T.PlaneGeometry(.55, .75), new T.MeshStandardMaterial({ map: tex(c), roughness: .8, side: T.DoubleSide })); M.position.set(x, y + 1.2, z); M.rotation.y = a; M.castShadow = true; scene.add(M); addObstacle(x, z, .25, 'post'); }
      // ---- low wooden rails
      for (const R of RAILS) for (let i = 1; i < R.length; i++) { const [a, b] = [R[i - 1], R[i]]; pipe([a[0], .5, a[1]], [b[0], .5, b[1]], .055, '#6e573d'); along(a, b, 1.4, (x, z) => pipe([x, 0, z], [x, .55, z], .065, '#5d4932')); along(a, b, .5, (x, z) => addObstacle(x, z, .08, 'post')); }
      // ---- field stones beside the east hoops
      for (const [x, z, r] of STONES) { at(new T.IcosahedronGeometry(r, 0).scale(1.25, .65, 1).translate(0, r * .4, 0), '#a89f8c', x, z, r * 17); addObstacle(x, z, r * .9, 'stone'); }
      // ---- the row of paving slabs along the south-west edge
      for (let s = 8; s < 34; s += .52) at(box(.48, .03, .26, 0, .015, 0), Math.round(s * 7) % 3 ? '#aaa598' : '#9d988b', ...P(s, 1.45), ALONG);
      // ---- stake frames of the young trees
      for (const [s, v] of [[15.1, 4.9], [19.1, 4.9], [34.2, 4.3], [38.3, 5]]) { const [x, z] = P(s, v), C = [0, 1, 2].map(i => [x + Math.cos(i * 2.094) * .45, z + Math.sin(i * 2.094) * .45]); C.forEach(([a, b], i) => { pipe([a, 0, b], [a, 1.6, b], .045, '#8a6f4c'); const [c, d] = C[(i + 1) % 3]; pipe([a, 1.45, b], [c, 1.45, d], .025, '#8a6f4c'); }); addObstacle(x, z, .5, 'post'); }
      // ---- paint on the asphalt: the hopscotch, the striped half-disc, flower dots, the white bar before them
      const paint = (s0, s1, v0, v1, c) => { const [x, z] = P((s0 + s1) / 2, (v0 + v1) / 2); at(box(s1 - s0, .004, v1 - v0), c, x, z, ALONG, .034); };
      { const L = '#dfddd2', cell = (s, v) => { paint(s, s + .06, v, v + .45, L); paint(s + .72, s + .78, v, v + .45, L); paint(s, s + .78, v, v + .06, L); paint(s, s + .78, v + .42, v + .48, L); };
        [[8.7, -.15], [9.45, -.15], [10.2, -.4], [10.2, .05], [10.95, -.15], [11.7, -.4], [11.7, .05], [12.45, -.15], [13.2, -.4], [13.2, .05]].forEach(([s, v]) => cell(s, v)); }
      { const [x, z] = P(16, 0); ['#c8453a', '#e8b52c', '#3f9a4e', '#3a78c0', '#c8453a', '#e8b52c'].forEach((c, i) => at(new T.RingGeometry(.14, .6, 5, 1, i * Math.PI / 3, Math.PI / 3).rotateX(-Math.PI / 2), c, x, z, 0, .036)); } // a round of coloured wedges
      for (const [s, v, c] of [[17.3, -1.1, '#e8c22c'], [18, -.7, '#c8453a'], [18.8, -1.2, '#e8c22c'], [19.3, -.6, '#c8453a']]) { const [x, z] = P(s, v); at(new T.CircleGeometry(.17, 10).rotateX(-Math.PI / 2), c, x, z, 0, .036); }
      paint(6.1, 6.5, -.9, .55, '#d9d8d0');
      // ---- playground things seen from the walk that were not there yet
      { const duck = (g, c) => at(g, c, 252.6, -32.1, -.6); duck(cyl(.05, .35), '#55585a'); duck(new T.SphereGeometry(.3, 10, 8).scale(1.3, .75, .65).translate(0, .52, 0), '#e8c22c'); duck(new T.SphereGeometry(.15, 8, 6).translate(.34, .85, 0), '#e8c22c'); duck(box(.16, .06, .12, .5, .83, 0), '#e0702a'); addObstacle(252.6, -32.1, .35, 'frame'); }
      at(cyl(.45, .28, 0, 14), '#2f6fc0', 251.9, -26.9); addObstacle(251.9, -26.9, .4, 'frame');
      for (const [x, z, a, c] of [[250.8, -34.9, 2.4, '#7a4a32'], [255, -34.5, -2.6, '#7a4a32'], [242.7, -39.2, .9, '#dcdbd2'], [244.4, -41.4, .9, '#dcdbd2']]) { for (let i = 0; i < 3; i++) at(box(1.6, .04, .12, 0, .44, -.14 + i * .14), c, x, z, a); for (let i = 0; i < 2; i++) at(box(1.6, .12, .035).rotateX(-.2).translate(0, .62 + i * .15, -.27 - i * .03), c, x, z, a); for (const s of [-.65, .65]) at(box(.07, .43, .4, s, .215, -.03), '#2b2f30', x, z, a); addObstacle(x, z, .55, 'bench'); }
      at(box(.22, .3, .02, 0, 1, .16), WHITE, 276.3, -2.8, Math.atan2(-D[0], -D[1])); // the plate on the lamp post by the east hoops
    },
  };
};
