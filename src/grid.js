// The street grid every photo reading is given in: way = index of the line in src/map.json, s = metres along it as mapped, v = metres to its right.
import raw from './map.json';
const LINES = raw.roads.map(r => { const o = []; for (let i = 0; i < r.p.length; i += 2) o.push([r.p[i], r.p[i + 1]]); return o; }); // copied before src/geo.js moves anything
export const on = (way, s, v = 0) => { const P = LINES[way]; let i = 1, a = P[0], b = P[1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); while (s > l && i < P.length - 1) { s -= l; i++; a = b; b = P[i]; l = Math.hypot(b[0] - a[0], b[1] - a[1]); } const dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l; return [+(a[0] + dx * s - dz * v).toFixed(2), +(a[1] + dz * s + dx * v).toFixed(2)]; };
