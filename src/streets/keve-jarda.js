// The walk on the east side of Vitorla utca (way 317), s 0..150: from the corner by house 149 to before house 140. Read off the 360-degree photos of 2025-26
// (docs/utcak/keve-jarda.md). Places good to about 2.5 m along the walk, about 1 m across it. The rest of the way (s 150..) keeps the mapped line and width.
export default () => {
  // [x, z, width]: behind the kerb of Vitorla utca, then behind the parking places north of the crossing walk
  const WALK = [129.3, -91, 2, 124.5, -93.3, 2, 121.4, -97.3, 2, 116.6, -103.7, 2, 113, -108.7, 2, 109.6, -113.5, 2, 106.4, -118.6, 2, 105.7, -126, 2, 106.6, -134.6, 2, 108.8, -144.7, 2, 110.7, -154.8, 2, 112, -161, 2,
    113, -163.3, 1.8, 118.5, -162.6, 1.6, 118.5, -170, 1.4, 119.6, -178, 1.4, 120.7, -185, 1.4, 120.9, -195, 1.4, 121.8, -201, 1.6, 124, -207, 2.2, 127.2, -229.3, 2.2,
    // from here on the line and width the game had before this file (the machine fit, src/roadfit.json), less its small loop at z -233
    126.7, -232.2, 2.5, 125, -233.5, 2.5, 122.1, -239, 2.5, 124.3, -253.9, 2.5, 125.3, -255.8, 2.5, 126.4, -265.3, 2.5, 152.7, -437.5, 2.5];
  return {
    roads: [[317, ...WALK]],
    asphalt: [[127.8, -92.4, 127.8, -95.2, 124.6, -95.6, 123.4, -95.6, 124, -93.4]], // the corner is paved up to the hedge (1738552610750914, 908696144847958)
    // the paths from the walk into the garden of house 149, and the link to the crossing walk at z -133.5
    walks: [[1.4, 108.3, -109.6, 118, -110.6], [1.4, 106, -126.6, 114, -127.4, 124, -128], [1.4, 107.2, -134, 114, -134.6], [1.6, 106.6, -133.6, 108.8, -133.5]],
    // parking between Vitorla utca and the walk: the rule's bays from the garages of 140 ran across the walk
    nobays: [[114, -169, 117, -169, 117, -165, 114, -165], [117, -201, 121.5, -201, 121.5, -197, 117, -197]],
    bays: [
      [111.2, -164.8, 113.3, -177, 118.6, -177, 116.8, -164.6],
      [114.8, -190, 120.1, -190, 120.2, -196, 123, -198, 124.5, -208, 117.8, -208],
    ],
    area: [[110.8, -157, 113.4, -177.2, 120, -177.2, 118, -157]],
    cars: [[113.8, -165.8, 82, 1], [114, -168.4, 82, 1], [114.4, -171, 82, 1], [115, -174.2, 82, 1]],
    plants: [['broad', 116.8, -112.1, 1, [1.25, 2.3, -.2], [.62, .3, .14]]], // the rust-brown bush beside the first path into the garden
    hydrants: [[113.4, -158.8], [120, -117]],
    lamps: [[119.9, -189.5, 8.4, null]], // the concrete pole at the walk's edge, south of the parking
    build({ T, put, box, tint, height, addObstacle, canvas, tex, own }) {
      const at = (g, c, x, z, a = 0, y = 0) => put(tint(g, c), x, z, a, height(x, z) + y);
      // the blue bin with a yellow lid at the end of the third path
      at(box(.56, .95, .66, 0, .55, 0), '#1d3f78', 114.3, -135.3, -.14); at(box(.62, .08, .72, 0, 1.07, 0), '#d8b51e', 114.3, -135.3, -.14); addObstacle(114.3, -135.3, .35, 'bin');
      // the "Keve utca" board in its white tube frame on two legs, behind the walk
      const [x, z] = [113.2, -157.4];
      for (const d of [-.55, .55]) { at(box(.05, .9, .05, 0, .45, 0), '#d8d8d2', x, z + d); addObstacle(x, z + d, .08, 'post'); }
      at(box(.05, .05, 1.15, 0, .9, 0), '#d8d8d2', x, z);
      const [c, g] = canvas(256); g.fillStyle = '#eeeee8'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#1b1d1f'; g.textAlign = 'center'; g.font = '700 70px serif'; g.translate(128, 128); g.scale(1, 2.2); g.fillText('KEVE UTCA', 0, 22, 240);
      const m = new T.MeshStandardMaterial({ map: tex(c), roughness: .8 });
      for (const side of [-1, 1]) { const p = new T.Mesh(new T.PlaneGeometry(1.08, .24), m); p.position.set(x + side * .012, height(x, z) + .68, z); p.rotation.y = side * Math.PI / 2; own.add(p); }
    },
  };
};
