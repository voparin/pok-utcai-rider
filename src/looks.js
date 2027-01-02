// What each block really looks like, read off 2025-26 street photos (Mapillary contributors, mostly grozsa11).
// Key = building index in map.json. g garages and doors, r balcony railing, s balcony side walls, w wall, b ground floor, solid = closed parapet, u small railings and porch roofs if not g.
const brick = { r: '#ab7350', s: '#9f6747', solid: 1, b: '#e4e0d6', g: '#71877a' }, red = { g: '#b3352a', r: '#a5382c', s: '#b3a58f' }, green = { g: '#1f4f3b', r: '#3d6b50', s: '#bd6434' }, blue = { g: '#5b6f80', r: '#3f78ad', s: '#d8d2c2', solid: 1, w: '#cfc3ab' }, brown = { g: '#8f4330', r: '#4a2d22', s: '#c2b49e' };
export const LOOKS = {
  72: { ...brick, r: '#86a072', s: '#93a873' }, 73: { ...brick, w: '#b5a791', b: '#c3c8ca', gh: 4.2 }, 74: { ...brick, r: '#cfc79c', s: '#d6c05a', b: '#e9e0b4' }, 76: { ...brick, r: '#c9c3a0', s: '#c2bb62' }, 77: { ...brick, w: '#b5a791', b: '#dcdcd8', gh: 4.2 }, 80: { ...brick, w: '#b5a791', b: '#ccd6da', gh: 4.2 }, 110: { ...brick, r: '#c8aa9e', s: '#bb9b90', w: '#b5a791', b: '#e2dabc', gh: 4.2 }, 143: { ...brick, r: '#c9cba0', s: '#b4b741', b: '#e4e3b4' },
  64: { g: '#ddd8c9', r: '#4f7a58', s: '#a9643f' }, 65: { g: '#d9d4c5', r: '#a8352c', s: '#cdb052' }, 66: { g: '#e2dfd5', r: '#5c6b58', s: '#b08a5a' }, 67: { g: '#d9d4c5', r: '#a8452f', s: '#cf9a4a' }, 68: { g: '#dcd8ce', r: '#3f7a55', s: '#c4663a' }, 69: { ...green, g: '#dcd8ce' }, 70: { u: '#a8352c', g: '#e2dfd5', r: '#b24a35', s: '#d9b63c' }, 71: { g: '#d9d4c5', r: '#b24a35', s: '#d0a53f' }, 78: { g: '#23483a', r: '#7a4a35', s: '#b5562f' },
  81: { g: '#8fa3ad', r: '#6b9cc0', s: '#dcdcd6', w: '#e2e2dc', b: '#d6d6d0' }, 83: { g: '#8fa3ad', r: '#6b9cc0', s: '#dcdcd6', w: '#e6e6e1', b: '#d6d6d0' }, 112: { u: '#a8352c', g: '#33524a', r: '#a8352c', s: '#b3a58f' }, 113: { u: '#a8352c', g: '#7d8054', r: '#a8352c', s: '#b3a58f' }, 114: { u: '#a8352c', g: '#2f4f43', r: '#a8352c', s: '#c79a5a' }, 115: { u: '#a8352c', g: '#ddd8c9', r: '#a8352c', s: '#d08a3c' },
  118: green, 122: { g: '#33524a', r: '#33524a', s: '#9c4a3a', w: '#cfbda0' }, 135: { g: '#e2dfd5', r: '#b06a3a', s: '#c99c3c', solid: 1 }, 136: { g: '#d6d2c6', r: '#4a4a3e', s: '#b3a58f' }, 139: { ...red, s: '#8fa585' }, 140: { ...red, s: '#9fa98c', w: '#bdb09b' }, 141: { ...red, w: '#bdb09b' }, 142: { ...red, s: '#8fa585' }, 145: { ...green, u: '#a8352c', r: '#a83c34', s: '#b39a4a' }, 146: { g: '#1f4f3b', r: '#a83c34', s: '#74804a', u: '#a8352c' }, 148: { u: '#a8352c', g: '#2f6a58', r: '#b04a34', s: '#8a9556' }, 149: { g: '#23483a', r: '#2f6a55', s: '#c0713f' }, 156: { g: '#1f6a48', r: '#a5502f', s: '#c9793f' }, 158: { g: '#1f6a48', r: '#4f7f68', s: '#d9d5c8' },
  162: { g: '#d9d4c5', r: '#7d3b2c', s: '#cbb46a' }, 163: { g: '#e2dfd5', r: '#5d9270', s: '#d8bd3e', solid: 1, b: '#e4e0d6' }, 164: { g: '#e2dfd5', r: '#b04f34', s: '#bfb09a', b: '#e4e0d6' }, 181: { ...blue, r: '#8fa58c' }, 182: { ...blue, r: '#8a3d34', s: '#8a3d34' }, 183: { ...blue, s: '#9a4238' }, 184: { ...blue, r: '#8a4a3c', s: '#8a3d34' }, 185: blue, 186: { ...blue, s: '#d2b052' }, 187: blue,
  87: { g: '#a5573c', r: '#e4e2da', s: '#c9b190', w: '#c6b296', b: '#a8604a' }, 88: { g: '#a5573c', r: '#e4e2da', s: '#a8604a', w: '#cbbca4', b: '#a8604a' }, 102: { g: '#a5573c', r: '#7d8184', s: '#c9b99c', w: '#cfc2a8', b: '#a8604a' }, 103: { g: '#a5573c', r: '#e4e2da', s: '#c9b99c', w: '#cfc2a8', b: '#a8604a' },
  ...Object.fromEntries([55, 57, 58, 59, 61, 62, 63, 56, 60].map(i => [i, { ...brown, g: '#6b4536' }])),
  49: { ...brown, g: '#a83228' }, 51: { ...brown, g: '#a83228' }, 52: { ...brown, g: '#93603f', r: '#6b3f30' }, 53: { ...brown, g: '#6f4d3a' }, 54: { ...brown, g: '#93503a' },
  48: { ...brown, g: '#7c4033', r: '#7f463a' },
  75: { ...brown, g: '#6e4029' }, 79: { ...brown, g: '#9c4a30' }, 82: { ...brown, g: '#a5352a' }, // Őrlő utca 1-5, 13-17, 7-11
};
// Buildings round the clock square: the green-roofed arcade and the orange pharmacy
export const MARKET = { 124: { wall: '#d8c8a4', roof: '#4c6a4c', trim: '#24402f', peaks: 1 }, 138: { wall: '#b9763f', roof: '#7a4a3a', trim: '#5a3322', L: 2 } };
// Single buildings that differ from the rule for their kind
export const OWN = { 246: { L: 2, wall: '#cdc6b8', roof: '#6b7076' }, 266: { L: 2, flat: 1, wall: '#e4e4e0', roof: '#6b6864' }, 282: { L: 2, wall: '#e6e6e2', roof: '#35373c' }, 291: { L: 2, wall: '#e8e8e4', roof: '#35373c' }, 292: { L: 3, wall: '#d9ab84', roof: '#a8503a' }, 294: { L: 2, wall: '#d6c47e', roof: '#a8503a' }, 311: { L: 2, wall: '#e6e6e2', roof: '#35373c' } /* the north side of Kadosa utca */, 95: { L: 2, wall: '#dcd09e', roof: '#857370' }, 196: { L: 1, wall: '#8a5040', roof: '#4e3f39' } /* Allegretto, Sóvári utca */, 200: { L: 2, wall: '#e8e8e6', roof: '#a9503c' }, 216: { L: 2, wall: '#e6e3da', roof: '#86483a' } /* the villas of Palicsi utca */, 250: { L: 1, wall: '#d9cdae', roof: '#45464b' }, 99: { L: 2, wall: '#e6e6e2', roof: '#303238' }, 100: { L: 1, wall: '#e4e2da', roof: '#b0603c' }, 105: { L: 2, wall: '#d8c685', roof: '#45464b' }, 109: { L: 2, wall: '#e4e2da', roof: '#a85a3a' }, // the family houses of Péter utca, photos of 2025-26
  111: { L: 1, H: 4.6, flat: 1, wall: '#cdc8bb', roof: '#6b6864' }, 123: { L: 1, H: 4.4, flat: 1, wall: '#d6c9ae', roof: '#6b6864' } /* the nursery and the kindergarten of Kanóc utca: one storey, flat roof */, 91: { L: 2, wall: '#cfd0cb', roof: '#6b6864' }, 92: { L: 1, wall: '#dedcd4', roof: '#4a4a4c' }, 94: { L: 1, wall: '#dcd8cc', roof: '#6f675c' }, 96: { L: 2, wall: '#e8e8e4', roof: '#6b6864' }, 119: { L: 1, wall: '#7a4038', roof: '#5b4a42' }, // the playground's wooden house
  150: { L: 2, wall: '#c99f5a', roof: '#7d5140' }, 253: { L: 2, wall: '#c0a878', roof: '#8a7a6c' }, 270: { L: 1, H: 4, wall: '#d39868', roof: '#b0694c' }, 232: { L: 2, wall: '#d9c49c', roof: '#6a4a3a' }, 255: { L: 2, flat: 1, wall: '#ecebe7', roof: '#6b6e72' }, 467: { L: 1, H: 2.65, flat: 1, wall: '#e8e7e2', roof: '#b9b7b0' } }; // the houses along the Keve utca walk: Keve 23, the one behind the cream fence, the one with the creeper, 29/B, the flat white one and the white garage
export function lookFor(b, i, list) { // unphotographed neighbours borrow from the closest block of the same kind
  if (LOOKS[i]) return LOOKS[i]; if (!b.c) return brown; let best = [1e9, red];
  for (const k in LOOKS) { const o = list[k]; if (!o || !o.c || (o.l >= 10) !== (b.l >= 10)) continue; const d = Math.hypot(o.p[0] - b.p[0], o.p[1] - b.p[1]); if (d < best[0]) best = [d, LOOKS[k]]; } return best[1];
}
// Garage doors in the order they stand along a wall, left to right from outside, where photos show every one (key as in layouts.js); null = not seen, stays as the rule paints it
const DK = '#1f4f3b', KH = '#7d8054', OL = '#3f4a33', GN = '#5b8f4c';
export const GARAGE_DOORS = {
  // house 122, the end blocks and the back (photos of September 2025)
  '122_3': Array(4).fill('#1c5a4c'), '122_7': Array(4).fill('#23705c'),
  '122_5': ['#1e6655', '#1e6655', '#1e6655', '#2f8a46', '#23705c', '#1f7a3a', '#1d6b66', '#2f8a46', '#1d6b66', '#1f6f60', '#2b7388', '#1e6058', '#1e6058', '#1e6058', '#dddcd4', '#4fa091'],
  '78_0': ['#20463a', '#2c6b55', '#23584a'],
  '78_6': ['#1d6b30', '#6b9455', '#1f6b34', '#2f7f78'],
  '82_1': ['#3b2620', '#3b2620', '#a5352a', '#3b2620', '#a5352a'], // Őrlő utca 7, north end
  // Ányos utca, the block east of the lane
  '161_23': ['#1f4a3c', '#1f4a3c', '#1c4236', '#1f4a3c', '#1f4a3c', '#22604e'],
  '161_26': ['#1f4a3c', '#1c4236', '#1f4a3c', '#1f4a3c', '#1f5a48', '#35706a', '#47787c'],
  // Varsa utca, photos of 2026
  '149_18': ['#1d6b60', '#6aa47a', '#a39a82', '#17683c', '#76a64c', '#1d5738', '#1f5a48', '#336864', '#44756f', '#76887a', '#1f5a44', '#23684e'],
  '145_11': ['#1f5f3a', '#5a7a3c', '#145a34', '#1f6a44', '#3c4444', '#8a8a72', '#3f7f7c', '#3f8480', '#128a50', '#69a89c', '#1f4a3c', '#1f4a3a'],
  '140_7': ['#7a2a20', '#d8642c', '#cf5a2c', '#c4566a', '#c23a56', '#c4284a', '#c8602c', '#a83a28', '#6b3426', '#5e1f1c', '#241a19', '#a31f20', '#5e1f1e', '#651f1e', '#2c1a18', '#823024', '#4a201b', '#6b1f1c'],
  '140_6': ['#8a2a22', '#8a4434', '#d9602a', '#c99a98', '#8a4434', '#cf6433', '#b8483c', '#b52a2c', '#a5502e', '#8a4a2c', '#c9302e', '#4a2e24', '#c8564f', '#7a3c2c', '#b0542c', '#4e3026', '#8a4434', '#a83c30'],
  '141_6': [null, null, '#8a2c24', '#8a2c24', '#7a3026', '#86281f', '#861f1c', '#8a1c1c', '#8a2c24', '#94402e', '#94302a', '#a8372e', '#8f2c24', '#8a2c24', '#8f2c24', '#7a241f'],
  '141_5': ['#6e221c', '#7d2a20', '#c23a2a', '#b83426', '#2b1d19', '#5a1e1a'],
  '118_34': [null, DK, '#6f8a3e', '#9a9365', '#86a877', '#2ba3ad', '#a9bdb8', '#3f6470', DK, '#9a9365', DK, OL, GN, DK, KH, KH], // Malomkerék utca, photos of 2025-26
  '84_6': Array(15).fill('#7c3a30'), '47_7': [...Array(4).fill('#8a5a38'), ...Array(11).fill('#6e3a30')], '47_8': Array(4).fill('#3c2822'), // Tóga utca: every door the same red-brown, photos of 2025-26
  '53_8': ['#4e352d', '#4e352d', '#4e352d', '#6a432c', ...Array(6).fill('#4e352d')], '54_5': ['#57392c', '#57392c', '#57392c', '#57392c', '#57392c', '#57392c', '#66382c', '#3c2a24', '#2f2421', '#2f2421'], // Sulyok utca, photos of 2025-26
  '50_5': Array(10).fill('#5c4038'), '84_8': ['#5e3329', '#5e3329', '#5e3329', '#3e3128', '#5e3329', '#5e3329', '#5e3329', '#5e3329', '#3e3128', '#5e3329'],
  '145_5': ['#b3ab84', '#b3ab84', '#1f5540', '#1f5048', '#1f5048', '#1f5048', '#1c4a40', '#1c4a40'], '146_14': ['#1f5f57', '#2c5a40', '#2f7f70', '#2f8573', '#3f6e4c', '#2f6444'], // Pákász utca, photos of 2025-26
  '141_8': ['#8f3022', '#8f3022', '#b8432c', '#b8432c', '#b52f38', '#b8432c', '#b3242a', '#9c3522', '#9c3522'], '139_0': Array(10).fill('#a3322e'),
  // Csónakház utca, photos of 2025-26
  '146_8': ['#3f9a50', '#1f6a62', '#2f7a45', '#2f7f48', '#2c7048', '#1f9a80', '#8f9468', '#9a9a72', '#4f9a4c', '#1f5a5c', '#10a060', '#2f8a58'],
  '148_12': ['#4f9a58', '#1c5a4e', '#2c4a30', '#1c3f3a', '#2a6a78', '#16803c', '#1f8f78', '#3f7a3a', '#45a89a', '#2a7a92', '#11703c', '#1d5a46'],
  '139_2': Array(17).fill('#a02824'), '142_1': Array(17).fill('#8e3120'), '139_3': Array(5).fill('#b32c27'), '142_0': Array(5).fill('#8e3120'),
  '113_4': [DK, KH, DK, KH, KH, '#6b4426', KH, KH],
};
