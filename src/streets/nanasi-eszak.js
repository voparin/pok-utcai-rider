// Nánási út from the Monostori út corner to z -575, both sides: the fences and gates one by one, the houses behind them, the plane trees of the west
// verge, the concrete poles, the Római Terrasse drive, the parked cars. Read off the panoramas of photos/cross (2025-09 … 2026-10),
// docs/utcak/nanasi-eszak.md. Fences are good to 1-2 m, houses to 3-4 m and about 1 m in height.
const interp = L => z => { let i = 1; while (i < L.length - 1 && z < L[i][0]) i++; const [a, b] = L[i - 1], [c, d] = L[i]; return b + (d - b) * (z - a) / (c - a); };
const road = interp([[-410.6, 487.7], [-425.3, 489.4], [-459.5, 495.4], [-554, 513.1], [-586.8, 518.8]]); // the middle of the carriageway as mapped
const east = interp([[-430, 496.5], [-440, 498.8], [-450, 502.4], [-470, 504.6], [-490, 508.6], [-510, 512], [-531, 517.4], [-545, 520]]); // the east fences
const west = interp([[-430, 481], [-450, 483], [-470, 485.6], [-491, 489.6], [-510, 494], [-531, 498], [-551, 502.6], [-575, 506]]); // the west ones
const hash = k => Math.abs(Math.sin(k * 12.9898) * 43758.5453) % 1;
const TONE = ['d', 'g', 'd', 'g', 'l', 'd', 'g', 'u', 'd', 'g', 'y', 'b'], tone = k => TONE[hash(k) * 12 | 0], PL = ['g', 'l', 'u', 'g', 'y', 'g', 'u', 'l'];
const tree = (kind, x, z, R, H, B, col) => [kind, +x.toFixed(2), +z.toFixed(2), 1, [R, H, B], undefined, col];
const bush = (x, z, s, col) => ['bush', +x.toFixed(2), +z.toFixed(2), +s.toFixed(2), undefined, undefined, col];
const mass = (ax, az, bx, bz, size, seed, step = 1.6) => { const n = Math.ceil(Math.hypot(bx - ax, bz - az) / step); return Array.from({ length: n + 1 }, (_, i) => bush(ax + (bx - ax) * i / n + hash(seed + i) * .8 - .4, az + (bz - az) * i / n + hash(seed + i + .5) * .8 - .4, size + hash(seed + i * 3) * .8, tone(seed + i * 7))); };
const PLANES = [[495, -499.5], [495.2, -506.8], [496.9, -516], [498.6, -521.5], [499.1, -529.5], [499.4, -534.4], [499.6, -540.5], [501, -546], [504.6, -558.8], [506.3, -566.4], [506.4, -571], [486.6, -459], [489.6, -486.5]];
const PLANTS = [
  ...PLANES.map(([x, z], i) => tree('plane', x, z, i > 10 ? 4.5 : 5.4, 17 + hash(i) * 3, 5, PL[i % 8])),
  // the young planes before the white house, the big dark trees of the plots west of the verge
  tree('broad', 486.8, -474, 2.2, 8.5, 2.8, 'l'), tree('broad', 488, -481, 2, 8, 2.8, 'u'), tree('broad', 478, -458, 4.5, 14, 2, 'd'), tree('broad', 480.5, -446, 4, 13, 1.5, 'd'), tree('broad', 476, -438, 4, 12, 1.5, 'g'), tree('broad', 481, -531, 4, 12, 2, 'y'),
  // the thicket along the west verge between the corner and the white house
  ...mass(481.4, -434, 484.6, -463, 1.5, 11, 1.4), ...mass(488.4, -500, 489, -495, 1.2, 33),
  // the dense shrubs at the north end of the west side
  ...mass(503.2, -556, 505.8, -575, 1.7, 45, 1.3), ...mass(503.8, -543, 504.2, -548, 1.1, 51),
  // east: the wild growth inside the old fence (tree of heaven, ivy), then the trees behind the fences one by one
  ...[[523.3, -563.6], [523.8, -563.2], [523.9, -564], [522.9, -564.1]].map(([x, z]) => tree('broad', x, z, 1, 6.5, 4.6, 'g')),
  ...[[488.3, -474.8], [488.5, -476.8], [488.9, -478.8], [489.4, -485.5]].map(([x, z]) => tree('broad', x, z, 1.3, 4.6, 1.9, 'g')),
  ...mass(498.8, -433, 505.8, -466, 1.4, 61, 1.3), ...mass(502.5, -434, 509, -465, 2.1, 71, 1.8),
  // the thicket behind the iron bars by the pin
  ...mass(497.2, -413.6, 500, -416.5, 1, 111, 1), ...mass(507.2, -466, 509.6, -484, 2, 81, 1.3), ...mass(510.5, -478, 512.5, -486, 2.2, 85),
  tree('broad', 505, -437, 4, 12, 2.5, 'g'), tree('broad', 508.5, -450, 4.5, 14, 3, 'd'), tree('broad', 511, -460, 4, 13, 3, 'g'), tree('broad', 508, -469, 3.8, 11, 2, 'd'), tree('broad', 509.5, -477, 3.5, 12, 2, 'g'), tree('broad', 513, -471, 4, 13, 2.5, 'u'),
  tree('spruce', 512.5, -492, 2.6, 11, 1, 'd'), tree('thuja', 515, -487, 1, 8, .3, 'd'), tree('broad', 514.5, -497.5, 3.6, 11, 2.5, 'y'), tree('broad', 511.8, -483.5, 3, 9, 2, 'b'),
  ...[[514.6, -505], [515.4, -508.2], [515, -511.5], [516.2, -514.6], [516.8, -518]].map(([x, z], i) => tree('thuja', x, z, 1.3, 7.5 + hash(i) * 2, .3, 'd')), tree('broad', 517, -503, 3.5, 12, 3, 'g'), tree('broad', 519, -516, 3.8, 13, 3, 'd'),
  ...Array.from({ length: 9 }, (_, i) => tree(i % 3 ? 'spruce' : 'pine', 520.6 + hash(i) * 2.4, -522.5 - i * 2.7, 2.3, 9.5 + hash(i + 3) * 3, .8, 'd')),
  tree('poplar', 527, -524, 1.6, 17, 1.5, 'g'), tree('poplar', 529, -532, 1.5, 18, 1.5, 'l'),
  tree('spruce', 522.5, -565.5, 2.4, 11, 1.2, 'd'), tree('spruce', 524, -571.5, 2.6, 12, 1.2, 'd'), tree('broad', 520.3, -568, 2.4, 7, 2.2, 'g'), tree('thuja', 521.5, -561.8, .8, 5, .3, 'd'),
  ...[[519, -546], [520.8, -544.5], [519.4, -561.2]].map(([x, z], i) => bush(x, z, 1.1, 'd')),
];
const SHOULDER = [...[-432, -450, -470, -490, -510, -531, -545].flatMap(z => [+(road(z) + 3.6).toFixed(2), z]), ...[-545, -531, -510, -490, -470, -450, -432].flatMap(z => [+(east(z) - 2.1).toFixed(2), z])];
export default () => ({
  outlines: [[402, 456, -452, 469, -452, 469, -443, 456, -443], [405, 460.5, -484, 475.5, -484, 475.5, -472, 460.5, -472]], // the house as drawn: its body for collisions and the small map
  ownhouses: [402, 405],
  // houses the map does not have, and the flat pavilion of the Terrasse
  footprints: [
    [471, -496.5, 480, -496.5, 480, -486.5, 471, -486.5], [476, -520, 486, -520, 486, -498, 476, -498], [483, -541.5, 492, -541.5, 492, -531.5, 483, -531.5], [487, -564, 496, -564, 496, -553, 487, -553], [524, -507.5, 532, -507.5, 532, -497.5, 524, -497.5], [541, -561, 549, -561, 549, -547, 541, -547]],
  turns: [[440, -600, 560, -412]],
  nodice: [[470, -580, 545, -412], [461, 397, 466, 403] /* one tree of the dice on the stream path: adding plants anywhere reshuffles the dice of src/nature.js (tests/part.mjs: the ride to the bank stuck on it) */],
  // the service way of the map along the west side is a strip of bare earth and fallen leaves on the photos, not asphalt
  // the Terrasse drive and its yard: paving. The verges are earth (no walk, no paving): the planes stand in them, the cars park on them
  plaza: [[+(road(-555) + 3.6).toFixed(2), -554.5, +(road(-561) + 3.6).toFixed(2), -561.5, 540, -565, 540, -544, 528, -545, 522, -553.5],
    // the paving under the closed gate at (470; 101), where the drivable way has its break
    [468.3, 97.1, 473, 97.1, 473, 101.1, 468.3, 101.1]],
  bays: [[...[-442, -450, -470, -491, -510, -521].flatMap(z => [+(west(z) + .2).toFixed(2), z]), ...[-521, -510, -491, -470, -450, -442].flatMap(z => [+(west(z) + 5.9).toFixed(2), z])]],
  // the gravel shoulder where the cars stand, east, up to the green screen
  asphalt: [SHOULDER],
  offroad: [SHOULDER],
  // the Terrasse drive runs north of its sign and tree island (the map's line goes through it)
  partroads: [[16, [513.1, -557, 521.1, -557, 538.8, -551, 560.9, -546.3, 564, -545.8]],
    // the river cycle track turns north of the footbridge's end
    [36, [630.3, 385.7, 621.9, 401.1, 613.7, 411.3, 606.3, 413.5, 575.9, 408.8, 573.1, 409]],
    [37, [633.5, 385, 627.6, 391.5, 621.9, 401.1, 616.2, 409, 610, 412.8, 594, 410, 573.1, 409]]],
  // older ways corrected (all estate fault round): the dike path clear of the footbridge and round the pylon, the Kadosa utca sidewalk before the fence,
  // the Nanasi koz footway ending at its garden gate, the drive ending at the closed gate, three default widths narrowed where a measured trunk stands
  roads: [[411, 509.8, -587.8, 0, 509, -583.6, 0, 490.7, -485.4, 0, 480.5, -434.1, 0, 475.7, -416.8, 0, 474.7, -411.8, 0], [7, 444, 398.5, 1.3, 448.6, 398, 1.3, 454.2, 397.2, 1.3, 459.3, 395.4, 1.3, 465.2, 394.2, 1.3, 470, 394.3, 1.3, 474.4, 394.7, 1.3, 477.9, 396.5, 1.3, 482.2, 399.1, 1.3, 487, 401.6, 1.3, 492.4, 403.8, 1.3, 499.7, 405.2, 1.3, 522.1, 407.3, 1.3, 551.6, 409.8, 1.3, 569, 408.8, 1.3, 573.1, 409, 1.3], [157, 444, 398.5, 1.3, 427.6, 393, 1.3, 346, 380.8, 1.3, 339, 383.2, 1.3, 331, 382, 1.3, 323, 377.3, 1.3, 181.7, 356.1, 1.3, 152.6, 331.1, 1.3, 116.8, 321.4, 1.3, 105.3, 305, 1.3], [154, 552.3, -172.4, 2.2, 554.5, -175.6, 2.2, 554.8, -180.5, 2.2, 554.8, -187.7, 2.2, 559, -194, 2.2, 565.3, -197.1, 1.8, 589.5, -197.2, 1.8, 603.1, -194.3, 2.2, 612, -192.2, 2.2, 614.1, -188.9, 2.2, 612.2, -183.3, 2.2, 613.2, -179.6, 2.2, 618.7, -177.5, 2.2, 620.9, -173, 2.2, 621.3, -164.9, 2.2, 617.9, -160.3, 2.2, 615.9, -157.7, 2.2], [125, 520.1, 314.8, 2.2, 523.6, 319.6, 2.2, 523.6, 319.6, 0, 525.6, 322.3, 0, 525.6, 322.3, 2.2, 527.9, 325.5, 2.2, 552.8, 331, 2.2], [312, 281.3, 335.2, 2.2, 281.5, 332, 2.2, 283.05, 323.6, 2.2, 283.4, 314.3, 2.2], [384, 26.7, -481.5, 2.2, 130, -470.6, 2.2, 137.5, -467.9, 2.2, 149, -468.4, 2.2], [458, -423.53, -352.81, 1.1, -424.34, -353.47, 1.1, -426.88, -354.35, 1.1, -427.89, -355.04, 1.1, -428.6, -357.15, 1.1, -428.47, -358.36, 1.1, -428.56, -359.42, 1.1, -428.22, -361.62, 1.1, -428.38, -363.72, 1.1, -428.87, -364.58, 1.1, -435.66, -373.32, 1.1, -443.54, -377.77, 1.1, -449.95, -380.69, 1.1, -450.66, -381.34, 1.1, -452.69, -384.82, 1.1, -453.42, -385.57, 1.1, -456.26, -392.07, 1.1, -456.53, -394.08, 1.1, -457.15, -395.02, 1.1, -457.81, -400.02, 1.1, -458.19, -400.99, 1.1, -460.3, -417.05, 1.1, -459.06, -434.26, 1.1, -459.41, -435.33, 1.1, -459.37, -437.39, 1.1, -458.79, -441.38, 1.1, -458.01, -443.3, 1.1, -456.49, -445.11, 1.1, -455.8, -450.1, 1.1], [510, 461.1, 98.9, 4, 468.3, 99.05, 4, 468.3, 99.05, 0, 473, 99.1, 0, 473, 99.1, 4, 578.6, 103.8, 4, 587.1, 106.1, 4, 600.5, 110.7, 4], [170, 573.1, 409, 2.4, 574.1, 409, 2.4, 575.9, 408.8, 2.4, 594, 412, 2.4, 606.3, 413.5, 2.4, 610.1, 412.8, 2.4, 613.7, 411.3, 2.4, 616.2, 409, 2.4, 618.2, 406.6, 2.4, 621.9, 401.1, 2.4, 627.6, 391.5, 2.4, 633.6, 379.7, 2.4, 639.3, 352.6, 2.4, 644.7, 312.4, 2.4], [397, 571.6, 414.6, 2.4, 572, 412.3, 2.4, 573.1, 409, 2.4]],
  walks: [[1.6, ...[[-428, 1], [-439, 1.7], [-450, 1.4], [-470, 1.7], [-490, 1.75], [-510, 1.75], [-531, 1.75], [-545, 1.75]].flatMap(([z, o]) => [+(east(z) - o).toFixed(2), z]), 515.6, -553, 516.6, -563, 519, -576]],
  area: [[465, -576, 540, -576, 540, -430, 488, -430, 465, -436]],
  cars: [[485.6, -449, 259, 1], [488, -470, 259, 1], [489.2, -476, 259, 1], [497, -508, 259, 1], [497.6, -514.4, 259, 1], [498.2, -517.4, 259, 1],
    [+(road(-489) + 4.6).toFixed(2), -489, 169, 0], [+(road(-497) + 4.6).toFixed(2), -497, 169, 0], [+(road(-520) + 4.6).toFixed(2), -520, 169, 0], [+(road(-537) + 4.6).toFixed(2), -537, 169, 0], [524.5, -557.5, 80, 1], [529, -549.5, 0, 1]],
  carmix: [[485.6, -449, 1, '#15171a'], [488, -470, 0, '#5a6270'], [489.2, -476, 5, '#c8741f'], [497, -508, 1, '#1c1e21'], [497.6, -514.4, 0, '#b4b8bb'], [498.2, -517.4, 1, '#1c1e21'],
    [+(road(-489) + 4.6).toFixed(2), -489, 1, '#15171a'], [+(road(-497) + 4.6).toFixed(2), -497, 5, '#eeeeeb'], [+(road(-520) + 4.6).toFixed(2), -520, 0, '#1c1e21'], [+(road(-537) + 4.6).toFixed(2), -537, 5, '#b4b8bb'], [524.5, -557.5, 1, '#83888b'], [529, -549.5, 4, '#eeeeeb']],
  clear: [[520, -553, 2], [516, -557.5, 4], [524, -558, 4], [529, -551, 4], [483, -473, 3]],
  plants: PLANTS,

  build: ({ T, scene, own, put, box, tint, quad, canvas, tex, addObstacle, height, photo }) => {
    const rot = (a, b) => Math.atan2(a[1] - b[1], b[0] - a[0]), len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const rod = (a, b, y0, y1, t, c, g = height((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)) => put(tint(box(len(a, b), y1 - y0, t, 0, (y1 - y0) / 2, 0), c), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, rot(a, b), g + y0);
    const post = (x, z, y0, y1, w, c, g = height(x, z)) => put(tint(box(w, y1 - y0, w, 0, (y1 - y0) / 2, 0), c), x, z, 0, g + y0);
    const block = (x, z, y0, w, h, d, c, a = 0, g = height(x, z)) => put(tint(box(w, h, d, 0, h / 2, 0), c), x, z, a, g + y0);
    const face = (pts, c) => put(quad(pts, c), 0, 0, 0, 0);
    const solid = (a, b, r = .25, k = 'fence') => { for (let t = 0, n = Math.ceil(len(a, b) / .5); t <= n; t++) addObstacle(...lerp(a, b, t / n), r, k); };
    const sheet = (x, z, y, w, h, turn, map_, alpha) => { const M = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: map_, roughness: .75, alphaTest: alpha, side: alpha > .2 ? T.DoubleSide : T.FrontSide })); M.position.set(x, height(x, z) + y, z); M.rotation.y = turn; own.add(M); };
    const board = (x, z, y, w, h, deg, draw, px = 160) => { const [c, g] = canvas(Math.round(w * px), Math.round(h * px)); draw(g, c.width, c.height); sheet(x, z, y, w, h, Math.PI - deg * Math.PI / 180, tex(c), .05); };
    // a line of [z, x] cut into pieces between two z
    const line = (f, z0, z1, step, fn) => { const n = Math.max(1, Math.ceil(Math.abs(z1 - z0) / step)); for (let i = 0; i < n; i++) { const a = z0 + (z1 - z0) * i / n, b = z0 + (z1 - z0) * (i + 1) / n; fn([f(a), a], [f(b), b], i); } };

    // ================= the old hotel fence from the corner north: brick base, two brick pillars, arched panels of rusted wire
    const wire = (col, sp) => { const [c, g] = canvas(256, 128); g.strokeStyle = col; g.lineWidth = 3; for (let x = 2; x <= 256; x += sp) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 128); g.stroke(); } for (let y = 4; y <= 128; y += sp) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); } const t = tex(c); t.anisotropy = 4; return t; };
    const rusty = wire('#9a6844', 13), BR = '#c6c2b6';
    line(east, -430, -470, 2.8, (a, b, i) => { rod(a, b, -.15, .4, .22, BR); for (const y of [.13, .26]) rod(a, b, y, y + .012, .228, '#94908a'); rod(a, b, .4, .46, .3, '#8e8a80');
      const m = lerp(a, b, .5); sheet(...m, .95, len(a, b) - .1, 1, rot(a, b), rusty, .4);
      let q = null; for (let k = 0; k <= 8; k++) { const t = k / 8, p = lerp(a, b, t), y = 1.42 + .2 * Math.sin(Math.PI * t), g = height(...p); if (q) face([q, [p[0], g + y, p[1]], [p[0], g + y + .05, p[1]], [q[0], q[1] + .05, q[2]]], '#d2cdbb'); q = [p[0], g + y, p[1]]; }
      for (const p of [a, b]) post(...p, .4, 1.5, .07, '#b9ab8c'); solid(a, b, .2);
      if (i === 7 || i === 0) { post(a[0], a[1], -.1, 1.6, .42, BR); block(a[0], a[1], 1.6, .5, .09, .5, '#a9a59a'); } });
    // beyond: the low wall in the thicket, the temporary wire gate
    line(east, -470, -471.6, 2, (a, b) => { rod(a, b, -.15, .5, .25, BR); solid(a, b); });
    { const a = [east(-471.6), -471.6], b = [east(-475.2) - .1, -475.2]; for (const y of [.15, 1, 1.95]) rod(a, b, y, y + .04, .04, '#9aa0a3'); for (let t = 0; t <= 1.001; t += 1 / 18) post(...lerp(a, b, t), .15, 2, t < .01 || t > .99 || Math.abs(t - .5) < .03 ? .05 : .015, '#9aa0a3'); solid(a, b); }
    line(east, -475.2, -485.6, 2.6, (a, b) => { rod(a, b, -.15, .45, .25, BR); for (const y of [.7, 1.3]) rod(a, b, y, y + .04, .03, '#8a7a5c'); for (let t = 0; t <= 1; t += .25) post(...lerp(a, b, t), .45, 1.4, .04, '#8a7a5c'); solid(a, b); });
    // the sliding gate of weathered round slats and the reed screen on wire
    { const a = [east(-485.7), -485.7], b = [east(-490.2), -490.2]; rod(a, b, .05, .35, .1, '#4a4a46'); rod(a, b, 1.95, 2.02, .08, '#4a4a46'); for (let t = .02; t < 1; t += .047) post(...lerp(a, b, t), .35, 2, .14, hash(t * 9) > .5 ? '#a08262' : '#8d7052'); solid(a, b); }
    line(east, -490.3, -504, 2.3, (a, b) => { rod(a, b, .02, 1.95, .05, '#8a7560'); for (let t = .02; t < 1; t += .04) post(...lerp(a, b, t), .05, 1.9 + hash(t * 31 + a[1]) * .12, .06, hash(t * 77) > .5 ? '#9a8670' : '#7e6a55'); for (const y of [.5, 1.25]) rod(a, b, y, y + .02, .1, '#6a6258'); post(...a, 0, 2, .08, '#55514a'); solid(a, b); });
    // the dark brown plank fence and gate, the grey posts of the small door, the slate wall
    const planks = (z0, z1, h = 1.95) => line(east, z0, z1, 2.4, (a, b) => { rod(a, b, .05, .18, .1, '#3a3632'); for (let t = .04; t < 1; t += .09) post(...lerp(a, b, t), .2, h, .15, hash(t * 13 + a[1]) > .5 ? '#3f2a20' : '#4a3124'); rod(a, b, h - .25, h - .18, .06, '#33241c'); solid(a, b); });
    planks(-504, -505.8); planks(-508, -511.6); planks(-513.6, -520);
    line(east, -505.8, -508, 3, (a, b) => { rod(a, b, -.1, 1.95, .35, '#6e5c46'); for (let y = .08; y < 1.9; y += .11) rod(a, b, y, y + .03, .37, hash(y * 40) > .5 ? '#8c7556' : '#4f4234'); rod(a, b, 1.95, 2.05, .42, '#77736a'); solid(a, b); });
    for (const z of [-511.7, -513.5]) { post(east(z), z, 0, 2.2, .36, '#8d8a84'); addObstacle(east(z), z, .25, 'wall'); }
    rod([east(-511.7), -511.7], [east(-513.5), -513.5], 2.05, 2.22, .4, '#77746e'); rod([east(-511.9), -511.9], [east(-513.3), -513.3], .1, 2, .08, '#3a281e'); solid([east(-511.7), -511.7], [east(-513.5), -513.5]);
    // the dark green screen before the spruces, on a concrete sill
    line(east, -520, -548, 2.5, (a, b) => { rod(a, b, -.1, .22, .2, '#9b978d'); rod(a, b, .22, 2.35, .04, '#24492f'); post(...a, .2, 2.5, .08, '#2c3a30'); rod(a, b, 2.3, 2.34, .07, '#2c3a30'); solid(a, b); });
    // ================= the Római Terrasse: its sign, the capital on a stump of a column, the barrier post, the mulch bed edged with river stones
    { const x = 520.4, z = -553.3; for (const d of [-.6, .6]) { post(x, z + d, 0, .85, .07, '#8d9092'); addObstacle(x, z + d, .12, 'post'); } block(x, z, .82, .09, .98, 1.75, '#b5914e'); board(x - .06, z, 1.31, 1.65, .9, 270, (g, W, H) => { g.fillStyle = '#4a3324'; g.fillRect(0, 0, W, H); g.fillStyle = '#d9bd7c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${H * .17}px serif`; g.fillText('— NÁNÁSI ÚT 75-77 —', W / 2, H * .2, W * .92); g.font = `700 ${H * .2}px serif`; g.fillText('RÓMAI TERRASSE', W / 2, H * .45, W * .92); g.beginPath(); g.moveTo(W * .42, H * .76); g.lineTo(W * .48, H * .62); g.lineTo(W * .53, H * .72); g.lineTo(W * .56, H * .68); g.lineTo(W * .62, H * .76); g.fill(); g.font = `700 ${H * .09}px serif`; g.fillText('RÓMAI TERRASSE', W / 2, H * .86); }, 180);
      const cx = 525, cz = -550.3; put(tint(new T.CylinderGeometry(.22, .25, 1.1, 10).translate(0, .55, 0).toNonIndexed(), '#b9ae98'), cx, cz, 0, height(cx, cz)); block(cx, cz, 1.1, .7, .2, .55, '#c6bca6'); for (const d of [-.32, .32]) put(tint(new T.TorusGeometry(.12, .05, 6, 12).rotateY(Math.PI / 2).toNonIndexed(), '#c6bca6'), cx, cz + d, 0, height(cx, cz) + 1.2); addObstacle(cx, cz, .3, 'post');
      for (let i = 0; i < 150; i++) { const x = 517.6 + hash(i) * 6.5, z = -553.9 + hash(i + 200) * 5.6; block(x, z, 0, .1 + hash(i + 3) * .14, .03, .1 + hash(i + 7) * .14, hash(i + 9) > .5 ? '#8a4a30' : '#6a3826', hash(i) * 3); }
      for (let i = 0; i < 26; i++) { const t = i / 25, x = 517.4 + hash(i + 40) * .5 + Math.max(0, t - .7) * 8, z = -548 - Math.min(t, .7) * 8.6, s = .14 + hash(i + 11) * .2; put(tint(new T.IcosahedronGeometry(s, 1).scale(1.2, .65, 1).toNonIndexed(), ['#a49a8c', '#8b8176', '#b8ac98'][i % 3]), x, z, i, height(x, z) + s * .4); }
      for (let z = -553.5; z < -548; z += .8) addObstacle(517.8, z, .4, 'post');
      post(522.6, -561.6, 0, 1.1, .3, '#e4e2da'); post(522.6, -561.6, 1.1, 5.2, .09, '#9aa0a4'); board(522.5, -561.6, 4.3, .45, .7, 270, (g, W, H) => { g.fillStyle = '#eceae4'; g.fillRect(0, 0, W, H); g.fillStyle = '#222'; g.textAlign = 'center'; g.font = `700 ${W * .6}px Arial`; g.fillText('0', W / 2, H * .7); }, 140); addObstacle(522.6, -561.6, .2, 'post'); }

    // ================= houses
    const prism = (pts, y0, y1, c, g) => { for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; face([[a[0], g + y0, a[1]], [b[0], g + y0, b[1]], [b[0], g + y1, b[1]], [a[0], g + y1, a[1]]], c); } };
    const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
    const flat = (x0, z0, x1, z1, y, c, g) => face([[x0, g + y, z0], [x1, g + y, z0], [x1, g + y, z1], [x0, g + y, z1]], c);
    const hip = (x0, x1, z0, z1, h0, h1, c, g) => { const ax = x1 - x0 > z1 - z0, d = Math.min(x1 - x0, z1 - z0) / 2, A = [x0, g + h0, z0], B = [x1, g + h0, z0], C = [x1, g + h0, z1], D = [x0, g + h0, z1], E = ax ? [x0 + d, g + h1, (z0 + z1) / 2] : [(x0 + x1) / 2, g + h1, z0 + d], F = ax ? [x1 - d, g + h1, (z0 + z1) / 2] : [(x0 + x1) / 2, g + h1, z1 - d];
      if (ax) { face([A, B, F, E], c); face([D, E, F, C], c); face([A, E, E, D], c); face([B, C, F, F], c); } else { face([A, E, F, D], c); face([B, C, F, E], c); face([A, B, E, E], c); face([D, F, F, C], c); } };
    // a window on the east (street) face x, or on a south face z
    const winE = (x, z, y, w, h, g, frame = '#4a3a30') => { rod([x + .02, z - w / 2], [x + .02, z + w / 2], y, y + h, .06, frame, g); rod([x + .06, z - w / 2 + .1], [x + .06, z + w / 2 - .1], y + .1, y + h - .1, .05, '#2b353c', g); rod([x + .09, z - .025], [x + .09, z + .025], y + .1, y + h - .1, .03, frame, g); };
    const winS = (x, z, y, w, h, g, frame = '#4a3a30') => { rod([x - w / 2, z + .02], [x + w / 2, z + .02], y, y + h, .06, frame, g); rod([x - w / 2 + .1, z + .06], [x + w / 2 - .1, z + .06], y + .1, y + h - .1, .05, '#2b353c', g); };
    // the white house with the terraces (map 405): three floors, the top one set back, dark frames, railings
    { const g = height(468, -478), W = '#e8e6e0', D = '#2e2e30';
      prism(rect(460.5, -484, 475.5, -472), -.3, 6.1, W, g); flat(460.5, -484, 475.5, -472, 6.1, '#6a6a66', g);
      prism(rect(462, -482.5, 472.5, -473.5), 6.1, 8.4, W, g); flat(461.5, -483, 473.5, -473, 8.4, '#5a5a58', g); rod([473.5, -483], [473.5, -473], 8.25, 8.5, .15, '#d4d2cc', g);
      for (const y of [3, 6.1]) { rod([476.2, -484], [476.2, -478], y - .2, y, 1.4, W, g); for (let z = -484; z <= -478; z += .2) post(476.85, z, y, y + 1, .025, D, g); rod([476.85, -484], [476.85, -478], y + 1, y + 1.05, .05, D, g); }
      for (const [z, y, w, h] of [[-482.4, .2, 1.4, 2.3], [-479.8, .2, 1, 2.3], [-475.8, .9, 1.6, 1.4], [-473.4, .9, .7, 1.4], [-482, 3.1, 1.6, 2.2], [-479.6, 3.1, 1, 2.2], [-475.6, 3.3, 1.5, 1.7], [-473.4, 3.3, .7, 1.7]]) winE(475.5, z, y, w, h, g, D);
      for (const z of [-480.5, -476]) winE(472.5, z, 6.3, 1.8, 1.8, g, D); for (const x of [464, 468, 472]) { winS(x, -472, 1, 1.2, 1.5, g, D); winS(x, -472, 3.8, 1.2, 1.5, g, D); } }
    // the white house north of it: three floors, small windows, a roof terrace, the white garage box at the street
    { const g = height(474, -491), W = '#e6e4de'; prism(rect(471, -496.5, 480, -486.5), -.3, 7, W, g); flat(471, -496.5, 480, -486.5, 7, '#77746c', g); rod([480, -496.5], [480, -486.5], 6.9, 7.15, .25, '#cfcdc6', g);
      rod([480.45, -494.6], [480.45, -489.2], 3.05, 4.05, .9, '#5a3426', g); rod([481.1, -494.4], [481.1, -489.4], 5.95, 6.1, 1.4, '#d8c9a0', g);
      for (const y of [.9, 4.1, 5.1]) for (const z of [-494.6, -491.5, -488]) winE(480, z, y, .9, y > 5 ? .9 : 1.3, g, '#3a3634'); }
    // map 402: the cream house with the steep roof, its gable to the street
    { const g = height(462, -447), W = '#d8c79c', TL = '#8a4a34'; prism(rect(456, -452, 469, -443), -.3, 4, W, g); for (const x of [456, 469]) face([[x, g + 4, -452], [x, g + 7.4, -447.5], [x, g + 7.4, -447.5], [x, g + 4, -443]], W);
      for (const [a, b] of [[-452.5, -447.5], [-442.5, -447.5]]) face([[455.5, g + 3.8, a], [469.5, g + 3.8, a], [469.5, g + 7.55, b], [455.5, g + 7.55, b]], TL);
      for (const z of [-449.5, -445.5]) winE(469, z, 1, 1.2, 1.5, g); winE(469, -447.5, 4.6, 1.1, 1.3, g); }
    // the pale yellow house behind the planes: two floors, a low tiled hip roof, the arched middle door
    { const g = height(481, -509), W = '#d9c27a'; prism(rect(476, -520, 486, -498), -.3, 5.6, W, g); hip(475.5, 486.5, -520.5, -497.5, 5.6, 7.2, '#7a5040', g);
      for (const z of [-517.6, -511.5, -506.5, -502.6, -500]) { winE(486, z, .9, 1.1, 1.5, g); winE(486, z, 3.5, 1.1, 1.5, g); } winE(486, -515, 0, 1.3, 2.4, g, '#5a3a28'); put(tint(new T.CylinderGeometry(.65, .65, .1, 16, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2).rotateY(Math.PI / 2).toNonIndexed(), '#5a3a28'), 486.04, -515, 0, g + 2.4); }
    // the house with the red-brown tiled roof and the porch roof before it
    { const g = height(488, -536), W = '#cbb894'; prism(rect(483, -541.5, 492, -531.5), -.3, 3.2, W, g); hip(482.4, 492.6, -542, -531, 3.2, 7.4, '#8a4a38', g); for (const z of [-539.5, -536.5, -533.5]) winE(492, z, .9, 1.3, 1.4, g);
      rod([493.2, -541], [493.2, -532], 2.55, 2.68, 2.4, '#d8d2c2', g); for (const z of [-540.8, -536.4, -532.2]) post(494.3, z, 0, 2.6, .12, '#5a3a28', g); }
    // the tan house with the gabled dormer at the north end
    { const g = height(491, -558), W = '#cfa984'; prism(rect(487, -564, 496, -553), -.3, 4.2, W, g); hip(486.4, 496.6, -564.6, -552.4, 4.2, 7.6, '#93503a', g); for (const z of [-561.5, -558.5, -555.5]) winE(496, z, 1, 1.2, 1.4, g);
      prism(rect(493.6, -560, 495.6, -557), 4.2, 5.8, W, g); face([[495.6, g + 5.8, -560], [495.6, g + 6.6, -558.5], [495.6, g + 6.6, -558.5], [495.6, g + 5.8, -557]], W); for (const [a, b] of [[-560.3, -558.5], [-556.7, -558.5]]) face([[492.6, g + 5.7, a], [495.9, g + 5.7, a], [495.9, g + 6.7, b], [492.6, g + 6.7, b]], '#93503a'); winE(495.6, -558.5, 4.5, 1.1, 1.1, g); }
    // east, behind the reed screen: the peach house with the red hip roof and shuttered window
    { const g = height(528, -502), W = '#dcb48c'; prism(rect(524, -507.5, 532, -497.5), -.3, 5, W, g); hip(523.4, 532.6, -508.1, -496.9, 5, 6.9, '#a03e34', g);
      for (const z of [-504.8, -500.4]) { for (const y of [.9, 3.2]) { rod([523.96, z - .7], [523.96, z + .7], y, y + 1.3, .06, '#7a5a3c', g); rod([523.9, z - .35], [523.9, z + .35], y + .1, y + 1.2, .05, '#3a4448', g); } } }
    // the flat glazed pavilion at the back of the Terrasse yard
    { const g = height(545, -554); prism(rect(541, -561, 549, -547), -.3, 3.3, '#3f4a50', g); for (let z = -561; z <= -547; z += 1.75) post(540.95, z, 0, 3.3, .1, '#8d9092', g); rod([540.5, -561.5], [540.5, -546.5], 3.3, 3.55, 1.4, '#c4c2bc', g); flat(541, -561, 549, -547, 3.55, '#6a6a66', g); }

    // ================= the west fences: rendered cream posts with brown boards; white posts and dark gates before the white houses
    const cream = (z0, z1, h = 1.5, step = 1.9) => line(west, z0, z1, step, (a, b) => { rod(a, b, -.15, .3, .2, '#a7a092'); rod(a, b, .3, h - .12, .06, '#4c2a20'); for (let t = .1; t < 1; t += .12) post(...lerp(a, b, t), .3, h - .1, .08, '#40221a'); post(...a, -.15, h, .28, '#d9cfae'); block(a[0], a[1], h, .34, .07, .34, '#b9ae90'); solid(a, b); });
    cream(-497.5, -520); cream(-521, -541, 1.6, 2.6); cream(-542, -553, 1.45); cream(-556, -563, 1.45);
    line(west, -463.5, -474, 2.7, (a, b) => { rod(a, b, -.15, .35, .2, '#b9b6ac'); for (let t = .06; t < 1; t += .07) post(...lerp(a, b, t), .35, 1.6, .03, '#202224'); for (const y of [.45, 1.45]) rod(a, b, y, y + .05, .05, '#202224'); post(...a, -.15, 1.85, .34, '#e4e2da'); solid(a, b); });
    // before the white houses: dark slats on a cream base, cream pillars and the grey sliding gate, the white garage box, then brown bar fences
    line(west, -474, -480, 3, (a, b) => { rod(a, b, -.15, .55, .2, '#d6d0c0'); rod(a, b, .55, 1.65, .06, '#24262a'); post(...a, -.15, 1.85, .4, '#d8d0bc'); solid(a, b); });
    for (const z of [-480, -481.6, -483.7]) { post(west(z), z, -.15, 1.9, .38, '#d8d0bc'); addObstacle(west(z), z, .25, 'wall'); }
    for (const [z0, z1] of [[-480.2, -481.4], [-481.8, -483.5]]) { const a = [west(z0), z0], b = [west(z1), z1]; for (const y of [.2, 1.6]) rod(a, b, y, y + .06, .05, '#8d9194'); for (let t = .04; t < 1; t += .09) post(...lerp(a, b, t), .2, 1.65, .03, '#8d9194'); solid(a, b); }
    { const x = west(-484.7) - 1.4, g = height(x, -484.7); block(x, -484.7, 0, 2.8, 2.55, 2, '#e8e6e0', 0, g); block(x, -484.7, 2.55, 3.1, .1, 2.2, '#6a6862', 0, g); block(x + 1.42, -484.9, .05, .06, 2.05, .9, '#3a3c3e', 0, g); solid([x, -483.8], [x, -485.6], 1.4, 'wall'); }
    line(west, -485.8, -488.7, 3, (a, b) => { for (const y of [.25, 1.45]) rod(a, b, y, y + .06, .05, '#5a2c24'); for (let t = .02; t < 1; t += .055) post(...lerp(a, b, t), .05, 1.65, .05, '#5a2c24'); post(...a, -.1, 1.8, .2, '#8d8a84'); solid(a, b); });
    line(west, -488.7, -497.5, 3, (a, b) => { for (const y of [.25, 1.5]) rod(a, b, y, y + .05, .04, '#2c221c'); for (let t = .02; t < 1; t += .05) post(...lerp(a, b, t), .05, 1.7, .03, '#2c221c'); post(...a, -.1, 1.8, .1, '#2c221c'); solid(a, b); });
    line(west, -436, -463, 3, (a, b) => { for (const y of [.5, 1.2]) rod(a, b, y, y + .04, .03, '#5c5e56'); post(...a, 0, 1.35, .07, '#4a4c46'); solid(a, b, .2); });

    // ================= poles, wires, lamps
    const lattice = (x, z, h = 9) => { const g = height(x, z); for (const d of [-.14, .14]) put(tint(box(.1, h, .24, 0, h / 2, 0), '#8f8d86'), x + d, z, 0, g); for (let y = .5; y < h; y += .75) block(x, z, y, .32, .18, .2, '#8f8d86', 0, g); addObstacle(x, z, .25, 'post'); return [x, g + h, z]; };
    const wood = (x, z, h = 8) => { const g = height(x, z); put(tint(new T.CylinderGeometry(.1, .15, h, 8).translate(0, h / 2, 0).toNonIndexed(), '#6e5a44'), x, z, 0, g); addObstacle(x, z, .18, 'post'); return [x, g + h - .2, z]; };
    const cable = (a, b, sag = .35) => { let q = null; for (let i = 0; i <= 10; i++) { const t = i / 10, p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; if (q) face([q, p, [p[0], p[1] + .025, p[2]], [q[0], q[1] + .025, q[2]]], '#26272a'); q = p; } };
    const L = [[487.6, -438], [490.4, -470.1], [496.6, -497.6], [501.2, -526.3], [506.2, -550.7], [510.6, -574]].map(([x, z]) => lattice(x, z, 9.4));
    for (let i = 1; i < L.length; i++) for (const dy of [0, -.5]) cable([L[i - 1][0], L[i - 1][1] + dy, L[i - 1][2]], [L[i][0], L[i][1] + dy, L[i][2]]);
    const E = [[501.9, -451.3], [503.6, -478.4], [513.2, -524.6]].map(([x, z]) => wood(x, z)); for (let i = 1; i < E.length; i++) cable(E[i - 1], E[i], .5);
    // the arms of the street lamps on the lattice poles
    for (const [x, y, z] of L.filter((_, i) => i > 0)) { rod([x, z], [x + 1.4, z - .25], y - .2 - height(x, z), y - .12 - height(x, z), .08, '#9aa0a4', height(x, z)); block(x + 1.55, z - .28, y - .32 - height(x, z), .6, .14, .28, '#c9ccce', .18, height(x, z)); }
    // the supermarket's arrow on the first pole
    board(487.6, -437.6, 5.4, 1.1, 1.5, 180, (g, W, H) => { g.fillStyle = '#f2f1ec'; g.fillRect(0, 0, W, H); g.fillStyle = '#10864a'; g.beginPath(); g.arc(W / 2, H * .27, W * .27, 0, 7); g.fill(); g.fillStyle = '#f2f1ec'; g.beginPath(); g.moveTo(W * .5, H * .12); g.lineTo(W * .66, H * .36); g.lineTo(W * .34, H * .36); g.fill(); g.textAlign = 'center'; g.fillStyle = '#c8282c'; g.font = `800 ${H * .17}px Arial`; g.fillText('SPAR', W / 2, H * .63); g.fillStyle = '#222'; g.font = `700 ${H * .13}px Arial`; g.fillText('← 1 km', W / 2, H * .8); g.font = `600 ${H * .08}px Arial`; g.fillText('Monostori út 5', W / 2, H * .93, W * .9); }, 110);
    // the corner signs: speed limit and no parking on one post, the blue dead-end board
    const roundSign = (x, z, y, deg, kind) => board(x, z, y, .6, .6, deg, (g, W) => { const c = (r, f) => { g.fillStyle = f; g.beginPath(); g.arc(W / 2, W / 2, W * r, 0, 7); g.fill(); }; if (kind === 'o') { c(.5, '#c0262b'); c(.4, '#f4f3ee'); for (const [x, f] of [[.34, '#b0282c'], [.66, '#1b1b1d']]) { g.fillStyle = f; g.fillRect(W * (x - .13), W * .46, W * .26, W * .13); g.fillRect(W * (x - .08), W * .38, W * .16, W * .09); } return; } if (kind === '40') { c(.5, '#c0262b'); c(.4, '#f4f3ee'); g.fillStyle = '#1b1b1d'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${W * .46}px Arial`; g.fillText('40', W / 2, W * .53); } else { c(.5, '#c0262b'); c(.4, '#1d4f9e'); g.strokeStyle = '#c0262b'; g.lineWidth = W * .09; g.beginPath(); g.moveTo(W * .22, W * .22); g.lineTo(W * .78, W * .78); g.stroke(); if (kind === 'X') { g.beginPath(); g.moveTo(W * .78, W * .22); g.lineTo(W * .22, W * .78); g.stroke(); } } }, 200);
    // the lamp by the bowling pin; the wooden poles at the green screen and in the west thicket
    { const x = 491.6, z = -414.6, g = height(x, z); put(tint(new T.CylinderGeometry(.07, .12, 9, 8).translate(0, 4.5, 0).toNonIndexed(), '#a8adb0'), x, z, 0, g); rod([x, z], [x - 1.5, z], 8.95, 9.02, .07, '#a8adb0', g); block(x - 1.7, z, 8.86, .6, .15, .28, '#4a4e52', 0, g); addObstacle(x, z, .18, 'post'); }
    for (const [x, z] of [[515, -524.6], [478.3, -429.2]]) wood(x, z, 7.6);
    // the signs: the warning triangle before the crossing on the east pavement, the one on the corner lamp; on the pole no. 27 the overtaking ban, the pedestrian warning and the lane arrows
    const warn = (x, z, y, deg, mark) => board(x, z, y, .7, .62, deg, (g, W, H) => { const tri = (m, f) => { g.fillStyle = f; g.beginPath(); g.moveTo(W / 2, m); g.lineTo(W - m, H - m * .6); g.lineTo(m, H - m * .6); g.closePath(); g.fill(); }; tri(2, '#c0262b'); tri(W * .12, '#f4f3ee'); g.fillStyle = '#1b1b1d'; if (mark === '!') { g.fillRect(W * .47, H * .38, W * .06, H * .28); g.fillRect(W * .47, H * .72, W * .06, H * .07); } else { g.beginPath(); g.arc(W * .52, H * .42, W * .05, 0, 7); g.fill(); g.lineWidth = W * .05; g.strokeStyle = '#1b1b1d'; g.beginPath(); g.moveTo(W * .51, H * .48); g.lineTo(W * .48, H * .62); g.lineTo(W * .4, H * .76); g.moveTo(W * .48, H * .62); g.lineTo(W * .6, H * .76); g.moveTo(W * .42, H * .56); g.lineTo(W * .61, H * .57); g.stroke(); for (let k = 0; k < 4; k++) g.fillRect(W * (.28 + k * .12), H * .8, W * .07, H * .05); } });
    post(516.3, -547, 0, 2.6, .07, '#8d9092'); warn(516.3, -546.95, 2.55, 180, 'p'); addObstacle(516.3, -547, .12, 'post');
    warn(482.3, -421.85, 2.8, 180, '!');
    { const x = 490.4, z = -470.25; roundSign(x, z - .02, 3.3, 0, 'o'); warn(x, z - .04, 2.65, 0, 'p'); board(x, z - .05, 2, .55, .6, 0, (g, W, H) => { g.fillStyle = '#eeede8'; g.fillRect(0, 0, W, H); g.strokeStyle = g.fillStyle = '#151517'; g.lineWidth = W * .07; g.strokeRect(2, 2, W - 4, H - 4); g.beginPath(); g.moveTo(W * .3, H * .15); g.lineTo(W * .3, H * .8); g.moveTo(W * .68, H * .85); g.lineTo(W * .68, H * .6); g.lineTo(W * .8, H * .45); g.lineTo(W * .7, H * .2); g.stroke(); g.beginPath(); g.moveTo(W * .2, H * .76); g.lineTo(W * .3, H * .9); g.lineTo(W * .4, H * .76); g.moveTo(W * .6, H * .24); g.lineTo(W * .7, H * .1); g.lineTo(W * .8, H * .24); g.fill(); }); }
    // the pollarded tree of several thin stems and the boulder by the Terrasse drive
    put(tint(new T.IcosahedronGeometry(.6, 1).scale(1.2, .85, 1).toNonIndexed(), '#9a9084'), 522.2, -561.9, .7, height(522.2, -561.9) + .35); addObstacle(522.2, -561.9, .7, 'wall');
    // the no-stopping discs on the west fences before the white houses, and the one on the lattice pole no. 29
    for (const z of [-487, -494.8]) roundSign(west(z) + .2, z, 1.35, 90, 'X');
    roundSign(496.6, -497.9, 2.6, 0, 'X');
    // the grey street lamps at the crossing on the west corner, their heads over the carriageway
    for (const [x, z] of [[480.8, -417.3], [482.3, -422]]) { const g = height(x, z); put(tint(new T.CylinderGeometry(.07, .12, 9, 8).translate(0, 4.5, 0).toNonIndexed(), '#a8adb0'), x, z, 0, g); rod([x, z], [x + 1.5, z], 8.95, 9.02, .07, '#a8adb0', g); block(x + 1.7, z, 8.86, .6, .15, .28, '#4a4e52', 0, g); addObstacle(x, z, .18, 'post'); }
    // the thin mast behind the hotel's fence: white box on top, three struts
    { const x = 498.3, z = -439, g = height(x, z); post(x, z, 0, 6, .08, '#c4c6c4'); block(x, z, 5.6, .4, .55, .25, '#dddcd4'); for (const [dx, dz] of [[1.1, 0], [-.55, .95], [-.55, -.95]]) { const v = new T.Vector3(-dx, 2.6, -dz), l = v.length(), c = new T.CylinderGeometry(.025, .025, l, 6); c.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize())); put(tint(c.translate(dx / 2, 1.3, dz / 2).toNonIndexed(), '#b4b6b4'), x, z, 0, g); } addObstacle(x, z, .3, 'post'); }
    // the wooden pole with its white box at the corner of Monostori út
    { const x = 495.3, z = -420.8, g = height(x, z); put(tint(new T.CylinderGeometry(.11, .15, 7, 8).translate(0, 3.5, 0).toNonIndexed(), '#8a8478'), x, z, 0, g); block(x - .2, z, 3.9, .22, .65, .4, '#d8d7d0'); addObstacle(x, z, .2, 'post'); }
    // the wheeled bins as they stood (dark body, coloured lid), the grey cabinet in the verge
    for (const [x, z, lid, body] of [[495.2, -527.3, '#2c78c4', '#1f3552'], [495.2, -528.2, '#2c78c4', '#1f3552'], [494.2, -518.9, '#2c78c4', '#1f3552'], [494.2, -519.7, '#d8bd22', '#1f3552'], [494.9, -520.5, '#d8bd22', '#1f3552'], [490.2, -494.3, '#2c78c4', '#1f3552'], [490.2, -495.2, '#2c78c4', '#1f3552'], [489.3, -487.1, '#3c8c3a', '#2f6a30']]) { block(x, z, 0, .6, .95, .65, body); block(x, z, .95, .66, .1, .72, lid); addObstacle(x, z, .38, 'bin'); }
    block(492.6, -483.6, 0, .8, 1.25, .45, '#b4b2aa', .2); addObstacle(492.6, -483.6, .45, 'bin');
    // the round concrete cover of the well in the west verge, its rusty lid and grate
    { const x = 491.2, z = -487.2, g = height(x, z); put(tint(new T.CylinderGeometry(1.5, 1.55, .42, 24).translate(0, .21, 0).toNonIndexed(), '#7e7c76'), x, z, 0, g); put(tint(new T.CylinderGeometry(.4, .4, .03, 16).toNonIndexed(), '#6a4a36'), x - .5, z + .5, 0, g + .43); block(x + .3, z - .3, .42, .9, .025, .65, '#4c4a46', .5, g); addObstacle(x, z, 1.5, 'wall'); }
    // manhole covers seen in the road
    for (const [x, z] of [[498.2, -485], [497.3, -476.2], [493, -451], [488.3, -428.8], [485.3, -418.4]]) put(tint(new T.CylinderGeometry(.36, .36, .012, 18).toNonIndexed(), '#4b4a47'), x, z, 0, height(x, z) + .012);

    // ================= the trodden earth and fallen leaves of the west verge
    { const M = new T.MeshStandardMaterial({ map: photo.pebble, color: new T.Color(.62, .47, .3), roughness: 1, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }); M.defines = { ...M.defines, SNOW_OPEN: '' }; const V = [], U = [], I = [], Z = [-427, -438, -450, -460, -470, -480, -491, -500, -510, -520, -531, -541, -551, -560, -570, -575], n = 6;
      for (const z of Z) for (let i = 0; i <= n; i++) { const a = west(z) + .15, b = road(z) - 3.85, x = a + (b - a) * i / n; V.push(x, .011, z); U.push(x / 2.2, z / 2.2); }
      for (let j = 0; j < Z.length - 1; j++) for (let i = 0; i < n; i++) { const q = j * (n + 1) + i; I.push(q, q + 1, q + n + 1, q + 1, q + n + 2, q + n + 1); }
      const Q = new T.BufferGeometry(); Q.setAttribute('position', new T.Float32BufferAttribute(V, 3)); Q.setAttribute('normal', new T.Float32BufferAttribute(V.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); Q.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); Q.setIndex(I); const m = new T.Mesh(Q, M); m.receiveShadow = true; scene.add(m); }
  },
});
