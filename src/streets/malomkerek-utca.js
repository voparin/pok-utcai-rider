// Malomkerék utca (way 17), read off 360-degree photos of 2025-26 set plumb and fixed to the corners of houses 113, 118 and 149; s from the Tóga utca end, v to the right (east).
// Between the two houses, wall to wall 20.4 m: drives | walk -3.9..-2.6 | gutter blocks | asphalt -1.9..3.3 | gutter blocks | walk 4.05..5.3 | drives
const DEG = 6.8, W = 17;
export default ({ on }) => {
  const P = (s, v) => on(W, s, v), row = (v, list, turn, kind) => list.map(s => [...P(s, v), turn, kind]);
  const line = (v, list) => list.flatMap(s => P(s, v));
  return {
    ground: [{ way: W,
      kerb: [[26, 28.6, -1.9], [60, 63.4, -1.9], [74, 76.6, -1.9], [3, 43, 4.1]],
      patch: [[27.1, 28.4, -.7, .4, 1], [70, 74.2, .7, 1.1, 0], [81.2, 82.1, .3, .9, 1], [83.6, 84.6, .3, .9, 1], [60.4, 61.6, .9, 1.7, 1]],
      seam: [[52, 1.2, 80, 1.5], [18.3, -1.7, 18.3, 2.2]],
    }],
    gutters: [[19.5, 26, -2.65, -1.9], [28.6, 60, -2.65, -1.9], [63.4, 74, -2.65, -1.9], [76.6, 82, -2.65, -1.9], [44, 86, 3.3, 4.05], [112, 134, -6, -5.3], [114, 132, .35, 1.05]].map(([a, b, c, d]) => [...P(a, c), ...P(b, c), ...P(b, d), ...P(a, d)]), // worn pale concrete blocks, level with the asphalt
    roads: [[W, 132.67, 39.78, 7.4, ...P(5, 1), 6.4, ...P(18, 1.05), 6, ...P(30, .75), 6.6, ...P(60, .72), 6.65, ...P(84, .75), 6.65, ...P(91, 1), 6.2, 145.2, -58.6, 5.9, 142.7, -63.9, 5.7, 137.5, -70.3, 6, 131.8, -79.4, 6.9, 126.4, -86, 7.1, 122.97, -88.12, 7.17],
      // the two pavements: along the houses, not across their drives
      [428, 133.7, -72.6, 1.8, 134.3, -68.6, 1.8, 137.4, -65, 1.7, 139.4, -62.2, 1.6, 140.9, -58.8, 1.6, 141.7, -55, 1.6, ...P(86, -3.2), 1.5, ...P(70, -3.25), 1.35, ...P(45, -3.25), 1.35, ...P(20, -3.2), 1.35, ...P(8, -3), 1.5, 129.6, 35.4, 1.7, 127.84, 39.16, 1.8, 128.3, 45, 2.2],
      [429, 153.3, -70.2, 2.2, 151.2, -58, 1.5, ...P(86, 4.75), 1.4, ...P(70, 4.7), 1.3, ...P(45, 4.7), 1.3, ...P(20, 4.85), 1.45, ...P(6, 4.9), 1.5, 140.43, 40.72, 2, 139.7, 46.3, 2.2, 131.5, 114.3, 2.2, 129.8, 127.5, 2.2, 123.1, 183.1, 2.2, 122.1, 191.5, 2.2, 121.3, 196.6, 2.2]],
    walks: [[1.7, 131.2, -56, 135.6, -53.6, 141.6, -52.6]], // to the ground-floor door in the re-entrant corner of 118
    area: [[...line(-10, [2, 88]), ...line(5.6, [96, 2])], [142.8, -71.6, 138.5, -77.6, 133.5, -75.2, 139, -67.4]],
    cars: [...row(3, [7, 12.4, 17.8, 23.2, 28.7, 34.2, 39.6, 49.4, 66.2, 73.2, 79, 84.4, 89.8], 180 - DEG, 0), ...row(-6.6, [20.6, 32.2, 38.2, 50.6, 62.9, 65.7, 68.6, 82.4], 270 - DEG, 1), [...P(54.8, 7.3), 270 - DEG, 1], [139.2, -71.3, 148, 0], [136.1, -76.3, 148, 0]],
    known: [
      [132.8, -21.2, 'broad', [3.2, 8, 2], null, [134.6, -21.1]],   // lime among the drives
      [136.5, -43.5, 'broad', [2.4, 7, 1.9], null, [136.2, -47.8]], // young lobed-leaf tree on the grass by the last drive
      [128, 19, 'spruce', [3.1, 12.9, .8], null, [130.6, 20.6]], [122.5, 27.5, 'spruce', [3, 11, .8], null, [125.2, 28.2]],
      [141.5, 10, 'broad', [4, 8.6, 2.2], null, [143.6, 10.2]],
    ],
    plants: [['broad', 136.4, -37.4, 1, [4.3, 10, 2.2]], ['broad', 134.8, -65.2, 1, [4.4, 11, 2.4]], ['birch', 129.8, 25.6, 1, [2.6, 13, 2.5]]],
    lowclear: [[138.4, -49.6, 2.8], [137, -53.4, 2.4], [133.4, -55, 2], [139.6, -52.8, 2]],
    nolamps: [[150.6, -43.6], [146.3, -10.3]], lamps: [[149.2, -45, 8.4, null], [144.7, -10.3, 8.4, null]],
    build({ T, own, box, tint, put, height, addObstacle, canvas, tex }) {
      // concrete flower troughs on two feet, on the pavement beside three of the four stairs of 118
      for (const s of [28.2, 62.3, 75.4]) { const [x, z] = P(s, -3.35), a = (90 - DEG) * Math.PI / 180, parts = [box(2, .06, .62, 0, .2, 0), box(2.1, .3, .09, 0, .36, .32), box(2.1, .3, .09, 0, .36, -.32), box(.09, .3, .7, 1.02, .36, 0), box(.09, .3, .7, -1.02, .36, 0), box(.22, .18, .6, .65, .09, 0), box(.22, .18, .6, -.65, .09, 0)];
        for (const g of parts) put(tint(g, '#9b9384'), x, z, a); put(tint(box(1.95, .1, .58, 0, .42, 0), '#4b3f2f'), x, z, a);
        for (let i = 0; i < 90; i++) { const h = .12 + (i * 37 % 23) / 90; put(tint(new T.PlaneGeometry(.022, h).toNonIndexed().rotateZ(((i * 17 % 9) - 4) * .09).rotateY(i * 1.7).translate(-.92 + i * .0205, .46 + h / 2, ((i * 29 % 31) / 31 - .5) * .5), ['#58682f', '#6d7a38', '#8a8546'][i % 3]), x, z, a); } addObstacle(x, z, .8, 'post'); }
      // low round concrete stumps behind the kerb
      for (const [x, z] of [P(42.4, -2.9), [142.2, -54.9], [140.9, -60.3], [139, -63]]) { put(tint(new T.CylinderGeometry(.2, .22, .3, 14).toNonIndexed().translate(0, .15, 0), '#b3ab9b'), x, z); addObstacle(x, z, .22, 'post'); }
      // green sheet-metal vent columns
      for (const [x, z] of [[139.1, -57.7], [142.2, -77.3]]) { put(tint(new T.CylinderGeometry(.17, .17, 2.2, 14).toNonIndexed().translate(0, 1.1, 0), '#1f5a3c'), x, z); put(tint(new T.CylinderGeometry(.21, .21, .16, 14).toNonIndexed().translate(0, 2.2, 0), '#184a31'), x, z); addObstacle(x, z, .2, 'post'); }
      // raised kerbs that are not straight: before house 118 and round the inside of the bend
      for (const K of [[P(5, -2.55), P(8, -2.15), P(13, -2), P(19.5, -1.95)], [P(84, -2.1), P(90, -2), [142.9, -56.2], [141.9, -59.8], [140.4, -62.4], [138.2, -65.2], [135.8, -68]]]) for (let i = 1; i < K.length; i++) { const [a, b] = K[i - 1], [c, d] = K[i], L = Math.hypot(c - a, d - b), n = Math.round(L), t = Math.atan2(-(d - b), c - a); for (let k = 0; k < n; k++) put(tint(box(L / n - .02, .2, .14, 0, .02, 0), k % 2 ? '#a09a8d' : '#989184'), a + (c - a) * (k + .5) / n, b + (d - b) * (k + .5) / n, t); }
      // yellow warning board, children crossing, seen by who comes from the south; stood 2.6 m further north on the photo (144.4, -68.4), where the game still has the junction asphalt of Silvanus sétány
      const [x, z] = [145.4, -65.9], y = height(x, z), [c, g] = canvas(256, 384); g.fillStyle = '#e3e000'; g.fillRect(0, 0, 256, 384); g.strokeStyle = '#1d1d1a'; g.lineWidth = 4; g.strokeRect(8, 8, 240, 368); g.fillStyle = '#1d1d1a'; g.textAlign = 'center'; g.font = '700 46px Barlow'; g.fillText('VIGYÁZZ!', 128, 62);
      const tri = (r, f) => { g.fillStyle = f; g.beginPath(); for (let i = 0; i < 3; i++) g.lineTo(128 + r * Math.cos(-Math.PI / 2 + i * 2.0944), 215 + r * Math.sin(-Math.PI / 2 + i * 2.0944)); g.closePath(); g.fill(); }; tri(122, '#c8201c'); tri(84, '#fff'); g.fillStyle = '#1d1d1a'; for (const [u, k] of [[110, 1], [142, .82]]) { g.beginPath(); g.arc(u, 196, 8 * k, 0, 7); g.fill(); g.fillRect(u - 6 * k, 205, 12 * k, 26 * k); g.fillRect(u - 10 * k, 228, 5 * k, 22 * k); g.fillRect(u + 5 * k, 228, 5 * k, 22 * k); }
      const B = new T.Mesh(new T.PlaneGeometry(.62, .93), new T.MeshStandardMaterial({ map: tex(c), roughness: .7 })); B.rotation.y = .2; B.position.set(x + .01, y + 2.35, z + .05); own.add(B); put(tint(new T.CylinderGeometry(.03, .03, 2.85, 8).toNonIndexed().translate(0, 1.42, 0), '#8d9290'), x, z); put(tint(box(.62, .93, .02, 0, 2.35, .025), '#8d9290'), x, z, .2); addObstacle(x, z, .1, 'post');
    },
  };
};
