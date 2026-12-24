// Római tér (walk 43) and Római sétány (walks 310, 480): paving up to the walls, the ground floors facing the square, its furniture, rocks and rails of the promenade.
// Read off the 360-degree photos (docs/utcak/romai-ter.md). Metres, x east, z south.
export default ({ on }) => {
  // east of the market hall the paving runs from the walls to 2.7 m past the walk; the open corner under its south-west roof; the stop's forecourt at the south end of the promenade
  const EAST = [-423.2, 2.7, -414.2, 5.8, -403.8, -68, -406, -71, -415, -66, -418.9, -30.3, -418.3, -26.5, -418.4, -15.5, -421.4, -12.2];
  const CORNER = [-473, -3, -456.4, -1.2, -455.7, -8.2, -462.6, -18.1, -469.3, -19.5, -473, -19];
  const STOP = [...on(480, 0, -5.5), ...on(480, 20, -5.5), ...on(480, 22, -1.5), ...on(480, 0, -1.5)];
  // planting that the photos show in front of the blank wall of the hall (between the two shop wings)
  const BED = []; for (let x = -453; x <= -440; x += 2.6) BED.push([x, -4.4 + (x + 453) * .16, 1.9]);
  const stakes = [[-403, -49.4], [-404.4, -24], [-404.6, -17.5], [-405.2, -11]];
  // trunks of the machine list where the photos show bare ground
  const GONE = [[-323.5, -281.5], [-335.5, -288.5]];
  // machine shrubs only where the photos show no green at the spot
  const BARE = [[-367.2, -109.2], [-368.8, -110.2], [-366.2, -120.2], [-359.2, -186.2], [-356.2, -193.8], [-345.2, -201.2], [-342.6, -206.6], [-351.2, -212.2], [-350.7, -213.6], [-348.5, -213.5], [-347.9, -213.7], [-349.5, -214.6], [-344.8, -236.8], [-330.8, -284.8]];
  return {
    lowclear: BARE.map(([x, z]) => [x, z, .3]), clear: GONE.map(([x, z]) => [x, z, .5]),
    plaza: [EAST, CORNER, STOP, [-427, 11.5, -405, 14, -405.5, 17.5, -427, 14.5]], // the last: up to the pharmacy's wall
    earth: BED,
    plants: [['golden', -449.6, -4.2, .5, [1.5, 4.2, 1.4]], ...[[-452.6, -4.6, .34], [-450.6, -2.9, .26], [-448, -5.2, .36], [-446.6, -2.6, .25], [-444.6, -4.2, .32], [-442.4, -2.2, .25], [-440.6, -3.6, .3]].map(([x, z, s]) => ['bush', x, z, s]),
      ...stakes.map(([x, z]) => ['broad', x, z, .35, [.9, 3.2, 1.8]])],
    build: ({ T, map, put, box, tint, canvas, tex, scene, addObstacle, door, height, mergeGeometries }) => {
      const flat = g => g.index ? g.toNonIndexed() : g, cyl = (r, h, x = 0, y = 0, z = 0, r2 = r, n = 8) => new T.CylinderGeometry(r, r2, h, n).translate(x, y + h / 2, z);
      const one = (c, g, x, z, a = 0, y) => put(tint(flat(g), c), x, z, a, y);
      // a wall of a building by its edge: u metres along it from the first corner, o metres out of it
      const wall = (bi, e) => { const b = map.b[bi], p = b.p, n = p.length, i = e * 2, ax = p[i], az = p[i + 1], L = Math.hypot(p[(i + 2) % n] - ax, p[(i + 3) % n] - az), ux = (p[(i + 2) % n] - ax) / L, uz = (p[(i + 3) % n] - az) / L;
        return { L, nx: uz, nz: -ux, turn: Math.atan2(uz, -ux), base: b.base ?? 0, at: (u, o = 0) => [ax + ux * u + uz * o, az + uz * u - ux * o] }; };
      const lay = (w, u, o, g, c) => { const [x, z] = w.at(u, o); put(tint(flat(g), c), x, z, w.turn, w.base); };
      const rect = (w, u0, u1, y0, y1, c, o = .03, d = .02) => lay(w, (u0 + u1) / 2, o, box(u1 - u0, y1 - y0, d, 0, (y0 + y1) / 2, 0), c);
      const GLASS = '#26302f', PALE = '#cfc2a4';
      // glazing divided into nx × ny panes in a frame
      const glazing = (w, u0, u1, y0, y1, frame, nx, ny, o = .05, glass = GLASS) => { rect(w, u0, u1, y0, y1, frame, o); const W = (u1 - u0) / nx, H = (y1 - y0) / ny; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) rect(w, u0 + i * W + .05, u0 + (i + 1) * W - .05, y0 + j * H + .05, y0 + (j + 1) * H - .05, glass, o + .02); };
      const doorway = (w, u, W, frame, o = .08) => { glazing(w, u - W / 2, u + W / 2, .05, 2.45, frame, W > 1.2 ? 2 : 1, 1, o); const [x, z] = w.at(u, .02); door(x, z, w.nx, w.nz); };
      // a text board read off the photos
      const board = (w, u, y, W, H, text, bg, fg, o, font = '600 46px Barlow') => { const [c, g] = canvas(1024, Math.round(1024 * H / W)); g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, c.width / 2, c.height / 2, c.width - 20);
        const m = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshStandardMaterial({ map: tex(c), roughness: .6 })), [x, z] = w.at(u, o); m.position.set(x, w.base + y, z); m.rotation.y = Math.atan2(w.nx, w.nz); scene.add(m); };
      // ---- the market hall (498), east side: brown timber windows between cream piers (photos 411,-47), the hairdressers with an orange band
      for (const [bi, e] of [[498, 1], [498, 2]]) { const w = wall(bi, e), n = Math.max(1, Math.round(w.L / 4.4)), W = w.L / n; rect(w, 0, w.L, 0, 3.4, PALE);
        for (let i = 0; i < n; i++) { const u0 = i * W + .28, u1 = (i + 1) * W - .28; rect(w, u0, u1, .05, 2.75, '#4a2a1e', .045); glazing(w, u0 + .08, u1 - .08, .8, 2.65, '#5d3322', 4, 3, .065, '#5f6e6a');
          if (e === 1 && i >= 3 && i <= 5) rect(w, u0 + .1, u1 - .1, .98, 1.36, '#d98a2a', .1); rect(w, i * W - .14, i * W + .14, 0, 3.0, PALE, .12, .14); } }
      { const w = wall(498, 1); doorway(w, w.L * .62, 1, '#4a2a1e', .1); lay(w, w.L * .5, .22, box(.75, .55, .3, 0, 3.0, 0), '#d9d9d4'); }
      // the recess north of the bakery and the blank wall of the south side: beige render (photos 448,3)
      for (const e of [3, 4, 7, 8]) { const w = wall(498, e); rect(w, 0, w.L, 0, 3.35, '#c9b593'); rect(w, 0, w.L, 0, .45, '#8d7c66', .045); }
      // ---- the bakery: white wall, dark framed windows, black and white striped plinth; east face with the poster panel and the parcel locker
      const striped = (w, u0, u1) => { rect(w, u0, u1, 0, .78, '#e4e2dc', .045); for (let y = .08; y < .75; y += .16) rect(w, u0, u1, y, y + .075, '#26282a', .065); };
      const front = (w, u0, u1) => { glazing(w, u0, u1, .82, 2.62, '#2a2d2f', 2, 1, .06, '#4a5451'); rect(w, u0 + .2, u1 - .2, 2.0, 2.45, '#cfd3d0', .1); };
      { const w = wall(498, 6); rect(w, 0, w.L, 0, 3.35, '#dbd7cc'); striped(w, 2.5, w.L); for (const u0 of [2.9, 7.0, 11.1]) front(w, u0, u0 + 3.6); doorway(w, 1.2, 1.5, '#33363a', .08); rect(w, 0, 2.4, 0, .12, '#a9a69d', .35, .7);
        // two little wooden tables with folding chairs before the western windows
        for (const u of [9.2, 11.4]) { const [x, z] = w.at(u, .95); one('#b98f5a', box(.7, .04, .7, 0, .72, 0), x, z, w.turn); for (const s of [-.28, .28]) one('#b98f5a', box(.05, .72, .6, s, .36, 0), x, z, w.turn); addObstacle(x, z, .35, 'frame');
          for (const d of [-.62, .62]) { const [cx, cz] = w.at(u + d, .95), a = w.turn + (d > 0 ? Math.PI / 2 : -Math.PI / 2); one('#a97c47', box(.42, .04, .42, 0, .45, 0), cx, cz, a); one('#a97c47', box(.42, .42, .04, 0, .68, -.2), cx, cz, a); for (const s of [-.18, .18]) one('#8a6438', box(.04, .45, .4, s, .22, 0), cx, cz, a); addObstacle(cx, cz, .22, 'frame'); } } }
      { const w = wall(498, 5); rect(w, 0, w.L, 0, 3.35, '#dbd7cc'); // u runs south from the north corner
        striped(w, 0, w.L); rect(w, .2, 3, .82, 2.85, '#1d2022', .06); for (let i = 0; i < 26; i++) lay(w, .4 + (i * 7 % 23) / 9.6 + (i % 3) * .05, .08, new T.CircleGeometry(.05 + (i % 4) * .016, 7).scale(1.5, .8, 1).rotateZ(i * 1.3).translate(0, 1.0 + (i * 5 % 17) / 10, 0), i % 3 ? '#9b978d' : '#6f6c65');
        rect(w, 3.3, 7.4, .82, 2.7, '#1f2628', .06); rect(w, 8, 9.9, .82, 2.7, '#1f2628', .06); front(w, 10.3, w.L - .3);
        // the red and white parcel locker
        const [x, z] = w.at(5.2, .3); // one mesh, so that the whole locker is classed with the wall it stands against, as the photo masks have it
        const part = (c, g) => tint(flat(g), c), locker = [part('#c22f2a', box(3.3, 1.95, .55, 0, 1.02, 0)), part('#e8e6e0', box(1.5, .5, .02, .85, 1.72, .29)), part('#9a9d9c', box(.75, .5, .03, .1, 1.2, .29))];
        for (let k = -1.1; k < 1.6; k += .55) locker.push(part('#8d2521', box(.02, 1.9, .01, k, 1.02, .285))); put(mergeGeometries(locker), x, z, w.turn, w.base);
        for (const k of [-1.1, 0, 1.1]) { const [ox, oz] = w.at(5.2 + k, .3); addObstacle(ox, oz, .45, 'wall'); } }
      // ---- the open corner under the south-west roof: cream columns, the shop wall set back, the red band with its slogan
      { const back = [[-455.75, -8.2], [-462.7, -18.1]], [a, b] = back, L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, base = map.b[498].base ?? 0;
        const w = { L, nx: -uz, nz: ux, turn: Math.atan2(-uz, ux), base, at: (u, o = 0) => [a[0] + ux * u - uz * o, a[1] + uz * u + ux * o] };
        const s = wall(498, 9), s2 = wall(498, 12); for (const q of [w, s, s2]) { rect(q, 0, q.L, 0, 3.4, '#c9b593', .0, .06); glazing(q, .4, q.L - .4, .1, 2.7, '#2c3032', Math.max(1, Math.round(q.L / 1.6)), 2, .06); }
        for (const [x, z] of [[-470.8, -4.35], [-466, -3.75], [-461.2, -3.15], [-456.7, -2.55], [-470.1, -11.3], [-469.4, -18.6]]) { one('#d8c9a0', box(.36, 3.2, .36, 0, 1.6, 0), x, z, .12, base); addObstacle(x, z, .22, 'post'); }
        const cx = -463.6, cz = -10.5; one('#b9aa8a', box(14.6, .06, 6.2, 0, 3.3, 0), cx, -6, -.12, base); one('#b9aa8a', box(8, .06, 9, 0, 3.31, 0), cx - 2, cz - 3, -.12, base);
        const e = wall(498, 10), e2 = wall(498, 11); for (const q of [e, e2]) rect(q, -1.9, q.L + 1.9, 2.82, 3.36, '#8c1f3c', 1.93, .04); board(e, e.L - 3.4, 3.09, 6.4, .42, 'Közel van hozzám. Közel áll hozzám.', '#8c1f3c', '#f0e6e8', 1.97, 'italic 600 46px Barlow'); }
      // ---- 124: the two gabled fronts to the square, the black one and the orange one, arched with spoked glazing
      const arch = (w, u, r, y, c, o) => { lay(w, u, o, new T.TorusGeometry(r, .07, 6, 18, Math.PI).translate(0, y, 0), c); lay(w, u, o, new T.CircleGeometry(r - .03, 18, 0, Math.PI).translate(0, y, 0), GLASS); };
      const gable = (w, frame, fill) => { const W = Math.min(8, w.L - 1), y = 3.42, h = 2.3, [x, z] = w.at(w.L / 2, 2.05), g = new T.Shape(); g.moveTo(-W / 2, 0); g.lineTo(W / 2, 0); g.lineTo(0, h); g.closePath();
        one(fill, new T.ExtrudeGeometry(g, { depth: .12, bevelEnabled: false }).translate(0, y, -.12), x, z, w.turn, w.base); for (const s of [-1, 1]) one(frame, box(Math.hypot(W / 2, h) + .1, .2, .3).rotateZ(-s * Math.atan2(h, W / 2)).translate(s * W / 4, y + h / 2, 0), x, z, w.turn, w.base);
        one(frame, new T.TorusGeometry(.48, .09, 6, 20).translate(0, y + .85, .05), x, z, w.turn, w.base); one('#6f8793', new T.CircleGeometry(.46, 20).translate(0, y + .85, .04), x, z, w.turn, w.base); for (const a of [0, Math.PI / 2]) one('#dad6cc', box(.9, .04, .02).rotateZ(a).translate(0, y + .85, .06), x, z, w.turn, w.base); };
      for (const [e, frame, band, red] of [[0, '#17191b', '#1b1d1f', '#8e3a2c'], [9, '#c9601f', '#d96a24', '#7e3426']]) { const w = wall(124, e); rect(w, 0, w.L, 0, 3.4, '#211c19', .025); rect(w, 0, w.L, 0, .62, red, .06);
        glazing(w, .5, w.L - .5, .66, 2.2, frame, Math.round(w.L / 1.1), 1, .06); rect(w, 0, w.L, 2.5, 3.3, band, .11); for (const u of [w.L * .3, w.L * .7]) { arch(w, u, 1.45, 1.35, frame, .13); for (const a of [.45, 1.1, 2.05, 2.7]) lay(w, u, .15, box(1.45, .06, .03, .72, 0, 0).rotateZ(a).translate(0, 1.35, 0), frame); }
        for (const u of [.2, w.L - .2]) lay(w, u, .25, cyl(.17, 3.4), '#17191b'); gable(w, e ? '#8a3b28' : '#7c3426', '#c79379'); }
      { const w = wall(124, 9); doorway(w, w.L - 1.1, 1.1, '#c9601f', .12); }
      // the curved arcade between them: brown timber with arched windows and doors
      for (const e of [2, 3, 4, 5, 6, 7]) { const w = wall(124, e); rect(w, 0, w.L, 0, 3.4, '#3a2a20', .0, .02); rect(w, 0, w.L, 0, .4, '#5a4a3c', .02); const n = Math.max(1, Math.round(w.L / 2.4)), W = w.L / n;
        for (let i = 0; i < n; i++) { const u = (i + .5) * W, r = Math.min(.95, W / 2 - .2); glazing(w, u - r, u + r, .45, 2.1, e % 2 ? '#7a5a2e' : '#31463a', 2, 1, .02); arch(w, u, r, 2.1, e % 2 ? '#7a5a2e' : '#31463a', .02); } }
      // ---- 138: the pharmacy's ground floor under a tiled canopy, arched windows upstairs
      for (const e of [4, 5]) { const w = wall(138, e); rect(w, 0, w.L, 0, 3.0, '#a4602f'); rect(w, 0, w.L, 0, .35, '#6d4a35', .05);
        lay(w, w.L / 2, .45, box(w.L, .1, 1.05).rotateX(.3).translate(0, 3.12, 0), '#8a4a38');
        const n = e === 4 ? 4 : 3, W = (w.L - 1) / n; for (let i = 0; i < n; i++) { const u = .5 + (i + .5) * W, r = Math.min(.95, W / 2 - .25);
          rect(w, u - r - .1, u + r + .1, 3.9, 5.0, '#5a3322', .06); glazing(w, u - r, u + r, 3.98, 4.95, '#6b3f28', 3, 1, .08, '#9fb7c4'); lay(w, u, .07, new T.CircleGeometry(r + .1, 16, 0, Math.PI).scale(1, .35, 1).translate(0, 5.0, 0), '#5a3322');
          if (i % 2 === 0 || e === 4) glazing(w, u - r * .8, u + r * .8, .85, 2.35, '#6b3f28', 2, 1, .06, '#8fa9b8'); } }
      { const w = wall(138, 4); doorway(w, 8.3, 1.3, '#6b3f28', .1); const x = wall(138, 5); doorway(x, 1.9, 1.5, '#4a2c1c', .1); lay(x, .7, .1, box(.32, .42, .12, 0, 1.25, 0), '#b32320'); }
      // ---- furniture of the square
      // flower columns on three-legged stands, where the photos of the walk show them
      const RED = ['#b51f2c', '#c4243a', '#d9446a'], flower = (x, z) => { for (const a of [0, 2.1, 4.2]) one('#2b2d2c', box(.04, .5, .04).rotateZ(.45).translate(.18, .22, 0), x, z, a); const P = [];
        for (let i = 0; i < 130; i++) { const a = i * 2.4, y = .5 + (i * .7548 % 1) * 1.27, R = .42 - Math.abs(y - 1.1) * .08; one(i % 4 ? RED[i % 3] : '#3b5a29', new T.OctahedronGeometry(.1).translate(Math.cos(a) * R, y, Math.sin(a) * R), x, z); }
        one('#2f4a22', cyl(.3, 1.2, 0, .45), x, z); addObstacle(x, z, .34, 'frame'); };
      for (const [x, z] of [[-444.6, 4.4], [-436.4, 5.7], [-408.5, -46], [-407.3, -53], [-410.3, -28], [-412.4, -13], [-406.2, -60]]) flower(x, z);
      // the greengrocer's stall before the corner of the hall: crates and two parasols
      const COL = ['#c23a2c', '#e58a2c', '#8fae3c', '#e8d14a', '#7a2f4a'];
      for (let i = 0; i < 7; i++) { const x = -418.4 - (i % 2) * .15, z = -25 - i * .82; one('#3a3f44', box(.62, .62, .72, 0, .31, 0), x, z, .11); one(COL[i % 5], box(.54, .16, .62, 0, .7, 0), x, z, .11); addObstacle(x, z, .38, 'frame'); }
      const parasol = (x, z, c, R = 1.25) => { one('#c9c9c4', cyl(.03, 2.3), x, z); one(c, new T.ConeGeometry(R, .5, 10).translate(0, 2.45, 0), x, z); one('#8a8a84', box(.5, .08, .5, 0, .04, 0), x, z); addObstacle(x, z, .2, 'post'); };
      parasol(-417.7, -25.6, '#b9353a'); parasol(-417.8, -29.6, '#2b4f8c', 1.35);
      // open white parasols with a table: before the Roma bar, and at the north-east café
      for (const [x, z] of [[-448.8, 12.6], [-413.6, -61]]) { parasol(x, z, '#e8e5da', 1.5); one('#6b4a32', cyl(.4, .04, 0, .72), x + .9, z - .3); one('#2b2d2c', cyl(.04, .72), x + .9, z - .3); addObstacle(x + .9, z - .3, .4, 'frame'); for (const d of [-.1, 1.9]) { one('#3f9d94', box(.42, .05, .42, 0, .45, 0), x + d, z - .35); one('#3f9d94', box(.04, .5, .42, d < 1 ? -.2 : .2, .7, 0), x + d, z - .35); for (const s of [-.17, .17]) one('#2f7b74', box(.04, .45, .4, s, .22, 0), x + d, z - .35); addObstacle(x + d, z - .35, .25, 'frame'); } }
      // stakes round the young trees in the grass east of the walk
      for (const [x, z] of stakes) { for (const k of [.3, 2.4, 4.5]) one('#b08a5c', cyl(.045, 1.5), x + Math.cos(k) * .42, z + Math.sin(k) * .42); for (const k of [0, 1, 2]) { const a = .3 + k * 2.1, b = a + 2.1, L = .73; one('#b08a5c', box(L, .08, .03, 0, 1.3, 0), x + (Math.cos(a) + Math.cos(b)) * .21, z + (Math.sin(a) + Math.sin(b)) * .21, -Math.atan2(Math.sin(b) - Math.sin(a), Math.cos(b) - Math.cos(a))); } }
      // ---- the promenade
      // runs of low things along a line of [x, z]
      const run = (P, f) => { for (let i = 1; i < P.length; i++) { const [ax, az] = P[i - 1], [bx, bz] = P[i], L = Math.hypot(bx - ax, bz - az); f((ax + bx) / 2, (az + bz) / 2, L, Math.atan2(-(bz - az), bx - ax), ax, az, bx, bz); } };
      const stops = (P, y) => run(P, (x, z, L, a, ax, az, bx, bz) => { for (let i = 0, n = Math.ceil(L / .7); i <= n; i++) addObstacle(ax + (bx - ax) * i / n, az + (bz - az) * i / n, .12, y); });
      // the dark two-rail fence behind the stop's forecourt
      { const P = [on(480, 12, -6), on(480, 18, -6), on(480, 24, -6)]; run(P, (x, z, L, a) => { for (const y of [.55, .98]) one('#3b3f41', box(L, .09, .09, 0, y, 0), x, z, a); }); for (const [x, z] of P) one('#2f5a44', box(.1, 1.08, .1, 0, .54, 0), x, z); stops(P, 'fence'); }
      // raised planter of grey-brown blocks round the big trees east of the walk, by the orange house
      { const P = [on(480, 138, 2.4), on(480, 138, 6), on(480, 146, 6), on(480, 146, 2.4), on(480, 138, 2.4)]; run(P, (x, z, L, a) => { for (let k = 0; k < 3; k++) one(k % 2 ? '#7b6a5e' : '#6f6258', box(L + .1, .19, .24, 0, .095 + k * .2, 0), x, z, a); }); stops(P, 'wall'); }
      // the raised concrete edge at the north end of the fountain park, and the long concrete gutter in the grass further on
      for (const [P, h, c] of [[[on(310, 4, -3), on(310, 12, -3), on(310, 20, -3)], .34, '#8f8b82'], [[on(310, 206, -5), on(310, 214, -5.2), on(310, 222, -5.4), on(310, 230, -5.6)], .16, '#9a968d']]) { run(P, (x, z, L, a) => one(c, box(L, h, .3, 0, h / 2, 0), x, z, a)); stops(P, 'wall'); }
      // the boulders in the grass
      for (const [s, way, v, R] of [[167, 310, 4.6, .6], [222, 310, 5.6, 1.15], [233, 480, 6, .8], [70, 480, 8.4, .9]]) { const [x, z] = on(way, s, v); one('#8b867b', new T.DodecahedronGeometry(R).scale(1, .85, .8).translate(0, R * .55, 0), x, z, s); one('#77736a', new T.DodecahedronGeometry(R * .6).translate(R * .8, R * .25, 0), x, z, s * 2); addObstacle(x, z, R, 'stone'); }
      // the white-topped bin by the big rock and the small white box in the grass
      { const [x, z] = on(310, 213, 2.3); one('#3a3f3c', cyl(.035, .9), x, z); one('#e4e4de', box(.3, .34, .24, 0, .95, 0), x, z); addObstacle(x, z, .2, 'bin'); const [a, b] = on(310, 210, 8); one('#d8d8d2', box(.35, .55, .3, 0, .27, 0), a, b); addObstacle(a, b, .25, 'bin'); }
    },
  };
};
