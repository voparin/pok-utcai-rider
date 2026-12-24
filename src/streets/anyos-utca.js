// Ányos utca (way 48): read off 360-degree photos of 2026 (gridded, top and side views), s 210-310; docs/utcak/anyos-torma.md. World coordinates: here the lane runs up to 6 m west of the mapped line.
export default () => {
  // the lane's middle south of the junction with way 402, as the machine measure (src/roadfit.json) has it: the photos agree
  const MID = [[-392, -305], [-388.7, -300.8], [-386.8, -293], [-386.1, -286], [-387.2, -275], [-389.1, -265], [-390.2, -255], [-392.3, -242], [-392, -230], [-392.8, -219], [-393, -207]];
  const at = z => { for (let i = 1; i < MID.length; i++) if (z <= MID[i][1]) { const [a, b] = [MID[i - 1], MID[i]]; return a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]); } return MID[MID.length - 1][0]; };
  // a strip between offsets f and g from the middle (+ east)
  const strip = (z0, z1, f, g) => { const n = Math.ceil((z1 - z0) / 4), o = []; for (let i = 0; i <= n; i++) { const z = z0 + (z1 - z0) * i / n; o.push(at(z) + f, z); } for (let i = n; i >= 0; i--) { const z = z0 + (z1 - z0) * i / n; o.push(at(z) + g, z); } return o; };
  // cars: perpendicular on the forecourts and in the western bay, parallel along the east side
  const cars = [
    ...[-245.8, -243.3, -240.8, -236.5, -224.5, -222].map(z => [-396.4, z, 90, 0]),
    ...[-293, -289.8, -286.6].map(z => [-398.6, z, 90, 0]),
    [-378.8, -285, 270, 0], [-384.2, -237, 270, 0], [-384.2, -233.8, 270, 0], [-383.8, -221.5, 270, 0],
    ...[-268, -260.5, -253].map(z => [+(at(z) + 2.2).toFixed(1), z, 0, 0]),
  ];
  return {
    gutters: [strip(-297, -212, 3.25, 3.65), strip(-297, -212, -3.65, -3.25)], // set-stone channels on both edges
    // the cobbled (grass-grid) forecourt before the green garages of the eastern block
    pavers: [[-384, -297, -371.6, -297, -375.9, -262, -376.6, -256, -381, -219.5, -386.8, -219.5, -386.6, -247, -385.4, -262, -382.6, -276, -382.6, -288]],
    asphalt: [
      strip(-300, -209, -3.7, 3.7),
      [-402, -297.5, -395.5, -297.5, -395.5, -282, -402, -282], [-396, -292, -389.5, -292, -389.5, -288, -396, -288], // the western parking court and its way in
      [-399.2, -248, -393.6, -248, -393.6, -231, -399.2, -231], [-399.2, -227, -393.6, -227, -393.6, -219.5, -399.2, -219.5], // the western bay, a tree and a pole between its two halves
    ],
    walks: [[1.3, ...[-262, -252, -242, -231].flatMap(z => [+(at(z) + 4.4).toFixed(1), z])]], // the concrete slabs east of the channel
    nobays: [[-404, -304, -371, -304, -376, -207, -402, -207]],
    area: [[-404, -304, -371, -304, -376, -209, -402, -209]],
    cars,
    // the narrow thujas before the northern half of the block, the conical one by the arch; the hydrant before the second stairwell
    plants: [['thuja', -374.8, -295, 1.2, [1.4, 10, .4]], ['thuja', -375.6, -286, 1.1, [1.1, 9, .4]], ['thuja', -381.3, -254.8, 1, [1.4, 6.5, .5]]],
    earth: [[-374.8, -295, .9], [-375.6, -286, .8], [-381.3, -254.8, .9]], // their beds in the cobbles
    hydrants: [[-383.2, -243]],
    // the arched way through the eastern block, drawn as a dark opening in a white surround (the passage itself is not open)
    build: ({ T, put, tint }) => {
      const z = -254.9, x = -376.3 - (z + 256.9) * 4.6 / 37.7, rot = Math.atan2(4.6, -37.7) - Math.PI / 2;
      const arch = (w, h, out, c) => {
        const sh = new T.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(w / 2, h - w / 2); sh.absarc(0, h - w / 2, w / 2, 0, Math.PI, false); sh.lineTo(-w / 2, 0);
        put(tint(new T.ShapeGeometry(sh, 16), c), x - out, z, -Math.PI / 2 + Math.atan(4.6 / 37.7));
      };
      arch(3.4, 3.9, .07, '#e6e3da'); arch(2.6, 3.45, .1, '#26241f');
    },
  };
};
