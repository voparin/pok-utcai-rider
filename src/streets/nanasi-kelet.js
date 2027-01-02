// The east side of Nánási út between z -330 and -130, from the panoramas of photos/cross (2025-09 … 2026-10), docs/utcak/kadosa-kelet.md:
// the corner house of Kadosa utca, the Wellness II gate, the corner of the food court, the fruit stall, the Cziniel confectionery and the wires.
// The wall of growth behind the east fences between z -122 and 63, a continuous mass on the photos: its stretches, height and make-up are read off them,
// the single stems in it are not measured (good to 2-3 m). Between z -96 and -72 the lot is open.
const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); }, TONE = ['d', 'g', 'd', 'g', 'l', 'd', 'g', 'u', 'd', 'g'], tone = k => TONE[hash(k) * TONE.length | 0], DEEP = ['d', 'd', 'g', 'd', 'd', 'g', 'd', 'b', 'd', 'g'], deep = k => DEEP[hash(k) * DEEP.length | 0]; // south of z 90 the walls are darker
const WALL = [];
for (const [z0, z1, x0] of [[-121, -96, 471], [-33, 63, 469.2]]) {
  for (let z = z0, i = 0; z < z1; z += 1.7, i++) { const k = i * 3.7 + z0; WALL.push(['bush', +(x0 + 1.3 + hash(k)).toFixed(2), +(z + hash(k + 1) - .5).toFixed(2), +(2 + hash(k + 2) * 1.3).toFixed(2), undefined, undefined, tone(k + 3)]); }
  for (let z = z0 + 1, i = 0; z < z1; z += 3.6, i++) { const k = i * 7.3 + z0; WALL.push(['broad', +(x0 + 3.6 + hash(k) * 1.5).toFixed(2), +(z + hash(k + 1) - .5).toFixed(2), 1, [2.6 + hash(k + 2), 7 + hash(k + 3) * 3.5, .8], undefined, tone(k + 4)]); } }

// ---- the same side further south, z 90 to 420 (docs/utcak/marcus-aurelius-koz.md and nanasi-koz.md): the green walls behind the fences,
// [z0, z1, x of the front, crown height]
const SOUTH = [];
for (const [z0, z1, x0, top] of [[118, 197, 471, 11], [249, 303, 473.2, 9]]) {
  for (let z = z0, i = 0; z < z1; z += 1.8, i++) { const k = i * 4.3 + z0; SOUTH.push(['bush', +(x0 + 1.4 + hash(k)).toFixed(2), +(z + hash(k + 1) - .5).toFixed(2), +(2.2 + hash(k + 2) * 1.2).toFixed(2), undefined, undefined, deep(k + 3)]); }
  for (let z = z0 + 1, i = 0; z < z1; z += 4, i++) { const k = i * 6.1 + z0; SOUTH.push(['broad', +(x0 + 4 + hash(k) * 2).toFixed(2), +(z + hash(k + 1) - .5).toFixed(2), 1, [3 + hash(k + 2), top - 2 + hash(k + 3) * 4, 1], undefined, deep(k + 4)]); } }
SOUTH.push(...[[470.5, 367.5], [472, 371.5], [470.8, 375.5]].map(([x, z], i) => ['spruce', x, z, 1, [2.4, 7.5 - i * .5, .2]]), ...[[466, 243.5, 1.2], [466.2, 246, 1.5], [469, 236.6, .7], [469.1, 238, .7]].map(([x, z, h]) => ['bush', x, z, h, undefined, undefined, 'g']));
// the big measured trees on the pavement line: the same places and heights, the crowns starting above the parked cars as on the photos
// (measured with the crown down to head height and turned one yellow by the estate's autumn)
const PAVE = [[472.5,130.5,4.6,18],[471.3,136.5,4.6,18],[470.2,148.8,4.2,17],[471.5,160.5,4,14],[473.5,165.5,3,8],[470.5,169.5,4,15],[471.5,180.5,4,16],[470,184.5,3.5,9],[471.5,233.5,4.4,13],[468.6,248.2,4,11],[471.5,251.5,3,9],[471.5,259.5,3,8],[470,263.5,4,12],[470.2,272.2,4,12],[469,278.5,2.6,7],[468.3,283.5,3,9],[472.5,284.5,3,8],[470.5,290.5,3.6,10],[467.5,304.5,4,12],[469.7,313.3,3,8],[466.8,314.1,3,8]];
const MOUTH = [[467.5,322.5,3,9],[464.5,330.5,2.4,7]]; // bare thicket in the December photos, at the lane's south corner
const NONE = [[463.5,354.5],[467.5,371.5],[470.5,377.5],[471.5,384.5]]; // no photo shows a broadleaf here: the hedge, the boards and the dark conifers only
// the measured undergrowth on the pavement line, in the same places: the estate's autumn turned it full yellow, on the October
// and November photos it is dark green with brown (brown alone at the mouth of Nánási köz)
const LOW = [[475.2,281.2,1.6], [475.2,282.8,1.5], [472.2,262.8,1.5], [470.8,322.8,1.5], [475.2,279.8,1.6], [468.9,307.2,1.3], [470.8,179.2,1.5], [469.2,323.2,1.6], [474.2,277.8,1.6], [472.8,273.8,1.5], [469.6,302.8,0.6], [468.9,305.8,1.3], [469.6,304.2,0.6], [475.8,284.2,1.6], [467.8,323.2,1.5], [472.2,264.2,1.6], [472.2,250.2,1.6], [469.0,251.2,1.5], [469.2,249.3,1.6], [469.0,308.8,1.3], [467.8,307.8,1.5], [472.8,271.8,1.6], [467.8,305.2,1.5], [471.8,258.2,1.6], [467.8,309.8,1.6], [468.7,299.8,1.5], [470.8,170.2,1.6], [468.2,303.8,1.6], [470.0,175.2,1.5], [468.8,325.8,1.6], [469.5,280.5,1.5], [470.0,255.8,0.9], [467.2,312.8,1.6], [467.2,325.2,1.5], [468.6,293.8,1.5], [472.2,247.2,1.6], [468.2,302.2,1.6], [466.2,323.8,1.6], [470.2,311.0,1.6], [468.4,295.2,1.6], [468.2,327.8,1.6], [470.8,177.8,1.5], [473.2,275.8,1.5], [467.2,311.2,1.5], [470.4,266.2,1.0], [470.0,257.2,0.8], [469.2,248.4,0.8], [468.9,292.2,1.3], [470.2,176.8,1.5], [470.2,276.0,1.6], [468.6,298.2,1.6], [472.2,261.2,1.6], [464.2,331.8,1.6], [469.2,238.2,1.6], [469.4,282.4,1.6], [470.4,269.3,1.1], [469.4,277.4,1.0], [468.6,296.8,1.5], [470.8,235.8,1.5], [471.3,238.6,1.6], [474.8,286.2,1.5], [471.8,248.8,1.6], [471.2,277.8,1.6], [464.2,334.2,1.6], [472.8,282.2,1.6], [469.8,283.8,1.5], [470.0,182.8,1.3], [470.8,279.2,1.6], [468.2,329.2,1.5], [471.2,288.7,1.5], [469.8,285.2,1.6], [471.2,237.2,1.6], [469.8,234.2,1.6], [463.8,330.2,1.5], [471.0,271.2,1.6], [470.2,170.8,1.5], [469.4,279.0,1.3], [468.8,238.6,1.5], [470.2,180.8,1.5], [461.4,336.8,1.6], [468.8,236.8,1.6], [471.8,287.8,1.6], [472.2,283.8,1.6], [471.8,255.2,1.5], [471.5,272.4,1.8], [471.7,269.3,1.7], [471.0,260.7,1.7], [471.2,262.3,1.7], [471.4,274.7,1.7], [470.9,261.6,1.7], [471.2,265.3,1.8], [470.7,273.3,1.7], [465.7,325.4,1.4], [471.7,253.3,1.7], [470.8,273.0,1.7], [470.4,276.7,1.8], [466.7,302.4,1.7], [470.8,252.3,1.7], [466.7,304.4,1.7], [471.6,361.4,1.1], [467.7,295.7,1.8], [465.5,361.3,1.4], [466.5,362.0,1.4], [472.6,362.6,1.0], [470.6,362.4,0.9], [471.6,362.8,1.0], [473.4,361.3,1.0], [467.4,362.4,1.2], [468.7,362.2,1.4], [469.5,361.6,1.0], [470.4,250.3,1.8], [467.4,361.5,1.4], [474.8,363.2,1.0], [470.5,324.7,1.7], [466.5,368.8,1.5], [475.5,361.5,1.0], [475.8,362.2,1.0]];

export default () => ({
  footprints: [
    [470.6, 105, 477, 105, 477, 117, 470.6, 117], // the white shed with the mono-pitch roof
    [481.6, -283, 484.6, -283.4, 485, -277.4, 482, -277], // the fruit stall
    [478, -98.8, 479.4, -116.3, 492.1, -115.3, 490.7, -97.8], // the derelict house
    [471.6, 75.3, 504.2, 76.5, 503.7, 89.4, 491.2, 88.9, 491.4, 84.9, 471.3, 84.1], // the house with the hip roof
  ],
  // behind the east fences the autumn crowns turn green, olive and yellow-brown as on the bank, not the estate's red (src/nature.js)
  // drives whose mapped line runs over things the photos show: the WellnessOtthon lane north of its island, the gravel mouth north of the green bench,
  // the lane to Kadosa utca (narrow, bins east of it), the drive between the two striped posts
  roads: [[152, 467.1, -184.1, 3.6, 483.2, -183.9, 3.6, 492.7, -183.8, 3.6, 506.1, -183.3, 4, 531.3, -180.7, 4, 552.3, -172.4, 4, 556, -170.9, 4, 557.8, -169.6, 4, 569.6, -161.6, 4, 575.9, -159.5, 4, 585, -161.7, 4, 596, -166.6, 4, 602.9, -165.9, 4, 615.2, -158.8, 4, 615.9, -157.7, 4, 619.9, -151.8, 4, 620.9, -144.2, 4, 618.5, -137.9, 4, 602.4, -133.4, 4, 575.4, -132.5, 4, 558.8, -132.3, 4, 552, -136.7, 4, 547.5, -143.5, 4, 537.6, -145.6, 4], [485, 471, -248.5, 4, 479.5, -251, 4, 491, -250.5, 4, 516.5, -244.1, 4, 524.8, -246.3, 4, 529.3, -250.9, 4, 534.5, -252.8, 4, 541.1, -251.9, 4, 546.6, -248.1, 4, 549.4, -241.5, 2.7, 547.5, -219.5, 2.7, 547.5, -212.9, 2.7], [486, 476.8, -308.2, 4.4, 481, -308, 4.4, 545, -304.6, 5.5]],
  turns: [[466, -125, 490, 95], [462, 95, 500, 420], [488, -412, 530, -346]],
  outlines: [[392, 471.3, 75.4, 504.2, 76.5, 503.7, 89.4, 491.2, 88.9, 491.4, 84.9, 471.1, 84.1]], // without the open porch
  ownhouses: [386, 393, 483, 383, 392, 106],
  // the square at the corner is crushed stone, not grass
  bays: [[475.6, -262, 481, -262, 481, -247.5, 486.5, -247.5, 486.5, -241, 484.6, -239, 484.6, -224, 478, -224, 475.8, -226]],
  // the car park behind the hedge: cars with their noses to it
  pavers: [[477.1, -176, 482.4, -176, 482.4, -140, 477.1, -140]],
  carmix: [[478.6, -299, 1], [478.8, -293.4, 0], [479.8, -172, 7], [479.8, -167.3, 0], [479.8, -164.6, 5], [479.8, -161.8, 6], [467.2, 3.5, 7], [467.1, 11, 0], [467, 35, 1], [466.6, 57, 1], [466.6, 62.5, 2], [466.5, 79.5, 1], [461.4, 327, 0,'#c6c9ca'], [466.7, 118.5, 1, '#2b3036'], [466.7, 133, 0, '#eeeeeb'], [466.7, 140, 5, '#7d8590'], [466.7, 146.5, 6, '#b4b8bb'], [466.7, 151, 0, '#1c1e21'], [466.7, 155.5, 1, '#15171a'], [466.7, 160, 2, '#1b2a46'], [466.7, 170, 5, '#5a5f63'], [466.7, 173.8, 6, '#eeeeeb'], [466.7, 178, 1, '#15171a'], [466.7, 182.5, 0, '#eeeeeb'], [466.7, 190, 1, '#b3221f']],
  cars: [[478.6, -299, 180, 0], [478.8, -293.4, 180, 0], [479.8, -172, 270, 1], [479.8, -167.3, 270, 1], [479.8, -164.6, 270, 1], [479.8, -161.8, 270, 1], [467.2, 3.5, 0, 0], [467.1, 11, 0, 0], [467, 35, 0, 0], [466.6, 57, 0, 0], [466.6, 62.5, 0, 0], [466.5, 79.5, 0, 0], [461.4, 327, 0, 0], [466.7, 118.5, 0, 0], [466.7, 133, 0, 0], [466.7, 140, 0, 0], [466.7, 146.5, 0, 0], [466.7, 151, 0, 0], [466.7, 155.5, 0, 0], [466.7, 160, 0, 0], [466.7, 170, 0, 0], [466.7, 173.8, 0, 0], [466.7, 178, 0, 0], [466.7, 182.5, 0, 0], [466.7, 190, 0, 0]],
  // every car between z 112 and 196 is listed above, from the one drive of 2026-10-02 with its colour: parked.json holds the same cars twice, from different days
  area: [[464.5, 112, 471.8, 112, 471.8, 196, 464.5, 196]],
  // the hedge is clipped and nothing grows out of it towards the pavement; the lane by the fruit stall is open
  noshrub: [...LOW.map(([x, z]) => [x, z, .3]), ...Array.from({ length: 66 }, (_, i) => { const z = -120 + i * 3; return [z < -50 ? 468.6 + Math.max(0, -z - 80) * .045 : 467.6, z, 1.8]; }).filter(q => q[1] < -46 || q[1] > -33), [472.5, -135, 4], [472.5, -130, 4], [479, -295, 4], [479, -301, 4], [478, -287.5, 3.5], ...[-140, -145, -150, -155, -160, -165, -170, -175].map(z => [472.5, z, 4]), [480, -285.5, 5]],
  clear: [...[...PAVE, ...MOUTH, ...NONE].map(([x, z]) => [x, z, .6]), [470, 336, 6], [473, 345, 7], [476, 356, 5], ...Array.from({ length: 14 }, (_, i) => [467.6, -122 + i * 3.8, 2.2]), [475, -94.5, 3.6], [478, -89, 3], [465.8, -97, 1.6], [465.8, -84, 1.6], ...[65.5, 67.5, 69.5, 72, 76, 79, 82, 85, 87].map(z => [468.6, z, 1.9]), [467.8, -80, 2], [467.8, -76, 2], [474.8, -135, 2.6], [474.8, -130.5, 2.6], [479, -295, 3], [479, -301, 3], [484.5, -190.5, 5], ...[-140, -145, -150, -155, -160, -165, -170, -175].flatMap(z => [[474.8, z, 2.6], [479.5, z, 2.8]]), [480, -285.5, 4.5], [479, -290, 3], [482, -146, 6], [482, -156, 6], [482, -166, 6], [482, -174, 4.5], [486, -181, 4], [481, -138, 5], [487, -150, 4], [487, -162, 4]],
  // the trees behind the hedge and the big ones by the corner house
  walks: [[2, 486.7, -347, 488.3, -379, 491.4, -392, 492.7, -406, 493.2, -412, 494.2, -424]],
  plants: [...SOUTH, ...WALL,
    // the trunks seen through the camping's fence and the ivy over the iron bars
    ...[[490.4, -375.2, 3.6, 13], [493.6, -391.6, 3.6, 12], [494.4, -383.8, 3, 12], [496.6, -389, 3.4, 13], [495, -386.8, 2.8, 11]].map(([x, z, R, H], i) => ['broad', x, z, 1, [R, H, 4], undefined, ['g', 'y', 'u', 'd', 'g'][i]]),
    ...Array.from({ length: 12 }, (_, i) => { const z = -398 - i * 1.1; return ['bush', +(493.6 + Math.max(0, -398 - z) * .08 + hash(i) * .4).toFixed(2), z, +(z < -402.5 ? 1.2 + hash(i + 3) * .8 : .6 + hash(i + 3) * .5).toFixed(2), undefined, undefined, ['d', 'g', 'u', 'g'][i % 4]]; }), ...LOW.filter(([, z]) => z < 238.2 || z > 246).map(([x, z, h], i) => ['bush', x, z, z > 230 && z < 240 ? Math.min(h, .8) : h, undefined, undefined, z > 296 ? ['d', 'b', 'd', 'b', 'b'][i % 5] : ['d', 'd', 'g', 'd', 'b'][i % 5]]), ...PAVE.map(([x, z, R, H], i) => ['broad', x, z, 1, [R, H, H < 10 ? 3.2 : 4.4], undefined, deep(i * 3.1 + 7)]), ...MOUTH.map(([x, z, R, H]) => ['bankd', x, z, 1, [R, H, 2], undefined, 'b']), ['spruce', 476.5, -106.5, 1, [2.8, 13, 1]], ['spruce', 475.5, -101.5, 1, [2.4, 11, 1]],
    ...[[472.5, -92, 2], [473.5, -86, 1.6], [472.5, -77.5, 2.4], [471.8, -73.5, 2], [470.8, 72.5, 2.2]].map(([x, z, h]) => ['bush', x, z, h, undefined, undefined, 'g']),
    // the growth before the house with the hip roof: it shows only between these on the photos
    ['broad', 470.2, 73.5, 1, [2.4, 6.5, 1], undefined, 'd'], ...[-173, -167, -161, -155, -149, -143].map(z => ['broad', 478.2, z, .35, [2.7, 4.8, 1.3]]), // the row of round maples behind the hedge
    ['broad', 481, -172.2, .9, [4.5, 15, 3.5]], ['broad', 480.5, -212.8, .5, [1.7, 5.5, 1.3]], ['spruce', 493, -296.5, 1, [2.6, 17, 1.5]], ['spruce', 498.5, -290.3, 1, [2.4, 16, 1.5]], ['poplar', 496, -285, 1, [1.8, 18, 1]], // the tall trees behind the parking by the lane
    ['broad', 478.6, -190.5, .9, [3.8, 10, 2.6]], ['broad', 478.2, -205.5, .5, [1.8, 5, 1.6]]],
  clipped: [[1.3, 475.9, -133, 475.9, -167.2], [1.3, 475.9, -169, 475.9, -177.5], [1.2, 480.3, -263, 480.6, -276], [1.2, 481.6, -289.5, 482, -303]],
  nolamps: [[479, -252.2], [478.7, -245.4], [476.4, -239.3], [477.5, -227.4], [480.5, -311.9], [468.5, -193.9]],

  build: (kit) => { north(kit); older(kit); },
});
// z -411 to -346: the camping's welded wire fence on dark posts, its ivy-grown iron bars at the Monostori út corner, the signs and the wooden pole
const NORTH = [[487.9, -349], [489.6, -379], [492.7, -392], [494, -406], [494.4, -411]];
function north({ T, own, put, box, tint, canvas, tex, addObstacle, height }) {
  const [c, g] = canvas(256, 256); g.strokeStyle = '#6e7a70'; g.lineWidth = 3; for (let x = 2; x <= 256; x += 21) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); } g.lineWidth = 2; for (let y = 3; y <= 256; y += 42) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
  const mesh = new T.MeshStandardMaterial({ map: tex(c), alphaTest: .35, side: T.DoubleSide, roughness: .8 });
  const post = (x, z, h, w, col) => put(tint(box(w, h, w, 0, h / 2, 0), col), x, z, 0, height(x, z));
  for (let i = 1; i < NORTH.length; i++) { const [ax, az] = NORTH[i - 1], [bx, bz] = NORTH[i], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / 2.5)), a = Math.atan2(az - bz, bx - ax);
    for (let k = 0; k < n; k++) { const t = (k + .5) / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t, M = new T.Mesh(new T.PlaneGeometry(L / n, 1.7), mesh); M.position.set(x, height(x, z) + .95, z); M.rotation.y = a; own.add(M);
      post(ax + (bx - ax) * k / n, az + (bz - az) * k / n, 1.95, .07, '#2c3230');
      if (az <= -379 && az > -350) continue; }
    for (let t = 0; t <= L; t += .5) addObstacle(ax + (bx - ax) * t / L, az + (bz - az) * t / L, .2, 'fence'); }
  // the iron bars under the ivy, z -397 to -411
  for (let z = -397; z > -411; z -= .14) { const x = z > -406 ? 492.7 + (-392 - z) / 14 * 1.3 - .08 : 494 + (-406 - z) / 5 * .4 - .08; post(x, z, 1.85, .025, '#5a3a2e'); }
  // no-stopping signs, the back of the sign by the crossing, the wooden pole
  for (const [x, z, back] of [[488.9, -384.7, 0], [488.7, -389.9, 0]]) { post(x, z, 2.4, .07, '#8d9092'); addObstacle(x, z, .12, 'post');
    const [c2, d] = canvas(128, 128); const o = (r, f) => { d.fillStyle = f; d.beginPath(); d.arc(64, 64, r, 0, 7); d.fill(); }; if (back) { o(63, '#8d9092'); } else { o(63, '#c0262b'); o(50, '#1d4f9e'); d.strokeStyle = '#c0262b'; d.lineWidth = 11; for (const s of [1, -1]) { d.beginPath(); d.moveTo(28, 64 - s * 36); d.lineTo(100, 64 + s * 36); d.stroke(); } }
    const M = new T.Mesh(new T.CircleGeometry(.3, 24), new T.MeshStandardMaterial({ map: tex(c2), side: T.DoubleSide, roughness: .7 })); M.position.set(x - .05, height(x, z) + 2.55, z); M.rotation.y = -1.35; own.add(M); }
  put(tint(new T.CylinderGeometry(.11, .16, 8.4, 8).translate(0, 4.2, 0).toNonIndexed(), '#5e4c3c'), 489.7, -376.6, 0, height(489.7, -376.6)); addObstacle(489.7, -376.6, .18, 'post');
}
const older = ({ T, scene, own, put, box, tint, quad, canvas, tex, addObstacle, height, photo }) => {
    const rot = (a, b) => Math.atan2(a[1] - b[1], b[0] - a[0]), len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    // a slab along a -> b, from y0 to y1 above the ground g, t thick
    const rod = (a, b, y0, y1, t, c, g = height((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)) => put(tint(box(len(a, b), y1 - y0, t, 0, (y1 - y0) / 2, 0), c), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, rot(a, b), g + y0);
    const post = (x, z, y0, y1, w, c, g = height(x, z)) => put(tint(box(w, y1 - y0, w, 0, (y1 - y0) / 2, 0), c), x, z, 0, g + y0);
    const block = (x, z, y0, w, h, d, c, a = 0, g = height(x, z)) => put(tint(box(w, h, d, 0, h / 2, 0), c), x, z, a, g + y0);
    const face = (pts, c) => put(quad(pts, c), 0, 0, 0, 0);
    const tri = (a, b, c, col) => face([a, b, c, c], col);
    // a painted board: centre, height of its middle above the ground, size, compass bearing its face looks at
    const board = (x, z, y, w, h, deg, draw, px = 160) => { const [c, g] = canvas(Math.round(w * px), Math.round(h * px)); draw(g, c.width, c.height); const M = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tex(c), roughness: .7, transparent: true, alphaTest: .05 })); M.position.set(x, height(x, z) + y, z); M.rotation.y = Math.PI - deg * Math.PI / 180; own.add(M); };
    const words = (bg, fg, lines, size = .5) => (g, W, H) => { if (bg) { g.fillStyle = bg; g.fillRect(0, 0, W, H); } g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; const n = lines.length; lines.forEach((s, i) => { let f = H / n * (size * 1.6); g.font = `700 ${f}px Arial`; const m = g.measureText(s).width; if (m > W * .94) g.font = `700 ${f * W * .94 / m}px Arial`; g.fillText(s, W / 2, H * (i + .5) / n); }); };

    // ================= the corner house of Nánási út 41–43: the north half pink plaster with a half-hipped gable to the street, the south half bare brick with its gable to the south
    { const g = height(487, -196), V = (x, y, z) => [x, g + y, z];
      const PK = '#cbb2a2', BR = '#a98a68', TL = '#7c4434';
      // north half: walls 4.7 m, ridge east–west at 8.9 m
      const a = [480.8, -203.7], b = [494.7, -202.6], c = [494.1, -195.6], d = [480.6, -195.7];
      for (const [p, q] of [[a, b], [b, c], [d, a]]) rod(p, q, 0, 4.7, .25, PK, g);
      // the street gable with its big four-light window, the sides of the hood tiled
      face([V(480.75, 4.7, -203.2), V(480.75, 7.6, -201.6), V(480.75, 7.6, -198), V(480.75, 4.7, -196.3)], PK); tri(V(480.75, 7.6, -201.6), V(480.75, 8.9, -199.8), V(480.75, 7.6, -198), '#6a4a38');
      for (const [z0, z1, z2] of [[-203.9, -201.9, -200], [-195.6, -197.7, -199.6]]) { face([V(480.3, 4.55, z0), V(480.3, 7.75, z1), V(482.2, 8.9, z2), V(494.5, 8.9, z2)], TL); face([V(480.3, 4.55, z0), V(482.2, 8.9, z2), V(494.5, 8.9, z2), V(494.5, 4.55, z0)], TL);
        rod([480.33, z0], [480.33, z0 + .01], 4.5, 4.6, .1, '#5a3a2c', g); }
      face([V(480.3, 7.75, -201.9), V(480.3, 9.05, -199.8), V(481.6, 9.05, -199.8), V(482.2, 8.9, -200)], '#6e3c2e'); face([V(480.3, 7.75, -197.7), V(480.3, 9.05, -199.8), V(481.6, 9.05, -199.8), V(482.2, 8.9, -199.6)], '#6e3c2e');
      tri(V(494.7, 4.7, -202.6), V(494.4, 8.85, -199.4), V(494.1, 4.7, -195.6), PK);
      const west = (z0, z1, y0, y1, o, col) => rod([480.7 - o, z0], [480.7 - o, z1], y0, y1, .05, col, g);
      west(-201.55, -198.65, 5, 7.3, .06, '#c9bfae'); for (const [z0, z1] of [[-201.45, -200.85], [-200.73, -200.13], [-200.01, -199.41], [-199.29, -198.75]]) west(z0, z1, 5.12, 7.18, .1, '#2a3336');
      west(-200.3, -199.1, 1.1, 2.75, .06, '#d6d0c0'); west(-200.2, -199.2, 1.2, 2.65, .1, '#2a3336'); west(-199.72, -199.68, 1.2, 2.65, .12, '#d6d0c0'); west(-202.7, -201.7, 0, 2.2, .1, '#5a3c2a'); post(480.55, -203.3, 0, 4.6, .1, '#8d8a80', g);
      // south half: brick, gable to the south with its ridge north–south, the long slope to the east
      const e = [479.8, -188], f = [493.4, -187], h = [494, -195.6], i = [480.5, -195.7];
      rod(e, f, 0, 3.8, .3, BR, g); rod(e, i, 0, 5.6, .3, BR, g); rod(f, h, 0, 3.8, .3, BR, g);
      tri(V(479.8, 3.8, -187.95), V(484.2, 8.4, -187.65), V(493.4, 3.8, -187), BR); face([V(479.8, 3.8, -187.95), V(479.8, 5.6, -187.95), V(484.2, 8.4, -187.65), V(484.2, 3.8, -187.65)], BR);
      face([V(479.4, 5.5, -187.6), V(484.2, 8.55, -187.3), V(485, 8.55, -196), V(480.2, 5.5, -196)], '#5d4438'); face([V(484.2, 8.55, -187.3), V(493.9, 3.75, -186.6), V(494.4, 3.75, -196), V(485, 8.55, -196)], '#5d4438');
      tri(V(480.5, 5.6, -195.7), V(485, 8.4, -195.7), V(494, 3.8, -195.6), BR);
      for (const [x, y0, y1, w] of [[487.8, 1.2, 2.2, .8], [483.6, 5.2, 5.75, .18], [484.3, 5.2, 5.75, .18]]) rod([x - w / 2, -187.45 + (x - 484) * .07], [x + w / 2, -187.45 + (x - 484) * .07], y0, y1, .08, '#2b251f', g);
      block(482.2, -189.2, 6.4, .5, 2.3, .5, '#7d6350', 0, g); }
    // its white bar fence with green frame and the lattice gate, along the pavement
    { const run2 = [[476.3, -209.3], [476.9, -199.2]]; for (const y of [.12, 1.55]) rod(...run2, y, y + .06, .05, '#3f6a4c'); for (let t = .03; t < 1; t += .055) post(...lerp(...run2, t), .12, 1.6, .045, '#dcdcd4'); for (const t of [0, 1]) post(...lerp(...run2, t), 0, 1.7, .08, '#3f6a4c');
      for (const y of [.15, .9, 1.7]) rod([476.9, -199.2], [477, -197.6], y, y + .04, .04, '#5f7a62'); for (let t = .05; t < 1; t += .1) post(...lerp([476.9, -199.2], [477, -197.6], t), .15, 1.72, .018, '#7d8a7c'); post(477, -197.6, 0, 1.8, .08, '#3f6a4c'); for (let t = 0; t <= 1; t += .07) addObstacle(...lerp([476.3, -209.3], [477, -197.6], t), .2, 'fence');
      board(476.33, -206.5, 1.35, .45, .3, 270, words('#ece9dc', '#222', ['Kadosa u.']), 300); }

    // ================= Római WellnessOtthon II: the named beam over the drive, the brown gatehouse, the red barriers
    { const G = '#6b4f3c';
      for (const z of [-187.2, -172.4]) { post(496, z, 0, 4.4, .6, G); addObstacle(496, z, .4, 'post'); }
      rod([496, -188], [496, -171.6], 4.35, 5.4, .5, '#4a3a30'); board(495.7, -180, 4.87, 10.5, .8, 270, words(null, '#f0ede4', ['Római WellnessOtthon II.'], .55), 90);
      rod([496.3, -175.4], [496.3, -166], 0, 3.3, .5, '#8a6448'); rod([496.3, -175.4], [496.3, -166], 3.3, 3.45, .8, '#5d4a3c');
      // two barrier posts on the island, the arms raised so that the drive stays open
      for (const [x, z] of [[480.6, -181.4], [485.5, -181.4]]) { block(x, z, 0, .35, 1.1, .35, '#d8561f'); post(x, z, 1.1, 4.1, .1, '#e8e4da'); for (let y = 1.5; y < 4; y += .7) post(x, z, y, y + .3, .11, '#c4372a'); addObstacle(x, z, .25, 'post'); }
      for (const [a, b] of [[[482, -186.6], [492, -186.3]], [[482, -176.6], [492, -176.3]]]) { for (const y of [.55, 1]) rod(a, b, y, y + .05, .05, '#d5d8d6'); for (let t = 0; t <= 1.01; t += .2) { const q = lerp(a, b, t); post(...q, 0, 1.05, .06, '#d5d8d6'); } for (let t = 0; t <= 1; t += .07) addObstacle(...lerp(a, b, t), .25, 'fence'); }
      block(476.4, -186.3, 0, .35, 1.05, .3, '#5c5f50'); addObstacle(476.4, -186.3, .2, 'post'); }

    // ================= the corner furniture of Nánási út north of Kadosa utca
    const stand = (x0, z0, x1, z1, n = 5) => { for (let i = 0; i < n; i++) { const q = lerp([x0, z0], [x1, z1], i / (n - 1)); for (const d of [-.18, .18]) post(q[0] + d, q[1], 0, .65, .04, '#c4c8c8'); block(q[0], q[1], .62, .4, .04, .04, '#c4c8c8'); addObstacle(...q, .25, 'post'); } };
    stand(478.3, -224.4, 481.6, -224.8);
    // cash machine, the green information board
    block(479.2, -230.2, 0, .75, 1.7, .6, '#d9b12a'); block(478.82, -230.2, .9, .04, .55, .45, '#27343c'); board(478.8, -230.2, 1.92, .6, .35, 270, words('#e8c21e', '#14365c', ['ATM']), 220); addObstacle(479.2, -230.2, .45, 'post');
    for (const z of [-228.3, -227.2]) post(479.6, z, 0, 2, .08, '#2f4a32'); board(479.55, -227.75, 1.45, 1.3, 1.05, 270, (g, W, H) => { g.fillStyle = '#1f2a20'; g.fillRect(0, 0, W, H); g.fillStyle = '#9ec43a'; g.fillRect(6, 6, W - 12, H - 12); g.fillStyle = '#eef0e4'; for (let i = 0; i < 4; i++) g.fillRect(W * .55, H * (.14 + i * .2), W * .36, H * .15); g.fillRect(W * .1, H * .2, W * .36, H * .66); });
    // the crushed stone of the square
    { const M = new T.MeshStandardMaterial({ map: photo.pebble, color: new T.Color(.95, .9, .8), roughness: 1, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
      for (const [x0, x1, z0, z1] of [[475.8, 484.6, -241, -224], [475.6, 486.5, -247.5, -241], [475.6, 481, -262, -247.5]]) { const nx = Math.ceil((x1 - x0) / 1.5), nz = Math.ceil((z1 - z0) / 1.5), V = [], U = [], I = [];
        for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = x0 + (x1 - x0) * i / nx, z = z0 + (z1 - z0) * j / nz; V.push(x, .009, z); U.push(x / 2, z / 2); }
        for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const q = j * (nx + 1) + i; I.push(q, q + nx + 1, q + 1, q + 1, q + nx + 1, q + nx + 2); }
        const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(V, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(V.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); G.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); G.setIndex(I); const m = new T.Mesh(G, M); m.receiveShadow = true; scene.add(m); } }
    // the green bench (red until the summer of 2026) and the green telephone booth with its yellow panels and domed head
    block(479.4, -245.6, .42, .45, .06, 1.7, '#4c9a3c'); block(479.65, -245.6, .62, .06, .25, 1.7, '#4c9a3c'); for (const d of [-.7, .7]) post(479.4, -245.6 + d, 0, .42, .1, '#8d8f88'); addObstacle(479.4, -245.6, .5, 'bench');
    { const x = 480.7, z = -243.8; for (const a of [-.42, .42]) for (const b of [-.42, .42]) post(x + a, z + b, 0, 2.3, .1, '#1f4a34'); block(x, z, 0, .94, .12, .94, '#1f4a34'); block(x, z, 2.2, 1, .2, 1, '#1f4a34');
      for (const [dx, dz, w, d] of [[0, -.42, .76, .03], [0, .42, .76, .03], [.42, 0, .03, .76], [-.42, 0, .03, .76]]) { block(x + dx, z + dz, .12, w, .5, d, '#d9b92a'); block(x + dx, z + dz, .66, w, 1.5, d, '#8fa8a8'); block(x + dx, z + dz, 1.9, w, .06, d, '#1f4a34'); }
      put(tint(new T.SphereGeometry(.52, 12, 6, 0, 6.3, 0, 1.57).scale(1, .65, 1).toNonIndexed(), '#1f4a34'), x, z, 0, height(x, z) + 2.4); for (const [dx, dz] of [[-.51, 0], [.51, 0], [0, -.51], [0, .51]]) block(x + dx, z + dz, 2.42, dx ? .03 : .55, .22, dz ? .03 : .55, '#d9b92a'); addObstacle(x, z, .62, 'post'); }
    // the wooden pole with its grey cabinet, the blue one-way arrow by the bench, the green litter bin on the sign post, the pale bollard
    put(tint(new T.CylinderGeometry(.11, .15, 8, 8).translate(0, 4, 0).toNonIndexed(), '#8a7458'), 478.9, -241, 0, height(478.9, -241)); block(478.9, -240.75, 0, .3, .95, .2, '#a9a79c'); block(478.75, -241, 1.7, .05, .5, .24, '#2b5ea8'); addObstacle(478.9, -241, .18, 'post');
    put(tint(new T.CylinderGeometry(.23, .18, .7, 10).translate(0, .75, 0).toNonIndexed(), '#5da832'), 476.3, -237.3, 0, height(476.3, -237.3)); post(476.3, -237.3, 0, .45, .07, '#5a5c58'); addObstacle(476.3, -237.3, .25, 'bin');
    put(tint(new T.CylinderGeometry(.13, .13, .8, 10).translate(0, .4, 0).toNonIndexed(), '#9fc4ba'), 478.9, -237.6, 0, height(478.9, -237.6)); addObstacle(478.9, -237.6, .15, 'post');
    // two bicycles leaning by the pole
    for (const [z, c] of [[-239.7, '#23262a'], [-238.9, '#33383d']]) { const x = 479.9, g = height(x, z); for (const d of [-.52, .52]) put(tint(new T.TorusGeometry(.33, .028, 5, 16).toNonIndexed(), '#1b1b1b'), x + d, z, 0, g + .34);
      rod([x - .5, z], [x + .02, z], .34, .38, .04, c, g); rod([x - .2, z], [x + .42, z], .72, .76, .04, c, g); post(x - .2, z, .36, .95, .04, c, g); post(x + .45, z, .34, 1.05, .04, c, g); block(x - .22, z, .93, .24, .05, .08, '#111', 0, g); block(x - .5, z, .5, .3, .28, .2, '#1b1d20', 0, g); addObstacle(x, z, .4, 'post'); }
    // the rose bed and low shrubs before the café
    for (let i = 0; i < 130; i++) { const h = k => Math.abs(Math.sin(k * 12.9898) * 43758.5453) % 1, x = 478.6 + h(i + 1) * 3, z = -236.8 + h(i + 77) * 4.6, s = .11 + h(i + 31) * .16; put(tint(new T.IcosahedronGeometry(s, 1).scale(1, .8, 1).toNonIndexed(), ['#3f5d2c', '#4d6b30', '#35522a', '#a33a3a'][i % 7 ? i % 3 : 3]), x, z, i, height(x, z) + s * .6); }
    for (let z = -236.5; z < -232; z += 1) addObstacle(480, z, .9, 'fence');
    // the tall pruned trunks wrapped in ivy and the clipped tall cone beyond the side road
    { const h = k => Math.abs(Math.sin(k * 12.9898) * 43758.5453) % 1, ivy = (x, z, H, R, n) => { const g = height(x, z); put(tint(new T.CylinderGeometry(.16, .3, H + 1.4, 8).translate(0, (H + 1.4) / 2, 0).toNonIndexed(), '#77685a'), x, z, 0, g);
          for (let i = 0; i < n; i++) { const t = h(i + 3), a = h(i + 50) * 6.283, r = R * (1 - .45 * t) * (.55 + h(i + 9) * .5); put(tint(new T.IcosahedronGeometry(.27 + h(i + 13) * .18, 0).toNonIndexed(), ['#2f4a22', '#3d5a26', '#4a6a2c'][i % 3]), x + Math.cos(a) * r, z + Math.sin(a) * r, i, g + .3 + t * (H - .6)); } addObstacle(x, z, .5, 'post'); };
      ivy(484.3, -254.5, 13, 1.25, 210); ivy(482, -228.8, 11, 1.2, 190); ivy(486, -228.4, 12.5, 1.25, 210);
      put(tint(new T.ConeGeometry(.95, 4.3, 10).translate(0, 2.35, 0).toNonIndexed(), '#2e4a26'), 491.3, -256.3, 0, height(491.3, -256.3)); addObstacle(491.3, -256.3, .8, 'post'); }
    // the tall black sign of the courtyard with its name plates (only one name could be read)
    post(481.2, -258.2, 0, 4.6, .14, '#202224'); post(481.2, -256.9, 0, 4.6, .14, '#202224'); block(481.2, -257.55, .9, .16, 3.7, 1.25, '#26282a'); addObstacle(481.2, -257.55, .75, 'post');
    ['', '', '', '', 'VIRÁG', ''].forEach((s, i) => board(481.1, -257.55, 4.2 - i * .52, 1.1, .4, 270, words(['#4f9a3c', '#e8e6de', '#e8c21e', '#e8e6de', '#e3c9d2', '#e8e6de'][i], '#3a1f24', [s || ' ']), 120));
    // the raised red-white barrier of the side road
    block(486.6, -248.2, 0, .3, 1.05, .3, '#c4372a'); rod([486.6, -248.4], [486.6, -253.6], 3.5, 3.62, .09, '#e8e4da'); for (let z = -248.6; z > -253.4; z -= 1) rod([486.62, z], [486.62, z - .45], 3.49, 3.63, .1, '#c4372a'); post(486.6, -248.3, 1.05, 3.6, .1, '#c4372a'); addObstacle(486.6, -248.2, .2, 'post');
    // the fruit stall "Dióbél" with its striped awning and chalk boards
    { const g = height(483, -280); for (const [a, b] of [[[484.7, -283.3], [485, -277.4]], [[481.8, -283], [484.7, -283.3]], [[482, -277], [485, -277.4]]]) rod(a, b, 0, 2.6, .12, '#1d1c1a', g); block(483.2, -280.2, 2.6, 3.5, .2, 6.6, '#232220', .05, g);
      for (let z = -283; z < -277.2; z += .6) { rod([481.2, z], [481.2, z + .3], 2.2, 2.45, .5, '#e8e4da', g); rod([481.2, z + .3], [481.2, z + .6], 2.2, 2.45, .5, '#b8382e', g); }
      for (const z of [-282, -280.6, -279.2, -277.8]) { block(482.4, z, 0, .9, .8, 1.1, '#6a4a2e', 0, g); block(482.4, z, .8, .8, .18, 1, ['#b8382e', '#c99a2e', '#4a7a32', '#8a5a2c'][Math.round(-z * 10 / 14) % 4], 0, g); addObstacle(482.4, z, .55, 'post'); }
      board(480.9, -283.4, .75, .8, 1, 270, words('#181816', '#f0e8d0', ['Dióbél', 'EXTRA']), 120); board(481.1, -276.6, 1.3, .9, .65, 270, words('#181816', '#f0e8d0', ['Dióbél', '3598'], .5), 140); }
    // the two advertising boards on posts
    for (const [z0, z1, bg, fg, s] of [[-304, -301.2, '#eef0f2', '#1b4f8c', ['KAJAK-KENU', 'KÖLCSÖNZŐ']], [-300.4, -297, '#e07a34', '#fff', ['Önkiszolgáló', 'kutyamosó', 'és mosoda']]]) { for (const z of [z0 + .2, z1 - .2]) { post(486, z, 0, 2.9, .1, '#4a4c4e'); addObstacle(486, z, .1, 'post'); } board(485.9, (z0 + z1) / 2, 2.25, z1 - z0, 1.3, 270, words(bg, fg, s, .5), 100); }
    board(485.9, -302.6, 1.15, 2.2, .7, 270, words('#123a24', '#9fd25a', ['SPORT- ÉS KALANDTÁBOR']), 100);
    // the long printed hoarding of the café at its car park
    rod([485.1, -326], [485.1, -311], 0, 2.9, .12, '#b9a67e');
    // lower row of printed pictures, in turn white with fruit, yellow-green, dark cake and coffee photographs
    [['#efe9e6', '#c4556a'], ['#c3cd58', '#c3cd58'], ['#3a2c26', '#e8d8c4'], ['#d8a878', '#f0e2cc'], ['#c9bf4e', '#f4f0d8'], ['#2b2220', '#c8a070']].forEach(([bg, fg], i) => board(484.96, -324.7 + i * 2.45, 1.05, 2.4, 1.75, 270, (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = fg; const h = k => Math.abs(Math.sin((k + i * 17) * 12.9898) * 43758.5453) % 1; for (let k = 0; k < 14; k++) { g.beginPath(); g.ellipse(W * h(k + 1), H * (.35 + .55 * h(k + 40)), W * (.03 + .08 * h(k + 80)), H * (.03 + .08 * h(k + 9)), h(k) * 3, 0, 7); g.fill(); } }, 70));
    // the upper band: round emblems, the white panel with the name, the green one with the offer and the arrow to the car park
    board(484.95, -323.8, 2.45, 4.3, .85, 270, (g, W, H) => { g.fillStyle = '#a7c23a'; g.fillRect(0, 0, W, H); for (let i = 0; i < 4; i++) { g.fillStyle = '#eef0e4'; g.beginPath(); g.arc(W * (.13 + i * .245), H / 2, H * .4, 0, 7); g.fill(); g.fillStyle = '#8aa03a'; g.fillRect(W * (.13 + i * .245) - H * .16, H * .42, H * .32, H * .2); } }, 90);
    board(484.95, -319.4, 2.45, 4.4, .85, 270, words('#f2f0e8', '#33261e', ['Cziniel', 'cukrászda és kávéház'], .55), 90);
    board(484.95, -314.1, 2.45, 6, .85, 270, words('#a7c23a', '#fff', ['TORTÁK • BRUNCH • SÓS & ÉDES', 'P → Parkoló'], .5), 90);
    // the ivy that grows over the north end of the hoarding
    { const h = k => Math.abs(Math.sin(k * 12.9898) * 43758.5453) % 1, g = height(484.4, -326); for (let i = 0; i < 230; i++) { const t = h(i + 3), a = h(i + 50) * 6.283, r = 1.25 * (1 - .65 * t) * (.4 + h(i + 9) * .7); put(tint(new T.IcosahedronGeometry(.24 + h(i + 13) * .16, 0).toNonIndexed(), ['#2f4a22', '#3d5a26', '#4a6a2c'][i % 3]), 484.4 + Math.cos(a) * r, -326 + Math.sin(a) * r, i, g + .2 + t * 3.9); } addObstacle(484.4, -326, 1, 'post'); }
    // red-white posts at the mouth of the car park
    for (const [x, z] of [[480.2, -311], [479.6, -305]]) { for (let y = 0; y < 1.05; y += .21) post(x, z, y, y + .21, .1, Math.round(y / .21) % 2 ? '#eeeae0' : '#c4372a'); block(x, z, 0, .3, .06, .3, '#2a2c2e'); addObstacle(x, z, .12, 'post'); }
    for (let z = -326; z <= -311; z += .8) addObstacle(485.1, z, .4, 'fence');

    // ================= the confectioner's house (map building 393): low grey house under a brown tiled hip roof with a flat dormer band to the street
    { const p = [[492.2, -323.8], [492.6, -334.3], [492.9, -340.4], [494.5, -340.3], [494.9, -348.7], [505.9, -348.2], [505.5, -338.8], [506.8, -338.7], [506.1, -323.2]], g = height(499, -336), W = '#cfcdc6', TL = '#6e4232';
      for (let i = 0; i < p.length; i++) rod(p[i], p[(i + 1) % p.length], 0, 3.6, .25, W, g);
      const V = (x, y, z) => [x, g + y, z], e = [[491.7, -323.4], [492.4, -348.9], [507, -348.4], [506.6, -322.8]], r0 = V(499.5, 6.7, -330), r1 = V(499.8, 6.7, -342);
      face([V(e[0][0], 3.5, e[0][1]), r0, r1, V(e[1][0], 3.5, e[1][1])], TL); face([V(e[3][0], 3.5, e[3][1]), r0, r1, V(e[2][0], 3.5, e[2][1])], TL); tri(V(e[0][0], 3.5, e[0][1]), V(e[3][0], 3.5, e[3][1]), r0, TL); tri(V(e[1][0], 3.5, e[1][1]), V(e[2][0], 3.5, e[2][1]), r1, TL);
      block(495, -333.5, 4, 3.4, 1.9, 9, '#8e8f92', .03, g); block(495, -333.5, 5.9, 3.7, .12, 9.3, '#54565a', .03, g); for (const z of [-336.5, -333.5, -330.5]) { rod([493.22, z - .9], [493.28, z + .9], 4.5, 5.55, .05, '#e8e8e4', g); rod([493.18, z - .8], [493.24, z + .8], 4.58, 5.47, .05, '#3c4a52', g); }
      const zf = x => -323.8 - (x - 492.2) * 10.5 / .4; // the street wall runs from (492.2,-323.8) to (492.9,-340.4)
      for (const [z, w, h] of [[-326, 1.1, 2.5], [-329.6, 2.4, 2.6], [-332.8, 2.4, 2.6], [-336, 2.4, 2.6], [-339, 1.6, 2.6]]) { const x = 492.2 + (-323.8 - z) * .042 - .16; rod([x, z - w / 2], [x, z + w / 2], .1, h, .05, '#26282a', g); rod([x - .03, z - w / 2 + .12], [x - .03, z + w / 2 - .12], .22, h - .12, .05, '#3f5058', g); }
      board(492.0, -341, 3.1, 1.6, .7, 270, words('#1c1c1e', '#f0ede4', ['Cziniel']), 140);
      for (const [x, z] of [[488, -340], [488, -343.4], [488, -346.8], [490.3, -345]]) { post(x, z, 0, 2.3, .07, '#dcdcd6', g); put(tint(new T.ConeGeometry(1.45, .5, 8).translate(0, .25, 0).toNonIndexed(), '#eeeae0'), x, z, 0, g + 2.15); post(x, z, 0, .72, .5, '#4a4644', g); addObstacle(x, z, .5, 'post'); } }

    // the two clipped thujas in barrels at the Wellness drive
    for (const x of [477.6, 480.6]) { put(tint(new T.CylinderGeometry(.34, .3, .6, 12).translate(0, .3, 0).toNonIndexed(), '#5a3a26'), x, -180.2, 0, height(x, -180.2)); put(tint(new T.ConeGeometry(.3, 1.5, 10).translate(0, 1.3, 0).toNonIndexed(), '#8a7c34'), x, -180.2, 0, height(x, -180.2)); addObstacle(x, -180.2, .35, 'post'); }
    // containers: blue paper and a black one before the hoarding, the green one with cardboard by the lane at the fruit stall
    for (const [x, z, c, w] of [[483.9, -316, '#1f4f9e', 1.2], [484, -312.6, '#232527', .7], [483.6, -286, '#4c8f4a', 1.3]]) { block(x, z, .15, w, 1.05, w, c); block(x, z, 1.2, w * .85, .2, w * .85, c); addObstacle(x, z, w / 2, 'bin'); }
    block(483.6, -286.3, 1.4, .8, .35, .6, '#a9814f', .4);

    // by the cash machine the lit screen high on its two posts and the framed poster below it (panorama beside 481,-230)
    for (const z of [-232.3, -230.9]) post(480.1, z, 0, 4.8, .09, '#3a3d40'); board(480, -231.6, 4.1, 1.8, 1.2, 270, words('#8a3f8c', '#f2d8f2', ['Omega', '———'], .5), 90);
    for (const z of [-229.3, -228.3]) post(481, z, 0, 2.2, .07, '#2b2e30'); board(480.93, -228.8, 1.6, 1.15, 1.15, 270, words('#2f7f8c', '#fff', ['AMFI', 'FESZT'], .55), 110); addObstacle(481, -228.8, .5, 'post'); addObstacle(480.1, -231.6, .5, 'post');

    // the white tube hoops on the grass strip between the road and the pavement north of -130 (gridview, way 517)
    for (let z = -134; z >= -144; z -= 2.5) { for (const d of [-.45, .45]) post(475.3, z + d, 0, .72, .055, '#d9dcda'); rod([475.3, z - .48], [475.3, z + .48], .68, .735, .055, '#d9dcda'); addObstacle(475.3, z, .35, 'post'); }

    // the strawberry by the road that advertises the fruit stall
    { const x = 479, z = -289.4, g = height(x, z); put(tint(new T.ConeGeometry(.3, .6, 10).rotateX(Math.PI).translate(0, .55, 0).toNonIndexed(), '#c4332a'), x, z, 0, g); put(tint(new T.ConeGeometry(.2, .14, 8).translate(0, .92, 0).toNonIndexed(), '#3f7a2c'), x, z, 0, g); post(x, z, 0, .3, .06, '#4a4a48'); addObstacle(x, z, .3, 'post'); }

    // ================= overhead: the wooden poles with their wires and the strings of lime-green lamp shades
    const wire = (a, b, sag, lamps) => { const n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 1.2)); let q = null; for (let i = 0; i <= n; i++) { const t = i / n, p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t];
          if (q) face([q, p, [p[0], p[1] + .025, p[2]], [q[0], q[1] + .025, q[2]]], '#2a2b2c');
          if (lamps && i && i < n) put(tint(new T.CylinderGeometry(.11, .24, .24, 8).toNonIndexed(), '#a9d63a'), p[0], p[2], 0, p[1] - .2); q = p; } };
    for (const [x, z, h] of [[475.9, -171, 8], [476.9, -209.2, 8], [476.9, -231.2, 8], [478.6, -259.5, 7.5], [480.4, -300.5, 7.5]]) { put(tint(new T.CylinderGeometry(.11, .15, h, 8).translate(0, h / 2, 0).toNonIndexed(), '#8a7458'), x, z, 0, height(x, z)); addObstacle(x, z, .17, 'post'); }
    { const x = 479.3, z = -285.6, a = [x, height(x, z) + 7, z - 1.6], b = [x, height(x, z), z + .6]; face([a, b, [b[0] + .2, b[1], b[2]], [a[0] + .2, a[1], a[2]]], '#7c6648'); addObstacle(x, z + .6, .15, 'post'); } // the strut leaning on the pole
    const Y = (x, z, y) => [x, height(x, z) + y, z];
    wire(Y(476.9, -231.2, 5), Y(481.2, -257.5, 4.7), .5, 1); wire(Y(481.2, -257.5, 4.7), Y(478.6, -282, 4.9), .5, 1); wire(Y(476.9, -231.2, 4.9), Y(486.6, -252.5, 4.4), .5, 1);
    for (const [a, b] of [[[476.9, -231.2], [478.6, -259.5]], [[478.6, -259.5], [480.4, -300.5]], [[476.9, -231.2], [477.2, -211.1]]]) for (const [dy, dx] of [[0, -.3], [0, .3], [.7, 0]]) wire(Y(a[0] + dx, a[1], 6.7 + dy), Y(b[0] + dx, b[1], 6.7 + dy), .3, 0);
    // ================= south of z -130: the car park's barrier, the derelict house, the gates and the house before Kadosa… (panoramas of 2025 and 2026)
    { const solid = (a, b, r = .25) => { for (let t = 0, n = Math.ceil(len(a, b) / .5); t <= n; t++) addObstacle(...lerp(a, b, t / n), r, 'fence'); };
      // barrier: orange post with its white arm down across the set-stone drive
      block(470.2, -121.8, 0, .4, 1.1, .4, '#d8561f'); rod([470.2, -122], [470.3, -127.4], .9, .98, .08, '#e8e6e0'); solid([470.2, -121.8], [470.3, -127.4]);
      // two verandahs' worth of derelict house: white render falling off the brick, one roof sloping down to the east, rusty balcony fronts towards the street
      { const g = height(485, -107), V = (x, y, z) => [x, g + y, z], P = [[478, -98.8], [479.4, -116.3], [492.1, -115.3], [490.7, -97.8]], H = [7.9, 7.9, 5.6, 5.6], W = '#cfccc2', BK = '#9a5c42';
        P.forEach((a, i) => { const j = (i + 1) % 4, b = P[j]; face([V(a[0], -.3, a[1]), V(b[0], -.3, b[1]), V(b[0], H[j], b[1]), V(a[0], H[i], a[1])], W); solid(a, b); });
        face(P.map((p, i) => V(p[0], H[i] + .05, p[1])), '#4a3f38');
        // bare brick along the top of the south wall, the narrow window and the crack below it
        face([V(478, 6.9, -98.72), V(490.7, 4.9, -97.72), V(490.7, 5.6, -97.72), V(478, 7.9, -98.72)], BK);
        rod([486.4, -98.02], [486.9, -97.98], 3.3, 4.9, .08, '#3a2c22', g); rod([484.2, -98.2], [484.32, -98.19], 2.2, 4.6, .05, '#55483c', g);
        // west front: the dark gallery of rusty sheet panels upstairs under its roof, openings below
        for (let z = -100.5, i = 0; z > -115; z -= 1.2, i++) { const x = 477.95 + (-98.8 - z) * .08; rod([x - .5, z], [x - .5 - .09, z - 1.15], 3.2, 4.2, .05, ['#5a3a2c', '#4c3227', '#634330'][i % 3], g); post(x - .55, z - .55, 3.2, 5.6, .08, '#3a2a22', g); face([V(x + .02, 3.3, z), V(x - .07, 3.3, z - 1.1), V(x - .07, 5.5, z - 1.1), V(x + .02, 5.5, z)], '#2a2421'); face([V(x - .7, 5.6, z), V(x - .8, 5.6, z - 1.2), V(x + .05, 5.95, z - 1.2), V(x + .15, 5.95, z)], '#3d332d'); face([V(x - .6, 3.2, z), V(x - .7, 3.2, z - 1.2), V(x, 3.2, z - 1.2), V(x + .1, 3.2, z)], '#6d6a63'); } }
      // wires along the fence, pole to pole
      for (const [y, d] of [[6.2, 0], [5.6, .2], [5.1, -.2]]) { const a = [469.2 + d, -121.3], b = [466.2 + d, -71.8]; put(tint(box(len(a, b), .025, .025, 0, 0, 0), '#222'), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, rot(a, b), height(467.7, -96) + y); }
      // signs: the plates under the no-parking sign, the pedestrian warning's direction board, the two plates under the cycle warning
      board(466, -96.33, 1.55, .42, .5, 6, words('#eceae2', '#26282a', ['——', '———', '——'], .4), 120);
      board(466.1, -1.73, 1.8, .9, .75, 6, (g, W, H) => { g.fillStyle = '#f2f1ea'; g.fillRect(0, 0, W, H); for (const [y, c] of [[.26, '#e8c021'], [.5, '#1c5fa8'], [.74, '#3f9b46']]) { g.fillStyle = c; g.fillRect(0, H * y, W, H * .22); g.fillStyle = c === '#e8c021' ? '#222' : '#fff'; g.fillRect(W * .08, H * (y + .09), W * .6, H * .04); g.beginPath(); g.arc(W * .86, H * (y + .11), H * .07, 0, 7); g.fill(); } g.fillStyle = '#333'; g.fillRect(W * .1, H * .09, W * .7, H * .05); }, 160);
      board(466, 23.37, 1.85, .55, .25, 6, words('#f2f1ea', '#111', ['⟵⟶'], .8), 160); board(466, 23.37, 1.52, .55, .34, 6, words('#2f8a42', '#e8d22a', ['●  ▶'], .7), 160);
      // the yellow marker, the small grey cabinet, the concrete marker post on the shoulder
      block(468.3, 17.8, 0, .25, .85, .2, '#c9a21c'); block(468.3, 17.68, .25, .12, .4, .02, '#222'); block(468.4, 42, .5, .35, .8, .55, '#b9bbb4'); post(468.4, 42, 0, .5, .12, '#8d8f89'); block(467.9, 56, 0, .16, .9, .16, '#d8d6cc');
      for (const [x, z] of [[468.3, 17.8], [468.4, 42], [467.9, 56]]) addObstacle(x, z, .2, 'post');
      // the double gate at z 65-70: rusty frame hung with green netting, the letter box and the notices
      { const a = [469.3, 65], b = [469.4, 70], R = '#8a5232'; rod(a, b, .15, 1.85, .03, '#4f6b52'); for (const y of [.12, 1.85]) rod(a, b, y, y + .07, .07, R); for (const t of [0, .5, 1]) post(...lerp(a, b, t), 0, 1.95, .1, R); for (let t = .05; t < 1; t += .07) post(...lerp(a, b, t), .15, 2.0, .025, R); solid(a, b);
        for (const [z, y, w, h, c] of [[66, .85, .45, .32, '#e8e6de'], [67.3, .8, .35, .5, '#e8e6de'], [68.7, .9, .3, .22, '#e3c524'], [69.3, .85, .3, .45, '#e8e6de']]) block(469.26, z, y, .03, h, w, c); }
      // between the gate and the house: the same height of dark bars
      { const a = [469.4, 70], b = [468.6, 75.2]; for (const y of [.2, 1.5]) rod(a, b, y, y + .05, .05, '#2b2c2e'); for (let t = 0; t <= 1; t += .025) post(...lerp(a, b, t), .1, 1.65, .025, '#2b2c2e'); solid(a, b); }
      // the single-storey house: pale render, red-brown tiled hip roof, brown windows
      { const g = height(480, 80), V = (x, y, z) => [x, g + y, z], W = '#d3cdbd', TL = '#94503a';
        const P = [[471.6, 75.3], [504.2, 76.5], [503.7, 89.4], [491.2, 88.9], [491.4, 84.9], [471.3, 84.1]];
        P.forEach((a, i) => { const b = P[(i + 1) % P.length]; face([V(a[0], -.3, a[1]), V(b[0], -.3, b[1]), V(b[0], 3.1, b[1]), V(a[0], 3.1, a[1])], W); solid(a, b); });
        const hip = (x0, x1, z0, z1, h0, h1) => { const m = (z0 + z1) / 2, d = (z1 - z0) / 2, A = V(x0, h0, z0), B = V(x1, h0, z0), C = V(x1, h0, z1), D = V(x0, h0, z1), E = V(x0 + d, h1, m), F = V(x1 - d, h1, m); face([A, B, F, E], TL); face([D, E, F, C], TL); tri(A, E, D, '#86462f'); tri(B, C, F, '#86462f'); rod([x0 + d, m], [x1 - d, m], h1 - .05, h1 + .12, .22, '#7a3c2a', g); };
        hip(470.8, 504.7, 74.8, 84.8, 3.05, 6.1); hip(490.8, 504.4, 82, 89.9, 3.0, 5.4);
        for (const z of [78, 81.6]) { rod([471.43, z - .55], [471.41, z + .55], .9, 2.35, .07, '#5a3420', g); rod([471.38, z - .45], [471.36, z + .45], 1, 2.25, .05, '#232a2e', g); }
        for (const x of [473, 476.5, 480, 485]) { const z = 84.1 + (x - 469.8) * .037 + .05; rod([x - .5, z], [x + .5, z], x === 480 ? 0 : .9, 2.3, .06, '#5a3420', g); rod([x - .4, z + .04], [x + .4, z + .04], x === 480 ? .9 : 1, 2.2, .04, '#232a2e', g); }
        put(tint(box(.3, .7, .3, 0, .35, 0), '#8a4a34'), 476, 78.5, 0, g + 5); }
      // the shrubs and the young spruce between the fence and the house (no room for the plant system there: drawn leaf by leaf)
      for (const [x, z, R, H, cone, c] of [[469.9, 77, .95, 2.4, 0, ['#3c5a28', '#4a6a2e', '#2f4a22']], [469.8, 81, 1.05, 2.7, 0, ['#35502a', '#446030', '#2a3f22']], [470, 84.4, .9, 3.8, 1, ['#2e4636', '#38523e', '#263c30']]]) { const g = height(x, z);
        for (let i = 0; i < 650; i++) { const t = hash(i + x * 7), a = hash(i + z) * 6.3, r = (cone ? R * (1 - t * .9) : R * Math.sin(.25 + t * 2.7)) * Math.sqrt(hash(i + 31)), X = x + Math.cos(a) * r * .8, Z = z + Math.sin(a) * r, y = .15 + t * H, l = .08 + hash(i + 77) * .07;
          face([[X - l, g + y, Z], [X, g + y - l * .6, Z + l * .4], [X + l, g + y, Z], [X, g + y + l * .6, Z - l * .4]], c[i % 3]); }
        addObstacle(x, z, .5, 'post'); }
      // its pale picket fence with spear heads, the gate with the post box
      { const WH = '#dcdcd6', a = [468.6, 75.4], b = [468.2, 88]; for (const y of [.2, 1.3]) rod(a, b, y, y + .05, .04, WH); for (let t = 0; t <= 1.001; t += .0105) { const q = lerp(a, b, t); post(...q, .08, 1.55, .025, WH); put(tint(new T.ConeGeometry(.04, .12, 4).toNonIndexed(), WH), q[0], q[1], 0, height(...q) + 1.6); } for (const t of [0, .33, .66, .74, 1]) post(...lerp(a, b, t), 0, 1.65, .09, WH); solid(a, b);
        block(468.22, 85.6, 1, .08, .3, .45, '#e4e4de'); } }

    // ================= south of the hip-roofed house: the grey bar fence and its gate, the barrier of the drive, the brown pickets
    { const GR = '#b9bdbf', bars = (a, b, h, c, step = .16) => { for (const y of [.25, h - .2]) rod(a, b, y, y + .05, .04, c); for (let t = 0; t <= 1.001; t += step / len(a, b)) post(...lerp(a, b, Math.min(1, t)), .08, h, .03, c); for (let t = 0; t <= 1.001; t += .25) post(...lerp(a, b, t), 0, h + .08, .1, c); for (let t = 0; t <= 1; t += .5 / len(a, b)) addObstacle(...lerp(a, b, t), .2, 'fence'); };
      bars([469.3, 89], [469.6, 96.6], 1.65, GR);
      block(469.3, 92.6, 1, .06, .28, .2, '#e8c21e'); block(471.8, 97.4, 0, .12, 1.7, 1.3, '#e6e6e2'); addObstacle(471.8, 97.4, .5, 'wall');
      block(470.4, 98.3, 0, .35, 1.05, .35, '#d8d8d2'); rod([470.4, 98.5], [470.4, 104.2], .95, 1.03, .08, '#e8e6e0'); for (let z = 98.5; z < 104.2; z += .4) addObstacle(470.4, z, .12, 'post');
      bars([469.8, 104.6], [470.4, 112], 1.6, '#4a2a1e', .15); board(469.7, 106.4, 1.15, .7, .45, 270, words('#eeeee6', '#3a3a3a', ['▬▬▬ ▬▬▬', '▬▬▬▬▬'], .4), 200); }
    // the white shed with its roof falling to the south, the small high window, the "for sale" board
    { const g = height(473, 111), W = '#e4e2da', a = [470.6, 105], b = [477, 105], c = [477, 117], d = [470.6, 117], V = (p, y) => [p[0], g + y, p[1]];
      for (const [p, q] of [[a, b], [b, c], [c, d], [d, a]]) rod(p, q, -.3, 3.2, .2, W, g);
      for (const [p, q] of [[a, d], [b, c]]) face([V(p, 3.2), V(q, 3.2), V(q, 3.25), V(p, 4.5)], W); face([V(a, 3.2), V(b, 3.2), V(b, 4.5), V(a, 4.5)], W);
      face([V([470.3, 104.8], 4.6), V([477.3, 104.8], 4.6), V([477.3, 117.3], 3.32), V([470.3, 117.3], 3.32)], '#6a6864');
      rod([470.47, 114.2], [470.47, 115.6], 2.15, 2.75, .06, '#6a4a30', g); rod([470.44, 114.3], [470.44, 115.5], 2.22, 2.68, .05, '#c8c4b0', g);
      board(470.4, 115.4, 1.3, .9, .6, 270, words('#2450a0', '#fff', ['ELADÓ'], .5), 160);
      board(470.4, 106.3, 2.95, .8, .34, 270, words(null, '#1c1c1c', ['7 – 5'], .6), 200);
      for (const z of [108.3, 111.6]) { rod([470.47, z - .6], [470.47, z + .6], 2, 2.65, .06, '#6a4a30', g); rod([470.44, z - .5], [470.44, z + .5], 2.08, 2.57, .05, '#3a3630', g); } }
    // white rendered pillars with brown pickets on a low base, the gate at z 146-150
    { const WH = '#d9d6cc', BR = '#4c3022';
      for (const [z0, z1] of [[117.3, 146], [150, 197]]) { const n = Math.round((z1 - z0) / 2.9), dz = (z1 - z0) / n;
        for (let i = 0; i <= n; i++) { const z = z0 + i * dz; block(470.7, z, -.2, .34, 1.9, .34, WH); block(470.7, z, 1.7, .42, .08, .42, '#b9b6ac'); addObstacle(470.7, z, .22, 'wall'); }
        for (let i = 0; i < n; i++) { const a = [470.7, z0 + i * dz + .18], b = [470.7, z0 + (i + 1) * dz - .18]; rod(a, b, -.2, .3, .22, '#a7a49b'); for (const y of [.45, 1.3]) rod(a, b, y, y + .06, .04, BR); for (let t = .03; t < 1; t += .055) post(...lerp(a, b, t), .32, 1.55, .07, BR); addObstacle(470.7, (a[1] + b[1]) / 2, .3, 'fence'); addObstacle(470.7, a[1] + .6, .3, 'fence'); addObstacle(470.7, b[1] - .6, .3, 'fence'); } }
      for (let z = 146.3; z < 150; z += .18) post(470.7, z, .1, 1.6, .05, BR); for (const y of [.25, 1.35]) rod([470.7, 146.2], [470.7, 149.9], y, y + .07, .05, BR); for (let z = 146.3; z < 150; z += .6) addObstacle(470.7, z, .25, 'fence'); }
    // by the transformer cabinet: the three green bins, the pole, the clipped edging and the white slatted gate
    { for (const z of [231.6, 232.7, 233.8, 234.9]) { block(469.6, z, 0, .75, 1.05, .62, '#2f6a3c'); block(469.6, z, 1.05, .8, .1, .66, '#285a33'); addObstacle(469.6, z, .38, 'post'); }
      { const g = height(475.6, 234); block(475.6, 234, 0, 1.6, 2.1, 2.8, '#d8cfae', 0, g); block(475.6, 234, 2.1, 1.85, .14, 3.05, '#8d8a80', 0, g); block(474.78, 234.3, .1, .05, 1.75, 1.2, '#7d9a62', 0, g); for (const z of [233, 234.3]) block(474.74, z, 1.35, .03, .32, .26, '#e8c21e', 0, g); addObstacle(475.6, 233.2, .8, 'wall'); addObstacle(475.6, 234.8, .8, 'wall'); }
      rod([475.4, 235.6], [475.6, 238.6], -.2, 1.8, .2, '#dddbd3'); addObstacle(475.5, 236.6, .3, 'wall'); addObstacle(475.55, 237.8, .3, 'wall');
      post(468.6, 229.6, 0, 8.5, .24, '#6a5138'); addObstacle(468.6, 229.6, .2, 'post');
      { const WH = '#dcdcd6', BR = '#6a4128'; // the gate of no. 1/B: white frames filled with brown pickets, the small door to the north, the wide leaf with its two braces
        for (const [z0, z1] of [[239.2, 240.6], [240.8, 245.3]]) { const a = [470, z0], b = [470, z1];
          for (const y of [.12, .42, 1.5]) rod(a, b, y, y + .08, .07, WH); for (let z = z0 + .12; z < z1 - .08; z += .13) post(470, z, .18, 1.52, .06, BR); for (const z of [z0, (z0 + z1) / 2, z1]) if (z1 - z0 > 2 || z !== (z0 + z1) / 2) post(470, z, 0, 1.6, .11, WH);
          for (let z = z0; z <= z1; z += .4) addObstacle(470, z, .2, 'fence'); }
        for (const [p, q] of [[240.85, 243], [245.25, 243.1]]) { const g = height(470, 243); face([[469.95, g + 1.5, p], [469.95, g + 1.43, p], [469.95, g + .5, q], [469.95, g + .57, q]], WH); }
        rod([470.05, 237.9], [470.05, 239.1], -.1, 1.6, .24, '#dddbd3'); post(470.05, 245.55, -.1, 1.6, .32, '#cfcdc6'); for (const z of [238.2, 238.8, 245.55]) addObstacle(470.05, z, .25, 'wall');
        for (let x = 464.6; x < 469.9; x += .44) for (let z = 239; z < 245.4; z += .22) { const P = (x, z) => [x, height(x, z) + .025, z]; face([P(x, z), P(x + .42, z), P(x + .42, z + .2), P(x, z + .2)], (Math.round(x * 3 + z * 2) & 1) ? '#7d716b' : '#877a72'); } } }
    // the concrete base with the green wire fence, then the clipped hedge over it, down to the embankment
    { const G = '#3f6a4c'; rod([461.9, 322.5], [461.3, 345], -.2, .55, .25, '#a5a39b'); rod([461.3, 345], [461.9, 378], -.2, .55, .25, '#a5a39b');
      for (let z = 330; z <= 340; z += 2.4) post(461.7, z, .5, 1.65, .06, G); for (const y of [.7, 1.15, 1.6]) rod([461.6, 330], [461.4, 340], y, y + .016, .016, G); for (let z = 323; z < 340; z += .22) post(461.85 - (z - 323) * .022, z, .55, 1.6, .008, '#5f7a68');
      board(461.2, 337.6, 1.05, 1.5, .55, 270, words('#e8e8e2', '#3a4440', ['▬▬▬ ▬▬▬▬', '▬▬▬▬▬▬'], .4), 120);
      for (const [a, b] of [[[462.1, 340], [461.9, 345]], [[461.9, 345], [462.6, 378]]]) { rod(a, b, .4, 1.5, .7, '#1f3320');
        for (let i = 0; i < len(a, b) * 120; i++) { const p = lerp(a, b, hash(i + a[1])), x = p[0] + (hash(i + 3) - .5) * .9, z = p[1], y = .45 + hash(i + 5) * 1.2, s = .06 + hash(i + 7) * .05, t = hash(i + 9) * 6.3, g = height(x, z);
          face([[x, g + y - Math.sin(t) * s, z - Math.cos(t) * s], [x - s * .6, g + y - s * .5, z], [x, g + y + Math.sin(t) * s, z + Math.cos(t) * s], [x + s * .6, g + y + s * .5, z]], ['#24391f', '#2f4a26', '#3a552c', '#28401f'][i % 4]); } }
      for (let z = 322.5; z <= 378; z += .5) addObstacle(461.7, z, .25, 'fence'); }
    // the two billboards over the hedge
    { const stand = (a, b, c) => { const g = height((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); for (const t of [.15, .85]) { const [x, z] = lerp(a, b, t); post(x, z, 0, 2.35, .18, '#6a6c6e', g); addObstacle(x, z, .2, 'post'); } rod(a, b, 2.35, 4.75, .12, '#5a5c60', g); rod(lerp(a, b, .03), lerp(a, b, .97), 2.45, 4.65, .16, c, g); };
      stand([466.4, 342.9], [463.2, 347], '#dfe6ea'); stand([462.8, 349.3], [463.6, 353.5], '#9a9a92'); rod([463.45, 352.7], [463.61, 353.5], 2.45, 4.65, .2, '#3a5a9a'); }
    // the waterworks' pumping station in red brick (map 106), seen over the hedge
    { const P = [[484.6, 339.7], [496.9, 341.2], [496, 349], [505.8, 350.2], [504.8, 358], [494.1, 356.7], [493, 365.7], [481.6, 364.3]], g = height(493, 352), BK = '#9a5c4a';
      for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; rod(a, b, -.4, 6.6, .3, BK, g); rod(a, b, 6.6, 6.95, .5, '#6f6c66', g); }
      const v = P.map(p => new T.Vector2(p[0], p[1])); for (const [a, b, c] of T.ShapeUtils.triangulateShape(v, [])) tri([P[a][0], g + 6.8, P[a][1]], [P[b][0], g + 6.8, P[b][1]], [P[c][0], g + 6.8, P[c][1]], '#77736c');
      { const X = z => 481.6 + (364.3 - z) * .122 - .2; // the west face: two green doors under a slab and one tall narrow window
        for (const z of [343.5, 345.7]) rod([X(z - .5), z - .5], [X(z + .5), z + .5], 0, 2.2, .06, '#2f5c46', g);
        rod([X(342.6) - .35, 342.6], [X(346.6) - .35, 346.6], 2.5, 2.68, .8, '#8a8880', g); rod([X(343.9), 343.9], [X(345), 345], 3.3, 5.6, .06, '#35555a', g); } }
  };
