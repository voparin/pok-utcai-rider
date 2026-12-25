// Pákász utca (ways 24, 20, 109, 21): a 2.8 m wide street between houses 145 and 146, a one-lane loop round a small park, and the wide parking street between 141 and 139.
// Read off 360-degree photos of 2025-26 set plumb and laid out as ground pictures, tied to the four house fronts: docs/utcak/pakasz-utca.md. Positions are x, z in metres.
export default () => {
  const line = K => z => { let i = 1; while (i < K.length - 1 && K[i][0] > z) i++; const [a, b] = [K[i - 1], K[i]]; return a[1] + (b[1] - a[1]) * (z - a[0]) / (b[0] - a[0]); };
  const S = line([[-79, 275.6], [-94, 277], [-109, 278.6], [-121, 280.2], [-133, 282], [-142, 283.5]]); // middle of the asphalt, south
  const N = line([[-190, 291], [-206, 292.2], [-220, 294], [-232, 295.3]]);                             // and north of the park
  const at = f => (z, v) => [+(f(z) + .993 * v).toFixed(2), +(z + .118 * v).toFixed(2)], A = at(S), B = at(N); // v: metres east of the middle
  const strip = (p, z0, z1, v0, v1) => { const n = Math.max(1, Math.ceil(Math.abs(z1 - z0) / 4)), o = []; for (let i = 0; i <= n; i++) o.push(...p(z0 + (z1 - z0) * i / n, v0)); for (let i = n; i >= 0; i--) o.push(...p(z0 + (z1 - z0) * i / n, v1)); return o; };
  // the loop: x, z, width
  const WEST = [[284.1, -146.2, 5], [280.1, -151.8, 3.5], [275.7, -157.7, 3.4], [272.6, -162.3, 4], [270.8, -168, 5.4], [272.4, -173.4, 4], [276, -177, 3.4], [280, -179.7, 3.4], [284, -182.3, 3.4], [288, -184.6, 3.8], [291, -187.6, 5]];
  const EAST = [[291, -187.6, 5], [293.2, -182.6, 4], [296.4, -178.4, 3.4], [300, -174, 3.4], [303, -169.6, 3.5], [304.7, -165.6, 4], [304.7, -161.8, 4.2], [300, -157.1, 3.6], [295, -153.2, 3.4], [289.5, -148.8, 3.6], [284.1, -146.2, 5]];
  const off = (L, d, a = 0, b = L.length) => L.map((p, i) => { const q = L[Math.max(0, i - 1)], r = L[Math.min(L.length - 1, i + 1)], l = Math.hypot(r[0] - q[0], r[1] - q[1]), k = p[2] / 2 + d; return [+(p[0] - (r[1] - q[1]) / l * k * 1).toFixed(2), +(p[1] + (r[0] - q[0]) / l * k).toFixed(2)]; }).slice(a, b); // right-hand side of the way
  const gutter = (L, a, b) => [...off(L, 0, a, b).flat(), ...off(L, .42, a, b).reverse().flat()];
  const PATH = (x, v) => [+(x - .119 * v).toFixed(2), +(-166.2 + (x - 268.2) * .1197 + .993 * v).toFixed(2)]; // along the path through the park
  const back = L => [...L].reverse();
  const cars = (p, v, h, ...Z) => Z.map(z => [...p(z, v), h, 1]);
  return {
    nokerb: [[262, -142, 262, -188, 312, -188, 312, -142], strip(A, -144, -80, -6, 6)],
    roads: [
      [24, 284.1, -146.2, 5, ...[-142, -133, -121, -109, -94, -82].flatMap(z => [S(z), z, z === -142 ? 3.4 : 3.02]), 275.3, -79, 6, 274.6, -74.4, 9],
      [316, 268.2, -166.2, 1.3, 305.8, -161.7, 1.3], // the path of small blocks across the park
      [20, ...back(WEST).flat()], [109, ...EAST.flat()],
      [21, 291, -187.6, 5, ...[-191, -206, -220, -232].flatMap(z => [N(z), z, 5.5]), 295.7, -235.5, 7.5, 295.9, -238.5, 11, 296.1, -242.6, 12],
    ],
    asphalt: [[258, -169.6, 262, -170.3, 265.6, -172.4, 268, -174.2, 271, -177.2, 274.8, -178.9, 274, -172, 273, -163.5, 270, -160.8, 265, -163, 258, -163.8], // where Varsa utca comes in, and the south mouth of the loop
      [277.2, -156.4, 280.5, -156.3, 284, -155.5, 294, -154.6, 296, -152, 288, -146, 285.5, -142, 280, -143, 277, -152]],
    gutters: [strip(A, -141, -82.5, -1.87, -1.42), strip(A, -141, -82.5, 1.42, 1.87), strip(B, -231, -191, 2.75, 3.4), gutter(WEST, 2, 10), gutter(EAST, 2, 9), gutter(back(EAST), 2, 9), ...[-.63, -.21, .21].map(v => [...PATH(274.2, v), ...PATH(302.9, v), ...PATH(302.9, v + .42), ...PATH(274.2, v + .42)])],
    nobays: [[262, -146, 290.4, -146, 290.4, -72, 262, -72], [290.4, -146, 296, -146, 296, -124.5, 290.4, -124.5], [277, -236, 309, -236, 309, -188, 277, -188]],
    bays: [strip(A, -124, -100.3, -8.7, -1.8), strip(A, -96.3, -91.5, -8.7, -1.8), strip(A, -123.6, -96.8, 1.8, 9.9), strip(A, -142.6, -130.6, -6.9, -1.8), strip(A, -142.4, -130.2, 1.8, 6.9), strip(A, -93.3, -87.7, 1.4, 2.45), // yards of 145 and 146, parking under the trees
      strip(B, -233.5, -191.5, -9.1, -2.7), strip(B, -231, -190.8, 3.35, 7.9)],
    walks: [[1.4, ...B(-233.5, -10.1), ...B(-220, -10.1), ...B(-206, -10.1), ...B(-191.5, -10.1)], [1.4, ...B(-231, 8.7), ...B(-220, 8.7), ...B(-206, 8.7), ...B(-190.8, 8.7), 296, -183.4],
      [2, ...B(-199.8, -12.6), ...B(-199.8, -10)], [2, ...B(-218.4, -15.6), ...B(-218.4, -10)], [2, ...B(-194.8, 13), ...B(-194.8, 8.7)], [2, ...B(-213.6, 16.6), ...B(-213.6, 8.7)]], // to the four doors
    pavers: [strip(B, -214.2, -203.6, -15.4, -10.9), strip(B, -209.4, -200.6, 9.5, 16.4), strip(B, -222.6, -215, 9.5, 16.4), strip(B, -190.6, -186.4, 9.5, 16)],
    area: [strip(A, -151, -77, -13, 11), strip(B, -236, -189, -14, 14)],
    cars: [...cars(A, -4.6, 97, -131.9, -134.6, -137.6, -140.6), ...cars(A, 4.6, 277, -131.6, -134.1, -136.6, -139.1, -141.4), ...cars(A, -6, 97, -94.4, -104.6), ...cars(A, 7.2, 97, -108.6), [...A(-90.5, 1.5), 7, 0], // where a car stood on most of the photos
      ...cars(B, -6.8, 97, -194.6, -197.2, -199.8, -210.8, -213.4, -216, -218.6, -222.6, -226.2, -228.8, -231.6), ...cars(B, 5.75, 277, -193, -195.5, -198, -200.4, -209.6, -212.1, -214.6, -217.1, -219.6, -222.1, -224.6, -227.1, -229.6)],
    known: [
      [283.5, -222.5, 'pine', null, null, [283, -224.1]], // black pine in the hedge before house 141
      [276.5, -114.5, 'broad', [4.6, 9.8, 2.4], [1.25, .95, .6], A(-114.2, -3.3)],   // golden-rain tree with its brown pods, in the kerbed bed before house 145
      [275.5, -126.5, 'plane', [5, 20, 3.8], null, A(-127.3, -3.3)],                  // plane with three stems at the roadside
      [285.5, -125, 'birch', [3.4, 17, 3], null, A(-126.2, 6)],
      [280.2, -81.2, 'broad', null, null], [282.5, -168.5, 'willow', [4.6, 10.7, 2], null, [283.5, -170.6]], [294.5, -185.5, 'birch', [3.2, 10.8, 2.4], null, [295.8, -186.3]], [303.5, -174.5, 'plane', [4.6, 13.6, 3.2], null, [306.3, -177]],
    ],
    plants: [['spruce', ...A(-113.6, 3.4), 1, [3.3, 14.5, 2.4], [.85, 1, 1.15]], // blue spruce in the bed before house 146
      ...[[-99, -3.2], [-97.5, -3.3], [-98.3, -4.3], [-99, -5.4], [-97.5, -5.5], [-98.3, -6.5]].map(q => ['bush', ...A(...q), 1.2]), // two evergreen shrubs grown together
      ['bush', ...B(-214.7, -13.4), 1.1, [1.5, 2.8, 0]], ['bush', ...B(-196.4, -13), 1.1, [1.3, 2.6, 0]],
      ['willow', 284.8, -160.7, 1, [4.4, 9.5, 2]], ['thuja', 302.2, -183.8, .8, [1.1, 7.3, .1], [.7, .75, .7]], ['thuja', 303.3, -183.2, .8, [1, 6.6, .1], [.7, .75, .7]], ['thuja', 311.5, -176.6, .7, [1.4, 5.2, .1], [.75, .85, .75]]],
    earth: [[...A(-114.1, -3.3), 1.35], [...A(-113.5, 3.3), 1.35], [...A(-98.2, -3.9), 1.5], [...A(-97.6, -5.8), 1.4]],
    clear: [[...A(-114, 7), 1.5], [288.5, -174.5, .6], [291.5, -168.5, .6], [293, -176, .6] /* gone on the photos of 2026 */, [278, -131, .6], [275, -117.5, .6], [285.5, -120.5, .6], [276.5, -122, .6]],
    lowclear: [[288, -157.5, 5], [288, -170, 9], [297, -165, 7], [280, -168, 6], [304, -175.5, 3.6], [308.5, -171, 4.4], [301.5, -182, 3.6], [312.5, -168, 3], // grass behind the trimmed hedge; grass in the park, no shrubs
      ...[-139, -136, -133].flatMap(z => [[...A(z, -4.5), 2.4], [...A(z, 4.5), 2.4]]), ...[-122, -118, -110, -106, -102].flatMap(z => [[...A(z, -5), 2.4], [...A(z, 5), 2.4]]), [...A(-94, -5), 2.4]],
    clipped: [[.9, ...B(-223, -11.9), ...B(-229, -11.9)],  // the outer side of the loop; and the hedges at the southern mouth
      [1.5, 268.6, -161.6, 272.6, -156.6], [1.5, 272.6, -156.6, 277.2, -150.6], // 277–281, -150…-146 left out: the photo shows the open mouth of the road there (2026-12-25)
      [1.1, 288, -145, 294.8, -149.9], [1.1, 294.8, -149.9, 302.6, -156],
      [1.1, 299.6, -178.6, 303.6, -173.6], [1.1, 303.6, -173.6, 307.2, -168.4],
      /* two short lengths at 303,-198 and 306,-209 taken out: the photos show parking places and no hedge */ [1.7, ...A(-90, -4), ...A(-83.5, -4)], [1.4, ...A(-87.5, 4.2), ...A(-83, 4.8)]],
    nolamps: [[283.1, -116.8], [275.4, -174.3], [291.4, -175.1], [290.3, -162.6], [296.2, -153.3]], // measured twice; one lamp each on the photos
    build({ T, scene, own, map, photo, height, addObstacle, canvas, tex, box, tint, put, gridStone, rng }) {
      const r = rng(2024), flat = o => new T.MeshStandardMaterial({ roughness: 1, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, ...o });
      const sheet = (p, z0, z1, v0, v1, mat, uv, y = .012) => { const Q = [], U = [], I = [], n = Math.max(1, Math.ceil(Math.abs(z1 - z0) / 1.5)), k = Math.max(1, Math.ceil((v1 - v0) / 1.5));
        for (let i = 0; i <= n; i++) for (let j = 0; j <= k; j++) { const z = z0 + (z1 - z0) * i / n, v = v0 + (v1 - v0) * j / k, [X, Z] = p(z, v); Q.push(X, y, Z); U.push(v / uv, z / uv); if (i && j) { const e = i * (k + 1) + j; I.push(e - k - 2, e - k - 1, e, e - k - 2, e, e - 1); } }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(Q, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Q.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); const M = new T.Mesh(g, mat); M.receiveShadow = true; scene.add(M); };
      const [cc, cg] = canvas(256); cg.fillStyle = '#a69d8e'; cg.fillRect(0, 0, 256, 256); for (let i = 0; i < 3200; i++) { cg.fillStyle = r() < .5 ? 'rgba(50,46,38,.12)' : 'rgba(228,220,204,.12)'; cg.fillRect(r() * 256, r() * 256, 2, 2); } const ct = tex(cc); ct.wrapS = ct.wrapT = T.RepeatWrapping;
      const concrete = flat({ map: ct }), stone = flat({ map: gridStone(.35) }), soil = flat({ map: photo.ground, color: '#a3927c' });
      const [lc, lg] = canvas(256); lg.fillStyle = '#6b5a45'; lg.fillRect(0, 0, 256, 256); for (let i = 0; i < 2600; i++) { lg.fillStyle = ['#5a4a38', '#7c6a52', '#66713f', '#586636'][r() * 4 | 0]; lg.fillRect(r() * 256, r() * 256, 4, 4); } lg.strokeStyle = '#a89f90'; lg.lineWidth = 17; for (let k = -4; k < 8; k++) for (const d of [-1, 1]) { lg.beginPath(); lg.moveTo(k * 64, 0); lg.lineTo(k * 64 + d * 256, 256); lg.stroke(); } const lt = tex(lc); lt.wrapS = lt.wrapT = T.RepeatWrapping; lt.anisotropy = 8; const lattice = flat({ map: lt }); // grass pavers with diamond holes
      // yards of 145 and 146: bands of concrete and of grass pavers in turn, a concrete apron along the garages and another along the road; plain asphalt before the steps
      for (const [a, b, wall, road] of [[-112.4, -103.4, -8.7, -1.87], [-123.8, -119.4, -8.7, -1.87], [-96.3, -91.6, -8.7, -1.87], [-112, -102.2, 9.9, 1.87], [-123.4, -118.6, 9.9, 1.87]]) { const s = Math.sign(wall), lo = Math.min(wall, road), hi = Math.max(wall, road), n = Math.round((b - a) / 1.16); sheet(A, a, b, lo, hi, concrete, 1.6);
        const u = s > 0 ? [road + 1.75, wall - 1.1] : [wall + 1.1, road - 1.5]; for (let i = 0; i < n; i++) { const m = a + (i + .5) * (b - a) / n; sheet(A, m - .3, m + .3, ...u, lattice, .6, .016); } }
      for (const v of [-6.9, 1.9]) sheet(A, -142.4, -130.8, v, v + 5, stone, 1.11);   // parking under the trees
      sheet(B, -233, -191.6, -4.55, -2.75, concrete, 1.6); sheet(B, -207.8, -201.6, 3.4, 7.9, concrete, 1.6);  // pale band along the bays, the drive to the garages of 139
      for (const [a, b, v] of [[-208, -193, -.1], [-224, -218.5, -.4]]) sheet(B, a, b, v, v + (b > -200 ? .5 : .8), flat({ color: '#8f887c', transparent: true, opacity: .35, depthWrite: false }), 1, .013); // long patches in the asphalt
      // ---- the park: a rail of round poles inside the loop, open at the two ends of the path; short posts with a wire outside its north-west side
      const wood = '#b08a55', rail = (L, h, thick, gap, c, post) => { const P = [L[0]]; for (let i = 1; i < L.length; i++) { const [a, b] = [L[i - 1], L[i]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap)); for (let k = 1; k <= n; k++) P.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }
        P.forEach(([x, z], i) => { put(tint(new T.CylinderGeometry(post, post, h + .06, 7).translate(0, h / 2, 0).toNonIndexed(), c), x, z); addObstacle(x, z, .12, 'post'); if (!i) return; const [X, Z] = P[i - 1], l = Math.hypot(x - X, z - Z); put(tint(new T.CylinderGeometry(thick, thick, l + thick, 7).rotateZ(Math.PI / 2).translate(0, h, 0).toNonIndexed(), thick > .02 ? c : '#8b8d8a'), (x + X) / 2, (z + Z) / 2, Math.atan2(-(z - Z), x - X)); }); };
      const inW = off(WEST, 1.2), inE = off(EAST, 1.2); // both sides facing the park
      const cut = (L, f) => L.filter(f);
      rail(cut(inW, p => p[1] > -164 && p[1] < -156.5), .55, .05, 2.2, wood, .05); rail(cut(inW, p => p[1] < -168.5 && p[0] < 287), .55, .05, 2.2, wood, .05);
      rail(cut(inE, p => p[1] < -164.8 && p[0] > 292.5), .55, .05, 2.2, wood, .05); rail([...cut(inE, p => p[1] > -160.5 && p[0] > 297), [294.2, -155.8], [284.3, -156.6]], .55, .05, 2.2, wood, .05);
      rail([...off(back(WEST), 1, 2, 5), [270.4, -178.1], [267.5, -174.9], [265.4, -173.3]], .95, .006, 1.7, '#7d6f5c', .075);
      put(tint(new T.CylinderGeometry(.27, .32, .2, 11).translate(0, .08, 0).toNonIndexed(), '#8a7760'), 291.3, -169); // stump of a felled tree
      { // ring of upright logs under the willow and a sheet of rules on a post beside the path (photos of 18 December 2026); its small print cannot be read
        for (const [x, z] of [[290.2, -159.2], [288.7, -157.8], [287.2, -157.7], [286.2, -159.2], [286.3, -161.3], [287.1, -162.1], [290.1, -161]]) { const a = Math.atan2(x - 288.2, z + 159.9); for (let i = -2; i <= 2; i++) { const h = .3 + r() * .1; put(tint(new T.CylinderGeometry(.065, .07, h, 7).translate(i * .145, h / 2, 0).toNonIndexed(), ['#77695a', '#685b4d', '#857664'][(i + 2) % 3]), x, z, a); } addObstacle(x, z, .35, 'post'); }
        put(tint(box(.07, 1.1, .07, 0, .55, 0), '#5a4a3a'), 288.2, -161.3, 2.6); put(tint(box(.32, .46, .02, 0, .92, .05), '#e6e8ea'), 288.2, -161.3, 2.6); addObstacle(288.2, -161.3, .12, 'post');
      }
      { // street-level doors of 141 (no. 8) and 139 (no. 7) in their recesses, the red-framed glazed doors beside the garages, and the number plates
        const wall = (b, i) => { const p = map.b[b].p, n = p.length / 2, a = [p[2 * i], p[2 * i + 1]], e = [p[2 * ((i + 1) % n)], p[2 * ((i + 1) % n) + 1]]; const L = Math.hypot(e[0] - a[0], e[1] - a[1]), ux = (e[0] - a[0]) / L, uz = (e[1] - a[1]) / L, nx = uz, nz = -ux, y = map.b[b].base ?? height(...a); return { L, y, t: Math.atan2(nx, nz), at: (s, d) => [e[0] - ux * s + nx * d, e[1] - uz * s + nz * d] }; }; // s: metres from the left end as seen from outside
        const piece = (W, s, d, g, c) => put(tint(g, c), ...W.at(s, d), W.t, W.y), panes = (W, s, d, w, h, y, glass, c = '#a03226', rows = 4) => { piece(W, s, d, box(w, h, .05, 0, y + h / 2, 0), c); for (const k of [-1, 1]) for (let j = 0; j < rows; j++) piece(W, s, d + .03, box(w / 2 - .14, h / rows - .1, .02, k * w / 4, y + h / rows * (j + .5), 0), glass[j % glass.length]); };
        const plate = (W, s, d, y, w, h, text, bg = '#eceae2') => { const [c, g] = canvas(256, Math.max(32, Math.round(256 * h / w))); g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#26272c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${Math.round(Math.min(c.height * .8, 220))}px Barlow`; g.fillText(text, 128, c.height * .54, 236); const M = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tex(c), roughness: .7 })), [x, z] = W.at(s, d); M.position.set(x, W.y + y, z); M.rotation.y = W.t; own.add(M); };
        const E141 = wall(141, 8), E139 = wall(139, 0), E145 = wall(145, 5), E146 = wall(146, 14), bay = (W, k) => W.L / 14 * (k + .5);
        for (const [W, k, n] of [[E141, 10, '8'], [E139, 3, '7']]) { const s = bay(W, k), D = .8; for (const q of [-1, 1]) piece(W, s + q * .93, -D / 2, box(.06, 2.36, D, 0, 1.18, 0), '#8d8474'); piece(W, s, -D / 2, box(1.9, .06, D, 0, 2.31, 0), '#6d665a'); piece(W, s, -D / 2, box(1.86, .06, D, 0, .03, 0), '#a49b8c'); panes(W, s, -D + .04, 1.82, 2.24, .06, ['#2b3331']); plate(W, s - .45, -D + .11, 1.9, .24, .34, n); }
        for (const [W, k, glass] of [[E141, 4, ['#cdbf8c', '#cdbf8c', '#cdbf8c', '#3d5a45']], [E141, 9, ['#39413e']], [E139, 11, ['#b9c6c4']], [E139, 4, ['#46504d']]]) panes(W, bay(W, k), .04, 1.95, 2.5, .15, glass);
        for (const [W, k] of [[E141, 3], [E139, 10]]) panes(W, bay(W, k), .05, 1.4, 2.12, 1.75, ['#33393a']); // hall doors at the top of the steps
        plate(E141, bay(E141, 3) - .35, .12, 1.75 + 1.7, .24, .34, '6'); plate(E145, 9.75 - .3, .1, 1.75 + 1.8, .24, .34, '2'); plate(E146, 23.75, .1, 1.75 + 2.2, 1.25, .2, 'PÁKÁSZ U. 1');
        const [jx, jz] = E145.at(24.4, 1.2); for (let i = 0; i < 90; i++) { const g = new T.PlaneGeometry(.5, .28).rotateX(r() * 3).rotateZ(r() * 3).toNonIndexed(); put(tint(g, ['#33472c', '#3d5433', '#2a3b26'][i % 3]), jx + (r() - .5) * 1.7, jz + (r() - .5) * 1.7, r() * 6, E145.y + 3.15 + r() * .75); } // spreading juniper on the roof of the bin shed at the northern entrance
      }
      { // Virginia creeper over the southern third of house 146: from the ground to the roof, open round the windows
        const p = map.b[146].p, F = [286.5, -90.7], E = [290.3, -123.2], l = Math.hypot(E[0] - F[0], E[1] - F[1]), ux = (E[0] - F[0]) / l, uz = (E[1] - F[1]) / l, nx = uz, nz = -ux, base = map.b[146].base ?? height(...F), H = 14, L = [], hole = [[5, 7.4], [7.8, 10.1], [10.5, 12.9]];
        for (let t = .3; t < 14.6; t += .55) for (let y = .3; y < H; y += .55) { const fy = y % 2.8; if (t > 4.6 && y < 2.8 || t > 7.6 && t < 10.3 && y < 5.4 || r() < (t < 4.6 ? .04 : t < 11 ? .3 : .78)) continue; if (y > 2.8 && fy > .6 && fy < 2.5 && hole.some(([a, b]) => t > a && t < b)) continue;
          for (const k of [0, 1]) { const w = .55 * (1.5 + r() * .8), g = new T.PlaneGeometry(w, w), U = g.attributes.uv, u0 = r(), v0 = r(); for (let i = 0; i < U.count; i++) U.setXY(i, u0 + U.getX(i) * w / 1.5, v0 + U.getY(i) * w / 1.5); L.push(g.rotateZ(r() * 6.28).rotateX((r() - .5) * .5).rotateY(Math.atan2(nx, nz) + (r() - .5) * .5).translate(F[0] + ux * t + nx * (.12 + k * .1), base + y, F[1] + uz * t + nz * (.12 + k * .1))); } }
        const M = new T.MeshStandardMaterial({ map: photo.leaf_ivy, alphaTest: .4, color: '#c3d69a', roughness: .9, side: T.DoubleSide }); for (const g of L) own.add(new T.Mesh(g, M)); }
      { // sword leaves in the bed by the lamp north of house 146, and edging of split stone round the two tree beds
        for (const [z, v] of [[-125.6, 3.6], [-126.5, 3.3], [-127.4, 3.6], [-126.2, 4.6], [-127.3, 4.8]]) { const [x, q] = A(z, v); for (let i = 0; i < 40; i++) { const h = .5 + r() * .4; put(tint(new T.PlaneGeometry(.045, h).translate(0, h / 2, 0).rotateX(.15 + r() * .9).toNonIndexed(), ['#4d6147', '#5f7355', '#3f5340'][i % 3]), x + (r() - .5) * .6, q + (r() - .5) * .6, r() * 6.28); } addObstacle(x, q, .3, 'bush'); }
        for (const v of [-3.3, 3.3]) sheet(A, -114.9, -112.9, v - 1, v + 1, soil, 2.4, .018);
        for (const v of [-3.3, 3.3]) for (let i = 0; i < 15; i++) { const a = i / 15 * 6.283, [x, z] = A(-113.9 + Math.sin(a) * 1.4, v + Math.cos(a) * 1.4); put(tint(box(.5, .16, .13, 0, .05, 0), ['#a39b8c', '#968e80'][i % 2]), x, z, -a - 1.57); } }
    },
  };
};
