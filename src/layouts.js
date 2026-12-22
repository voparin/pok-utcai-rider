// Real order of windows, balconies, garages and doors along walls, read off straightened street photos (tools/walls.py).
// Key = building_edge in map.json. Two rows, upper floors then ground floor, each read left to right as seen from outside.
// One letter per bay, optionally followed by its width in metres; bays without a width share what is left.
// Upper: W wide window, N narrow window, F french window, P pair, H stairwell glass, B balcony, _ bare wall
// Ground: same capitals for flats, or g garage, d door, w window, v ventilation door, s shop front, _ bare wall, n narrow window
const south = ['_1.4 W3 N2 F2.6 H2.8 F2.4 N2.6 W3 _', '_1.4 W3 N2 F2.6 d2.8 F2.4 N2.6 W3 _'], garden = ['B3.4 N2.6 W2.6 W2.7 N1.8 B3.6 N1.8 B4 W3.2 N2 W3 _.8 B3.6 N1.6 W3 _.6 B3.8 N1.6 W3 N2', 'w g g g g g g g g d g g g g g d g g'];
export const WALLS = {
  // Lőpormalom utca, north side
  '50_6': ['_1.2 N2.3 W3.1 W3 B3.9 N2 B4.2 _1.4 W3 N2 W3.2 B4 N2.2 B4 N1.6 W3.2 W2.8 N2 B2.6', 'g g g g g g g g d g g g g g g g g w'],
  '84_7': ['B3.5 N2 W2.8 W3.2 N2 B4 N1.6 B4 W3.2 N2 W3 _1.4 B4.2 N2 B3.9 W3 W3.1 N2.3 _1.2', 'w g g g g g g g g d g g g g g g g g'], '47_7': garden, '48_6': garden,
  // school: rows of wide windows, blank end walls
  ...Object.fromEntries(['121_1', '121_6', '121_19'].map((k, i) => [k, i ? Array(2).fill('_.4' + ' W2.6 W2.6 N1.3 N1.3 W2.6'.repeat(4)) : ['_.6 W2.5 W2.6 W2.6 N1.3 N1.3 W2.6 W2.6 W2.6', '_.6 N1.3 N1.3 W2.6 W2.6 N1.3 N1.3 N1.3 N1.3 W2.6 W2.6']])), '121_5': ['_', '_'], '121_26': ['_', '_'],
  '47_8': ['W3 N2 W2.6 W2.1 N1.9 _', 'g2.5 g2.3 d2 g2.3 g2.3 w2.3 _'],
  // south side: a row of identical houses on a raised ground floor
  ...Object.fromEntries([55, 57, 58, 59, 61, 62, 63, 56, 60].map(i => [i + '_11', south])),
};
// Storeys including the garage floor, where the map only counts flats
export const storeys = (b, i) => b.k === 'apartments' && b.r === 'hipped' && b.l === 3 ? 4 : b.l;
export const FLATS = new Set(Object.keys(WALLS).map(k => +k.split('_')[0]).filter(i => i !== 121)); // blocks of flats, even where the map does not say so
const cache = {};
export function bays(key, len) { // [[from, to, letter] ...] along the edge direction, or null; [upper, ground]
  const w = WALLS[key]; if (!w) return null; if (cache[key]) return cache[key];
  return cache[key] = w.map(row => { const t = row.match(/[A-Za-z_][\d.]*/g).map(q => [q[0], +q.slice(1) || 0]), fixed = t.reduce((s, q) => s + q[1], 0), free = t.filter(q => !q[1]).length, k = free ? Math.min(1, (len - free * .8) / Math.max(fixed, .1)) : len / fixed, each = free ? (len - fixed * k) / free : 0; let x = len; return t.map(([c, m]) => { const v = m ? m * k : each; x -= v; return [Math.max(0, x), x + v, c]; }); });
}
