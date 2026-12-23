import { BINHOUSES, DOORWALKS, CLIPPED, southWalk } from './geo.js';
// Trees and hedges with a known place, read off street photos. [kind, x, z, size]
export const PLANTS = [
  ['golden', 11.4, -139, 1.1], ['broad', 23.8, -96.5, .42],
  // Silvanus playground
  ['broad', 249, -42.6, 1.15], ['pine', 241.6, -50.6, .95], ['broad', 245, -52.8, .7], ['birch', 264.6, -52, .9], ['broad', 268, -45, 1.05],
  // playground by Arató Emil tér: a great plane tree at the path, maples inside
  ['broad', 47.4, -87.6, 1.25], ['broad', 62, -110, .85], ['broad', 86, -109, .95], ['broad', 40, -107, .9], ['broad', 76, -124, .9], ['broad', 82, -97, .85], ['broad', 46, -127, .95], ['broad', 66, -128, 1], ['broad', 36, -119, .85],
  // Vízimalom sétány playground
  ['broad', -298.6, -31.4, 1], ['broad', -307, -25, 1.1], ['broad', -290, -17.6, .95], ['broad', -305, -7.4, 1.15], ['willow', -309, -42, 1, [5, 13, 2.2]],
  // the lane behind Lőpormalom utca runs through a tunnel of trees: thicket beyond the fence, thuja and birch at the houses, a willow, plums by the last house
  ['broad', -46, 210, .75], ['broad', -39, 213, .8], ['broad', -31, 214.5, .85], ['broad', -23, 216, .8], ['broad', -15, 218, .9], ['broad', -7, 219, .85], ['willow', -12.5, 199.5, .55], ['broad', 3, 219.5, .95], ['birch', 11, 219, 1], ['broad', 18, 221, .9], ['poplar', 26, 222, .8], ['broad', 33, 221.5, 1], ['broad', 41, 224, .9],
  ['pine', 25.5, 206, .8], ['willow', 60.6, 205, .9], ['pine', 52.6, 209.4, .8], ['broad', 61, 226, .85], ['broad', 72, 226.4, .85], ['broad', 98, 218, .8], ['broad', 104, 229.6, 1], ['broad', 112, 231, .95], ['broad', 121, 232.4, .9], ['broad', 111, 219.6, .75],
  ['broad', 141, 235, .85], ['broad', 147.4, 223.2, .7], ['broad', 149, 236, .9], ['broad', 157, 236.6, .85], ['broad', 165, 237.4, .9], ['pine', 134, 235.6, .8],
  // school forecourt: pine by the entrance, limes under the mural wing, two silver-leaved weepers behind the low wall
  ['pine', 6.6, -188.6, .85], ['broad', 17.6, -179.4, .75], ['broad', 11.6, -175.6, .8], ['willow', -8.6, -165, .95], ['willow', -14.6, -168.4, 1],
];
// hedges as lines: [height, x0, z0, x1, z1 ...]
export const HEDGES = [[1.1, 53.6, 192, 53.2, 206], [1.2, -304.6, -38, -290.6, -26.6, -278.6, -17], [.8, -17, -166, -30, -170], [1.1, 34, 171.6, 52, 173.8], [1.5, 138, 234, 170, 237.6], [1.4, 143.5, 225, 150, 225.6], [.8, 8, 208.6, 22, 210.4], [1.4, -44, 208.4, -22, 213.4], [1.2, 28, 218.6, 46, 221]];
export const NO_POSTS = [[17.9, -130.3], [17.4, -123.7], [15.6, -89.8], [19.3, -89.8]]; // machine-found posts that photos of the gyms show are not there
// only bushes keep off here: the door walks, the clipped hedges, the bin houses
export const LOWCLEAR = [[-214, -231, .8], [43, 191, 3], ...BINHOUSES.map(([x, z]) => [x, z, 2.7]), ...DOORWALKS.filter(q => q[2] !== 58 && q[2] !== 63).map(([x, z]) => [x, z, 2.3]), ...CLIPPED.flatMap(([a, b]) => Array.from({ length: Math.ceil(b - a) }, (_, i) => [a + i + .5, southWalk(a + i + .5) + 1.7, 1.7]))];
export const CLEAR = [...BINHOUSES.map(([x, z]) => [x, z, 2.2]), [388.5, -213.5, 2.2], [102, -69, 2], [355, -77, 2], [272, -82, 2], [-52, 113, 2], [-151, 65, 2], [45, 220.7, 1.3], [257, -52, 6], [2, -170, 24], [13.2, -132.8, 1], [21.2, -121.2, 1], [22.2, -105.8, 1], [19.2, -104.2, 1], [22.2, -102.8, 1], [20.2, -97.8, 1], [15.2, -89.8, 1], [3.8, -121.2, 1]]; // no invented trees here: [x, z, radius]
