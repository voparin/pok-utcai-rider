// Váci Mihály tér, ways 39, 90, 91, 557, 558: the street behind house 122 (way 39), the two walks (90, 91), the drive to the garages of the house at (375,45) (557),
// the railing round the kindergarten, the kindergarten, the back of house 122 with its four flights of steps. Read off 360-degree photos of 2025-26 set plumb; the camera
// places were corrected by sighting the corners of houses 122, 78 and the kindergarten (they were up to 8 m off). docs/utcak/vaci-mihaly-ter.md
export default () => {
  // ---- way 39: the west edge of the asphalt runs x = 323.9 - .1128 z; the plinth of the kindergarten railing x = 328.3 - .15 z
  const E = z => 323.9 - .1128 * z, F = z => 328.3 - .15 * z, wx = z => 321 - (z + 48.7) * .1186; // wx: the back wall of house 122
  const R39 = [333.7, -67.2, 3.8, 332, -58, 2.9, 330.5, -46, 2.9, 331.2, -40, 5.5, 329.9, -30, 5.2, 327.9, -15, 4.7, 326, 0, 4.2, 324.4, 12, 3.7, 322.8, 20, 3.2, 322.2, 27.6, 3.8, 321.3, 36, 3.2, 320.9, 44.5, 3.6];
  // ---- the walks: the real line of way 90 lies up to 4.5 m south of the mapped one west of x 388
  const R90 = [322.2, 27.6, 2.4, 328, 30.4, 2, 334, 32.2, 1.8, 344, 34.4, 1.9, 352, 36.1, 2, 362, 37.5, 2.3, 370, 38.3, 3, 375.3, 38.6, 3.2, 386, 40, 2.4, 398, 41, 2, 408, 42.1, 2, 420, 43.2, 2, 432, 43.6, 2.1, 440, 45.3, 2, 447, 47.4, 1.9, 451.6, 47.6, 2, 461, 48.8, 2];
  const R91 = [385.2, -60.9, 2.4, 384.2, -52, 2.2, 382.9, -40, 2.1, 381.1, -20, 2.1, 378.8, 0, 2.1, 376.4, 20, 2.1, 375.4, 30, 2.4, 375.3, 38.6, 3];
  const R557 = [375.3, 38.6, 2, 366.6, 39.2, 2], D557 = [366.6, 38.6, 7, 366.4, 46, 7, 365.6, 53, 5.2, 362, 66, 4, 360.3, 85.4, 4];
  // block strip along one side of a line: offset to the right (+) of the way of walking by d, .5 wide
  const strip = (L, d, w = .48) => { const a = [], b = []; for (let i = 0; i < L.length; i++) { const p = L[Math.max(0, i - 1)], q = L[Math.min(L.length - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = -(q[1] - p[1]) / l, nz = (q[0] - p[0]) / l; a.push([L[i][0] + nx * d, L[i][1] + nz * d]); b.unshift([L[i][0] + nx * (d + w), L[i][1] + nz * (d + w)]); } return [...a, ...b].flat().map(v => +v.toFixed(2)); };
  const west = (z0, z1) => Array.from({ length: Math.ceil((z1 - z0) / 6) + 1 }, (_, i) => Math.min(z1, z0 + i * 6));
  // the fence: [kind, x, z, ...]
  const FENCE = [334.3, -40, 331.3, -20, 328.3, 0, 326.1, 15, 325, 23.2, 325.6, 25.2, 328, 27.2, 334, 29.3, 347, 31.4, 356, 32.6, 365, 33.6, 371.2, 34];
  const FENCE91 = [371.2, 34, 372.6, 26, 375, 5, 377.2, -15, 379.4, -35, 380.7, -47];
  // ---- back stairs: z of the door on the back wall (the four stairwells), read off the walls set upright
  const STAIRS = [2.86, -12.85, -31.3, -47.4];
  // paved ground before the garages: grass pavers between the stairs' beds and walks
  const paver = (z0, z1) => [wx(z0) + .1, z0, E(z0) - .55, z0, E(z1) - .55, z1, wx(z1) + .1, z1].map(v => +v.toFixed(2));
  return {
    roads: [[39, ...R39], [90, ...R90], [91, ...R91], [557, ...D557], [365, 448.9, 220.3, 2.2, 446.5, 215.1, 2.2, 447.3, 170.7, 2.2, 447.4, 146.1, 2.2, 447.4, 132.4, 2.2, 446.1, 96.7, 2.2, 424.1, 93.5, 2.2, 414.5, 65.4, 2.2, 412.3, 63.2, 2.2, 392, 60.4, 2.2, 388.3, 56, 2, 388, 48, 2, 388, 42, 2.2, 386, 40, 2.2], [558, 388.2, 113.1, 4, 392, 60.4, 4]],
    asphalt: [
      [364, 36.4, 371, 34.4, 373.8, 30, 376.4, 29.5, 376.7, 37.8, 386, 38.6, 386, 41.2, 371, 40.6, 364, 39.2], // the wide place where walks 90 and 91 and the drive meet
      [362.9, 39, 370.3, 39.2, 369.6, 41.5, 368.4, 44, 367.2, 52.5, 362.8, 52.5, 362.9, 41],                  // the drive before the garage doors
      [332, -55.6, 338.8, -55, 338, -44.5, 331.4, -44.5],                                                     // the kindergarten's apron, hatched yellow
      [320.5, 23.5, 325, 24.5, 327.5, 29, 325, 31.5, 320, 30.5, 319.6, 26],                                     // mouth of walk 90 into way 39
      [330.5, -69.5, 337.5, -68.8, 335, -64.5, 332.8, -62, 330.8, -64.5],
    ],
    gutters: [
      strip(west(-66, 24).map(z => [z < -46 ? E(z) + .02 : E(z), z]), 0, .52),   // west side of way 39
      strip([[E(-66) + 3.3, -66], [E(-56) + 3.3, -56], [E(-45) + 3.3, -45]], -.5, .5), // and the east side as far as the hatched apron
      strip([[331, 32.3], [334, 33.2], [344, 35.4], [352, 37.1], [362, 38.6]], 0),     // south side of walk 90
      strip([[376.6, 37.9], [389, 38.2]], -.2, .4),                                    // edge of the slab bay
      // curved kerbs of pale set stones round the corners, read on the straightened ground
      strip([[333.7, -53], [333.8, -59.5], [335, -62], [337, -63.6], [340, -64.4], [345, -64.9]], -.2, .4),          // way 39 into Vitorla, east corner
      strip([[324.5, 37], [325.5, 34], [327, 32.4], [329, 31.7], [334, 32.6]], -.2, .4),                              // the slab walk into walk 90
      strip([[308.9, -61], [309, -66.2], [310, -67.7], [312, -68.7], [315, -69.1]], -.2, .4), strip([[301.6, -63], [301.3, -68], [300, -70], [297.5, -71]], -.2, .4),  // north mouth of way 95
      strip([[297.3, 16.5], [298.2, 20], [299.6, 22], [301.6, 23.8], [304, 25.6]], -.2, .4), strip([[288, 15.3], [290, 16.8], [291, 19], [290.6, 23], [290.3, 27]], -.2, .4), // south end of way 95
    ],
    pavers: [paver(-58.4, -49.3), paver(-45.4, -33.4), paver(-24.5, -15), paver(-10.8, .6), paver(5, 15.5), [356, 43.4, 362.9, 43.6, 362.8, 53, 355.6, 52.6]],
    walks: [...STAIRS.map(z => [2.2, wx(z) + 4.6, z + .5, E(z) - .2, z + .5]),
      [1.6, 388, 53, 383.9, 52.7], [1.6, 388.4, 60.5, 385.6, 63.2], // to the door 8b and the stairs on the east side of house 78
      [1.3, 369.5, 41, 369.3, 43.2], [2, 375, 40, 374.9, 43.4], [2, 380.6, 40, 380.7, 44.5]], // to the doors on the north wall of house 78
    bays: [[376.7, 29.6, 389.5, 29.8, 389.5, 37.8, 376.7, 37.8]], // the parking bay of square concrete slabs; the slabs are laid in build
    plaza: [[323.6, 26.5, 326.3, 27, 327.5, 29.5, 330, 30.4, 334, 31.2, 334, 32.6, 329, 31.7, 327, 32.4, 325.5, 34, 324.5, 37.5, 323.6, 37.5], // slab walk at the corner of walk 90
      [369.2, 40.6, 385.2, 40.9, 384.3, 45, 368.7, 43.2]], // concrete slabs: the forecourt
    earth: [],
    nobays: [[312, -62, 392, -62, 392, 70, 312, 70]],
    area: [[312, -62, 339, -62, 339, 45, 312, 45], [352, 25, 392, 25, 392, 70, 352, 70]],
    // [x, z, bearing of the nose: 0 south, 90 east, 1 square to the road]; colours and kinds as on the photos of September 2025
    cars: [...[[332.2, -35], [331.3, -27.6], [330.5, -22], [329.9, -17.4], [329.1, -11.8], [327.4, -1.4], [326.1, 7]].map(([x, z]) => [x, z, 174, 0]),
      [328.6, -57.4, 172, 0], [335.6, -50.6, 262, 1], [335.6, -54.4, 262, 1], [320.6, -37.6, 263, 1], [318.6, -17.6, 263, 1], [318.6, -4.4, 263, 1], [319.3, -7.2, 263, 1],
      [381, 32, 28, 1], [385.4, 34, 72, 1], [359.3, 46, 92, 1], [359.1, 48.7, 92, 1], [358.9, 51.4, 92, 1]],
    carmix: [[332.2, -35, 2, '#b4b8bd'], [331.3, -27.6, 0, '#a9adb2'], [330.5, -22, 0, '#1f4f9a'], [329.9, -17.4, 5, '#17191c'], [329.1, -11.8, 6, '#b9bcc0'], [327.4, -1.4, 0, '#26282c'], [326.1, 7, 1, '#141518'],
      [328.6, -57.4, 0, '#8d9298'], [335.6, -50.6, 4, '#eeeeeb'], [335.6, -54.4, 5, '#1a1c20'], [320.6, -37.6, 6, '#d8d5c6'], [318.6, -17.6, 1, '#15161a'], [318.6, -4.4, 5, '#2b6f9e'], [319.3, -7.2, 0, '#c2c5c9'],
      [381, 32, 1, '#b7bbc0'], [385.4, 34, 0, '#101113'], [359.3, 46, 5, '#5f656c'], [359.1, 48.7, 0, '#b6babf'], [358.9, 51.4, 1, '#3b3f46']],
    fences: [['ovi', ...FENCE], ['ovi', ...FENCE91]],
    // machine-placed trunks that fell on the walks, the paver bays or among the parked cars; the real ones near them are in plants below
    clear: [[387, 55.8, 1], [388.5, -47, 3], [388.5, -41.3, 3], [387.5, -34, 3], [387.2, -25, 3], [386.4, -17.1, 3], [386, -10.8, 3], [384.8, -2.2, 3], [383.8, 5.4, 3], [381.3, 16.9, 3], [381.8, 24.6, 3], [380.7, -40.6, 3], [381.1, 13.8, 3], [380.7, -54.9, 3], [375.1, -5.4, 3], [375.5, -9.2, 3], [376, 2.6, 3], [367.7, 0.2, 3], [365.7, 9.5, 3], // the machine's trunks there gave way to the ones read
      [335.8, 31.8, .8], [390.2, 58.8, .8], [382.5, -47.5, .8], [332, -32, .8], [330.5, -24.5, .8], [330.5, -17, .8]],
    // the shrubs between the flights, from the photos taken straight down the sides (dark conifers about 3 m, a leaf bush by the second flight)
    plants: [['bush', 385.8, 47.5, 1.2], ['bush', 385.4, 50.3, .7], ['pine', 385.2, 56, .35, [1.3, 4.2, .5]], // before the east side of house 78
      ['plum', 337.4, -59.6, .7], ['plum', 340.5, -60.5, .6], // the sumacs inside the hedge
      ['spruce', 318.9, 5, .8, [1.2, 11, 4.4]], ['birch', 321.4, .4, .4, [1.1, 3.8, 1.1]], // the thin conifer and the sapling by the south flight
      ['broad', 380.4, -46.3, .8, [3.2, 11, 3]], ['broad', 336.2, 29.3, .9, [4.2, 12.5, 3]],
      ['broad', 388.5, -47, 0.78, [3.3, 10.5, 2.8]], ['broad', 388.5, -41.3, 0.78, [3.3, 10.5, 2.8]], ['broad', 387.5, -34, 0.78, [3.3, 10.5, 2.8]], ['broad', 387.2, -25, 0.78, [3.3, 10.5, 2.8]], ['broad', 386.4, -17.1, 0.78, [3.3, 10.5, 2.8]], ['broad', 386, -10.8, 0.78, [3.3, 10.5, 2.8]], ['broad', 384.8, -2.2, 0.78, [3.3, 10.5, 2.8]], ['broad', 383.8, 5.4, 0.78, [3.3, 10.5, 2.8]], ['broad', 381.3, 16.9, 0.78, [3.3, 10.5, 2.8]], ['broad', 381.8, 24.6, 0.78, [3.3, 10.5, 2.8]],
      ['broad', 375.1, -5.4, 0.85, [3, 11, 3]], ['broad', 375.5, -9.2, 0.85, [3, 11, 3]], ['broad', 376, 2.6, 0.85, [3, 11, 3]], ['broad', 367.7, 0.2, 0.85, [3, 11, 3]], ['broad', 365.7, 9.5, 0.85, [3, 11, 3]],
      ['plane', 380.7, -40.6, 1.05, [4.6, 14, 3.2]], ['plane', 381.1, 13.8, .9, [4, 12.5, 3]], ['willow', 380.7, -54.9, 1, [3.8, 10, 2.2]], ['birch', 383.2, -5.1, .32, [.8, 3.4, 1.6]], ['birch', 386.6, -48.1, .32, [.8, 3.4, 1.6]], ['birch', 389.3, -51.9, .32, [.8, 3.4, 1.6]],
      ['thuja', 319.6, -27.6, .9, [1.3, 3.6, .1]], ['thuja', 321.9, -26.6, .9, [1.1, 3, .1]], ['thuja', 320.2, -9.6, .6, [.9, 2, .1]]],
    // trees of the walk 91 and of the kindergarten: on the photos single trunks with the crown from about 3 m and clear sight below, no shrubs between them
    noshrub: [[383.8, 49, 3.2], [383.3, 55, 3.2], [382.8, 61, 3.2], [382.3, 67, 3.2], [386, -40, 14], [386, -14, 14], [386, 14, 14], [352, -10, 30], [368, 10, 12], [362, -30, 18]],
    nodice: [[380, 44, 387, 72], [326, -44, 377, 22], [377, -56, 394, 28]],
    // clipped privet round the north-east corner of way 39 and beside the north mouth of walk 91
    hedges: [[1.1, 339, -55.8, 335, -56.4], [1.1, 334.8, -56.5, 334.8, -59.5, 336, -61.6, 338.2, -63, 343, -63.7], [.8, 379.2, -58, 382.4, -57.6], [.8, 380.4, -50.4, 382.6, -49.4]],
    ownhouses: [120],
    footprints: [[340.4, -54.4, 356.9, -52.6, 356.1, -45.4, 370.3, -43.9, 369.3, -30, 337.7, -29.4]],

    build({ T, scene, own, map, height, put, box, tint, quad, canvas, tex, rng, addObstacle, door }) {
      const flat = (x, z, w, d, c, a = 0, y = .02) => put(tint(box(w, .012, d, 0, y, 0), c), x, z, a);
      const post = (x, z, y0, y1, w, c, g = height(x, z)) => put(tint(box(w, y1 - y0, w, 0, (y1 - y0) / 2, 0), c), x, z, 0, g + y0);
      const rot = (a, b) => Math.atan2(a[1] - b[1], b[0] - a[0]), len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      // a slab along a -> b, y0..y1 above g, t thick
      const rod = (a, b, y0, y1, t, c, g) => put(tint(box(len(a, b), y1 - y0, t, 0, (y1 - y0) / 2, 0), c), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, rot(a, b), g + y0);
      // a sloped bar from (a, ha) to (b, hb)
      const bar = (a, b, ha, hb, t, c, g) => { const L = len(a, b), l = Math.hypot(L, hb - ha); put(tint(box(l, t, t).rotateZ(Math.atan2(hb - ha, L)), c), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, rot(a, b), g + (ha + hb) / 2); };
      // ---- the slabs of the parking bay, one by one, grey with open joints
      for (let i = 0; i < 12; i++) for (let j = 0; j < 8; j++) flat(377.24 + i * 1.02, 30.1 + j * .99 + i * .016, .96, .93, ['#8d8b85', '#959289', '#88867f'][(i * 5 + j * 3) % 3], 0, .012);
      // ---- manhole, grate, yellow hatching
      flat(374.9, 36.7, .62, .62, '#6e7378', .1, .022); flat(374.9, 36.7, .46, .46, '#8f969c', .1, .026); flat(373.9, 36.6, .55, .42, '#2a2b2c', .1, .024);
      for (let i = 0; i < 7; i++) flat(335.1, -52.2 + i * 1.05, 4.3, .12, '#c9a62c', -.62, .022);
      // ---- the back of house 122: four flights of nine steps out of the doors, green tube railings, red-brown walls under them
      const b = map.b[122], y0 = b.base ?? height(318, -20), n = [.993, .118], d = [-.118, .993], GREEN = '#1d6354', TEAL = '#2c7a66';
      const [dc, dg] = canvas(128, 256); dg.fillStyle = '#1c5a4a'; dg.fillRect(0, 0, 128, 256); for (let j = 0; j < 4; j++) for (const x of [14, 70]) { dg.fillStyle = '#27373a'; dg.fillRect(x, 14 + j * 48, 44, 38); dg.fillStyle = 'rgba(200,220,220,.14)'; dg.fillRect(x, 14 + j * 48, 44, 14); } dg.fillStyle = '#0f342b'; dg.fillRect(61, 0, 6, 256); dg.fillStyle = '#c9ccc8'; dg.fillRect(52, 130, 6, 22);
      const dm = new T.MeshStandardMaterial({ map: tex(dc), roughness: .6 });
      STAIRS.forEach((z, k) => { const x = wx(z), at = (u, v) => [x + d[0] * u + n[0] * v, z + d[1] * u + n[1] * v], H = 1.44, W = 2.3;
        rod(at(-W / 2, .65), at(W / 2, .65), -.3, H, 1.3, '#a8a49b', y0);                                   // landing
        for (let i = 0; i < 9; i++) rod(at(-W / 2, 1.3 + .31 * i + .155), at(W / 2, 1.3 + .31 * i + .155), -.3, H - (i + 1) * .144, .31, i % 2 ? '#b4b0a7' : '#a9a59c', y0);
        for (const s of [-1, 1]) { const u = s * (W / 2 + .08);
          rod(at(u, 0), at(u, 1.3), -.3, H, .16, '#8a4638', y0); for (let i = 0; i < 9; i++) rod(at(u, 1.3 + .31 * i), at(u, 1.61 + .31 * i), -.3, H + .06 - i * .144, .16, '#8a4638', y0);
          for (const [v, h] of [[.08, H], [1.3, H], [2.54, H - .6], [4.05, .14]]) post(...at(u, v), h, h + .98, .05, GREEN, y0);
          for (const dy of [.55, .96]) { bar(at(u, .08), at(u, 1.3), H + dy, H + dy, .045, GREEN, y0); bar(at(u, 1.3), at(u, 4.05), H + dy, .14 + dy, .045, GREEN, y0); }
          for (let v = .3; v < 4; v += .42) { const h = v < 1.3 ? H : H - (v - 1.3) * .473; post(...at(u, v), h, h + .96, .022, GREEN, y0); } }
        for (let v = .3; v < 4.2; v += .8) for (const u of [-.8, 0, .8]) addObstacle(...at(u, v), .5, 'wall');
        const m = new T.Mesh(new T.PlaneGeometry(1.35, 2.15), dm), p = at(0, .05); m.position.set(p[0], y0 + H + 1.075, p[1]); m.rotation.y = Math.atan2(n[0], n[1]); own.add(m);
        rod(at(-.75, .03), at(.75, .03), H + 2.15, H + 2.25, .08, '#d8d6cf', y0);
        rod(at(-1.05, .45), at(1.05, .45), H + 2.34, H + 2.4, .9, '#9fb3ac', y0);                           // the thin canopy and its two stays
        for (const s of [-1, 1]) bar(at(s * .98, .05), at(s * .98, .85), H + 2.75, H + 2.4, .03, '#cfd2cf', y0);
        rod(at(.86, .03), at(1.14, .03), H + 1.6, H + 2.0, .03, '#d9d7cf', y0);                             // the board beside the door
        door(...at(0, 4.35), n[0], n[1]); });
      // the small green flower cages under the windows on the south face of the north end block
      for (let f = 1; f < 5; f++) { const a = [324.1, -48.35], c = [325.1, -48.24], o = [.11, .99], p = (q, v) => [q[0] + o[0] * v, q[1] + o[1] * v], h = 2.75 * f + .45;
        for (const dy of [0, .5, 1]) rod(p(a, .36), p(c, .36), h + dy, h + dy + .05, .04, TEAL, y0); for (let i = 0; i <= 8; i++) post(...p(lerp(a, c, i / 8), .36), h, h + 1.05, .025, TEAL, y0); for (const q of [a, c]) for (const dy of [0, 1]) rod(q, p(q, .36), h + dy, h + dy + .05, .04, TEAL, y0); }
      // ---- the ground floor of the north wall of house 78: shop window, two doors, blue double door, canopy board
      { const a = [384.3, 45], c = [368.7, 43.2], L = len(a, c), u = [(c[0] - a[0]) / L, (c[1] - a[1]) / L], o = [.114, -.993], at = (t, v = .05) => [a[0] + u[0] * t + o[0] * v, a[1] + u[1] * t + o[1] * v], g = map.b[78].base ?? height(376, 44);
        const panel = (t0, t1, y, h, col, v = .04) => rod(at(t0, v), at(t1, v), y, y + h, .06, col, g);
        panel(.7, 3.1, .25, 2.05, '#e8e8e4'); for (const t of [.85, 1.6, 2.35]) for (const y of [.95, 1.5]) panel(t, t + .62, y, .45, '#5d6c70', .08);
        panel(3.7, 4.75, .1, 2.2, '#eef0ee'); for (const y of [1.0, 1.55]) panel(3.9, 4.55, y, .42, '#59686c', .08);
        panel(4.85, 5.9, .1, 2.2, '#1f4535'); panel(9.2, 10.9, .1, 2.15, '#233f6e'); for (const t of [9.35, 10.15]) panel(t, t + .6, 1.75, .38, '#c9c07a', .08);
        panel(2.9, 6.3, 2.55, .58, '#c9d3da', .12); panel(8.1, 8.9, 2.5, .2, '#c8642c', .15); // canopy boards
        for (const t of [1.9, 4.2, 5.4, 10]) door(...at(t, .02), o[0], o[1]); }
      // ---- the east side of house 78: the estate agent's sign and the white shop fronts at the north end, the door 8b, the steps to the raised door
      { const a = [381.1, 72.2], c = [384.3, 45], L = len(a, c), u = [(c[0] - a[0]) / L, (c[1] - a[1]) / L], o = [.993, .117], at = (t, v = .05) => [a[0] + u[0] * t + o[0] * v, a[1] + u[1] * t + o[1] * v], g = map.b[78].base ?? height(384, 58);
        const panel = (t0, t1, y, h, col, v = .04) => rod(at(t0, v), at(t1, v), y, y + h, .06, col, g);
        for (const t of [21.2, 23.3, 25.4]) { panel(t, t + 1.8, .3, 2.2, '#e9eae5'); for (const q of [t + .12, t + .96]) { panel(q, q + .72, 1.5, .85, '#7d9698', .08); panel(q, q + .72, .55, .8, '#dfe1dc', .08); } }
        const [sc, sg] = canvas(1024, 128); sg.fillStyle = '#e8e8e2'; sg.fillRect(0, 0, 1024, 128); sg.fillStyle = '#d9702a'; sg.fillRect(930, 0, 94, 128); sg.font = '600 92px Barlow'; sg.textBaseline = 'middle'; sg.fillStyle = '#2c2e30'; sg.fillText('VECTRA', 60, 68); sg.fillStyle = '#3c7a3c'; sg.fillText('INGATLAN', 450, 68);
        const m = new T.Mesh(new T.PlaneGeometry(5.6, .7), new T.MeshStandardMaterial({ map: tex(sc), roughness: .7 })), p = at(24.5, .14); m.position.set(p[0], g + 2.92, p[1]); m.rotation.y = Math.atan2(o[0], o[1]); own.add(m);
        // door 8b under a flat canopy, the green mail box beside it
        panel(19, 20.2, .1, 2.2, '#eceee9'); for (const t of [19.12, 19.67]) panel(t, t + .42, 1.2, .85, '#56666a', .08); panel(18.7, 20.5, 2.45, .1, '#b9bdb8', .35); door(...at(19.6, .02), o[0], o[1]);
        post(...at(18.3, .5), 0, 1.1, .08, '#2c6b45', g); post(...at(18.3, .5), .9, 1.35, .34, '#2f8f4a', g);
        // eight steps rising southwards along the wall to the white door, green railing
        const H = 1.35; panel(9, 10.2, H, 2.15, '#e9ebe6'); panel(9.35, 9.85, H + 1.1, .8, '#56666a', .08);
        rod(at(8.9, .65), at(10.3, .65), -.3, H, 1.2, '#aaa398', g);
        for (let i = 0; i < 8; i++) rod(at(8.9 - .3 * i - .3, .65), at(8.9 - .3 * i, .65), -.3, H - (i + 1) * .15, 1.2, i % 2 ? '#b4aea3' : '#a8a298', g);
        for (const [t, h] of [[10.3, H], [8.9, H], [6.5, .15]]) post(...at(t, 1.22), h, h + .98, .05, '#1d6354', g);
        for (const dy of [.55, .96]) { bar(at(10.3, 1.22), at(8.9, 1.22), H + dy, H + dy, .045, '#1d6354', g); bar(at(8.9, 1.22), at(6.5, 1.22), H + dy, .15 + dy, .045, '#1d6354', g); }
        for (let t = 6.7; t < 10.3; t += .6) for (const v of [.4, 1.0]) addObstacle(...at(t, v), .4, 'wall'); }
      // ---- the kindergarten: one storey, white walls, a sloped dark fascia on a white eaves band
      { const P = [[340.4, -54.4], [356.9, -52.6], [356.1, -45.4], [370.3, -43.9], [369.3, -30], [337.7, -29.4]], g = Math.min(...P.map(q => height(...q))) + .05, WH = '#dfddd6';
        const out = (i, k) => { const a = P[i], c = P[(i + 1) % P.length], l = len(a, c); return [(c[1] - a[1]) / l * k, -(c[0] - a[0]) / l * k]; }; // P runs clockwise seen from above with north up
        const grow = k => P.map((q, i) => { const n0 = out((i + P.length - 1) % P.length, 1), n1 = out(i, 1), s = k / (1 + n0[0] * n1[0] + n0[1] * n1[1]); return [q[0] + (n0[0] + n1[0]) * s, q[1] + (n0[1] + n1[1]) * s]; });
        const O = grow(.65), I = grow(-.5), Q = (p0, p1, y0q, y1q, c) => put(quad([[p0[0], y0q, p0[1]], [p1[0], y0q, p1[1]], [p1[0], y1q, p1[1]], [p0[0], y1q, p0[1]]], c), 0, 0, 0, g);
        for (let i = 0; i < P.length; i++) { const j = (i + 1) % P.length; Q(P[i], P[j], -.6, 3.5, WH);
          put(quad([[P[i][0], 3.5, P[i][1]], [P[j][0], 3.5, P[j][1]], [O[j][0], 3.55, O[j][1]], [O[i][0], 3.55, O[i][1]]], '#c4c2bb'), 0, 0, 0, g); Q(O[i], O[j], 3.55, 4.2, '#d8d6cf');
          put(quad([[O[i][0], 4.2, O[i][1]], [O[j][0], 4.2, O[j][1]], [I[j][0], 5.3, I[j][1]], [I[i][0], 5.3, I[i][1]]], '#55575a'), 0, 0, 0, g);
          for (let s = 1.6, l = len(O[i], O[j]); s < l; s += 2.2) { const a = lerp(O[i], O[j], s / l), c = lerp(I[i], I[j], s / l); bar(a, c, 4.215, 5.315, .05, '#737577', g); } }
        for (const t of T.ShapeUtils.triangulateShape(I.map(q => new T.Vector2(...q)), [])) put(quad([...t, t[2]].map(k => [I[k][0], 5.3, I[k][1]]), '#4a4c4f'), 0, 0, 0, g);
        // west wall, metres from its north corner: doors, windows, closed shutters, the air conditioner
        const A = [340.4, -54.4], B = [337.7, -29.4], L = len(A, B), u = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], o = [-.994, -.107], at = (m, v) => [A[0] + u[0] * m + o[0] * v, A[1] + u[1] * m + o[1] * v];
        const pane = (m0, m1, y, h, c = '#2f3a3f', v = .02) => { rod(at(m0 - .07, v), at(m1 + .07, v), y - .07, y + h + .07, .05, '#f2f1ec', g); rod(at(m0, v + .02), at(m1, v + .02), y, y + h, .05, c, g); };
        pane(1.75, 2.6, .05, 2.3, '#283134'); pane(2.75, 3.6, .05, 2.3, '#283134'); pane(1.75, 2.6, 2.55, .5); pane(2.75, 3.6, 2.55, .5);
        for (const m of [4.9, 7.6]) { pane(m, m + 1.1, .05, 2.25, '#e9e9e4'); pane(m + .25, m + .85, 1.0, 1.1); pane(m, m + 1.1, 2.55, .45); }
        for (const m of [11.75, 13.2, 16.2]) { pane(m, m + 1, .9, 1.45); pane(m, m + 1, 2.55, .45); }
        for (const m of [10.4, 14.7, 17.7]) pane(m, m + .9, 2.55, .45);
        for (const m of [20.8, 22.5]) { pane(m, m + 1.25, .95, 2, '#d6d5cf'); for (let y = 1.05; y < 2.9; y += .16) rod(at(m, .06), at(m + 1.25, .06), y, y + .03, .02, '#b9b8b2', g); }
        rod(at(8.9, .2), at(9.85, .2), 2.15, 2.8, .34, '#dcdbd3', g);
        for (let i = 0; i < P.length; i++) { const j = (i + 1) % P.length, l = len(P[i], P[j]); for (let s = 0; s <= l; s += 1) addObstacle(...lerp(P[i], P[j], s / l), .35, 'wall'); }
        // the east face: two shuttered windows side by side, small high windows towards the north end
        { const e = z => 369.3 + (-30 - z) * .072 + .03, W = (z0, z1, y, h, c, v = 0) => rod([e(z0) + v, z0], [e(z1) + v, z1], y, y + h, .05, c, g);
          for (const z of [-36.4, -38.1]) { W(z + .07, z - 1.22, 1.13, 1.54, '#f2f1ec'); W(z, z - 1.15, 1.2, 1.4, '#2f3a3f', .03); W(z - .55, z - .62, 1.2, 1.4, '#f2f1ec', .05); W(z + .05, z - 1.2, 2.6, .35, '#c9c8c1', .03); }
          for (const z of [-40.9, -42.2]) { W(z + .07, z - 1.07, 2.15, .74, '#f2f1ec'); W(z, z - 1, 2.22, .6, '#2f3a3f', .03); } }
        // the terrace along the south face: dark green steel posts, a translucent roof sloping south, cream sun blinds under it
        const Z = [[337.6, -29.2], [337.4, -23.6], [369, -23.8], [369.3, -29.9]];
        for (const x of [337.4, 342.6, 347.8, 353, 358.2, 363.4, 368.8]) { post(x, -23.7, 0, 2.7, .09, '#2f5446', g); addObstacle(x, -23.7, .15, 'post'); }
        put(quad([[Z[0][0], 3.45, Z[0][1]], [Z[1][0], 2.75, Z[1][1]], [Z[2][0], 2.75, Z[2][1]], [Z[3][0], 3.45, Z[3][1]]], '#cfd8d8'), 0, 0, 0, g);
        for (let s = 0; s <= 1.001; s += .1) bar(lerp(Z[0], Z[3], s), lerp(Z[1], Z[2], s), 3.47, 2.77, .06, '#3d6a58', g);
        for (let x = 339; x < 368; x += 5.2) put(quad([[x, 2.95, -28.4], [x + 3.6, 2.95, -28.4], [x + 3.6, 2.45, -25], [x, 2.45, -25]], '#d8ccb2'), 0, 0, 0, g); }
      // ---- the dark green metal garden shed and the wooden hut east of the building (about 3 m)
      { const x = 372.8, z = -43.4, h = height(x, z); put(tint(box(2.4, 2.1, 1.9, 0, 1.05, 0), '#2c5a44'), x, z, .1, h); put(tint(box(2.55, .1, 2.05, 0, 2.15, 0), '#d5d6d0'), x, z, .1, h); addObstacle(x, z, 1.4, 'wall'); }
      { const x = 373.5, z = -48, h = height(x, z), W = '#23402f'; put(tint(box(3, 2.1, 2.4, 0, 1.05, 0), W), x, z, 0, h);
        for (const k of [-1, 1]) { put(quad([[-1.65, 2.05, k * 1.4], [1.65, 2.05, k * 1.4], [1.65, 2.9, 0], [-1.65, 2.9, 0]], '#2e3330'), x, z, 0, h); put(quad([[k * 1.5, 2.1, -1.2], [k * 1.5, 2.1, 1.2], [k * 1.5, 2.85, 0], [k * 1.5, 2.85, 0]], W), x, z, 0, h); }
        addObstacle(x, z, 1.7, 'wall'); }
      // ---- the yard, as seen over the east railing (each placed by bearings from several photos, about 1 m)
      { // the dark wooden play house with a gable roof and open window band
        const x = 365.5, z = -17, h = height(x, z), W = '#4a2c22';
        put(tint(box(2.1, 1.0, 1.9, 0, .5, 0), W), x, z, 0, h); for (const i of [-1, 1]) for (const k of [-1, 1]) post(x + i * .98, z + k * .88, 1.0, 2.15, .1, W, h);
        for (const k of [-1, 1]) { put(quad([[-1.2, 2.1, k * 1.15], [1.2, 2.1, k * 1.15], [1.2, 2.9, 0], [-1.2, 2.9, 0]], '#43251d'), x, z, 0, h); put(quad([[k * 1.05, 2.1, -.95], [k * 1.05, 2.1, .95], [k * 1.05, 2.85, 0], [k * 1.05, 2.85, 0]], W), x, z, 0, h); }
        addObstacle(x, z, 1.1, 'wall'); }
      { // the cream plastic play house with a green roof
        const x = 374.1, z = -6.2, h = height(x, z);
        put(tint(box(1.25, 1.35, 1.15, 0, .68, 0), '#d9cba6'), x, z, 0, h); for (const k of [-1, 1]) put(quad([[-.72, 1.33, k * .72], [.72, 1.33, k * .72], [.72, 1.95, 0], [-.72, 1.95, 0]], '#2f7a5c'), x, z, 0, h);
        for (const d of [-.3, .3]) put(tint(box(.02, .45, .28, .63, .9, d), '#5a5248'), x, z, 0, h); addObstacle(x, z, .75, 'wall'); }
      { // the green shade sail on dark red posts
        const C = [[360.5, -13], [366, -12.5], [366, -7], [360.5, -7.5]], g = height(363, -10);
        for (const [x, z] of C) { post(x, z, 0, 2.75, .09, '#5f2a30', g); addObstacle(x, z, .15, 'post'); }
        put(quad(C.map(([x, z], i) => [x, i % 2 ? 2.45 : 2.7, z]), '#2c7460'), 0, 0, 0, g); }
      { // the sand mound of the playground, about 10 m across
        const x = 356, z = 11; put(tint(new T.ConeGeometry(5, 1.5, 28, 4, true).translate(0, .75, 0).toNonIndexed(), '#9a907f'), x, z, 0, height(x, z)); addObstacle(x, z, 4, 'wall'); }
      rod([353, -21.5], [364, -22], 0, .5, .55, '#8a5a34', height(358, -22)); // wooden planter boxes along the terrace
      // ---- the two thujas against the north wall of house 78: dense dark cones, drawn here (the plant kinds look like ivy at this size)
      for (const [x, z, H, R] of [[376.8, 43.1, 5.2, .72], [375.3, 42.9, 3.9, .6]]) { const h = height(x, z), r = rng(Math.round(x * 10)), g = new T.ConeGeometry(R, H, 14, 9).translate(0, H / 2 + .15, 0).toNonIndexed(), P = g.attributes.position;
        for (let i = 0; i < P.count; i++) { const k = Math.abs(Math.sin(P.getX(i) * 91.7 + P.getY(i) * 47.3 + P.getZ(i) * 63.1)), f = 1 + (k - .5) * .5; P.setXYZ(i, P.getX(i) * f, P.getY(i), P.getZ(i) * f); } g.computeVertexNormals();
        put(tint(g, '#2b4a2a'), x, z, r() * 6, h); addObstacle(x, z, R * .7, 'tree'); }
      // ---- the green dog waste bin beside walk 91
      { const x = 382.6, z = -11.3, h = height(x, z); post(x, z, 0, .55, .07, '#3a5a44', h); post(x, z, .5, 1.0, .34, '#2f8f4a', h); post(x, z, .84, .9, .36, '#17512a', h); addObstacle(x, z, .25, 'post'); }
      // ---- the young trees held by three stakes each
      for (const [x, z] of [[383.2, -5.1], [386.6, -48.1], [389.3, -51.9]]) { const h = height(x, z); for (let i = 0; i < 3; i++) { const a = i * 2.094 + .4; bar([x + Math.cos(a) * .6, z + Math.sin(a) * .6], [x + Math.cos(a) * .12, z + Math.sin(a) * .12], 0, 1.55, .055, '#4a3d30', h); } addObstacle(x, z, .35, 'post'); }
      // ---- the grey 1100 l waste container by the kindergarten's doors
      { const x = 338.5, z = -44.3, h = height(x, z); put(tint(box(1, 1.05, 1.35, 0, .72, 0), '#6d7274'), x, z, -.11, h); put(tint(box(1.04, .1, 1.4, 0, 1.3, 0), '#54585a'), x, z, -.11, h); for (const [i, k] of [[-.4, -.55], [.4, -.55], [-.4, .55], [.4, .55]]) put(tint(box(.12, .2, .12, i, .1, k), '#222'), x, z, -.11, h); addObstacle(x, z, .7, 'bin'); }
    },
  };
};
