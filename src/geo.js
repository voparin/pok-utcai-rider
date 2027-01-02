// Map data, distance fields and road graph. Everything else asks this module "what is here?".
import { CatmullRomCurve3, Vector3 } from 'three';
import streets_ from './streets.json';
import roadfit from './roadfit.json';
import fenceLines from './fences.json';
import raw from './map.json';
import parked from './parked.json';
import { WALLS, SIDE, bays } from './layouts.js';
import fix from './ground.json';
import { bankY, TUNNELS } from './bank.js';
import { height } from './terrain.js';
import { all, STREETS } from './streets/index.js';
import PART from './part.json';
export const map = raw;
for (const [i, ...p] of all('outlines')) map.b[i].p = p; // [index, x, z, ...]: the outline of a house that a street file draws itself (ownhouses), where the photos put it: without it the player ran into the map's old, undrawn house
// The same for houses src/part.js draws smaller than, or beside, the outline of its data: the body is the drawn walls (tests/physical.mjs, "utkozotest kirajzolt targy nelkul"). Found by the first corner of the old outline, so that a reordered list cannot move the wrong house
for (const [x, z, ...p] of [
  [712.6, -276.6, [712.6, -276.6], [711.9, -270], [652, -276.7], [652.6, -283.1]], // the long shed ends at x 652
  [701.1, -407.9, [701, -411], [722, -411], [722, -414.6], [730.5, -414.6], [730.9, -409.3], [730.9, -404.2], [729.5, -404.2], [729.5, -393.3], [722, -393.3], [722, -401], [701, -401]],
  [716.5, -232.5, [715.2, -226.3], [724.4, -223.6], [725.3, -226.7], [716.1, -229.4]], // the buffet
  [721.5, -176.9, [712.3, -182.4], [715.9, -182.4], [715.9, -178.3], [712.3, -178.3]],
  [637.6, -191.4, [638, -192.3], [682, -187.2], [682, -184.2], [689.7, -183.3], [688.3, -168.6], [638, -173.8]], // the yellow house of src/streets/kadosa-kelet.js
  [685.8, -4.4], // nothing stands there: the hut is drawn south of it and has its own body
]) { const i = PART.solid.findIndex(q => q[0][0] === x && q[0][1] === z); if (i < 0) throw new Error(`no outline starts at ${x}, ${z} in src/part.json`); if (p.length) PART.solid[i] = p; else PART.solid.splice(i, 1); }
export const solids = PART.solid;
PART.houses = PART.houses.filter(h => !all('nopart').includes(h.id)).map(h => ({ ...h, ...all('repaint').find(q => q[0] === h.id)?.[1] })); // repaint: [id, fields] a street file corrects from its photos // nopart: houses of the Romai part's data that a street file draws itself
for (const [i, p, w] of all('partroads')) PART.roads[i] = { ...PART.roads[i], p, ...(w && { w }) }; // [index, [x, z, ...], width?]: a way of that data redrawn where the photos show it
for (const [i, ...p] of all('partfences')) PART.fences[i] = p; // [index, [x, z], ...]: a fence ring of that data redrawn where a street file has read the real line off its photos
export const DRIVE = new Set(['primary', 'primary_link', 'secondary', 'tertiary', 'residential', 'living_street', 'service']);
// grass pavers in front of the garages are parking places, though the ground treats them like paving
export const onGrid = (x, z) => map.areas.some(a => a.grid && !a.gut && within(a.p, x, z)) && !map.roads.some(r => { if (DRIVE.has(r.k)) return false; for (let i = 0; i + 3 < r.p.length; i += 2) { const vx = r.p[i + 2] - r.p[i], vz = r.p[i + 3] - r.p[i + 1], t = Math.max(0, Math.min(1, ((x - r.p[i]) * vx + (z - r.p[i + 1]) * vz) / (vx * vx + vz * vz || 1))); if (Math.hypot(x - r.p[i] - vx * t, z - r.p[i + 1] - vz * t) < r.w / 2 + .2) return true; } return false; });
export const pts = f => { const o = []; for (let i = 0; i < f.length; i += 2) o.push([f[i], f[i + 1]]); return o; };
const within = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > z) !== (p[j + 1] > z) && x < (p[j] - p[i]) * (z - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) c = !c; return c; };
{ // every other street, measured the same way by machine (tools/streetfit.py): the line and the width where photos show them, crossings kept together
  const to = new Map(roadfit.move.map(([a, b, c, d]) => [a + ',' + b, [c, d]])), by = new Map([...roadfit.roads, ...all('roads')].map(([i, ...p]) => [map.roads[i], p])) /* a street file's own row wins over the machine's */, out = []; for (const [i, w, ...p] of roadfit.paths) Object.assign(map.roads[i], { w, p, set: 1 }); // set: already where the photos show it
  for (const r of map.roads) { const m = by.get(r); if (r.set && !m) { out.push(r); continue; } if (!m) { for (let i = 0; i < r.p.length; i += 2) { const q = to.get(r.p[i] + ',' + r.p[i + 1]); if (q) [r.p[i], r.p[i + 1]] = q; } out.push(r); continue; }
    for (let i = 3; i < m.length; i += 3) if (m[i - 1] && m[i + 2]) /* a width of 0 leaves a gap */ out.push({ ...r, w: +((m[i - 1] + m[i + 2]) / 2).toFixed(2), p: [m[i - 3], m[i - 2], m[i], m[i + 1]] }); }
  map.roads = out; }
// the running track of the park, traced on the photos: its line replaces two mapped footpaths that only follow it roughly
export const TRACK = { w: 2.3, p: [[-236, -45], [-232, -52], [-227.5, -58], [-221.5, -69], [-216, -76], [-209, -81.7], [-200, -87], [-190, -92.5], [-180, -97], [-170, -100], [-160, -100.5], [-151, -99.5], [-140, -102.5], [-132, -105], [-120, -108], [-113, -113], [-108, -122], [-105, -129], [-100.5, -133], [-97.6, -130], [-97.6, -120], [-99, -111], [-102.5, -105], [-108, -102], [-120, -101.5], [-129, -103.8]],
  dark: [[-226, -59.5, 3.2], [-155, -100, 9]], stairs: [-147, -113.2, -149, -106.4] };
{ const first = r => Math.round(r.p[0]) + ',' + Math.round(r.p[1]) + ',' + Math.round(r.p.at(-2)) + ',' + Math.round(r.p.at(-1)); map.roads = map.roads.filter(r => !['-236,-45,-213,-90', '-151,-102,-93,-150'].includes(first(r))); TRACK.line = new CatmullRomCurve3(TRACK.p.map(([x, z]) => new Vector3(x, 0, z)), false, 'centripetal').getSpacedPoints(600).map(v => [v.x, v.z]); /* the track as it is drawn (track.js): the field, the checks and the planting follow the same curve, not the corners it was traced by */ map.roads.push({ k: 'footway', w: TRACK.w, p: TRACK.line.flat() }, { k: 'footway', w: 2, p: [-93, -147, -95.5, -141, -100.5, -133] }, { k: 'footway', w: 2, p: [-96, -98, -99, -101, -104, -103.6] }); }
for (const st of streets_) { // streets measured from the photos (tools/streets.py): the line, the widths, the pavement behind the kerb
  const to = new Map(st.move.map(([a, b, c, d]) => [a + ',' + b, [c, d]])), no = new Set([...st.drop, ...st.side].map(q => q.join())), old = map.roads.findIndex(r => r.n === st.n), { p: _, w: __, ...rest } = map.roads[old]; map.roads.splice(old, 1);
  for (const r of [...map.roads]) { let hit = 0; for (let i = 0; i < r.p.length; i += 2) if (no.has(r.p[i] + ',' + r.p[i + 1])) hit++;
    if (hit > 1) { const P = pts(r.p); map.roads.splice(map.roads.indexOf(r), 1); for (let i = 1; i < P.length; i++) if (!(no.has(P[i - 1].join()) && no.has(P[i].join()))) map.roads.push({ ...r, p: [...P[i - 1], ...P[i]] }); } } // a pavement on the map that no photo shows
  for (const r of map.roads) for (let i = 0; i < r.p.length; i += 2) { const q = to.get(r.p[i] + ',' + r.p[i + 1]); if (q) [r.p[i], r.p[i + 1]] = q; }
  map.roads.push({ k: 'footway', w: st.ww, p: [...st.walk] });
  for (const [a, b, c, d, w] of st.road) map.roads.push({ ...rest, w, mo: w / 2 - 1.65, p: [a, b, c, d] }); // mo: moving cars keep to the free lane beside the parked row
}
// bin houses in front of the south houses, each seen from at least two places (docs/naplo.md 24): centre and wall colour
// clipped hedges right behind the south pavement (photos 44,182; 55,184; 28,182; 164,194): x from, x to, height; open where a path or a bin house stands
export const CLIPPED = [[9.6, 22.4, 1.5], [28, 40.6, 1.7], [44.3, 54, 1.3], [158, 167.6, 1.2], [171.6, 175, 1.2]];
// Lőpormalom utca's own grid: s metres from its east end along the mapped line, v metres to the north of it; every photo reading of the street is in it
const LP = streets_[0].move.slice(0, 11).map(m => [m[0], m[1]]), LN = streets_[0].line[1];
export const onL = (s, v) => { let i = 1, a = LP[0], b = LP[1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); while (s > l && i < LP.length - 1) { s -= l; i++; a = b; b = LP[i]; l = Math.hypot(b[0] - a[0], b[1] - a[1]); } const t = s / l; return [+(a[0] + (b[0] - a[0]) * t + LN[0] * v).toFixed(2), +(a[1] + (b[1] - a[1]) * t + LN[1] * v).toFixed(2)]; };
// iron fence, gate and side rails of the family house at number 13-14 (photos 195,199; 206,201; 217,203)
export const HOUSEFENCE = [['bars', 188.9, 214, 189.4, 205.9, 200.2, 207.2], ['bars', 200.2, 206, 200.3, 208.9, 203.3, 209.2, 210.6, 209.9, 210.7, 207.1, 216, 207.9]];
export const NDOORS = []; // street doors of Vízimolnár köz 2 and 4, on the north wall
export const DOORWALKS = []; // the walks to the hall doors: [x, z] every metre
export const BINHOUSES = [[227.5, 212.8], [149, 201.5], [112.6, 199.4, '#7da57c'], [63.5, 194.8], [25.2, 189, '#1f7a52'], [-7, 185.2], [-45, 182.6]];
const SWALK = pts(streets_[0].walk); export const southWalk = x => { for (let i = 1; i < SWALK.length; i++) if (x >= SWALK[i][0]) { const [a, b] = SWALK[i - 1], [c, d] = SWALK[i]; return b + (d - b) * (x - a) / (c - a); } return SWALK.at(-1)[1]; }; // centre of the south pavement
{ const W = SWALK; // the asphalt walk from the pavement to every hall door of the south row; two of them bend towards the east (photos 76,186 and 164,194), and the apron before each bin house
  const near = (x, z) => { let b = [1e9]; for (let i = 1; i < W.length; i++) { const [ax, az] = W[i - 1], dx = W[i][0] - ax, dz = W[i][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))), X = ax + dx * t, Z = az + dz * t, d = Math.hypot(x - X, z - Z); if (d < b[0]) b = [d, X, Z]; } return b.slice(1).map(v => +v.toFixed(2)); };
  for (const [i, e] of [[55, 2], [57, 3], [58, 0], [59, 0], [61, 0], [63, 0], [62, 0]]) { const p = map.b[i].p, len = Math.hypot(p[0] - p[22], p[1] - p[23]), q0 = bays(i + '_11', len)[1].find(q => q[2] === 'd'), k0 = (q0[0] + q0[1]) / 2 / len, x = p[22] + (p[0] - p[22]) * k0, z = p[23] + (p[1] - p[23]) * k0, X = x + .12 * 5, Z = z - 5; map.roads.push({ k: 'footway', w: 2.1, set: 1, p: [x, z, ...(e ? [x + .3, z - 2.6] : []), ...near(X + e, Z)] }); const q = map.roads.at(-1).p; for (let k = 2; k < q.length; k += 2) { const L = Math.hypot(q[k] - q[k - 2], q[k + 1] - q[k - 1]); for (let t = 0; t <= L; t++) DOORWALKS.push([q[k - 2] + (q[k] - q[k - 2]) * t / L, q[k - 1] + (q[k + 1] - q[k - 1]) * t / L, i]); } }
  for (const i of [56, 60]) { const p = map.b[i].p, L = Math.hypot(p[0] - p[22], p[1] - p[23]), q0 = bays(i + '_11', L)[1].find(q => q[2] === 'd'); if (!q0) continue; const k = (q0[0] + q0[1]) / 2 / L, x = p[22] + (p[0] - p[22]) * k, z = p[23] + (p[1] - p[23]) * k, nx = (p[1] - p[23]) / L, nz = -(p[0] - p[22]) / L; NDOORS.push({ x, z, nx, nz }); // a straight concrete walk to the lane in front (photos 249,174 and 211,169)
    let d = 2; for (; d < 14; d += .25) { const X = x + nx * d, Z = z + nz * d; if (map.roads.some(r => r.k !== 'footway' && r.k !== 'path' && pts(r.p).some((b, j, A) => { if (!j) return false; const a = A[j - 1], vx = b[0] - a[0], vz = b[1] - a[1], t = Math.max(0, Math.min(1, ((X - a[0]) * vx + (Z - a[1]) * vz) / (vx * vx + vz * vz || 1))); return Math.hypot(X - a[0] - vx * t, Z - a[1] - vz * t) < r.w / 2; }))) break; } if (d < 14) { map.roads.push({ k: 'footway', w: 1.7, set: 1, p: [x, z, x + nx * d, z + nz * d].map(v => +v.toFixed(2)) }); for (let t = 0; t <= d; t++) DOORWALKS.push([x + nx * t, z + nz * t, i]); } }
  for (const [x, z] of BINHOUSES) map.roads.push({ k: 'footway', w: 1.9, set: 1, p: [+(x + .19).toFixed(2), +(z - 1.6).toFixed(2), ...near(x, z)] }); }
{ const to = new Map(fix.moves.map(([a, b, c, d]) => [a + ',' + b, [c, d]])); for (const r of raw.roads) { const w = fix.widths[r.p[0] + ',' + r.p[1]]; if (w && r.k === 'footway') r.w = w; if (!r.set && (r.k === 'footway' || r.k === 'path')) for (let i = 0; i < r.p.length; i += 2) { const q = to.get(r.p[i] + ',' + r.p[i + 1]); if (q) [r.p[i], r.p[i + 1]] = q; } } } // footways where photos show them (tools/ground.py)
{ // four drives where the map's centre line runs up to 5 m off the track the 360-degree cameras really followed, into the steps of the houses
  const to = new Map([[-130.7, -254.1, -135.9, -253], [-130.6, -250.3, -135.5, -248.5], [-132.9, -257.4, -137, -256.6], [-134.9, -259.1, -139.5, -258.9], [-132.1, -244.6, -134.9, -243.5], [-186.3, -250.5, -187.6, -250.5], [-185, -217.7, -185.6, -217.7], [215.8, -3.7, 217, -3.7], [210.3, 40.7, 211.4, 40.7]].map(([a, b, c, d]) => [a + ',' + b, [c, d]]));
  for (const r of raw.roads) { if (r.k === 'living_street' && (r.p.includes(-250.5) && r.p.includes(-217.7))) r.w = 4.6; if (r.k === 'living_street' && r.p.includes(-286.2) && r.p.includes(-114.4)) r.w = 5.4; for (let i = 0; i < r.p.length; i += 2) { const q = to.get(r.p[i] + ',' + r.p[i + 1]); if (q) [r.p[i], r.p[i + 1]] = q; } } }
export const SIZE = 1280, OX = -680, OZ = -660;           // field covers OX..OX+SIZE, OZ..OZ+SIZE
export const SIZE_X = 1500;                              // the field is wider than high: it reaches over the Danube bank of the Romai part
export const BOUNDS = { x0: -585, x1: 505, z0: -545, z1: 415 };
map.areas.push({ k: 'plaza', p: Array.from({ length: 16 }, (_, i) => i % 2 ? -82.2 + 7.6 * Math.sin((i >> 1) * Math.PI / 4 + .39) : -400.2 + 7.6 * Math.cos((i >> 1) * Math.PI / 4 + .39)) }); // paving round the fountain
for (const r of map.roads) if (r.k === 'path' && r.p.some((v, i) => i % 2 === 0 && Math.hypot(v + 222, r.p[i + 1] + 64) < 9)) { r.w = 2.8; r.track = 1; } // running path
map.areas.push({ k: 'plaza', p: [-473, -6, -438, -1, -399, 3, -400, 17, -427, 14, -437, 21, -473, 18] }); // the clock square is paved wall to wall
map.areas.push({ k: 'plaza', p: [4.4, -195.6, 13.8, -194.6, 22.6, -193.6, 20.6, -177, 13.2, -173.2, 10.4, -152.5, 10.6, -146, 1.4, -147, 1.2, -158.6, -7.4, -170.2, -15.6, -173, -15.8, -180.6, 2.5, -178.6] }); // school forecourt
// the lane behind Lőpormalom utca: one car wide, with grass pavers in front of the garages on its north side
export const LANE = [-65.2, 185.1, -55.8, 197.6, -50.3, 201.6, -20.5, 207.7, 20.2, 213.1, 54.9, 217.6, 67.9, 219.3, 92.6, 223, 171.9, 232];
const laneZ = x => { for (let i = 2; i < LANE.length; i += 2) if (x <= LANE[i]) return LANE[i - 1] + (LANE[i + 1] - LANE[i - 1]) * (x - LANE[i - 2]) / (LANE[i] - LANE[i - 2]); return 232; };
for (const r of map.roads) if (r.k === 'living_street' && r.p.length > 3 && Math.abs(laneZ(r.p[0]) - r.p[1]) < .5 && Math.abs(laneZ(r.p.at(-2)) - r.p.at(-1)) < .5) { r.w = 3.4; r.lane = 1; }
for (const i of [55, 57, 58, 59, 61, 63]) { const p = map.b[i].p, a = [p[16], p[17]], b = [p[4], p[5]]; map.areas.push({ k: 'plaza', grid: 1, p: [...a, ...b, b[0] - 1, laneZ(b[0] - 1), (a[0] + b[0]) / 2, laneZ((a[0] + b[0]) / 2), a[0] - 1, laneZ(a[0] - 1)] }); }
// every garage has a paved way out: from the doors to the nearest road (within 15 m) or service path (11 m); grass pavers at the pitched-roof houses
const STRIPS = new Set([112, 113, 114, 118, 145, 146, 148, 149]); // concrete wheel tracks with grass pavers between them, square to the wall (360-degree photos)
const PAVERS = new Set([47, 48, 49, 50, 84, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63]);
for (const key in WALLS) {
  const [b, e] = key.split('_').map(Number), p = map.b[b].p, n = p.length / 2, ax = p[2 * e], az = p[2 * e + 1], dx = p[(2 * e + 2) % (2 * n)] - ax, dz = p[(2 * e + 3) % (2 * n)] - az, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, nx = uz, nz = -ux; let run = null;
  const g = bays(key, L)[1].filter(q => q[2] === 'g').sort((s, t) => s[0] - t[0]), reach = (x, z, foot) => { for (let d = 1; d < (foot ? 11 : 15); d += .5) { const X = x + nx * d, Z = z + nz * d; for (const r of map.roads) if (foot ? r.k === 'footway' : r.w > 3 && r.k !== 'footway' && r.k !== 'path') for (let i = 0; i + 3 < r.p.length; i += 2) { const vx = r.p[i + 2] - r.p[i], vz = r.p[i + 3] - r.p[i + 1], t = Math.max(0, Math.min(1, ((X - r.p[i]) * vx + (Z - r.p[i + 1]) * vz) / (vx * vx + vz * vz || 1))); if (Math.hypot(X - r.p[i] - vx * t, Z - r.p[i + 1] - vz * t) < r.w / 2) return d + .6; } } return 0; }, out = (x, z) => reach(x, z) || reach(x, z, 1);
  const flush = () => { if (!run) return; const [s, t] = run, q = v => [ax + ux * v, az + uz * v], S = q(s), E = q(t), ds = out(...S), dt = out(...E); run = null; if (ds && dt) map.areas.push({ ...(PAVERS.has(b) ? { k: 'plaza', grid: 1 } : { k: 'parking', bay: 1, strips: STRIPS.has(b) ? (Math.abs(nx) > Math.abs(nz) ? 1 : 2) : 0 }), p: [...S, ...E, E[0] + nx * dt, E[1] + nz * dt, S[0] + nx * ds, S[1] + nz * ds] }); };
  for (const [s, t] of g) { if (run && s - run[1] < 3.2) run[1] = t; else { flush(); run = [s, t]; } } flush();
  // asphalt from the road to the foot of the hall steps, and to the street doors of the pitched-roof houses
  bays(key, L)[1].filter(q => q[2] === 'e' || q[2] === 'd' && b >= 47 && (b <= 54 || b === 84)).sort((s, t) => s[0] - t[0]).forEach((q, i) => { const m = (q[0] + q[1]) / 2, c = q[2] === 'e' ? (SIDE[key] || 'R')[i] : '-', A = Math.max(0, m - (c === 'L' ? .9 : c === 'R' ? 2.5 : .9)), E = Math.min(L, m + (c === 'L' ? 2.5 : .9)), S = [ax + ux * A, az + uz * A], F = [ax + ux * E, az + uz * E], ds = out(...S), dt = out(...F); if (ds && dt) map.areas.push({ k: 'parking', bay: 1, walk: 1, p: [...S, ...F, F[0] + nx * dt, F[1] + nz * dt, S[0] + nx * ds, S[1] + nz * ds] }); });
}
for (const r of map.roads) if (r.k === 'living_street' && r.p[0] === 54.9 && r.p[1] === 217.6 && r.p[2] === 56.4) { r.w = 2.8; r.lane = 1; } // the link to the lane is just a footpath's width
// Sulyok utca opens into a small park closed by stone bollards: inside, only footpaths
{ const cut = (n, x0, x1, k) => { for (const r of map.roads.filter(r => r.n === n && r.k === 'living_street' && r.p.includes(k))) { const p = pts(r.p), q = []; p.forEach((a, i) => { q.push(a); const b = p[i + 1]; if (b) for (const [v, ax] of [[x0, 0], [x1, 1]].filter(e => e[0] !== null)) if ((a[ax] - v) * (b[ax] - v) < 0) { const t = (v - a[ax]) / (b[ax] - a[ax]); q.push([+(a[0] + (b[0] - a[0]) * t).toFixed(1), +(a[1] + (b[1] - a[1]) * t).toFixed(1)]); } }); const inn = ([x, z]) => x > 11.9 && x < 90.1 && z > 77.9 && z < 129.1; map.roads.splice(map.roads.indexOf(r), 1); let run = [q[0]]; for (let i = 1; i < q.length; i++) { const m = inn([(q[i - 1][0] + q[i][0]) / 2, (q[i - 1][1] + q[i][1]) / 2]); if (run.in === undefined) run.in = m; else if (run.in !== m) { map.roads.push({ ...r, ...(run.in ? { k: 'footway', w: 3.2, n: '' } : {}), p: run.flat() }); run = [q[i - 1]]; run.in = m; } run.push(q[i]); } map.roads.push({ ...r, ...(run.in ? { k: 'footway', w: 3.2, n: '' } : {}), p: run.flat() }); } };
  cut('Sulyok utca', null, 78, 27.8); cut('Sulyok utca', null, null, 75.5); cut('Őrlő köz', 12, null, 27.8); cut('Tóga utca', 90, null, 75.5); }
export const seenCars = new Set(parked.seen.map(c => c.join())); // 8 m cells where photos show which cars stand there
for (const [x0, z0, x1, z1, nx, nz, d] of parked.bays) map.areas.push({ k: 'parking', bay: 1, p: [x0, z0, x1, z1, x1 + nx * d, z1 + nz * d, x0 + nx * d, z0 + nz * d] });
for (const st of streets_) { // measured bays replace the paving laid by rule from the garages to the road
  const out = new Set(); for (const a of map.areas) if ((a.grid || a.bay) && !a.walk) { if (a.p.length === 8) { const [ax, az, bx, bz, cx, cz, dx, dz] = a.p; const cut = (x, z, X, Z) => { for (let t = 0; t <= 1; t += .02) if (st.bays.some(b => within(b, x + (X - x) * t, z + (Z - z) * t))) return t; return 1; }, t = Math.min(cut(bx, bz, cx, cz), cut(ax, az, dx, dz)); if (t < 1) { if (t * Math.hypot(cx - bx, cz - bz) < 1.6) out.add(a); else a.p = [ax, az, bx, bz, bx + (cx - bx) * t, bz + (cz - bz) * t, ax + (dx - ax) * t, az + (dz - az) * t]; } } }
  map.areas = map.areas.filter(a => !out.has(a) && !(a.bay && !a.walk && a.p.length === 8 && within(st.area, (a.p[0] + a.p[2] + a.p[4] + a.p[6]) / 4, (a.p[1] + a.p[3] + a.p[5] + a.p[7]) / 4)));
  for (const p of st.bays) map.areas.push({ k: 'parking', bay: 1, p }); for (const p of st.gut) map.areas.push({ k: 'plaza', gut: 1, p }); }
export const POCKETS = streets_.flatMap(s => s.pock.map(pts)), DRIVES = streets_.flatMap(s => s.drv.map(pts)), GUTTERS = [...streets_.flatMap(s => s.gut.map(pts)), ...all('gutters').map(pts)] /* street files: one edge, then the other edge backwards */; // src/pockets.js
const measured = (x, z) => streets_.some(st => within(st.area, x, z)) || all('area').some(p => within(p, x, z)); // area: polygons in which a street file lists every parked car itself
for (const q of all('nobays')) map.areas = map.areas.filter(a => !(a.bay && !a.walk && within(q, a.p.filter((_, i) => i % 2 === 0).reduce((s, v) => s + v, 0) / a.p.length * 2, a.p.filter((_, i) => i % 2).reduce((s, v) => s + v, 0) / a.p.length * 2))); // nobays: polygons where the machine-found bays are wrong and the street file lays its own
for (const p of all('pavers')) map.areas.push({ k: 'plaza', grid: 1, p }); for (const p of all('plaza')) map.areas.push({ k: 'plaza', p }); for (const p of all('bays')) map.areas.push({ k: 'parking', bay: 1, p }); for (const [w, ...p] of all('walks')) map.roads.push({ k: 'footway', w, set: 1, p });
if (!location.search.includes('nobays')) for (const p of fix.bays) if (!measured(pts(p).reduce((s, q) => s + q[0], 0) / p.length * 2, pts(p).reduce((s, q) => s + q[1], 0) / p.length * 2)) map.areas.push({ k: 'parking', bay: 1, p }); // asphalt photos show round parked cars
// a mapped fence ends the parking: bays stop .3 m before it on the side of the road, and cars measured on the line stand in front of it
const FENCES = fenceLines.flatMap(([, ...v]) => { const o = []; for (let i = 2; i < v.length; i += 2) { const dx = v[i] - v[i - 2], dz = v[i + 1] - v[i - 1], L = Math.hypot(dx, dz); if (L > .3) o.push([v[i - 2], v[i - 1], dx / L, dz / L, L]); } return o; });
const roadSide = (x, z, ux, uz) => { let d = 1e9, s = 1; for (const r of map.roads) if (r.k !== 'footway' && r.k !== 'path') for (let i = 0; i + 3 < r.p.length; i += 2) { const vx = r.p[i + 2] - r.p[i], vz = r.p[i + 3] - r.p[i + 1], t = Math.max(0, Math.min(1, ((x - r.p[i]) * vx + (z - r.p[i + 1]) * vz) / (vx * vx + vz * vz || 1))), a = r.p[i] + vx * t - x, b = r.p[i + 1] + vz * t - z, e = Math.hypot(a, b); if (e < d) { d = e; s = Math.sign(a * uz - b * ux) || 1; } } return s; };
for (const a of map.areas) if (a.bay) for (const [x, z, ux, uz, L] of FENCES) {
  const P = pts(a.p), on = P.map(q => [(q[0] - x) * ux + (q[1] - z) * uz, (q[0] - x) * uz - (q[1] - z) * ux]), hit = []; P.forEach((q, i) => { const s = on[i], t = on[(i + 1) % on.length]; if (s[1] * t[1] < 0) hit.push(s[0] + (t[0] - s[0]) * s[1] / (s[1] - t[1])); });
  if (hit.length < 2) continue; const lo = Math.max(0, Math.min(...hit)), hi = Math.min(L, Math.max(...hit)); if (hi - lo < 1.5 || hi - lo < .5 * (Math.max(...hit) - Math.min(...hit))) continue;
  const m = (lo + hi) / 2, S = roadSide(x + ux * m, z + uz * m, ux, uz), q = []; P.forEach((p, i) => { const n = P[(i + 1) % P.length], s = on[i][1] * S - .3, t = on[(i + 1) % on.length][1] * S - .3; if (s >= 0) q.push(...p); if (s * t < 0) q.push(p[0] + (n[0] - p[0]) * s / (s - t), p[1] + (n[1] - p[1]) * s / (s - t)); }); a.p = q;
}
map.areas = map.areas.filter(a => a.p.length > 5);
map.areas.push({ k: 'parking', bay: 1, p: [-91.5, -98.6, -75.5, -96.6, -76, -92.6, -92, -94.4] }); // the row at the start of Vízimalom sétány stands on asphalt
const gone = new Set(fix.drop.map(c => c.join())); for (const c of parked.cars) if (Math.hypot(c[0] + 391.5, c[1] + 252) < 1.5 || Math.hypot(c[0] + 30.7, c[1] + 88.5) < 1.5) gone.add(c[0] + ',' + c[1]); // measured in the middle of the lane: a passing car
 
export const parkedCars = [...parked.cars.filter(c => !gone.has(c[0] + ',' + c[1]) && !measured(c[0], c[1])), ...streets_.flatMap(s => s.cars), ...all('cars')];
{ // where a car square to the road has no room between fence and road, the photos show them along the kerb
  const turned = []; const settle = c => { let [x, z, h, n] = c; for (let again = 0; again < 3; again++) {
    const a = h * Math.PI / 180, near = FENCES.map(([fx, fz, ux, uz, L]) => { const t = (x - fx) * ux + (z - fz) * uz, v = (x - fx) * uz - (z - fz) * ux, k = Math.abs(Math.sin(a) * uz - Math.cos(a) * ux), need = .95 * Math.sqrt(1 - Math.min(1, k * k)) + 2.3 * k + .2; return { fx, fz, ux, uz, t, v, k, need, on: t > -.5 && t < L + .5 && Math.abs(v) < need }; }).filter(f => f.on).sort((p, q) => p.k - q.k); if (!near.length) break;
    const f = near[0], S = roadSide(f.fx + f.ux * f.t, f.fz + f.uz * f.t, f.ux, f.uz), g = f.need * S - f.v;
    if (f.k > .7 && Math.abs(g) > 2.2) { if (turned.some(q => Math.hypot(q[0] - x, q[1] - z) < 5.6)) return null; turned.push([x, z]); h = Math.atan2(f.ux, f.uz) * 180 / Math.PI; continue; }
    x += f.uz * g; z -= f.ux * g; } return [x, z, h, n]; };
  parkedCars.splice(0, parkedCars.length, ...parkedCars.map(settle).filter(Boolean)); }
{ // the mapped line can be a few metres off the real street: a row measured on it stands along its own kerb, not in the middle of the road
  const own = new Set([...streets_.map(q => q.cars), all('cars')].flatMap(q => q.map(c => c[0] + ',' + c[1]))), L = map.roads.filter(r => DRIVE.has(r.k) && r.w >= 5).flatMap(r => pts(r.p).slice(1).map((q, i) => [r.p[2 * i], r.p[2 * i + 1], q[0], q[1], r.w]));
  for (const c of parkedCars.filter(c => !own.has(c[0] + ',' + c[1]))) for (let go = 0; go < 4; go++) { let hit = 0; for (const [ax, az, bx, bz, w] of L) { const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l, t = (c[0] - ax) * ux + (c[1] - az) * uz, v = (c[0] - ax) * uz - (c[1] - az) * ux; if (t < 0 || t > l || Math.abs(v) > w / 2 - 1.1) continue;
    const a = c[2] * Math.PI / 180, along = Math.abs(Math.sin(a) * ux + Math.cos(a) * uz) > .7, g = (along ? w / 2 - 1 : w / 2 + 1.2) * (Math.sign(v) || 1) - v; c[0] += uz * g; c[1] -= ux * g; c[4] = go > 2 ? 2 : 1; hit = 1; break; } if (!hit) break; } }
// the two outdoor gyms by the school and the garden path between them (src/fitness.js)
export const FIT = { black: [5.4, -130, 8, -131.6, 9.6, -134, 18, -134.2, 21, -131, 22.4, -125.5, 21.6, -120.6, 17.2, -120.6, 15.6, -122.8, 8.6, -122.8, 5.4, -124], red: [13.6, -93.6, 24.3, -93, 24.6, -86.4, 14, -86.2],
  beds: [[12.6, -136.6, 20.6, -136.6, 22.6, -132, 21.4, -131.4, 18.4, -134.6, 12.6, -134.6], [2.6, -133.4, 7, -133, 7.4, -131.8, 5, -130.4, 2.8, -130.6], [7.4, -122.4, 15.4, -122.4, 16.6, -120.2, 15, -116.6, 9, -118.6], [11.6, -111, 13.6, -111, 15.4, -106.4, 17, -102, 15.2, -101.6, 13, -106], [17, -112, 19, -111, 19, -106.6, 21.4, -103.4, 20, -103.4, 17.8, -107.6], [21.8, -101, 23.4, -101, 23, -95, 21.4, -95]] };
for (const a of map.areas) if (a.k === 'play' && a.p[0] === 236.9 && a.p[1] === -40.8) a.open = 1; // the playground by the Silvánus walk: its real fence stands up to 4 m off the mapped outline (src/streets/silvanus-park.js)
map.areas.push({ k: 'play', open: 1, p: FIT.black }, { k: 'play', open: 1, p: FIT.red }); map.roads.push({ k: 'footway', w: 2.2, p: [19.4, -121, 17.6, -115.4, 15.2, -112, 16.7, -107.6, 18.6, -103, 19.6, -98, 19.4, -93.2] }, { k: 'footway', w: 2.4, p: [7.6, -141.4, 10.8, -134] }, { k: 'footway', w: 1.6, p: [1.2, -129.2, 5.6, -128.6] });
map.roads.push({ k: 'footway', w: 2.4, n: '', p: [-512, 269.5, -516.5, 296.4] }, { k: 'footway', w: 2.4, n: '', p: [-508.2, 270, -512.9, 297.4] }); // foot tunnels under the railway
// platforms, stairs and walks up on the railway are not ground: src/railway.js draws them at their own height
export const inBank = (x, z, h = .4) => bankY(x, z, height(x, z)) > h, inTunnel = (x, z) => TUNNELS.some(([a, b, c, d]) => { const t = (z - b) / (d - b); return t > -.1 && t < 1.1 && Math.abs(x - a - (c - a) * t) < 1.6; });
{ const up = r => { if (!["footway", "steps", "path"].includes(r.k)) return false; const p = pts(r.p); if (Math.abs(p[0][1] - 264.8) < .1 && Math.abs(p[0][0] + 487.2) < .2 || Math.abs(p[0][0] + 489.7) < .3 && Math.abs(p[0][1] - 278.2) < .2) return true; return p.slice(1).some((b, i) => [.15, .35, .5, .65, .85].some(t => { const x = p[i][0] + (b[0] - p[i][0]) * t, z = p[i][1] + (b[1] - p[i][1]) * t; return inBank(x, z) && !inTunnel(x, z); })); };
  for (let i = map.roads.length - 1; i >= 0; i--) if (up(map.roads[i])) map.roads.splice(i, 1);
  for (const b of map.b) if (b.k !== 'roof' && b.a < 120 && inBank(b.p[0], b.p[1]) && inBank(b.p[4], b.p[5])) b.k = 'roof', b.up = 1; } // canopy and lift of the station
const RANGE = 4;                                            // metres either side stored in a byte
export const mobile = matchMedia('(pointer:coarse)').matches;
export const N = mobile ? 2048 : 3072;
const PX = SIZE / N;
export const NX = Math.round(SIZE_X / PX);
export const A = new Uint8Array(NX * N * 4).fill(255);      // road, paved path, dirt path, building
export const B = new Uint8Array(NX * N * 4).fill(255);      // parking, pitch, playground, wood
const enc = d => d <= -RANGE ? 0 : d >= RANGE ? 255 : (d / RANGE * .5 + .5) * 255;

function stampSeg(buf, ch, ax, az, bx, bz, hw) {
  const m = hw + RANGE;
  const i0 = Math.max(0, Math.floor((Math.min(ax, bx) - m - OX) / PX)), i1 = Math.min(NX - 1, Math.ceil((Math.max(ax, bx) + m - OX) / PX));
  const j0 = Math.max(0, Math.floor((Math.min(az, bz) - m - OZ) / PX)), j1 = Math.min(N - 1, Math.ceil((Math.max(az, bz) + m - OZ) / PX));
  const dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz || 1e-6;
  for (let j = j0; j <= j1; j++) {
    const z = OZ + (j + .5) * PX;
    for (let i = i0; i <= i1; i++) {
      const x = OX + (i + .5) * PX;
      let t = ((x - ax) * dx + (z - az) * dz) / L; t = t < 0 ? 0 : t > 1 ? 1 : t;
      const v = enc(Math.hypot(x - ax - t * dx, z - az - t * dz) - hw), k = (j * NX + i) * 4 + ch;
      if (v < buf[k]) buf[k] = v;
    }
  }
}
export function polySD(p, x, z) {
  let d = 1e9, c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [ax, az] = p[i], [bx, bz] = p[j], ex = bx - ax, ez = bz - az, wx = x - ax, wz = z - az;
    let t = (wx * ex + wz * ez) / (ex * ex + ez * ez || 1e-6); t = t < 0 ? 0 : t > 1 ? 1 : t;
    const q = (wx - t * ex) ** 2 + (wz - t * ez) ** 2; if (q < d) d = q;
    if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) c = !c;
  }
  return (c ? -1 : 1) * Math.sqrt(d);
}
function stampPoly(buf, ch, p) {
  const xs = p.map(q => q[0]), zs = p.map(q => q[1]);
  const i0 = Math.max(0, Math.floor((Math.min(...xs) - RANGE - OX) / PX)), i1 = Math.min(NX - 1, Math.ceil((Math.max(...xs) + RANGE - OX) / PX));
  const j0 = Math.max(0, Math.floor((Math.min(...zs) - RANGE - OZ) / PX)), j1 = Math.min(N - 1, Math.ceil((Math.max(...zs) + RANGE - OZ) / PX));
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const v = enc(polySD(p, OX + (i + .5) * PX, OZ + (j + .5) * PX)), k = (j * NX + i) * 4 + ch;
    if (v < buf[k]) buf[k] = v;
  }
}
const PAVED = new Set(['footway', 'pedestrian', 'cycleway', 'steps']);
export function buildFields() {
  const stamp = r => { const p = pts(r.p), [b, c] = DRIVE.has(r.k) ? [A, 0] : PAVED.has(r.k) ? [A, 1] : [A, 2]; for (let i = 1; i < p.length; i++) stampSeg(b, c, ...p[i - 1], ...p[i], r.w / 2); };
  // The map's line of the bank path is 2-3 m off and doubled the walk measured on the photos (PART.roads): it counts for isGrassOld and the map, it is not painted.
  const mapBank = r => r.n === 'Római part' && r.k === 'cycleway', lay = part => { for (const r of map.roads) if (!!r.part === part && !mapBank(r)) stamp(r); };
  lay(false);
  const ch = { parking: 0, pitch: 1, play: 2, wood: 3 };
  for (const a of map.areas) { const p = pts(a.p); if (a.k === 'plaza') stampPoly(A, 1, p); else if (a.k in ch) stampPoly(B, ch[a.k], p); }
  for (const p of all('asphalt')) stampPoly(A, 0, pts(p)); // mouths of junctions wider than the two lanes that meet there
  for (const [x, z, r] of [[6.6, -188.6, 1.3], [17.6, -179.4, 1.5], [11.6, -175.6, 1.3], [...onL(265.5, 11), 1.5], ...all('earth')]) for (let j = Math.floor((z - r - 2 - OZ) / PX); j < (z + r + 2 - OZ) / PX; j++) for (let i = Math.floor((x - r - 2 - OX) / PX); i < (x + r + 2 - OX) / PX; i++) { const k = (j * NX + i) * 4 + 1; A[k] = Math.max(A[k], enc(r - Math.hypot(OX + (i + .5) * PX - x, OZ + (j + .5) * PX - z))); } // earth round the trees of the school yard, and round the golden rain tree among the pavers of Lőpormalom utca (photo -13,170)
  for (const b of map.b) { b.poly = pts(b.p); if (b.k !== 'roof') stampPoly(A, 3, b.poly); }
  for (const p of all('footprints')) stampPoly(A, 3, pts(p)); // houses a street file draws that the map does not have
  for (const p of PART.solid || []) stampPoly(A, 3, p);          // Romai part: its own houses
  // the streets of the Romai part last, after a copy of what was there without them (isGrassOld)
  const i0 = Math.floor((555 - OX) / PX), i1 = Math.ceil((660 - OX) / PX), j0 = Math.floor((295 - OZ) / PX), j1 = Math.ceil((425 - OZ) / PX), rows = [];
  for (let j = j0; j < j1; j++) rows.push(A.slice((j * NX + i0) * 4, (j * NX + i1) * 4));
  map.roads.filter(mapBank).forEach(stamp); map.roads = map.roads.filter(r => !mapBank(r)); // from here on the walk of PART.roads stands for it
  for (let j = 0; j < N; j++) kept.set(A.subarray((j * NX + W0) * 4, (j * NX + W1) * 4), j * (W1 - W0) * 4);
  rows.forEach((q, k) => A.set(q, ((j0 + k) * NX + i0) * 4));
  lay(true);
  for (const p of PART.bare || []) stampPoly(B, 2, p);           // sand, water and trodden earth: no grass grows there
}
// isGrass as it was before the Romai part's streets were painted: src/nature.js throws its dice by it, so the plants of the estate stay where they were
const W0 = Math.floor((370 - OX) / PX), W1 = Math.ceil((600 - OX) / PX), kept = new Uint8Array((W1 - W0) * N * 4);
export function isGrassOld(x, z, m = 0) {
  const i = Math.floor((x - OX) / PX - .5), j = Math.floor((z - OZ) / PX - .5);
  if (i < W0 || i >= W1 - 1 || j < 0 || j >= N - 1) return isGrass(x, z, m);
  const u = (x - OX) / PX - .5 - i, v = (z - OZ) / PX - .5 - j, w = (W1 - W0) * 4;
  for (let c = 0; c < 3; c++) { const k = (j * (W1 - W0) + i - W0) * 4 + c; if ((((kept[k] * (1 - u) + kept[k + 4] * u) * (1 - v) + (kept[k + w] * (1 - u) + kept[k + w + 4] * u) * v) / 255 * 2 - 1) * RANGE <= m) return false; }
  return parking(x, z) > m && pitch(x, z) > m && (play(x, z) > m || (PART.bare || []).some(p => polySD(p, x, z) < 1)); // (B also holds the part's bare ground: it is not of then)
}
// Signed distance (m, clamped to ±4) to a surface; negative means inside.
export function sd(buf, ch, x, z) {
  let u = (x - OX) / PX - .5, v = (z - OZ) / PX - .5;
  if (u < 0 || v < 0 || u >= NX - 1 || v >= N - 1) return RANGE;
  const i = u | 0, j = v | 0; u -= i; v -= j;
  const k = (j * NX + i) * 4 + ch, w = NX * 4;
  return (((buf[k] * (1 - u) + buf[k + 4] * u) * (1 - v) + (buf[k + w] * (1 - u) + buf[k + w + 4] * u) * v) / 255 * 2 - 1) * RANGE;
}
export const road = (x, z) => sd(A, 0, x, z), path = (x, z) => sd(A, 1, x, z), dirt = (x, z) => sd(A, 2, x, z), bld = (x, z) => sd(A, 3, x, z);
export const parking = (x, z) => sd(B, 0, x, z), pitch = (x, z) => sd(B, 1, x, z), play = (x, z) => sd(B, 2, x, z), wood = (x, z) => sd(B, 3, x, z);
export const surface = (x, z) => road(x, z) < 0 || parking(x, z) < 0 ? 'road' : path(x, z) < 0 ? 'path' : dirt(x, z) < 0 || pitch(x, z) < 0 || play(x, z) < 0 ? 'dirt' : 'grass';
export const isGrass = (x, z, m = 0) => road(x, z) > m && path(x, z) > m && dirt(x, z) > m && parking(x, z) > m && pitch(x, z) > m && play(x, z) > m;

export function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// Graph over ways: every shared vertex is a junction.
export function graph(filter) {
  const nodes = new Map(), key = p => p[0].toFixed(1) + ',' + p[1].toFixed(1);
  const get = p => { const k = key(p); if (!nodes.has(k)) nodes.set(k, { x: p[0], z: p[1], out: [] }); return nodes.get(k); };
  for (const r of map.roads) if (filter(r)) {
    const p = pts(r.p);
    for (let i = 1; i < p.length; i++) { const a = get(p[i - 1]), b = get(p[i]); if (a === b) continue; a.out.push({ to: b, r }); if (!r.o) b.out.push({ to: a, r, rev: 1 }); }
  }
  return [...nodes.values()];
}
const PARK = [[12, 95], [28, 97], [55, 77.8], [79, 103], [89.6, 105.8], [89.6, 111], [78, 111], [50, 130.4], [46, 130], [27, 104], [12, 101]];
const SEG = map.rail.flatMap(w => { const p = pts(w.p); return p.slice(1).map((q, i) => [...p[i], ...q]); }).filter(s => Math.min(s[0], s[2]) < 720 && Math.max(s[0], s[2]) > -720 && Math.min(s[1], s[3]) < 640 && Math.max(s[1], s[3]) > -680);
export const track = (x, z) => { let d = 9; for (const [a, b, c, e] of SEG) { const u = c - a, v = e - b, t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1))); d = Math.min(d, Math.hypot(x - a - u * t, z - b - v * t)); } return d; }; // metres to the nearest railway line
// Short stretches the map closes to cars and leaves open to bicycles, where the photos show a gap too narrow for a car beside the obstacle: [x, z, along x, along z, half length, half width].
// The two troughs of Váci Mihály tér with the bed beside them; the walk off Őrlő utca behind its wooden post.
const SHUT = [[302.6, -40.9, -.118, .993, 1.3, 3.6], [-129.6, 217.95, -.916, .401, 1, 1.6]];
export const noCars = (x, z) => x > 11 && x < 91 && z > 77 && z < 131 && polySD(PARK, x, z) < 0 /* the small park on Sulyok utca */ || SHUT.some(([a, b, u, v, l, w]) => Math.abs((x - a) * u + (z - b) * v) < l && Math.abs((x - a) * v - (z - b) * u) < w);
// Spatial hash of round obstacles (trees, parked cars, posts).
const cells = new Map(), CS = 8;
export const placed = []; // [kind, x, z, radius of the lowest foliage or heading]: what the reality checks look at
export function addObstacle(x, z, r, kind) { const k = Math.floor(x / CS) + ',' + Math.floor(z / CS); if (!cells.has(k)) cells.set(k, []); cells.get(k).push({ x, z, r, kind }); }
// a plant taken out again: its obstacle and its entry in `placed` go with it
export function unplace(x, z) { const same = q => Math.abs(q.x - x) < .01 && Math.abs(q.z - z) < .01 && (q.kind === 'tree' || q.kind === 'bush'), c = cells.get(Math.floor(x / CS) + ',' + Math.floor(z / CS)); if (c) for (let i = c.length - 1; i >= 0; i--) if (same(c[i])) c.splice(i, 1);
  for (let i = placed.length - 1; i >= 0; i--) if (placed[i][1] === x && placed[i][2] === z && (placed[i][0] === 'tree' || placed[i][0] === 'bush')) placed.splice(i, 1); }
export function obstacles(x, z) { const o = [], i = Math.floor(x / CS), j = Math.floor(z / CS); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const c = cells.get((i + a) + ',' + (j + b)); if (c) o.push(...c); } return o; }

// The Romai part lies outside BOUNDS: there one may go only inside these polygons (the promenade up to the water's edge and the streets that lead to it)
for (const r of PART.roads) map.roads.push({ ...r, part: 1 });
// ... and the land between Nanasi ut and the bank: from the estate's edge to 3 m from the water, Rozgonyi Piroska utca to the stream. Only houses, fences and trees stop one there.
const OPEN = [[500, -600], [530, -596], [752, -566], [760, -620], ...PART.shore.filter(q => q[1] > -625 && q[1] < 350).map(([x, z]) => [x - 3, z]), [672, 350], [660, 380], [632, 388], [610, 396], [560, 402], [500, 402]];
export const allowed = (x, z) => x >= BOUNDS.x0 && x <= BOUNDS.x1 && z >= BOUNDS.z0 && z <= BOUNDS.z1 || polySD(OPEN, x, z) < 0 || PART.allow.some(p => polySD(p, x, z) < 0);
// the nearest allowed point: (x, z) itself when it is allowed
export function keepIn(x, z) {
  if (allowed(x, z)) return [x, z];
  let best = [Math.max(BOUNDS.x0, Math.min(BOUNDS.x1, x)), Math.max(BOUNDS.z0, Math.min(BOUNDS.z1, z))], d = Math.hypot(best[0] - x, best[1] - z);
  for (const p of [OPEN, ...PART.allow]) for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [ax, az] = p[j], ex = p[i][0] - ax, ez = p[i][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1))), e = Math.hypot(x - ax - ex * t, z - az - ez * t);
    if (e < d) { d = e; best = [ax + ex * t, az + ez * t]; }
  }
  return best;
}
const named = map.roads.filter(r => r.n && r.k !== 'steps').map(r => ({ n: r.n, p: pts(r.p) }));
export function streets(x, z) {
  const best = new Map();
  for (const r of named) for (let i = 1; i < r.p.length; i++) {
    const [ax, az] = r.p[i - 1], [bx, bz] = r.p[i], dx = bx - ax, dz = bz - az;
    let t = ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1e-6); t = Math.max(0, Math.min(1, t));
    const d = Math.hypot(x - ax - t * dx, z - az - t * dz);
    if (d < 90 && d < (best.get(r.n) ?? 1e9)) best.set(r.n, d);
  }
  return [...best].sort((a, b) => a[1] - b[1]);
}
// Nearest point of a drivable road or path, with its direction.
export function snap(x, z, ok = r => DRIVE.has(r.k) || r.k === 'pedestrian' || r.k === 'footway') {
  let b = { d: 1e9 };
  for (const r of map.roads) if (ok(r)) for (let i = 2; i < r.p.length; i += 2) {
    const ax = r.p[i - 2], az = r.p[i - 1], dx = r.p[i] - ax, dz = r.p[i + 1] - az, L = dx * dx + dz * dz || 1e-6;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L)), px = ax + t * dx, pz = az + t * dz, d = Math.hypot(x - px, z - pz);
    if (d < b.d && bld(px, pz) > .8) b = { d, x: px, z: pz, dx: dx / Math.sqrt(L), dz: dz / Math.sqrt(L), r };
  }
  return b;
}
