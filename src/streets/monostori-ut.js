// Monostori út from Nánási út (x 489) to the bank side (x 660): the white brick fence with its arched wire panels, the closed hotel behind it (four
// floors with round windows, the stair tower, the white pavilions, the porch), the white camping bungalows behind the green screen, the car park under
// the trees, the Dunakavics car park with its red brick restaurant. Read off the panoramas of photos/cross (2026-07-08; the lot east of x 603 also
// off the flat photos of 2024-09-19), docs/utcak/monostori-ut.md. Places are good to 2 m, heights to about 1 m.
const HUTS = [418, 415, 426, 417, 414, 416, 442, 439, 434, 438, 444, 419, 420, 436, 412, 423, 447, 437, 430, 446, 440];
const centre = x => -421.8 + .0985 * (x - 526); // the middle of the carriageway; the fence stands 5.3 m north of it, the bays end 9.3 m south of it
const fz = x => centre(x) - 5.3;
// trunks in the strip between the car park and the screen (their bearings and distances off seven panoramas), crown radius, top
const SOUTH = [[508.1, -411], [509.9, -411.4], [513.3, -411], [515.3, -410.8], [516.4, -411], [520.3, -410.6], [522.9, -410.8], [525.4, -410.6], [527.3, -410.3], [529.1, -410.2], [530.7, -410.4], [532.4, -410], [533.5, -409.8], [535, -410], [536.8, -409.6], [539.1, -409.8], [545, -409.6], [548.9, -408.4], [554.4, -408], [558.6, -408.2], [563, -407.2], [566, -407.4], [570.1, -406.4], [574.8, -406]];
// the trees of the hotel garden behind the fence: [kind, x, z, radius, top, crown base]
const NORTH = [['broad', 541, -432.6, 4.6, 16, 3.5], ['broad', 544.5, -434, 3.5, 14, 3], ['broad', 562, -428.8, 5.2, 14, 3.2], ['broad', 569.5, -429, 5.4, 14, 3.2], ['broad', 588.6, -427.4, 4, 13, 3], ['broad', 608.8, -427.5, 4.2, 12, 2.6], ['broad', 530, -437, 4, 17, 3], ['broad', 509, -443, 5, 17, 2.5], ['poplar', 517, -452, 2, 19, 1],
  ['thuja', 577.5, -431.5, 1.2, 7.5], ['thuja', 580.6, -431, 1.3, 8], ['thuja', 591, -424.8, 1.1, 8.6], ['thuja', 595.6, -424, .7, 6], ['thuja', 593.2, -430.5, 1.1, 7.5], ['thuja', 595.8, -437.8, 1.2, 8.5], ['thuja', 549.5, -443.6, 1.2, 9], ['thuja', 554.5, -444, 1.2, 8.5], ['spruce', 512, -436, 2, 14, 1]];
const T_ = ['d', 'g', 'd', 'g', 'd', 'g', 'u', 'd', 'g', 'u', 'y', 'b'], tone = k => T_[Math.abs(Math.floor(Math.sin(k * 12.9898) * 43758.5453)) % 12];
const h1 = k => Math.abs(Math.sin(k * 12.9898) * 43758.5453) % 1;
const PLANTS = [
  ...SOUTH.map(([x, z], i) => ['broad', x, z, .5, [2.8 + h1(i) * 1.2, 13 + h1(i + 7) * 4, 4.2 + h1(i + 3) * 1.5], undefined, tone(i + 1)]),
  // the thin trunks of the corner south of Monostori út and along the lane (2026-07-08; trunk places to 1-2 m), the scrub under them
  ...[[588.7, -407.9, 1.9, 8], [587.6, -406.6, 2.2, 9.5], [586.3, -406.3, 2, 8.5], [591.1, -406.6, 2.6, 10.5], [589.5, -402.8, 2.4, 10], [592.6, -403.6, 2.8, 11], [595.4, -402.6, 2.4, 9], [598.6, -403.8, 2.2, 9], [605.8, -404.5, 2.4, 9], [606.2, -400, 3, 11], [606, -395.5, 2.6, 10], [605.6, -391, 2.8, 10]].map(([x, z, R, H], i) => ['broad', x, z, 1, [R, H, 2.6], undefined, tone(i + 41)]),
  // the thicket in the corner behind the bowling pin (2025-11-04, 2026-07-08): scrub and two thin trees
  ...[[497.8, -413.2, 1.3], [500.2, -412.6, 1.1], [497.6, -408.4, 1.7], [500.4, -408.8, 1.9], [504, -409.6, 1.5]].map(([x, z, h], i) => ['bush', x, z, h, undefined, undefined, tone(i + 91)]),
  ...[[499, -407.4, 2.1, 7.5], [503.2, -408.2, 2.3, 8.5]].map(([x, z, R, H], i) => ['broad', x, z, 1, [R, H, 2.2], undefined, tone(i + 97)]),
  ...[[590.2, -408.8], [593.4, -406.2], [590, -404.6], [596.8, -403], [599.6, -401.6], [604.9, -397.6], [604.7, -402.6], [585.6, -408.4]].map(([x, z], i) => ['bush', x, z, .9, undefined, undefined, tone(i + 77)]),
  ...NORTH.map(([k, x, z, R, H, B], i) => [k, x, z, 1, [R, H, B ?? .3], undefined, k === 'thuja' || k === 'spruce' ? 'd' : tone(i + 20)]),
  // the undergrowth of the strip (ferns of the tree of heaven, ivy): low, from the kerb of the bays to the screen
  ...Array.from({ length: 46 }, (_, i) => { const x = 507 + i * 1.6 + h1(i) * .7, z = centre(x) + 10.3 + h1(i + 5) * 1.1; return ['bush', +x.toFixed(2), +z.toFixed(2), +(.45 + h1(i + 9) * .4).toFixed(2), undefined, undefined, tone(i + 40)]; }),
  // the rank growth inside the hotel fence west of x 528 and along it
  ...Array.from({ length: 30 }, (_, i) => { const x = 501 + i * .9, z = fz(x) - 1.6 - h1(i + 2) * 3.5; return ['bush', +x.toFixed(2), +z.toFixed(2), +(.8 + h1(i) * .7).toFixed(2), undefined, undefined, tone(i + 70)]; }),
];
export default () => ({
  outlines: [[280, 632.1, -463.1, 630.3, -445.1, 611.7, -446.9, 603, -447.3, 558.8, -451.3, 559.1, -454.1, 559.8, -461.5, 560, -463.2, 603, -458.9, 602.6, -455.1, 613.3, -454, 614.4, -464.8]], // without the map's wing: the drawn one is in the footprints
  ownhouses: [280, 396, ...HUTS],
  footprints: [
    [550.4, -456.4, 553.4, -456.2, 553.6, -453, 550.6, -453.2], [539.6, -451.4, 539.6, -450.05, 556, -447.2, 556, -448.6], // the stair tower and the long low wing by house 396
    [594.5, -446.9, 605.5, -446.9, 605.5, -435.6, 594.5, -435.6], // the glazed wing of the hotel
    [626.4, -431.6, 631, -431.6, 631, -427, 626.4, -427], // the kiosk
    [642, -404.5, 648, -404.5, 648, -398.5, 642, -398.5], [645, -420.5, 653, -420.5, 653, -404.5, 645, -404.5], // the brick restaurant
  ],
  turns: [[494, -470, 660, -380]],
  nodice: [[495, -470, 660, -380]],
  clear: [[495, -411.8, 2], [502.3, -413.5, 1.8], [602.5, -423, 5], [606.5, -416, 3], [620, -410, 9], [632, -412, 10], [648, -410, 9], [600, -432, 4], [628.7, -429.3, 3.5]],
  // the south leg of the corner: narrower than the map, between the gate of no. 65 and the wooden pole
  partroads: [[15, [602.5, -413.5, 599.8, -405, 599.6, -396.3], 4.4]],
  roads: [[89, 602.5, -413.5, 6.2, 590, -415.5, 6.2, 570, -417.5, 6.2, 550, -419.4, 6.2, 530, -421.4, 6.2, 510, -423.4, 6.2, 499.7, -424.4, 6.2, 494.9, -424.8, 6.2, 489.4, -425.3, 6.2]],
  walks: [[2.2, ...[496, 515, 535, 551, 556, 575, 596].flatMap(x => [x, +(fz(x) + 1.1).toFixed(2)])], [1.6, 607.2, -425.4, 614, -424.6, 626, -425.6, 640, -424.5]],
  bays: [[507, +(centre(507) + 3.1).toFixed(2), 584, +(centre(584) + 3.1).toFixed(2), 584, +(centre(584) + 9.3).toFixed(2), 507, +(centre(507) + 9.3).toFixed(2)], [551.4, +(fz(551.4) + 1.2).toFixed(2), 554.2, +(fz(554.2) + 1.2).toFixed(2), 554.2, -434, 578, -432, 578, -428, 560, -428.5, 551.4, -434]],
  plaza: [[596, -417.2, 606.3, -416.4, 606.3, -426, 606, -435.6, 600, -435.6, 599.6, -428]],
  area: [[503, -431, 600, -421.5, 600, -404, 503, -413]],
  cars: [...[512.5, 515.6, 537.5, 540.6, 547.8, 551.8, 556.7, 561.4, 566.5, 569.8, 574.4, 579.6].map(x => [x, +(centre(x) + 6).toFixed(2), 174, 1]), [556, -420.9, 264, 0], [575.5, -418.8, 84, 0], [587.5, -417.6, 264, 0]],
  carmix: [...[[512.5, 1, '#eeeeeb'], [515.6, 1, '#7a1518'], [537.5, 0, '#eeeeeb'], [540.6, 0, '#eeeeeb'], [547.8, 0, '#eeeeeb'], [551.8, 6, '#b3221f'], [556.7, 1, '#1c1e21'], [561.4, 1, '#15171a'], [566.5, 5, '#eeeeeb'], [569.8, 0, '#15171a'], [574.4, 5, '#b4b8bb'], [579.6, 5, '#1b2a46']].map(([x, m, c]) => [x, +(centre(x) + 6).toFixed(2), m, c]), [556, -420.9, 4, '#eeeeeb'], [575.5, -418.8, 5, '#6e6440'], [587.5, -417.6, 0, '#8d99a6']],
  plants: PLANTS,

  build: ({ T, scene, own, map, put, box, tint, quad, canvas, tex, addObstacle, height, photo }) => {
    const rot = (a, b) => Math.atan2(a[1] - b[1], b[0] - a[0]), len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const rod = (a, b, y0, y1, t, c, g = height((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)) => put(tint(box(len(a, b), y1 - y0, t, 0, (y1 - y0) / 2, 0), c), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, rot(a, b), g + y0);
    const post = (x, z, y0, y1, w, c, g = height(x, z)) => put(tint(box(w, y1 - y0, w, 0, (y1 - y0) / 2, 0), c), x, z, 0, g + y0);
    const block = (x, z, y0, w, h, d, c, a = 0, g = height(x, z)) => put(tint(box(w, h, d, 0, h / 2, 0), c), x, z, a, g + y0);
    const face = (pts, c) => put(quad(pts, c), 0, 0, 0, 0);
    const solid = (a, b, r = .25, k = 'fence') => { for (let t = 0, n = Math.ceil(len(a, b) / .5); t <= n; t++) addObstacle(...lerp(a, b, t / n), r, k); };
    const sheet = (x, z, y, w, h, deg, map_, alpha) => { const M = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: map_, roughness: .75, alphaTest: alpha, side: alpha > .2 ? T.DoubleSide : T.FrontSide })); M.position.set(x, height(x, z) + y, z); M.rotation.y = Math.PI - deg * Math.PI / 180; own.add(M); };
    // a painted board: centre, height of its middle, size, compass bearing its face looks at
    const board = (x, z, y, w, h, deg, draw, px = 160) => { const [c, g] = canvas(Math.round(w * px), Math.round(h * px)); draw(g, c.width, c.height); sheet(x, z, y, w, h, deg, tex(c), .05); };
    const words = (bg, fg, lines, size = .5) => (g, W, H) => { if (bg) { g.fillStyle = bg; g.fillRect(0, 0, W, H); } g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; const n = lines.length; lines.forEach((s, i) => { let f = H / n * (size * 1.6); g.font = `700 ${f}px Arial`; const m = g.measureText(s).width; if (m > W * .94) g.font = `700 ${f * W * .94 / m}px Arial`; g.fillText(s, W / 2, H * (i + .5) / n); }); };
    const BRICK = '#d8d5cb', JOINT = '#aaa79e';
    // a course of white brick a -> b up to y1, its joints drawn
    const brick = (a, b, y1, t = .22, y0 = -.15) => { rod(a, b, y0, y1, t, BRICK); for (let y = .08; y < y1 - .03; y += .09) rod(a, b, y, y + .012, t + .006, JOINT); };
    // ================= the hotel's fence: a low brick base, pillars, arched panels of white wire mesh
    const mesh = (() => { const [c, g] = canvas(256, 128); g.strokeStyle = '#e6e6e0'; g.lineWidth = 4; for (let x = 2; x <= 256; x += 14) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 128); g.stroke(); } g.lineWidth = 3; for (let y = 4; y <= 128; y += 14) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); } const t = tex(c); t.anisotropy = 4; return t; })();
    const panel = (xa, xb) => { const a = [xa, fz(xa)], b = [xb, fz(xb)], m = lerp(a, b, .5), W = len(a, b) - .08; sheet(...m, .9, W, .85, 180 + Math.atan(.0985) * 57.3, mesh, .4);
      let q = null; for (let i = 0; i <= 8; i++) { const t = i / 8, p = lerp(a, b, t), y = 1.34 + .22 * Math.sin(Math.PI * t), g = height(...p); if (q) face([[q[0], q[1], q[2]], [p[0], g + y, p[1]], [p[0], g + y + .05, p[1]], [q[0], q[1] + .05, q[2]]], '#e4e4de'); q = [p[0], g + y, p[1]]; }
      for (const t of [0, 1]) post(...lerp(a, b, t), .45, 1.45, .06, '#e4e4de'); };
    const PILLARS = [501, 509, 517, 525.15, 533.2, 541.5, 551.35, 554.2, 562.4, 569.8, 577.9, 585.5, 593.5];
    for (const x of PILLARS) { brick([x - .22, fz(x)], [x + .22, fz(x)], 1.55, .42); block(x, fz(x), 1.55, .52, .09, .52, '#bdbab0'); addObstacle(x, fz(x), .3, 'wall'); }
    for (let i = 1; i < PILLARS.length; i++) { const x0 = PILLARS[i - 1] + .22, x1 = PILLARS[i] - .22; if (x1 < 553 && x0 > 551) continue; // the drive between the two P pillars
      brick([x0, fz(x0)], [x1, fz(x1)], .46); rod([x0, fz(x0)], [x1, fz(x1)], .46, .52, .3, '#8e8c84'); solid([x0, fz(x0)], [x1, fz(x1)], .2);
      const spans = i === 4 ? [[525.4, 525.5]] /* broken panel, then the blue frame */ : (() => { const n = Math.max(1, Math.round((x1 - x0) / 2.8)); return Array.from({ length: n }, (_, k) => [x0 + (x1 - x0) * k / n, x0 + (x1 - x0) * (k + 1) / n]); })(); for (const [p, q] of spans) if (q - p > .5) panel(p, q); }
    { // the broken panel hanging into the garden and the blue steel frame that stands for two panels
      for (const [p, q] of [[525.6, 526.7], [527.6, 526.8]]) face([[p, height(p, fz(p)) + 1.3, fz(p) - .1], [q, height(q, fz(q)) + .55, fz(q) - .5], [q, height(q, fz(q)) + .62, fz(q) - .5], [p, height(p, fz(p)) + 1.37, fz(p) - .1]], '#e0e0da');
      const a = [527.8, fz(527.8)], b = [532.9, fz(532.9)], BL = '#7f9fc4'; for (const y of [.55, 1.7]) rod(a, b, y, y + .09, .08, BL); for (let t = 0; t <= 1.001; t += .2) post(...lerp(a, b, t), .5, 1.8, .08, BL);
      for (const [t0, t1] of [[0, .09], [.3, .41], [.91, 1]]) rod(lerp(a, b, t0), lerp(a, b, t1), .6, 1.7, .05, '#93b0d2'); for (let t = .11; t < .9; t += .03) if (t < .3 || t > .42) post(...lerp(a, b, t), .6, 1.7, .02, '#8a9096'); }
    // the white corner wall with its painted slant and the gym's banner on the first panels; the street plates
    { const a = [496.2, -430.1], b = [499.8, fz(499.8)]; brick(a, b, 1.9, .25); face([[a[0], height(...a) + 1.9, a[1] + .13], [a[0] + 1.7, height(...a) + 2.75, a[1] + .14], [b[0], height(...b) + 2.1, b[1] + .13], [b[0], height(...b) + 1.9, b[1] + .13]], BRICK); solid(a, b);
      board(498, -429.65, 1.2, 3, 1.3, 185, words('#e4e2da', '#5a6470', ['Dunakavics', 'étterem · bowling'], .45), 110); }
    board(502.6, fz(502.6) + .17, 1.02, 3.4, .95, 185, (g, W, H) => { g.fillStyle = '#d8702c'; g.fillRect(0, 0, W, H); g.fillStyle = '#f4f2ec'; g.fillRect(W * .03, 0, W * .94, H); g.fillStyle = '#1b1b1d'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${H * .36}px Arial`; g.fillText('LIDO FITNESS & GYM', W / 2, H * .25, W * .9); g.font = `700 ${H * .15}px Arial`; g.fillText('CSALÁDIAS EDZŐTEREM A RÓMAI PARTON', W / 2, H * .55, W * .9); g.fillText('NÁNÁSI ÚT 67. · WWW.LIDOFITNESS.HU', W / 2, H * .85, W * .9); }, 160);
    for (const x of [500.3, 505.4]) board(x, fz(x) + .19, 1.22, .8, .24, 185, words('#f1f0ea', '#1c1c1e', ['Monostori út'], .6), 260);
    // parking signs at the drive
    for (const x of [551.35, 554.2]) board(x, fz(x) + .24, 1.15, .42, .6, 180, (g, W, H) => { g.fillStyle = '#1d4f9e'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${H * .6}px Arial`; g.fillText('P', W / 2, H * .38); g.fillRect(W * .15, H * .74, W * .7, H * .05); g.fillRect(W * .25, H * .86, W * .5, H * .05); }, 200);
    { const x = 551.6, z = fz(x) - .5; post(x, z, 0, 3.6, .09, '#7d8286'); board(x, z + .06, 4.1, .85, 1.15, 180, (g, W, H) => { g.fillStyle = '#1d4f9e'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${H * .5}px Arial`; g.fillText('P', W / 2, H * .32); g.fillRect(W * .2, H * .6, W * .6, H * .04); g.beginPath(); g.moveTo(W * .2, H * .82); g.lineTo(W * .42, H * .72); g.lineTo(W * .42, H * .78); g.lineTo(W * .8, H * .78); g.lineTo(W * .8, H * .86); g.lineTo(W * .42, H * .86); g.lineTo(W * .42, H * .92); g.fill(); }, 160); block(x, z, 3.5, .84, 1.2, .06, '#d8dadc'); addObstacle(x, z, .15, 'post'); }

    // ================= the hotel: white render, four floors, a column of paired shuttered windows, then two columns of round windows
    const G = height(580, -450), WALL = '#e3e1da', GLASS = '#2e3940', FRAME = '#c9c8c2';
    const prism = (pts, y0, y1, c, g = G) => { for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; face([[a[0], g + y0, a[1]], [b[0], g + y0, b[1]], [b[0], g + y1, b[1]], [a[0], g + y1, a[1]]], c); } };
    const roof = (pts, y, c, g = G) => { const v = pts.map(p => new T.Vector2(p[0], p[1])); for (const [a, b, d] of T.ShapeUtils.triangulateShape(v, [])) face([[pts[a][0], g + y, pts[a][1]], [pts[b][0], g + y, pts[b][1]], [pts[d][0], g + y, pts[d][1]], [pts[d][0], g + y, pts[d][1]]], c); };
    // on the face a -> b (walked so that the outside is to the right of the wall seen from above): a thing t metres along, standing out o
    const onWall = (a, b, t, o) => { const L = len(a, b), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L; return [a[0] + ux * t - uz * o, a[1] + uz * t + ux * o]; };
    const pane = (a, b, t, o, w, y0, y1, c, d = .05, g = G) => rod(onWall(a, b, t - w / 2, o), onWall(a, b, t + w / 2, o), y0, y1, d, c, g);
    const porthole = (a, b, t, y, r) => { const [x, z] = onWall(a, b, t, .04), turn = rot(a, b); put(tint(new T.CylinderGeometry(r + .07, r + .07, .06, 16).rotateX(Math.PI / 2).toNonIndexed(), FRAME), x, z, turn, G + y); const [X, Z] = onWall(a, b, t, .07); put(tint(new T.CylinderGeometry(r - .05, r - .05, .06, 16).rotateX(Math.PI / 2).toNonIndexed(), GLASS), X, Z, turn, G + y); };
    const facade = (a, b) => { const L = len(a, b), n = Math.floor(L / 4.4), pad = (L - n * 4.4) / 2; for (let i = 0; i < n; i++) { const s = pad + i * 4.4;
        for (let f = 0; f < 4; f++) { const y = .75 + f * 2.85;
          for (const d of [.55, 1.45]) { pane(a, b, s + d, .03, .74, y, y + 1.85, FRAME); pane(a, b, s + d, .06, .6, y + .07, y + 1.78, GLASS); }
          if (f) for (let k = y + .15; k < y + .95; k += .11) pane(a, b, s + 1.45, .1, .62, k, k + .04, '#8e908c');
          porthole(a, b, s + 2.6, y + 1.15, .43); porthole(a, b, s + 3.65, y + 1.15, .43); } } };
    { const MAIN = [[558.8, -451.3], [611.7, -446.9], [630.3, -445.1], [632.1, -463.1], [614.4, -464.8], [613.3, -454], [602.6, -455.1], [603, -458.9], [560, -463.2]];
      prism(MAIN, -.4, 12.1, WALL); roof(MAIN, 12.1, '#77756e'); for (let i = 0; i < MAIN.length; i++) { const a = MAIN[i], b = MAIN[(i + 1) % MAIN.length]; rod(a, b, 11.75, 12.25, .5, '#cfcdc6', G); }
      facade([558.8, -451.3], [611.7, -446.9]); facade([560, -463.2], [558.8, -451.3]); facade([611.7, -446.9], [630.3, -445.1]);
      // the stair tower west of it: a narrow white slab, three landings with parapets and the flights between them
      const g = G; prism([[550.4, -456.4], [553.4, -456.2], [553.6, -453], [550.6, -453.2]], -.4, 17, WALL); roof([[550.4, -456.4], [553.4, -456.2], [553.6, -453], [550.6, -453.2]], 17, '#8a887f');
      for (let y = 3.6; y < 13; y += 2.85) { rod([553.3, -452.5], [559, -452.1], y - .28, y, 2.4, '#d9d7d0', g); rod([553.4, -451.3], [559, -450.9], y, y + .95, .14, WALL, g);
        face([[553.5, g + y - 2.85, -450.9], [557.4, g + y - .28, -450.6], [557.4, g + y + .5, -450.6], [553.5, g + y - 2.07, -450.9]], '#dedcd5'); }
      rod([553.5, -452.6], [553.6, -452.6], -.3, 12, .2, '#bcbab2', g); }
    // the one-storey white pavilion west of the tower: cornice, gable over the glazed door, windows
    { const P = map.b[396].poly, g = height(549, -450); prism(P, -.3, 4.1, WALL, g); roof(P, 4.1, '#6f6e68', g); for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; rod(a, b, 3.75, 4.15, .42, '#d4d2cb', g); }
      // south front, between the corners of the outline
      const a = [539.6, -450.75], b = [556, -447.9]; prism([[539.6, -451.4], [a[0], a[1] + .7], [b[0], b[1] + .7], [556, -448.6]], -.3, 4.0, WALL, g); roof([[539.6, -451.4], [a[0], a[1] + .7], [b[0], b[1] + .7], [556, -448.6]], 4, '#6f6e68', g);
      const s = [a[0], a[1] + .72], e = [b[0], b[1] + .72];
      face([...[[5, 4.1], [8.4, 5.3], [8.4, 5.3], [11.8, 4.1]].map(([t, y]) => { const [x, z] = onWall(s, e, t, .02); return [x, g + y, z]; })], WALL);
      for (const [t0, y0, t1, y1] of [[5, 4.05, 8.4, 5.3], [8.4, 5.3, 11.8, 4.05]]) { const p = onWall(s, e, t0, .08), q = onWall(s, e, t1, .08); face([[p[0], g + y0, p[1]], [q[0], g + y1, q[1]], [q[0], g + y1 + .16, q[1]], [p[0], g + y0 + .16, p[1]]], '#c4c2bb'); }
      for (const [t, w, y0, y1] of [[2.4, 2.6, .9, 2.8], [7, 1.1, .1, 3], [8.4, 1.3, .1, 3], [9.8, 1.1, .1, 3], [14, 2.4, .9, 2.8]]) { pane(s, e, t, .02, w + .16, y0 - .06, y1 + .08, FRAME, .05, g); pane(s, e, t, .05, w, y0, y1, GLASS, .05, g); for (let k = -w / 2 + .5; k < w / 2 - .2; k += .55) pane(s, e, t + k, .09, .06, y0, y1, FRAME, .04, g); pane(s, e, t, .09, w, y1 - .75, y1 - .68, FRAME, .04, g); } }
    // the glazed wing east of the yard: white brick base, big panes between white mullions, the dark timber fascia
    { const P = [[594.5, -446.9], [605.5, -446.9], [605.5, -435.6], [594.5, -435.6]], g = height(600, -438);
      prism(P, -.3, .8, BRICK, g); prism(P, .8, 3.05, GLASS, g); prism(P, 3.05, 3.55, '#d8d6cf', g); roof(P, 3.95, '#4a443e', g);
      for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4], L = len(a, b), n = Math.round(L / 1.7); for (let k = 0; k <= n; k++) { const [x, z] = lerp(a, b, k / n); post(x, z, .8, 3.1, k % 2 ? .08 : .22, '#d8d6cf', g); } rod(a, b, 2.2, 2.28, .1, '#d8d6cf', g); rod(a, b, 3.5, 4.05, 1.1, '#5a4a3c', g); rod(a, b, 3.55, 3.62, 1.16, '#7a4a34', g); }
      // the glazed entrance behind the porch
      const s = [600.3, -435.55], e = [606.6, -435.55]; rod(s, e, -.2, 3.9, .1, '#c9c7c0', g); for (const t of [.6, 1.75, 2.9, 4.05, 5.2]) pane(s, e, t, .09, 1, .1, 2.6, GLASS, .05, g); for (const t of [.6, 1.75, 2.9, 4.05, 5.2]) pane(s, e, t, .09, 1, 2.75, 3.55, GLASS, .05, g); solid(s, e, .25, 'wall'); }
    // the porch: two square white pillars, the flat roof with its rusty boarded front
    { const g = height(603, -429); for (const x of [600.4, 605.6]) { post(x, -428.1, 0, .4, .62, '#c6c3b8', g); post(x, -428.1, .4, 4.4, .42, '#d9d6cc', g); addObstacle(x, -428.1, .35, 'post'); }
      block(602.2, -431.7, 4.4, 7.4, .28, 8.4, '#6a625a', 0, g); block(602.2, -427.6, 4.62, 7.5, 1.2, .14, '#5b4a40', 0, g); for (let x = 598.6; x <= 606; x += 1.22) block(x, -427.5, 4.55, .09, 1.35, .09, '#8a3a2c', 0, g); for (const y of [4.62, 5.78]) block(602.2, -427.5, y, 7.55, .09, .1, '#8a3a2c', 0, g); }
    // the forecourt's curved brick kerbs, the three flag poles
    for (const [pts, h] of [[[[596, -420], [596.6, -423], [598.4, -425.4], [599.2, -428]], .5], [[[606.4, -419.2], [606.2, -423], [606.5, -428], [607, -433]], .55]]) for (let i = 1; i < pts.length; i++) { brick(pts[i - 1], pts[i], h, .35); solid(pts[i - 1], pts[i], .2, 'wall'); }
    for (const [x, z] of [[606.9, -421], [607.2, -423.6], [607.6, -426.2]]) { post(x, z, 0, 9, .09, '#c6c8c8'); addObstacle(x, z, .12, 'post'); }

    // ================= the camping bungalows: white brick, a gable to the north and south, grey corrugated roof with dark barge boards, a shuttered window in the gable
    for (const id of HUTS) { const p = map.b[id].poly, xs = p.map(q => q[0]), zs = p.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), m = (x0 + x1) / 2, g = height(m, (z0 + z1) / 2), WW = '#dddbd2';
      const P = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]; prism(P, -.3, .25, '#8f8d86', g); prism(P, .25, 2.3, WW, g);
      for (let y = .5; y < 2.3; y += .25) for (const [a, b] of [[[x0, z0 - .006], [x1, z0 - .006]], [[x0 - .006, z0], [x0 - .006, z1]], [[x1 + .006, z0], [x1 + .006, z1]]]) rod(a, b, y, y + .012, .006, '#b9b7ae', g);
      for (const z of [z0, z1]) face([[x0, g + 2.3, z], [m, g + 3.35, z], [m, g + 3.35, z], [x1, g + 2.3, z]], WW);
      for (const [a, b] of [[x0 - .25, m], [x1 + .25, m]]) { face([[a, g + 2.22, z0 - .35], [b, g + 3.45, z0 - .35], [b, g + 3.45, z1 + .35], [a, g + 2.22, z1 + .35]], '#8b8e92'); for (const z of [z0 - .36, z1 + .36]) face([[a, g + 2.1, z], [b, g + 3.33, z], [b, g + 3.5, z], [a, g + 2.27, z]], '#3b2e28');
        for (let z = z0 - .2; z < z1 + .3; z += .28) face([[a, g + 2.235, z], [b, g + 3.465, z], [b, g + 3.465, z + .06], [a, g + 2.235, z + .06]], '#74777c'); }
      const s = [x1, z0], e = [x0, z0], w = (x1 - x0) / 2; rod([m - .62, z0 - .03], [m + .62, z0 - .03], .85, 2.15, .05, '#2b3a30', g); rod([m - .5, z0 - .06], [m + .5, z0 - .06], .95, 2.05, .04, '#1d2224', g); for (const d of [-.17, .17]) rod([m + d - .02, z0 - .09], [m + d + .02, z0 - .09], .95, 2.05, .03, '#3f5a48', g); }
    // the green screen before them, then the plain wire netting on dark posts
    { const line = x => centre(x) + 11.6, scr = [[501, -412.2], [509, line(509)], [517, line(517)], [526, line(526)], [537, line(537)]];
      for (let i = 1; i < scr.length; i++) { const a = scr[i - 1], b = scr[i]; rod(a, b, .12, 1.75, .03, '#2f7a50'); for (const y of [.5, 1.1]) rod(a, b, y, y + .02, .04, '#286a45'); for (let t = 0; t <= 1.001; t += 2.4 / len(a, b)) post(...lerp(a, b, Math.min(1, t)), 0, 1.85, .08, '#23282a'); solid(a, b, .2); }
      const [c, g] = canvas(256, 128); g.strokeStyle = '#6a7270'; g.lineWidth = 1; for (let x = 0; x <= 256; x += 20) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 128); g.stroke(); } for (let y = 1; y <= 128; y += 20) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); } const net = tex(c);
      for (let x = 537; x < 588; x += 2.6) { const a = [x, line(x)], b = [x + 2.6, line(x + 2.6)]; post(...a, 0, 1.8, .07, '#2a3030'); sheet(...lerp(a, b, .5), .95, len(a, b), 1.6, 5.6, net, .4); solid(a, b, .2); } }
    // by the corner: the painted cabinet and the yellow bowling pin on its brick column
    { const x = 502.3, z = -413.5; block(x, z, 0, 2.3, 1.15, .6, '#d6d4cc', .1); for (const [dx, y, w, c] of [[-.7, .25, .5, '#8a5a9a'], [0, .45, .6, '#3f8a5a'], [.6, .2, .45, '#b04a40']]) block(x + dx, z - .33, y, w, .3, .02, c, .1); addObstacle(x - .6, z, .5, 'wall'); addObstacle(x + .6, z, .5, 'wall');
      const X = 494.8, Z = -411.8, g = height(X, Z); put(tint(new T.CylinderGeometry(.27, .27, 1.2, 12).translate(0, .6, 0).toNonIndexed(), '#a5512f'), X, Z, 0, g);
      put(tint(new T.LatheGeometry([[0, 0], [.27, 0], [.45, .35], [.48, .7], [.36, 1.1], [.18, 1.45], [.17, 1.65], [.24, 1.9], [.2, 2.12], [0, 2.2]].map(p => new T.Vector2(...p)), 14).toNonIndexed(), '#e8c21e'), X, Z, 0, g + 1.2);
      // the arrow to the Dunakavics hanging on the pin, facing the crossing
      const h = 303 * Math.PI / 180, [c, q] = canvas(256, 128); q.fillStyle = '#35b4c4'; q.fillRect(0, 0, 256, 128); q.fillStyle = '#111'; q.beginPath(); q.moveTo(14, 64); q.lineTo(48, 36); q.lineTo(48, 54); q.lineTo(90, 54); q.lineTo(90, 74); q.lineTo(48, 74); q.lineTo(48, 92); q.fill(); q.fillStyle = '#eef0ee'; q.beginPath(); q.ellipse(170, 64, 74, 52, 0, 0, 7); q.fill(); q.fillStyle = '#4a2a3a'; q.textAlign = 'center'; q.font = 'italic 700 26px serif'; q.fillText('Dunakavics', 170, 62, 136); q.font = '700 17px Arial'; q.fillText('· KLUB ·', 170, 82); q.font = '600 12px Arial'; q.fillText('ÉTTEREM · BOWLING', 170, 100, 120);
      sheet(X + Math.sin(h) * .52, Z - Math.cos(h) * .52, 2.1, .9, .45, 303, tex(c), .03); addObstacle(X, Z, .45, 'post'); }
    // ================= poles, bins, bollards
    const pole = (x, z, h, c = '#a9a69c') => { const g = height(x, z); put(tint(new T.CylinderGeometry(.11, .17, h, 8).translate(0, h / 2, 0).toNonIndexed(), c), x, z, 0, g); addObstacle(x, z, .18, 'post'); };
    pole(506.8, -418.8, 8.5); block(507.4, -419.3, 8.2, 1.3, .14, .22, '#6a6e72', .7);
    pole(542.8, -410.2, 8.5); pole(578.3, -411.5, 8.2);
    // south of the corner, on the lane: the wooden pole by the green fence, the black bar gate of Monostori út 65 and the white gatehouse cabin behind it
    pole(602.4, -405, 8, '#7a6a54');
    { const a = [594.3, -399.6], b = [597.4, -399.6], K = '#1d1f21'; for (const y of [.2, 1.55]) rod(a, b, y, y + .06, .05, K); for (let t = 0; t <= 1.001; t += 1 / 20) post(...lerp(a, b, t), .2, 1.65, t < .01 || t > .99 || Math.abs(t - .5) < .03 ? .08 : .025, K); solid(a, b, .2);
      const x = 592.8, z = -397.6, g = height(x, z); block(x, z, 0, 2.2, 2.5, 2, '#d9dad6', 0, g); block(x, z, 2.5, 2.4, .12, 2.2, '#8b8d8a', 0, g); for (const dx of [-.55, .55]) { block(x + dx, z - 1.02, 1.1, .8, 1, .04, '#3a454a', 0, g); } addObstacle(x, z, 1.3, 'wall'); }
    // the yellow board on two posts in the trees of the south side (its text not legible in any photo: a plain yellow sheet with its two dark bands)
    for (const z of [-410, -409.2]) { post(587, z, 0, 2.1, .05, '#3c4a3c'); addObstacle(587, z, .1, 'post'); }
    board(587.05, -409.6, 1.75, 1, .65, 90, (g, W, H) => { g.fillStyle = '#d8b81c'; g.fillRect(0, 0, W, H); g.fillStyle = '#4a4420'; g.fillRect(W * .06, H * .14, W * .88, H * .1); g.fillRect(W * .06, H * .6, W * .88, H * .22); });
    board(578.1, -411.9, 2.3, .6, .6, 310, (g, W) => { g.fillStyle = '#c0262b'; g.beginPath(); g.arc(W / 2, W / 2, W / 2, 0, 7); g.fill(); g.fillStyle = '#1d4f9e'; g.beginPath(); g.arc(W / 2, W / 2, W * .39, 0, 7); g.fill(); g.strokeStyle = '#c0262b'; g.lineWidth = W * .09; for (const s of [1, -1]) { g.beginPath(); g.moveTo(W / 2 - W * .28, W / 2 - s * W * .28); g.lineTo(W / 2 + W * .28, W / 2 + s * W * .28); g.stroke(); } }, 200);
    for (const [x, z] of [[499.7, -429.1], [496.2, -419.6]]) { put(tint(new T.CylinderGeometry(.24, .19, .75, 10).translate(0, .8, 0).toNonIndexed(), '#4f9a3c'), x, z, 0, height(x, z)); post(x, z, 0, .45, .07, '#5a5c58'); addObstacle(x, z, .28, 'bin'); }
    for (const x of [588, 590.5, 593, 595.5]) { const z = centre(x) + 3.45; put(tint(new T.CylinderGeometry(.05, .06, .9, 8).translate(0, .45, 0).toNonIndexed(), '#1f5138'), x, z, 0, height(x, z)); put(tint(new T.SphereGeometry(.08, 8, 6).translate(0, .94, 0).toNonIndexed(), '#1f5138'), x, z, 0, height(x, z)); addObstacle(x, z, .1, 'post'); }

    // ================= the Dunakavics car park: rolled gravel, the concrete block with the two banners, the barrier, the big board
    { const M = new T.MeshStandardMaterial({ map: photo.pebble, color: new T.Color(1, .95, .85), roughness: 1, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), V = [], U = [], I = [], x0 = 607.2, x1 = 645, z0 = -421, z1 = -399, nx = 26, nz = 15;
      for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = x0 + (x1 - x0) * i / nx, z = z0 + (z1 - z0) * j / nz; V.push(x, .009, z); U.push(x / 2, z / 2); }
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const q = j * (nx + 1) + i; I.push(q, q + nx + 1, q + 1, q + 1, q + nx + 1, q + nx + 2); }
      const Q = new T.BufferGeometry(); Q.setAttribute('position', new T.Float32BufferAttribute(V, 3)); Q.setAttribute('normal', new T.Float32BufferAttribute(V.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); Q.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); Q.setIndex(I); const m = new T.Mesh(Q, M); m.receiveShadow = true; scene.add(m); }
    block(607.9, -418, 0, .9, 2.4, 1.2, '#b9b7b0'); block(607.9, -418, 2.4, .7, .5, .7, '#a7a59e'); addObstacle(607.9, -418, .7, 'wall');
    board(607.4, -418, 1.75, 1.7, 2.1, 270, words('#ece9e2', '#3a3c46', ['RENDEZVÉNY', 'Dunakavics', '· KLUB ·', 'ÉTTEREM · BOWLING'], .5), 110);
    board(607.42, -415.3, 1.55, 2.7, 1.25, 270, words('#ece9e2', '#6a3a3a', ['Dunakavics parkoló', 'NYITVA:', 'péntek–szombat–vasárnap'], .42), 100);
    { block(607.7, -414, 0, .35, 1.15, .35, '#8d9296'); const a = [607.7, -413.8], b = [607.7, -408.2]; rod(a, b, .92, 1.02, .08, '#e8e6e0'); for (let t = .05; t < 1; t += .16) rod(lerp(a, b, t), lerp(a, b, t + .07), .915, 1.025, .09, '#b8322a'); solid(a, b, .15, 'fence'); addObstacle(607.7, -414, .25, 'wall'); }
    for (const z of [-409.4, -406.6]) { post(605, z, 0, 2.6, .1, '#4a4c4e'); addObstacle(605, z, .12, 'post'); } board(604.9, -408, 3.2, 3.6, 1.8, 270, (g, W, H) => { g.fillStyle = '#eceae4'; g.fillRect(0, 0, W, H); g.fillStyle = '#2a356a'; g.textAlign = 'center'; g.font = `700 ${H * .17}px Arial`; g.fillText('Dunakavics étterem és', W / 2, H * .22, W * .95); g.fillText('rendezvényterem', W / 2, H * .42, W * .95); g.strokeStyle = '#6a7090'; g.lineWidth = H * .015; g.beginPath(); g.arc(W * .24, H * .72, H * .2, 0, 7); g.stroke(); g.font = `italic 700 ${H * .12}px Arial`; g.fillText('Dunakavics', W * .24, H * .72); g.fillStyle = '#8a8c92'; for (let i = 0; i < 4; i++) g.fillRect(W * .46, H * (.56 + i * .09), W * .46, H * .035); }, 90);
    // the green bar fence that runs on along the east side of the lane to the south
    { const a = [604.6, -406], b = [603.4, -392]; for (const y of [.25, 1.4]) rod(a, b, y, y + .05, .05, '#2f5c46'); for (let t = 0; t <= 1.001; t += .011) post(...lerp(a, b, Math.min(1, t)), .08, 1.6, .03, '#2f5c46'); solid(a, b, .2); }

    // ================= the kiosk with the mossy hip roof and the brown lattice along the path
    const hip = (x0, x1, z0, z1, h0, h1, c, g) => { const ax = x1 - x0 > z1 - z0, d = Math.min(x1 - x0, z1 - z0) / 2, A = [x0, g + h0, z0], B = [x1, g + h0, z0], C = [x1, g + h0, z1], D = [x0, g + h0, z1], E = ax ? [x0 + d, g + h1, (z0 + z1) / 2] : [(x0 + x1) / 2, g + h1, z0 + d], F = ax ? [x1 - d, g + h1, (z0 + z1) / 2] : [(x0 + x1) / 2, g + h1, z1 - d];
      if (ax) { face([A, B, F, E], c); face([D, E, F, C], c); face([A, E, E, D], c); face([B, C, F, F], c); } else { face([A, E, F, D], c); face([B, C, F, E], c); face([A, B, E, E], c); face([D, F, F, C], c); } };
    { const g = height(628.7, -429.3), P = [[626.4, -431.6], [631, -431.6], [631, -427], [626.4, -427]]; prism(P, -.3, 1.05, '#d9d8d0', g); for (let y = .3; y < 1.05; y += .25) for (let i = 0; i < 4; i++) rod(P[i], P[(i + 1) % 4], y, y + .015, .012, '#a9a79e', g); prism(P, 1.05, 2.3, '#7a3e30', g); for (let i = 0; i < 4; i++) rod(P[i], P[(i + 1) % 4], 2.3, 2.42, .3, '#4a2a22', g); hip(625.8, 631.6, -432.2, -426.4, 2.4, 3.5, '#8a7c3e', g); }
    { const L = [[611, -422.6], [620, -421.6], [630, -421.2], [642, -420.8]]; for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], n = Math.round(len(a, b) / .35); for (let k = 0; k < n; k++) for (const d of [1, -1]) { const p = lerp(a, b, (k + .5 - .5 * d) / n), q = lerp(a, b, (k + .5 + .5 * d) / n), ga = height(...p), gb = height(...q); face([[p[0], ga + .05, p[1]], [q[0], gb + .75, q[1]], [q[0], gb + .81, q[1]], [p[0], ga + .11, p[1]]], '#8a6a44'); } rod(a, b, .76, .82, .05, '#8a6a44'); solid(a, b, .15); } }
    for (const x of [610, 614, 618, 622]) { post(x, -423.4, 0, 2.3, .09, '#5a4632'); addObstacle(x, -423.4, .1, 'post'); }

    // ================= the restaurant in red brick: the two-storey tower with its hip roof and white window band, the low wing with the name on it
    { const g = height(646, -404), BK = '#a2543c', TL = '#9a3e30', W = '#e6e3da';
      const P = [[642, -404.5], [648, -404.5], [648, -398.5], [642, -398.5]]; prism(P, -.3, 4.9, BK, g); prism(P, 4.9, 6.9, W, g); for (let i = 0; i < 4; i++) { const a = P[(i + 1) % 4], b = P[i]; for (const t of [.6, 1.65, 2.7, 3.75, 4.8]) pane(a, b, t, .0, .8, 5.25, 6.55, GLASS, .1, g); rod(P[i], P[(i + 1) % 4], 6.9, 7.2, .5, '#6a3228', g); } hip(641, 649, -405.5, -397.5, 7.15, 9.5, TL, g);
      for (const z of [-402.8, -400.2]) { rod([641.95, z - .45], [641.95, z + .45], 1.1, 2.9, .08, W, g); rod([641.9, z - .35], [641.9, z + .35], 1.2, 2.8, .06, GLASS, g); }
      const Q = [[645, -420.5], [653, -420.5], [653, -404.5], [645, -404.5]]; prism(Q, -.3, 3.5, BK, g); hip(644.4, 653.6, -421.1, -404.3, 3.45, 6, TL, g);
      board(644.92, -412.4, 1.9, 13, 1.1, 270, (c, Wd, H) => { const s = 'dunakavics', w = Wd / s.length; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `600 ${H * .72}px Arial`; [...s].forEach((ch, i) => { c.fillStyle = '#e9e6de'; c.fillRect(i * w + w * .12, H * .08, w * .76, H * .84); c.fillStyle = '#8a3a2c'; c.fillText(ch, i * w + w / 2, H * .52); }); }, 90); }
  },
});
