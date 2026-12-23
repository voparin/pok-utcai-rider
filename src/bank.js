// The Esztergom railway south of the estate: shape of its embankment. Lines: OpenStreetMap; heights (above sea of the model, m): 24 square-on panorama views of the wall, 2025-26.
const line = P => x => { if (x <= P[0][0]) return P[0][1] + (x - P[0][0]) * (P[1][1] - P[0][1]) / (P[1][0] - P[0][0]); let i = 1; while (i < P.length - 1 && x > P[i][0]) i++; const [a, b] = P[i - 1], [c, d] = P[i]; return b + (d - b) * (x - a) / (c - a); };
export const CREST = 6.5, RAIL = 6.72;
const T1e = line([[-444, 292.6], [-433.8, 294.4], [-392.5, 301.6], [-298.9, 318], [-246.5, 326.9], [-195, 335.8], [-180.3, 338.3], [-96.3, 352.5], [-67.2, 357.3]]), T1f = line([[-8.9, 366.9], [2.4, 368.9], [12.6, 370.7], [101.2, 386.6], [199.7, 404.3], [276.3, 416.8]]), T2w = line([[-688.1, 255.9], [-589.1, 273], [-530.3, 283.1], [-505.3, 287.4]]);
export const WALL = { z: x => 290 + (x + 404) * 58 / 333, h: line([[-404, 2.5], [-364.5, 2.5], [-359.5, 4], [-279, 4.3], [-274.8, 2.8], [-204, 2.8], [-130, 2.6], [-103, 3.2], [-71, 3.5]]), x0: -404, x1: -71 };
// The two foot tunnels at the station, side by side: centre lines, inner width and height; the concrete block round them.
export const TUNNELS = [[-512, 269.5, -516.5, 296.4], [-508.2, 270, -512.9, 297.4]], TW = 2.7, TH = 2.5, BLOCK = 3.4;
const mouthN = x => x > -513.9 && x < -506.4, mouthS = x => x > -518.4 && x < -511.1;
// Every stretch: toe and crest on both sides; [z, height above the ground there] at the toe
export const BANKS = [
  { x0: -720, x1: -504.4, nC: x => 273.9 + (x + 516.6) * .17, sC: x => T2w(x) + 3, nT: x => mouthN(x) ? [269.6, BLOCK] : [266.9 + (x + 516.6) * .17, 0], sT: x => mouthS(x) ? [296.7, BLOCK] : [T2w(x) + 11, 0], cuts: [-518.4, -513.9, -511.1, -506.4] },
  { x0: -444, x1: -67.2, nC: x => T1e(x) - 3.2, sC: x => 304 + (x + 444) * 61 / 369, nT: x => x < WALL.x0 ? [285.1 + (x + 441.1) * .132, 0] : x > WALL.x1 ? [WALL.z(x), 0] : [WALL.z(x), WALL.h(x)], sT: x => [314 + (x + 444) * 61 / 369, 0], cuts: [WALL.x0, WALL.x1, -364.5, -359.5, -279, -274.8] },
  { x0: -8.9, x1: 276.3, nC: x => T1f(x) - 3.2, sC: x => T1f(x) + 3.2, nT: x => [T1f(x) - 10, 0], sT: x => [T1f(x) + 13, 0], cuts: [] }];
// Height of the embankment over the natural ground g; 0 beside it
export function bankY(x, z, g) {
  for (const b of BANKS) if (x > b.x0 && x < b.x1) { const [n, h] = b.nT(x), [s, k] = b.sT(x), c = CREST - g, a = b.nC(x), d = b.sC(x); if (z <= n || z >= s) return 0; return z < a ? h + (c - h) * (z - n) / (a - n) : z > d ? k + (c - k) * (s - z) / (s - d) : c; }
  return 0;
}
