// Trees and hedges with a known place, read off street photos. [kind, x, z, size]
export const PLANTS = [
  // Silvanus playground
  ['broad', 249, -42.6, 1.15], ['pine', 241.6, -50.6, .95], ['broad', 245, -52.8, .7], ['birch', 264.6, -52, .9], ['broad', 268, -45, 1.05],
  // playground by Arató Emil tér: a great plane tree at the path, maples inside
  ['broad', 47.4, -87.6, 1.25], ['broad', 62, -110, .85], ['broad', 86, -109, .95], ['broad', 40, -107, .9], ['broad', 76, -124, .9], ['broad', 82, -97, .85], ['broad', 46, -127, .95], ['broad', 66, -128, 1], ['broad', 36, -119, .85],
  // Vízimalom sétány playground
  ['broad', -298.6, -31.4, 1], ['broad', -307, -25, 1.1], ['broad', -290, -17.6, .95], ['broad', -305, -7.4, 1.15], ['willow', -309, -42, 1],
  // school forecourt: pine by the entrance, limes under the mural wing, two silver-leaved weepers behind the low wall
  ['pine', 6.6, -188.6, .85], ['broad', 17.6, -179.4, .75], ['broad', 11.6, -175.6, .8], ['willow', -8.6, -165, .95], ['willow', -14.6, -168.4, 1],
];
// hedges as lines: [height, x0, z0, x1, z1 ...]
export const HEDGES = [[1.2, -304.6, -38, -290.6, -26.6, -278.6, -17], [.8, -17, -166, -30, -170], [1.1, 34, 171.6, 52, 173.8]];
export const CLEAR = [[257, -52, 6], [2, -170, 24]]; // no invented trees here: [x, z, radius]
