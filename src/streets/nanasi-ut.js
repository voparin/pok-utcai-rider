// Nánási út, the eastern edge of the estate (ways 578, 198, 516, 517, 330, 79), south to north: the carriageway where the photos show its centre line,
// the gravel shoulder and the pavement beside it, fences on the east side, painted bicycle marks, the concrete lattice poles, the speed camera.
// Read off 360-degree photos (single-photo top views and side views), docs/utcak/nanasi-ut.md. s runs along the mapped way; v is metres to the right
// (east) of the carriageway's own centre, which lies OFF metres beside the mapped line.
const OFF = {
  578: [[0, 0], [30, .3], [80, .3], [100, -.4], [165, -.6]],
  198: [[0, -.6], [261, -.6]],
  516: [[0, -.6], [11, -1]],
  517: [[0, -1.2], [130, -1.3], [169, -1.2]],
  330: [[0, -1.4], [100, -1.4], [130, -1.1], [190, -.6]],
  79: [[0, -.6], [40, 0], [179, 0]],
};
// lengths of the mapped ways, and the s of the points their rows are cut at (the map's own corners and the places where the offset changes)
const CUTS = {
  578: [0, 19.7, 30, 53.5, 63.9, 80, 100, 114.3, 140, 165.2], 198: [0, 9.3, 38.9, 71.5, 119.9, 170, 215, 260.7], 516: [0, 4.2, 10.7],
  517: [0, 8.5, 34, 61, 100, 134, 169.3], 330: [0, 25.4, 60, 88.8, 100, 130, 137.6, 160, 181.8, 191], 79: [0, 5.9, 14.9, 40, 49.6, 145.9, 179],
};
const W = 7.4, E = 3.7; // width of the asphalt and half of it

export default ({ on }) => {
  const off = (w, s) => { const T = OFF[w]; let i = 1; while (i < T.length - 1 && T[i][0] < s) i++; const [a, x] = T[i - 1], [b, y] = T[i]; return x + (y - x) * Math.max(0, Math.min(1, (s - a) / (b - a))); };
  const at = (w, s, v = 0) => on(w, s, off(w, s) + v);
  const run = (w, a, b, v) => { const n = Math.max(1, Math.ceil((b - a) / 6)); return Array.from({ length: n + 1 }, (_, i) => at(w, a + (b - a) * i / n, v)).flat(); };
  const band = (w, a, b, f, g) => { const P = run(w, a, b, g), Q = []; for (let i = P.length - 2; i >= 0; i -= 2) Q.push(P[i], P[i + 1]); return [...run(w, a, b, f), ...Q]; };
  // beside the road: [way, s0, s1, v0, v1]; where cars pull off or the verge is worn to crushed stone
  const GRAVEL = [[578, 33, 68, -6.6, -E], [578, 80, 130, E, 5.4], [198, 20, 100, E, 6.4], [198, 100, 129, E, 8.4], [198, 129, 255, E, 8.4]];
  // paved right up to the carriageway (aprons before the shops and gates, the worn east side north of Kadosa utca)
  const APRON = [[517, 0, 24, E, 5.8], [330, 0, 60, E, 6], [330, 60, 135, E, 5.6], [578, 136, 144, E, 7]];

  return {
    roads: Object.keys(CUTS).map(k => { const w = +k; return [w, ...CUTS[w].flatMap(s => [...at(w, s), W])]; }),
    offroad: [...GRAVEL, ...APRON].map(([w, a, b, f, g]) => band(w, a, b, f, g)),
    asphalt: [...GRAVEL, ...APRON].map(([w, a, b, f, g]) => band(w, a, b, f === E ? E - .1 : f, g === -E ? -E + .1 : g)),
    // the concrete pavement east of the road north of Váci Mihály tér, behind a narrow strip of grass
    // the rust-brown iron railing behind the shoulder, east side south of the speed camera
    fences: [['brownbars', ...run(198, 154, 251, 8.6)]], // from the tarpaulin gate at z 65 to the Aelia Sabina köz corner
    walks: [[1.8, ...run(517, 20, 69, 6.6)], [1.6, ...run(517, 69, 100, 5.3), ...at(517, 108, 4.3), ...run(517, 122, 169, 5.3)], [1.6, 458.9, 338.9, 459.4, 333.6, 459.8, 328.3, 460.1, 322.9, 461.5, 318.2, 463.2, 312.3]],
    build({ T, scene, put, box, tint, canvas, tex, addObstacle, height, photo, gridStone }) {
      const flat = o => new T.MeshStandardMaterial({ roughness: 1, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, ...o });
      // ---- the crushed-stone shoulder; sheets added to the scene are laid on the terrain by the shader, so their y is only the lift
      const earth = flat({ map: photo.pebble, color: new T.Color(.74, .68, .57) });
      for (const [w, a, b, f, g] of GRAVEL) {
        const n = Math.ceil((b - a) / 2), P = [], U = [], I = [];
        for (let i = 0; i <= n; i++) for (const [j, v] of [f, g].entries()) { const [x, z] = at(w, a + (b - a) * i / n, v); P.push(x, .009, z); U.push(x / 2, z / 2); if (i && j) { const e = i * 2 + 1; I.push(e - 3, e - 2, e, e - 3, e, e - 1); } }
        const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); G.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); G.setIndex(I);
        const M = new T.Mesh(G, earth); M.receiveShadow = true; scene.add(M);
      }
      // ---- the band of set stones with grown joints before the garages, on the inner lane (way 176, along the east wall of the long block)
      { const A = [436, -130], B = [445, -206], L = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / L, uz = (B[1] - A[1]) / L, n = Math.ceil(L / 2), P = [], U = [], I = [];
        for (let i = 0; i <= n; i++) for (const [j, d] of [1.3, 3.8].entries()) { const a = 5 + (L - 10) * i / n; P.push(A[0] + ux * a - uz * d, .014, A[1] + uz * a + ux * d); U.push(d / 1.11, a / 1.11); if (i && j) { const e = i * 2 + 1; I.push(e - 3, e, e - 2, e - 3, e - 1, e); } }
        const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); G.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); G.setIndex(I);
        const M = new T.Mesh(G, flat({ map: gridStone(.1), color: '#d8d2c2' })); M.receiveShadow = true; scene.add(M); }
      // ---- painted marks: a yellow bicycle with two arrowheads pointing the way of travel; the white triangles of the southbound lane
      const lay = (w, s, v, wd, ln, mat, north) => { const [x, z] = at(w, s, v), [x2, z2] = at(w, s + 1, v), [x0, z0] = at(w, s - 1, v); const G = new T.PlaneGeometry(wd, ln).rotateX(-Math.PI / 2), M = new T.Mesh(G, mat); M.rotation.y = Math.atan2(-(x2 - x0), -(z2 - z0)) + (north ? 0 : Math.PI); M.position.set(x, .016, z); M.receiveShadow = true; scene.add(M); };
      const sheet = (draw, wpx, hpx, op) => { const [c, g] = canvas(wpx, hpx); g.clearRect(0, 0, wpx, hpx); draw(g); return flat({ map: tex(c), transparent: true, opacity: op, depthWrite: false }); };
      const bike = sheet(g => {
        g.strokeStyle = '#d9bd62'; g.lineWidth = 9; g.lineCap = 'round'; g.lineJoin = 'round';
        const L = (...p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
        L(30, 72, 64, 36, 98, 72); L(30, 112, 64, 76, 98, 112); // arrowheads at the far end
        for (const x of [34, 94]) { g.beginPath(); g.ellipse(x, 195, 24, 40, 0, 0, 7); g.stroke(); }
        L(34, 195, 62, 195, 80, 160, 48, 160, 34, 195); L(48, 160, 62, 195); L(80, 160, 94, 195); L(44, 146, 56, 146); L(76, 142, 88, 148);
      }, 128, 256, .8);
      for (const [w, s, v] of [[578, 58, -1.9], [578, 86, 1.9], [198, 26, 1.9], [198, 84, 1.9], [198, 222, 1.9], [517, 72, -1.9], [517, 144, -1.9]]) lay(w, s, v, 1.1, 2.3, bike, v > 0);
      const tri = sheet(g => { g.strokeStyle = '#e6e3da'; g.lineWidth = 12; g.beginPath(); g.moveTo(64, 248); g.lineTo(10, 10); g.lineTo(118, 10); g.closePath(); g.stroke(); g.lineWidth = 4; for (const x of [44, 84]) { g.beginPath(); g.arc(x, 66, 15, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(44, 66); g.lineTo(64, 48); g.lineTo(84, 66); g.lineTo(64, 66); g.closePath(); g.stroke(); }, 128, 256, .8);
      // its apex looks north, towards the drivers who come south
      for (const [s, v] of [[31, -1.9], [53, -1.9]]) lay(517, s, v, 1.3, 6, tri, false);
      const white = flat({ color: '#d9d6cc', transparent: true, opacity: .75, depthWrite: false });
      for (let s = 20; s < 40; s += 2) lay(517, s + 1, 0, .13, 2.05, white, true); // the solid centre line before the zebra

      // ---- square concrete lattice poles of the overhead wires (most carry the street lamp, which stands inside)
      const pole = (x, z, h, own) => {
        const y = height(x, z), [x2, z2] = [x, z - 1], a = Math.atan2(x2 - x, z2 - z);
        put(tint(box(.34, h, .22, 0, h / 2, 0), '#aba79c'), x, z, a, y);
        for (let k = 1.1; k < h - .8; k += .62) for (const d of [-.114, .114]) put(tint(box(.14, .42, .006, 0, k + .2, d), '#5b5952'), x, z, a, y);
        if (own) addObstacle(x, z, .2, 'post');
      };
      for (const [x, z] of [[458.5, 264.2], [458.7, 235.4], [454.5, 138.5], [454.7, 115.9], [453.2, -2.1], [454.9, -35.8], [457.3, -145.8], [459.7, -176.9], [467.7, -283.8], [469.2, -313.5]]) pole(x, z, 8.3);
      for (const [w, s, v] of [[517, 11, -7], [330, 126, -6.8], [330, 151, -6.5]]) pole(...at(w, s, v), 8.3, true);

      // ---- fences: green bars and brown corrugated sheet on the east side north of Váci Mihály tér
      const rod = (a, b, h, y, t, c) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2; put(tint(box(l, h, t, 0, h / 2, 0), c), x, z, Math.atan2(a[1] - b[1], b[0] - a[0]), height(x, z) + y); };
      const fence = (w, a, b, v, f) => { const n = Math.ceil((b - a) / 2.4); for (let i = 0; i < n; i++) { const p = at(w, a + (b - a) * i / n, v), q = at(w, a + (b - a) * (i + 1) / n, v); f(p, q); for (const t of [.2, .5, .8]) addObstacle(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, .4, 'fence'); } };
      fence(517, 14, 20.5, 8.5, (p, q) => { rod(p, q, 2, 0, .06, '#6e3b2c'); for (let t = .05; t < 1; t += .12) { const m = k => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; rod(m(t), m(t + .04), 2, 0, .09, '#5c3024'); } });
      fence(517, 20.5, 69, 8.5, (p, q) => { for (const y of [.25, 1.55]) rod(p, q, .06, y, .05, '#2d5a3c'); const n = Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / .14); for (let i = 0; i < n; i++) { const x = p[0] + (q[0] - p[0]) * i / n, z = p[1] + (q[1] - p[1]) * i / n; put(tint(box(.035, 1.7, .035, 0, .85, 0), '#2d5a3c'), x, z, 0, height(x, z)); } rod(p, q, .14, -.02, .2, '#9b968b'); });

      // ---- the white boulders on the western verge
      for (const [s, v, r] of [[79.5, -4.5, .3], [84, -4.4, .26], [87, -4.4, .24]]) { const [x, z] = at(578, s, v); put(tint(new T.IcosahedronGeometry(r, 1).scale(1.3, .75, 1).translate(0, r * .5, 0), '#a9a598'), x, z, s, height(x, z)); addObstacle(x, z, r, 'post'); }
      // ---- low hoops in the grass strip between the road and the pavement
      for (const [a, b] of [[72, 84], [113, 127]]) for (let s = a; s < b; s += 3) { const p = at(517, s, 4.1), q = at(517, s + 2, 4.1); rod(p, q, .04, .5, .04, '#9ea3a2'); for (const [x, z] of [p, q]) { put(tint(box(.04, .54, .04, 0, .27, 0), '#9ea3a2'), x, z, 0, height(x, z)); addObstacle(x, z, .05, 'post'); } }
      // ---- the white concrete edging of the raised verge on the west side
      for (let s = 138; s < 163; s += 2.5) rod(at(517, s, -5.9), at(517, s + 2.4, -5.9), .28, -.03, .22, '#d2cfc4');

      // ---- speed camera and the cabinet beside it, east side
      { const [x, z] = at(198, 238.7, 6.6), y = height(x, z); put(tint(new T.CylinderGeometry(.07, .07, 1.3, 8).translate(0, .65, 0).toNonIndexed(), '#b9bbb8'), x, z, 0, y); put(tint(box(.55, .95, .75, 0, 1.75, 0), '#c6c8c4'), x, z, 0, y); for (const h of [1.7, 1.86, 2.02]) put(tint(box(.02, .05, .5, -.29, h, 0), '#77797a'), x, z, 0, y); put(tint(box(.34, .06, .9, -.3, 2.2, 0), '#b9bbb8'), x, z, 0, y); addObstacle(x, z, .25, 'post'); }
      { const [x, z] = at(198, 240.3, 8); put(tint(box(.45, 1.25, .35, 0, .62, 0), '#cfc9ba'), x, z, 0, height(x, z)); addObstacle(x, z, .25, 'post'); }
    },
  };
};
