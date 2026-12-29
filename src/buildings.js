import * as T from 'three';
import { SIGNS, EXTRA, NONE, paint as paintSign } from './signs.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { map, rng, addObstacle, road, parking, path, polySD, bld, mobile, streets } from './geo.js';
import { facadeAtlas, CELL as C, canvas, tex } from './textures.js';
import { lookFor, MARKET, OWN, GARAGE_DOORS } from './looks.js';
import { bays, storeys, FLATS } from './layouts.js';
import { height, standalone, LOW } from './terrain.js'; import { createFronts, front } from './southrow.js';
import things from './things.json';
import PART from './part.json';
import { photo } from './photos.js';
import { createPorches, Y as HALL } from './porches.js';
import { all } from './streets/index.js';
const FH = 2.8;
export const uNight = { value: 0 };
const WHITE = [.8, .79, .74];
const STYLES = [ // colours read off photographs of the estate; panel blocks: red to blue 1.12, median of 268 photographed walls of 32 blocks
  { wall: '#bfb6aa', base: '#ffffff', accent: '', shutter: '#e6e2d8', grain: .1, key: true },   // 0 ten-storey blocks; ground floor and paint come from looks.js
  { wall: '#b5ac9f', base: '#ffffff', accent: '', shutter: '#e6e2d8', grain: .1, key: true },   // 1-4 five-storey blocks: slightly different batches of aggregate
  { wall: '#bab1a4', base: '#ffffff', accent: '', shutter: '#dcd6c8', grain: .1, key: true },
  { wall: '#b1a89b', base: '#ffffff', accent: '', shutter: '#e6e2d8', grain: .1, key: true },
  { wall: '#bbb3a7', base: '#ffffff', accent: '', shutter: '#8c4a34', grain: .1, key: true },
  { wall: '#bfb5a6', base: '#b8ae9f', accent: '#9a4a25', shutter: '#5b3a28', grain: .12, key: true }, // 5 tiled three-storey blocks: smooth plaster
  { wall: '#d9ceb4', base: '#c5b89c', accent: '#5f4a36', grain: .12, seams: false },       // 6 family houses
  { wall: '#b3352a', base: '#a92d24', accent: '#1f8a86', grain: .05, seams: false },       // 7 pavilions on Romai ter: red with turquoise
  { wall: '#dcb487', base: '#d8b083', accent: '#30231b', grain: .05, seams: false, grid: true },      // 8 the market hall with the supermarket
  { wall: '#ffffff', base: '#ffffff', accent: '', shutter: '#ffffff', grain: .04, seams: false, key: true }, // 9 school and kindergartens
];
export const box = (w, h, d, x = 0, y = 0, z = 0) => new T.BoxGeometry(w, h, d).translate(x, y, z);
export function tint(g, c) { const k = new T.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; }
const cellOf = { off: false };
export const entries = [], doors = []; // every stair entrance, for the checks; doors: those and the street doors
export const onSteps = (x, z, m) => entries.find(e => { const u = (x - e.x) * e.nz - (z - e.z) * e.nx, v = (x - e.x) * e.nx + (z - e.z) * e.nz; return v > -.5 && v < (e.low ? 2.1 : 3.8) + m && u > (e.side < 0 ? -2.4 : -.9) - m && u < (e.side > 0 ? 2.4 : .9) + m; }); // is this spot under a flight of steps or its shed?
export const stepsAt = (x, z) => { let d = 9; for (const e of entries) { if (Math.abs(x - e.x) + Math.abs(z - e.z) > 14) continue; const u = (x - e.x) * e.nz - (z - e.z) * e.nx, v = (x - e.x) * e.nx + (z - e.z) * e.nz, a = e.side < 0 ? -2.4 : -.9, b = e.side > 0 ? 2.4 : .9, p = Math.abs(u - (a + b) / 2) - (b - a) / 2, q = Math.abs(v - 1.9) - 1.9; d = Math.min(d, Math.hypot(Math.max(p, 0), Math.max(q, 0)) + Math.min(Math.max(p, q), 0)); } return d; }; // metres to the nearest hall steps or bin shed
const CANOPY = new Set(['158_11']); // walls whose street-level door has a flat canopy on a photo: 75 of 119 doors were looked at, this is the only one
const IVY = new Set(); // walls grown over with ivy, 'building_wall', only from photos; until 2026-12-24 dice chose them
const GATED = new Set([47, 48, 49, 50, 51, 52, 53, 54, 75, 79, 82, 84]); // street doors under a small gable, by photo
export function instanced(scene, geo, mat, list, { shadow = true } = {}) { // list: {x,y,z,r,s:[x,y,z]|n,c}
  if (!list.length) return null;
  if (list.length > 60 && !cellOf.off) { // split into map cells so the camera and shadow frusta can cull them
    const cells = new Map(); for (const i of list) { const k = Math.floor(i.x / 170) + ',' + Math.floor(i.z / 170); cells.has(k) ? cells.get(k).push(i) : cells.set(k, [i]); }
    const g = new T.Group(); scene.add(g); cellOf.off = true; for (const l of cells.values()) instanced(g, geo, mat, l, { shadow }); cellOf.off = false; return g;
  }
  const m = new T.InstancedMesh(geo, mat, list.length), o = new T.Object3D(), c = new T.Color();
  list.forEach((i, k) => { o.position.set(i.x, i.y || 0, i.z); o.rotation.set(i.rx || 0, i.r || 0, i.rz || 0, 'YXZ'); Array.isArray(i.s) ? o.scale.set(...i.s) : o.scale.setScalar(i.s ?? 1); o.updateMatrix(); m.setMatrixAt(k, o.matrix); if (i.c) m.setColorAt(k, c.set(i.c)); });
  m.castShadow = shadow; m.receiveShadow = true; m.computeBoundingSphere(); scene.add(m); return m;
}
function inset(p, d) { // mitred offset; positive = inwards
  const n = p.length, o = [];
  for (let i = 0; i < n; i++) {
    const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n];
    const u = norm(b, a), v = norm(c, b), k = 1 + u[0] * v[0] + u[1] * v[1]; if (k < .2) return null;
    o.push([b[0] - (u[0] + v[0]) / k * d, b[1] - (u[1] + v[1]) / k * d]);
  }
  for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n], c = o[i], e = o[(i + 1) % n]; if ((b[0] - a[0]) * (e[0] - c[0]) + (b[1] - a[1]) * (e[1] - c[1]) < 0) return null; }
  for (const q of o) if (d > 0 && polySD(p, ...q) > -d * .9) return null;
  return o;
}
const norm = (b, a) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [dz / l, -dx / l]; };

const DOORS = ['#7d8054', '#6b4426', '#1f4f3b', '#d9d4c5', '#4d6468'].map(c => { const q = new T.Color(c); return [q.r, q.g, q.b]; }); // olive, wood brown, dark green, cream, slate
const ROW = ['#6f3426', '#6f3426', '#7a3a2a', '#5a2c21', '#4a2a20', '#33231e'].map(c => new T.Color(c).toArray()); // Lőpormalom utca, north side: red-brown to near black (photos 145,192; 165,194)
export function createBuildings(scene, noise) {
  const S = STYLES.map(() => ({ p: [], n: [], u: [], c: [], l: [], a: [], g: [], i: [] })), roof = { p: [], n: [], c: [], i: [] }, tile = { p: [], n: [], c: [], i: [] };
  const slabs = [], rails = [], sides = [], canopies = [], steps = [], lift = [], vents = [], ac = [], dishes = [], laundry = [], flowers = [], gutters = [], gables = [], grounds = [], ivy = { p: [], n: [], u: [], c: [], i: [] }, cols = [], slats = [], diag = [], para = [], peaks = [];
  const own0 = new Set(scene.children), items = [slabs, rails, sides, canopies, steps, lift, vents, ac, dishes, laundry, flowers, gutters, gables, cols, slats, diag, para, peaks], solids = [...S, roof, tile, ivy];
  const shops = [...map.shops, ...EXTRA].filter(s => !(s.n === 'Lipóti Pékség')).map(s => ({ ...s, n: s.n === 'Pók Pék' ? 'Lipóti Pékség' : s.n, best: null }));
  for (const s of shops) for (const b of map.b) if (polySD(b.poly, ...s.p) < 6) for (let i = 0; i < b.poly.length; i++) {
    const a = b.poly[i], e = b.poly[(i + 1) % b.poly.length], dx = e[0] - a[0], dz = e[1] - a[1], L = Math.hypot(dx, dz); if (L < 2.2) continue;
    const t = Math.max(1.1 / L, Math.min(1 - 1.1 / L, ((s.p[0] - a[0]) * dx + (s.p[1] - a[1]) * dz) / L / L)), x = a[0] + dx * t, z = a[1] + dz * t, d = Math.hypot(x - s.p[0], z - s.p[1]), n = [dz / L, -dx / L];
    if (bld(x + n[0] * 2, z + n[1] * 2) > 1 && (!s.best || d < s.best.d)) s.best = { d, x, z, n, L, b, t: t * L };
  }
  const col = new T.Color(), quad = (B, a, b, c, d, n, k) => { const e = B.p.length / 3; B.p.push(...a, ...b, ...c, ...d); for (let i = 0; i < 4; i++) { B.n.push(...n); B.c.push(...k); } B.i.push(e, e + 1, e + 2, e, e + 2, e + 3); };
  const cap = (B, p, y, k) => { const e = B.p.length / 3, v = p.map(q => new T.Vector2(q[0], q[1])); for (const t of T.ShapeUtils.triangulateShape(v, [])) { const [a, b, c] = t, s = (v[b].x - v[a].x) * (v[c].y - v[a].y) - (v[c].x - v[a].x) * (v[b].y - v[a].y); B.i.push(...(s > 0 ? [a + e, c + e, b + e] : [a + e, b + e, c + e])); } for (const q of p) { B.p.push(q[0], y, q[1]); B.n.push(0, 1, 0); B.c.push(...k); } };
  const GONE = new Set(all('ownhouses')); let id = 0;
  // an outline of the map that the Romai part reads and draws itself (the MOLO block): drawn here as well, a hip-roofed estate house stood over the real one (tests/part.mjs)
  map.b.forEach((b, i) => { const own = v => PART.houses.some(h => h.p.some(q => Math.hypot(q[0] - v[0], q[1] - v[1]) < .8)); if (b.poly.filter(own).length > b.poly.length / 2) GONE.add(i); }); const inEstate = (x, z) => x > -500 && x < 460 && z > -465 && z < 310;
  for (const b of map.b) {
    if (GONE.has(id)) { b.base = height(...b.poly[0]); b.H = 3; ++id; continue; } // drawn by a street file (ownhouses); geo.js still stops things at its footprint
    if (b.k === 'roof' || id === 90) { ++id; continue; } // 90: the family house in src/lopormalom.js; // open bus shelters: src/pylons.js
    const mark = solids.map(q => q.p.length), im = items.map(q => q.length), r = rng(++id * 77), p = b.poly, cx = p.reduce((s, q) => s + q[0], 0) / p.length, cz = p.reduce((s, q) => s + q[1], 0) / p.length;
    const flatRoof = OWN[id - 1]?.flat || !(b.a > 25 && cx > -490 && cx < -395 && cz > -75 && cz < 50) && (b.r === 'flat' || (b.a > 900 && !b.l)), block = b.k === 'apartments' || (FLATS.has(id - 1) && b.k === 'yes') || (b.k === 'yes' && b.l >= 3), garages = b.k.startsWith('garage');
    const market = b.a > 25 && cx > -490 && cx < -395 && cz > -75 && cz < 50 && !(b.l > 2); const MK = market && MARKET[id - 1], own = OWN[id - 1], L = LOW.homes.includes(id - 1) ? 5 : own ? own.L : MK ? MK.L || 1 : market ? 1 : storeys(b, id - 1) || (garages || b.a < 45 ? 1 : block ? 4 : b.a > 900 ? 2 : 1 + (r() < .4)), panel = b.c === 1;
    const edu = b.k === 'school' || b.k === 'kindergarten', style = edu ? 9 : garages ? 9 : market ? (b.a > 700 || MK ? 8 : 7) : L >= 10 ? 0 : panel ? 1 + ((Math.abs(Math.round(cx / 130)) + Math.abs(Math.round(cz / 110)) * 3) % 4) : block && inEstate(cx, cz) ? 5 : 6, st = STYLES[style], B = S[style], LK = style <= 5 ? lookFor(b, id - 1, map.b) : garages ? { g: '#2f5a44' } : edu ? { g: '#5c6b70' } : null, lin = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; }, PG = ['#1f4f38', '#dfddd4', '#8f9493', '#7a3b28', '#1f4f38', '#c9c6bb'].map(lin); let paintC = LK ? lin(LK.g) : [1, 1, 1];
    const row6 = LOW.homes.includes(id - 1), mh = !market && !row6 && b.a > 60 && things.roofs[id - 1], hh = own?.H ? own.H : market ? 3.4 : b.a < 25 ? 2.3 : mh ? Math.max(FH, Math.min(3.35, (mh - (panel ? .35 : 0)) / L)) : FH, H = L * hh + (panel ? .35 : 0), shade = .9 + r() * .16, wc = style >= 7 ? col.setRGB(1, 1, 1) : style === 6 ? col.setHSL(.06 + r() * .1, .12 + r() * .3, .72 + r() * .2) : col.setRGB(shade, shade, shade * (.96 + r() * .05)); const k = [wc.r, wc.g, wc.b]; if (edu) k.splice(0, 3, ...lin(b.k === 'school' ? '#d9a058' : '#eceae3')); if (garages) k.splice(0, 3, ...lin('#d8d2c2')); if (MK) { const a = lin(MK.wall), c = lin(st.wall); a.forEach((v, i) => { k[i] = v / c[i]; }); } if (own) { const a = lin(own.wall), c = lin(st.wall); a.forEach((v, i) => { k[i] = v / c[i]; }); } if (LK?.w) { const a = lin(LK.w), c = lin(st.wall); a.forEach((v, i) => { k[i] = v / c[i]; }); } const kg = style <= 4 || LK?.b ? lin(LK.b || LK.w || st.wall).map((v, i) => style === 5 ? v / lin(st.base)[i] : v) : k;
    const big = (panel || style === 5) && !edu; let run = (r() * 6) | 0;
    for (let i = 0; i < p.length; i++) {
      const a = p[i], e = p[(i + 1) % p.length], dx = e[0] - a[0], dz = e[1] - a[1], len = Math.hypot(dx, dz); if (len < .05 || (b.k === 'school' && [2, 3, 17, 18].includes(i)) || (id === 499 && (i === 10 || i === 11))) continue; /* 498 on Római tér: its south-west corner is open under the roof, src/streets/romai-ter.js */
      const ux = dx / len, uz = dz / len, nx = uz, nz = -ux, n = Math.max(1, Math.round(len / 3.1)), w = len / n;
      const mx = (a[0] + e[0]) / 2 + nx * 5, mz = (a[1] + e[1]) / 2 + nz * 5, toRoad = Math.min(road(mx, mz), parking(mx, mz)) < 2.5, toPath = path((a[0] + e[0]) / 2 + nx * 2.5, (a[1] + e[1]) / 2 + nz * 2.5) < 2, rot = Math.atan2(nx, nz);
      const LAY = bays((id - 1) + '_' + i, len), UP = { W: 'wide', N: 'narrow', F: 'narrow2', P: 'pair', H: 'house', B: 'balcony', _: 'blank' }, GR = { g: C.garage, d: C.door, w: C.gwin, v: C.gvent, s: C.shop, _: C.gblank, n: C.gwin };
      let nth = 0; const seen = GARAGE_DOORS[(id - 1) + '_' + i] || [];
      const railC = LK?.u ? new T.Color(LK.u).toArray() : null;
      const todo = LAY ? [...LAY[0].map(q => [q[0], q[1], q[2], 1]), ...LAY[1].map(q => [q[0], q[1], q[2], 0])] : Array.from({ length: n }, (_, j) => [j * w, j * w + w, '', 2]);
      for (let j = 0; j < todo.length; j++) { const [t0, t1, code, part] = todo[j], w = t1 - t0;
        run++; if (garages) paintC = PG[(r() * PG.length) | 0]; const bx = a[0] + ux * (t0 + w / 2), bz = a[1] + uz * (t0 + w / 2), slim = !code && w < 2.1;
        const pat = code ? UP[code] : L >= 10 ? ['wide', 'narrow', 'balcony', 'balcony', 'narrow', 'wide'][run % 6] : style === 5 ? ['balcony', 'narrow', 'wide', 'pair', 'narrow', 'balcony', 'wide', 'narrow'][run % 8] : style <= 4 && toRoad ? ['narrow', 'wide', 'narrow2', 'house', 'narrow2', 'wide', 'narrow', 'wide'][run % 8] : ['wide', 'balcony', 'narrow', 'narrow2', 'wide', 'balcony', 'narrow', 'wide'][run % 8];
        const free = bld(bx + nx * 1.7, bz + nz * 1.7) > 1.3, door = code === 'd' || code === 'e', raised = code === 'e' && part === 0, pitchedRoof = style === 5, nearShop = (!code || code === 's') && shops.some(s => s.best && Math.hypot(s.best.x - bx, s.best.z - bz) < 2.4);
        for (let f = part === 1 ? 1 : 0; f < (part === 0 ? 1 : L); f++) {
          let c, kf = f ? k : kg; const gym = b.k === 'school' && (a[1] + e[1]) / 2 > -177;
          const face = row6 && i === 11; if (face && f === 0 || face && f === 1 && code === 'H') c = C.gblank; else if (code === 'e' && f === 0) c = C.gblank; else if (code && f === 0) c = GR[code] ?? C[UP[code]] ?? C.gblank; else if (code) { c = C[pat]; if (c === C.wide) c = [C.wide, C.wide, C.wide2, C.wide3][(r() * 4) | 0]; } else if (f === 0) c = market ? (slim ? C.gblank : C.shop) : nearShop ? C.shop : raised ? C.gblank : door ? C.door : garages ? C.garage : slim ? C.gblank : L >= 10 ? [C.garage, C.garage, C.gwin, C.garage, C.gvent][run % 5] : edu ? (run % 4 && !(b.k === 'school' && (a[1] + e[1]) / 2 > -177) ? C.wide : C.gblank) : big ? (toRoad ? [C.garage, C.garage, C.gwin, C.gvent][run % 4] : [C.gwin, C.gblank, C.gwin, C.gvent][run % 4]) : b.a < 30 ? C.gblank : style === 6 ? (run % 3 ? C.house : C.blank) : C.gwin;
          else if (slim) c = w > 1.3 && run % 2 ? C.narrow : C.blank;
          else if (gym) c = f === L - 1 ? C.gwin : C.blank; else if (edu) c = run % 5 ? C.wide : C.blank; else if (!big) c = run % 3 ? C.house : C.blank;
          else { c = C[pat]; if (c === C.balcony && !free) c = C.wide; if (c === C.wide) c = [C.wide, C.wide, C.wide2, C.wide3][(r() * 4) | 0]; if (c === C.narrow && style === 5 && r() < .4) c = C.narrow2; if (c === C.blank && r() < .4) c = C.stain; }
          if (b.k === 'school') kf = f === 0 ? lin('#dcae5e') : lin(cx > 0 && (a[0] + e[0]) / 2 > 20 && f === 2 ? '#d99a72' : '#cb9558'); if (gym && f === L - 1) kf = [.8, .8, .76];
          const own1 = f === 0 && panel && L < 10 && style !== 5 && (code === 'g' || c === C.garage) ? (Math.abs(Math.sin(bx * 12.99 + bz * 78.2)) * 437.5) % 1 : 1, read = f === 0 && code === 'g' && seen[nth++], doorC = read ? new T.Color(read).toArray() : c === C.gwin && panel && style !== 5 ? WHITE : own1 < .42 ? DOORS[(own1 / .42 * DOORS.length) | 0] : f === 0 && [47, 50, 84].includes(id - 1) ? ROW[(Math.abs(Math.sin(bx * 12.99 + bz * 78.2)) * 437.5) % 1 * ROW.length | 0] : railC && f > 0 ? railC : paintC; // many owners have repainted or replaced their garage door
          const gh = LK?.gh /* a taller ground floor, measured */, y0 = gh && f ? gh + (f - 1) * (H - gh) / (L - 1) : f * hh, y1 = f === L - 1 ? H : gh ? gh + f * (H - gh) / (L - 1) : y0 + hh, u0 = (c % 4) / 4 + .0008, v1 = 1 - (c >> 2) / 4 - .0008, s = .25 - .0016, lit = r() < .42 ? .6 + r() * .6 : 0, q = B.p.length / 3;
          if (code === 'o') { const m = t0 + w / 2, HW = .9, HT = 2.3, S0 = [[t0, m - HW, y0, y1], [m + HW, t1, y0, y1], [m - HW, m + HW, HT, y1]]; for (const [p0, p1, h0, h1] of S0) { const e = B.p.length / 3, U = t => u0 + s * (t1 - t) / w, V = h => v1 - s + s * (h - y0) / (y1 - y0); B.p.push(a[0] + ux * p1, h0, a[1] + uz * p1, a[0] + ux * p0, h0, a[1] + uz * p0, a[0] + ux * p0, h1, a[1] + uz * p0, a[0] + ux * p1, h1, a[1] + uz * p1); B.u.push(U(p1), V(h0), U(p0), V(h0), U(p0), V(h1), U(p1), V(h1)); for (let z = 0; z < 4; z++) { B.n.push(nx, 0, nz); B.c.push(...kf); B.l.push(0); B.a.push(...doorC); } B.i.push(e, e + 1, e + 2, e, e + 2, e + 3); } doors.push({ id: id - 1, e: i, x: bx, z: bz, nx, nz }); b.door ??= { x: bx + nx * 1.6, z: bz + nz * 1.6, n: [nx, nz] }; continue; } // the wall round a recessed hall door: no canopy, no steps
          B.p.push(a[0] + ux * t1, y0, a[1] + uz * t1, a[0] + ux * t0, y0, a[1] + uz * t0, a[0] + ux * t0, y1, a[1] + uz * t0, a[0] + ux * t1, y1, a[1] + uz * t1);
          B.u.push(u0, v1 - s, u0 + s, v1 - s, u0 + s, v1, u0, v1); for (let z = 0; z < 4; z++) { B.n.push(nx, 0, nz); B.c.push(...kf); B.l.push(lit); B.a.push(...doorC); } B.i.push(q, q + 1, q + 2, q, q + 2, q + 3);
          if (c === C.balcony) {
            const W = w * .94, at = (o, y) => ({ x: bx + nx * o, z: bz + nz * o, y, r: rot });
            slabs.push({ ...at(.62, y0), s: [W, 1, 1] }); (LK.solid ? para : [47, 75, 79, 82].includes(id - 1) ? diag : style === 5 ? slats : rails).push({ ...at(1.2, y0), s: [W, 1, 1], c: LK.r }); if (style === 5 && f === L - 1) gables.push({ ...at(.1, H - .1), s: [w * 1.12, 1, 1] });
            for (const d of [-1, 1]) sides.push({ x: bx + nx * .62 + ux * d * W / 2, z: bz + nz * .62 + uz * d * W / 2, y: y0, r: rot, c: LK.s });
            const v = r(), sx = (r() - .5) * W * .5;
            if (v < .16) laundry.push({ x: bx + nx * .95 + ux * sx, z: bz + nz * .95 + uz * sx, y: y0 + 1.95, r: rot, c: ['#e8e6e0', '#5e86b0', '#c65a4a', '#e3c25a', '#7aa07a'][(r() * 5) | 0], s: [.6 + r() * .6, .5 + r() * .4, 1] });
            else if (v < .4) flowers.push({ x: bx + nx * 1.33 + ux * sx, z: bz + nz * 1.33 + uz * sx, y: y0 + 1, r: rot, c: ['#d5303a', '#e55a8a', '#f0e6f0', '#9b4fc0'][(r() * 4) | 0] });
            else if (v < .5) dishes.push({ x: bx + nx * 1.4 + ux * sx, z: bz + nz * 1.4 + uz * sx, y: y0 + 1.25, r: Math.PI * .85, rx: -.5 });
          } else if (big && f > 0 && code !== 'H' && c >= 1 && c !== C.stain && r() < .2) ac.push({ x: bx + nx * .18 + ux * w * .36, z: bz + nz * .18 + uz * w * .36, y: y0 + .55, r: rot });
          if (f === 0 && raised) { // hall door at the top of the steps; the steps, shed and porch roof come from src/porches.js
            const low = id - 1 === 135, y = low ? .7 : HALL, h = 2.1, q2 = B.p.length / 3, o = .03, dw = 1.35; B.p.push(bx + ux * dw / 2 + nx * o, y, bz + uz * dw / 2 + nz * o, bx - ux * dw / 2 + nx * o, y, bz - uz * dw / 2 + nz * o, bx - ux * dw / 2 + nx * o, y + h, bz - uz * dw / 2 + nz * o, bx + ux * dw / 2 + nx * o, y + h, bz + uz * dw / 2 + nz * o);
            const U = (C.door % 4) / 4, V1 = 1 - (C.door >> 2) / 4; B.u.push(U + .04, V1 - .2495, U + .21, V1 - .2495, U + .21, V1 - .02, U + .04, V1 - .02); for (let z = 0; z < 4; z++) { B.n.push(nx, 0, nz); B.c.push(...kg); B.l.push(1); B.a.push(...(pitchedRoof ? paintC : [.8, .79, .74])); } B.i.push(q2, q2 + 1, q2 + 2, q2, q2 + 2, q2 + 3);
            doors.push({ id: id - 1, e: i, x: bx, z: bz, nx, nz, steps: 1 }); entries.push({ id: id - 1, e: i, t: t0 + w / 2, x: bx, z: bz, nx, nz, pitched: pitchedRoof, low, b }); b.door ??= { x: bx + nx * 4.4, z: bz + nz * 4.4, n: [nx, nz] };
          }
          if (face && f > 0 && code === 'F') front.boxes.push({ x: bx + nx * .16, z: bz + nz * .16, y: y0 + .32, r: rot, b });
          if (face && f > 1 && code === 'H') { front.glass.push({ x: bx + nx * .03, z: bz + nz * .03, y: y0 + .3, r: rot, b }); if (f === L - 1) gables.push({ x: bx - nx * .75, z: bz - nz * .75, y: H - .1, r: rot, s: [w * 1.05, 1, 1] }); }
          if (face && door) { doors.push({ id: id - 1, e: i, x: bx, z: bz, nx, nz }); front.doors.push({ id: id - 1, x: bx, z: bz, nx, nz, b, p }); b.door ??= { x: bx + nx * 1.6, z: bz + nz * 1.6, n: [nx, nz] }; }
          if (f === 0 && door && c === C.door) { doors.push({ id: id - 1, e: i, x: bx, z: bz, nx, nz }); if (pitchedRoof && GATED.has(id - 1)) grounds.push({ id: id - 1, e: i, t: t0 + w / 2, x: bx, z: bz, nx, nz, ground: 1, b }); else if (CANOPY.has((id - 1) + '_' + i)) canopies.push({ x: bx + nx * .75, z: bz + nz * .75, y: 2.72, r: rot, c: '#3a332c', s: [w * .95, 1, 1] }); if (id - 1 !== 49 && !['53_8', '54_5', '50_5', '84_8'].includes((id - 1) + '_' + i)) steps.push({ x: bx + nx * .7, z: bz + nz * .7, r: rot, s: [w * .85, 1, 1] }); /* 49, Városfal köz 1-5 and Sulyok utca 1-8: the doors are level with the pavement on the photos */ b.door ??= { x: bx + nx * 1.6, z: bz + nz * 1.6, n: [nx, nz] }; }
        }
        if (j === 0 && panel && L < 10 && len > 5 && !toRoad && (r(), IVY.has((id - 1) + '_' + i))) { const e0 = ivy.p.length / 3, hh2 = H * (.55 + r() * .45), O = .07; for (const [t, y] of [[len, 0], [0, 0], [0, hh2], [len, hh2]]) { ivy.p.push(a[0] + ux * t + nx * O, y, a[1] + uz * t + nz * O); ivy.n.push(nx, .3, nz); ivy.c.push(1, 1, 1); ivy.u.push((len - t) / 1.5, y / 1.5); } ivy.i.push(e0, e0 + 1, e0 + 2, e0, e0 + 2, e0 + 3); }
        if (big && r() < .1) gutters.push({ x: a[0] + ux * t0 + nx * .08, z: a[1] + uz * t0 + nz * .08, y: 0, s: [1, H, 1] });
      }
    }
    const pitched = !flatRoof && !garages && b.a > 30 && !['roof', 'service', 'tower'].includes(b.k); let done = false;
    if (pitched) {
      const wide = market && inset(p, -1.9), o = wide || inset(p, -.45) || p; let q, d = 7.5; for (; d > .9 && !(q = inset(p, d)); d -= .4); 
      if (q) { b.eave = wide ? 1.95 : market ? .5 : 0; const up = d * (style === 5 ? .62 : .78), tc = own ? col.set(own.roof) : market ? col.set(MK?.roof || '#8a443c') : style === 5 ? col.set('#93503a').offsetHSL(0, 0, (r() - .5) * .03) : col.setHSL(.03 + r() * .03, .5, .2 + r() * .07), t = [tc.r, tc.g, tc.b];
        for (let i = 0; i < p.length; i++) { const j = (i + 1) % p.length, m = norm(p[j], p[i]), l = Math.hypot(up, d); quad(tile, [o[j][0], H - .12, o[j][1]], [o[i][0], H - .12, o[i][1]], [q[i][0], H + up, q[i][1]], [q[j][0], H + up, q[j][1]], [m[0] * up / l, d / l, m[1] * up / l], t); }
        cap(tile, q, H + up, t); done = true;
        if (market) for (let i = 0; i < p.length; i++) { const j = (i + 1) % p.length, A = o[i], E = o[j], l = Math.hypot(E[0] - A[0], E[1] - A[1]), m = norm(E, A); quad(roof, [E[0], H - .62, E[1]], [A[0], H - .62, A[1]], [A[0], H - .05, A[1]], [E[0], H - .05, E[1]], [m[0], 0, m[1]], MK ? lin(MK.trim) : b.a > 700 ? [.05, .036, .028] : [.42, .035, .025]); quad(roof, [E[0], H - .61, E[1]], [p[j][0], H - .61, p[j][1]], [p[i][0], H - .61, p[i][1]], [A[0], H - .61, A[1]], [0, -1, 0], [.5, .42, .3]); // fascia and soffit of the arcade
          for (let s = 0, n = Math.max(1, Math.round(l / 4)); s < n; s++) { const x = A[0] + (E[0] - A[0]) * s / n - m[0] * .3, z = A[1] + (E[1] - A[1]) * s / n - m[1] * .3; if (bld(x, z) > .5 && road(x, z) > .3 && path(x, z) > -.25) { cols.push({ x, z, r: Math.atan2(m[0], m[1]), c: MK ? MK.trim : b.a > 700 ? '#d8bd85' : '#1f8a86', s: [1, H - .7, 1] }); addObstacle(x, z, .22, 'post'); } } } for (let i = 0; i < b.a / 160; i++) { const z = p[(r() * p.length) | 0], x = z[0] + (cx - z[0]) * .3, y = z[1] + (cz - z[1]) * .3; if (polySD(p, x, y) < -2) vents.push({ x, z: y, y: H + up * .5, s: [.7, 2.4, .7], c: '#9a5a44' }); } }
    }
    if (!done) {
      for (const p of b.k === 'school' ? [[...b.poly.slice(0, 3), ...b.poly.slice(19)], b.poly.slice(4, 18)] : [b.poly]) { const o = inset(p, .22), dark = [.085, .1, .105], lite = [.66, .64, .6]; if (o) { for (let i = 0; i < p.length; i++) { const j = (i + 1) % p.length, m = norm(p[j], p[i]); quad(roof, [p[j][0], H + .04, p[j][1]], [p[i][0], H + .04, p[i][1]], [o[i][0], H + .04, o[i][1]], [o[j][0], H + .04, o[j][1]], [0, 1, 0], lite); quad(roof, [o[i][0], H - .3, o[i][1]], [o[j][0], H - .3, o[j][1]], [o[j][0], H + .04, o[j][1]], [o[i][0], H + .04, o[i][1]], [-m[0], 0, -m[1]], lite); } cap(roof, o, H - .3, dark); } else cap(roof, p, H, dark); }
      if (big) for (let i = 0, n = L >= 10 ? 60 : 40, k2 = 0; i < n; i++) { const q = p[(r() * p.length) | 0], g = p[(r() * p.length) | 0], x = (q[0] + g[0]) / 2, z = (q[1] + g[1]) / 2, D = polySD(p, x, z), a0 = Math.atan2(p[1][0] - p[0][0], p[1][1] - p[0][1]); if (D < -4 && L >= 10 && k2 < 3 && lift.every(l => Math.hypot(l.x - x, l.z - z) > 16)) { lift.push({ x, z, y: H - .3, r: a0 }); k2++; } else if (D < -1.5 && i % 4 === 0) vents.push({ x, z, y: H - .3, r: a0, s: [.6, 1 + r() * .7, .9], c: '#a59d90' }); }
    }
    if (MK?.peaks) for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length], dx = q[0] - p[i][0], dz = q[1] - p[i][1], l = Math.hypot(dx, dz), n = Math.floor(l / 3.4 + .35); for (let j = 0; j < n; j++) { const t = (j + .5) / n, x = p[i][0] + dx * t, z = p[i][1] + dz * t; peaks.push({ x: x + dz / l * 1.3, z: z - dx / l * 1.3, y: H - .1, r: Math.atan2(dz, -dx) }); } }
    const base = b.base = row6 ? (height(...p[0]) + height(...p[11])) / 2 - LOW.h : [...p, [cx, cz]].reduce((m, q) => m + height(...q), 0) / (p.length + 1); solids.forEach((q, i) => { for (let v = mark[i] + 1; v < q.p.length; v += 3) { q.p[v] += base; } if (q.g) while (q.g.length < q.p.length / 3) q.g.push(base); }); items.forEach((q, i) => { for (let v = im[i]; v < q.length; v++) q[v].y = (q[v].y || 0) + base; });
    for (let i = 0; i < p.length; i++) { const A = p[i], E = p[(i + 1) % p.length], m = norm(E, A); if (Math.min(height(...A), height(...E)) < base - .02) quad(roof, [E[0], base - 1.6, E[1]], [A[0], base - 1.6, A[1]], [A[0], base, A[1]], [E[0], base, E[1]], [m[0], 0, m[1]], [.3, .285, .26]); } // plinth down to the lower ground
    b.H = H; b.cx = cx; b.cz = cz;
  }
  const atl = STYLES.map((s, i) => facadeAtlas({ ...s, seed: i + 1, S: mobile ? 256 : i < 6 ? 512 : 384 }));
  const geo = (B, uv) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(B.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(B.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(B.c, 3)); if (uv) { g.setAttribute('uv', new T.Float32BufferAttribute(B.u, 2)); g.setAttribute('lit', new T.Float32BufferAttribute(B.l, 1)); if (B.a) { g.setAttribute('ac', new T.Float32BufferAttribute(B.a, 3)); g.setAttribute('gb', new T.Float32BufferAttribute(B.g, 1)); } } g.setIndex(B.i); return g; };
  S.forEach((B, i) => {
    if (!B.p.length) return; const m = new T.MeshStandardMaterial({ map: atl[i].map, roughnessMap: atl[i].rough, metalnessMap: atl[i].rough, metalness: 1, roughness: 1, emissiveMap: atl[i].emis, emissive: '#fff', vertexColors: true });
    m.onBeforeCompile = s => { s.uniforms.uNight = uNight; s.uniforms.tD = { value: photo.pebble }; s.uniforms.tDn = { value: photo.pebble_n }; s.uniforms.nz = { value: noise }; s.uniforms.uD = { value: i < 5 ? 1 : i === 9 ? .12 : .28 }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float lit, gb; attribute vec3 ac; varying vec3 vA; varying float vL; varying float vY; varying vec2 wu; varying vec3 wT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=lit; vA=ac; vY=position.y-gb; wT=vec3(normal.z,0.,-normal.x); wu=vec2(dot(position,wT),position.y);'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vA; varying float vL; varying float vY; varying vec2 wu; varying vec3 wT; uniform float uNight,uD; uniform sampler2D tD,tDn,nz; float wallK,glassK;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance*=vL*uNight*1.5;').replace('#include <color_fragment>', `#include <color_fragment>
diffuseColor.rgb*=mix(.62,1.,smoothstep(0.,1.4,vY)); { vec4 rm=texture2D(roughnessMap,vRoughnessMapUv); float rg=rm.g; diffuseColor.rgb=mix(diffuseColor.rgb,dot(texture2D(map,vMapUv).rgb,vec3(.333))*vA,rm.r); wallK=smoothstep(.75,.88,rg)*(1.-rm.r); glassK=1.-smoothstep(.2,.5,rg); }
vec3 dt=texture2D(tD,wu/1.15).rgb/vec3(.315,.288,.243); float w1=texture2D(nz,vec2(wu.x*.021,wu.y*.004)).b, w2=texture2D(nz,wu*vec2(.16,.012)+.3).g;
diffuseColor.rgb*=mix(vec3(1.),mix(vec3(1.),dt,uD)*mix(1.,(.9+.2*w1)*(1.-.09*smoothstep(.5,.75,w2)),smoothstep(-.2,.9,uD)),wallK);`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ vec2 q=texture2D(tDn,wu/1.15).rg*2.-1.; vec2 gq=vec2(sin(wu.x*1.9+floor(wu.y/2.8)*4.),cos(wu.y*1.7+wu.x*.6))*.02; q=q*uD*wallK*.8+gq*glassK; normal=normalize(normal+(viewMatrix*vec4(wT*q.x+vec3(0.,q.y,0.),0.)).xyz); }`).replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColorBlended=mix(material.specularColorBlended,vec3(.2),glassK); material.roughness=mix(material.roughness,.045,glassK);'); };
    const M = new T.Mesh(geo(B, 1), m); M.castShadow = M.receiveShadow = true; scene.add(M);
  });
  const rm = new T.MeshStandardMaterial({ vertexColors: true, roughness: .95 }); const RM = new T.Mesh(geo(roof), rm); RM.castShadow = RM.receiveShadow = true; scene.add(RM);
  const tm = new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, side: T.DoubleSide }); tm.onBeforeCompile = s => { s.uniforms.tR = { value: photo.tiles }; s.uniforms.tRn = { value: photo.tiles_n }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 ru; varying vec3 rT, rS;').replace('#include <begin_vertex>', '#include <begin_vertex>\nrT=abs(normal.y)>.999?vec3(1.,0.,0.):normalize(cross(vec3(0.,1.,0.),normal)); rS=cross(normal,rT); ru=vec2(dot(position,rT),dot(position,rS))/2.1;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 ru; varying vec3 rT, rS; uniform sampler2D tR,tRn;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=texture2D(tR,ru).rgb/vec3(.248,.105,.058);').replace('#include <normal_fragment_maps>', '{ vec2 q=texture2D(tRn,ru).rg*2.-1.; normal=normalize(normal+(viewMatrix*vec4(rT*q.x+rS*q.y,0.)).xyz); }'); };
  const TM = new T.Mesh(geo(tile), tm); TM.castShadow = TM.receiveShadow = true; scene.add(TM);

  const con = new T.MeshStandardMaterial({ color: '#b3aa9b', roughness: .95 }), paint = new T.MeshStandardMaterial({ color: '#fff', roughness: .6 });
  instanced(scene, box(1, .16, 1.24, 0, 0, 0), con, slabs);
  if (diag.length) { const [c, g] = canvas(256, 64), q = rng(21); for (let i = -4; i < 40; i++) { const v = 58 + q() * 34 | 0; g.fillStyle = `rgb(${v},${v * .72 | 0},${v * .58 | 0})`; const x = i * 9, s = x < 128 ? 1 : -1; g.save(); g.beginPath(); g.rect(x < 128 ? 0 : 128, 0, 128, 64); g.clip(); g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 8, 0); g.lineTo(x + 8 + s * 50, 64); g.lineTo(x + s * 50, 64); g.fill(); g.restore(); } // boards laid slantwise, meeting in the middle
    instanced(scene, box(1, .95, .07, 0, .5, 0), new T.MeshStandardMaterial({ map: tex(c), roughness: .85 }), diag.map(d => ({ ...d, c: null }))); instanced(scene, box(1.01, .06, .16, 0, 1, 0), new T.MeshStandardMaterial({ color: '#3a2820', roughness: .8 }), diag.map(d => ({ ...d, c: null }))); }
  const posts = [-.48, 0, .48].map(x => box(.03, 1, .04, x, .55, 0));
  instanced(scene, mergeGeometries([.2, .37, .54, .71, .88].map(y => box(1, .035, .03, 0, y, 0)).concat([box(1, .06, .07, 0, 1.05, 0)], posts)), paint, rails);
  instanced(scene, mergeGeometries([box(1, .8, .07, 0, .5, 0), box(1, .05, .1, 0, 1.04, 0), ...posts]), paint, para);
  instanced(scene, mergeGeometries([.17, .3, .43, .56, .69, .82, .95].map(y => box(1, .1, .04, 0, y, 0)).concat([box(1, .05, .12, 0, 1.05, 0)], posts)), paint, slats);
  { const g = new T.BufferGeometry(), F = [[-.5, 0, 1.45], [.5, 0, 1.45], [0, 1.25, 1.45]], R = [[-.5, 0, -2.6], [.5, 0, -2.6], [0, 1.25, -2.6]], P = [...F, F[0], F[2], R[2], F[0], R[2], R[0], F[2], F[1], R[1], F[2], R[1], R[2]].flat(), br = [.07, .035, .02], or = [.29, .1, .055]; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute([...Array(3)].flatMap(() => br).concat([...Array(12)].flatMap(() => or)), 3)); g.computeVertexNormals(); instanced(scene, g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .85, side: T.DoubleSide }), gables); }
  for (const e of [...entries, ...grounds]) e.y = e.b.base; createPorches(scene, entries, grounds); createFronts(scene);
  if (ivy.p.length) { const t = photo.leaf_ivy; const M = new T.Mesh(geo({ ...ivy, l: ivy.p.filter((_, i) => i % 3 === 0) }, 1), new T.MeshStandardMaterial({ map: t, alphaTest: .12, color: '#c8d8a8', roughness: .9, side: T.DoubleSide })); M.material.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', 'vec4 i1=texture2D(map,vMapUv),i2=texture2D(map,vMapUv*.83+vec2(.47,.55)),i3=texture2D(map,vMapUv.yx*1.13+vec2(.2,.71)); i2.rgb*=.8; i3.rgb*=.62; diffuseColor*=i1.a>.4?i1:i2.a>.4?i2:i3; diffuseColor.rgb*=.75+.25*fract(vMapUv.y);'); }; M.receiveShadow = true; scene.add(M); }
  instanced(scene, box(.3, 1, .3, 0, .5, 0), paint, cols);
  instanced(scene, box(.09, 2.8, 1.2, 0, 1.4, 0), paint, sides);
  instanced(scene, box(1, .14, 1.5), paint, canopies); instanced(scene, mergeGeometries([box(1, .14, 1.4, 0, .07, 0), box(1, .12, 1, 0, .2, -.2)]), con, steps);
  instanced(scene, mergeGeometries([box(6.5, 3, 5, 0, 1.5, 0), box(7, .2, 5.5, 0, 3.1, 0)]), con, lift); instanced(scene, box(1, 1, 1, 0, .5, 0), paint, vents);
  instanced(scene, mergeGeometries([box(.8, .55, .3), new T.CylinderGeometry(.2, .2, .02, 12).rotateX(Math.PI / 2).translate(-.12, 0, .16)]), new T.MeshStandardMaterial({ color: '#d9d9d4', roughness: .5 }), ac);
  instanced(scene, new T.SphereGeometry(.5, 14, 6, 0, 6.3, 0, .75).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: '#cfcfca', side: T.DoubleSide, roughness: .5 }), dishes);
  instanced(scene, new T.PlaneGeometry(1, 1).translate(0, -.5, 0), new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 1 }), laundry, { shadow: false });
  const fl = []; const fr = rng(4); for (let i = 0; i < 16; i++) fl.push(new T.OctahedronGeometry(.07 + fr() * .05).translate((fr() - .5) * .8, .1 + fr() * .16, (fr() - .5) * .16)); instanced(scene, mergeGeometries(fl), paint, flowers, { shadow: false }); instanced(scene, box(.85, .16, .2), new T.MeshStandardMaterial({ color: '#7a4a32' }), flowers.map(f => ({ ...f, c: null })), { shadow: false });
  instanced(scene, new T.CylinderGeometry(.05, .05, 1, 6).translate(0, .5, 0), con, gutters, { shadow: false });
  const signed = layBoards(shops.filter(s => { s.sign ||= NONE.some(q => Math.hypot(q[0] - s.p[0], q[1] - s.p[1]) < 1) ? null : SIGNS[s.n]; return s.sign && s.best && s.best.d < 14; }));
  { const g = new T.PlaneGeometry(1, 1.7).rotateX(-Math.PI / 2 + .25); instanced(scene, mergeGeometries([g.translate(0, 0, .8), new T.PlaneGeometry(1, .22).translate(0, -.3, 1.62)]), new T.MeshStandardMaterial({ color: '#fff', roughness: .85, side: T.DoubleSide }), signed.filter(s => s.sign.aw).map(s => { const o = s.best.b.eave || .1, hall = o > .2, aw = Math.min(5, s.best.L - .4), [ax, az] = along(s.best, aw); return { x: ax + s.best.n[0] * o, z: az + s.best.n[1] * o, y: Math.min(s.best.b.base + Math.min(hall ? 2.42 : 2.3, s.best.b.H - .9), s.lay && !hall ? s.lay.Y0 - .12 : 1e9), r: Math.atan2(s.best.n[0], s.best.n[1]), s: [aw, 1, 1], c: s.sign.aw }; })); }
  { const g = new T.BufferGeometry(), v = [[-1.55, 0, 0], [1.55, 0, 0], [0, 1.25, 0]], w = v.map(q => [q[0] * .72, q[1] * .7 + .1, .03]), bk = [0, 1.25, -2.6], P = [...v, ...w, v[0], v[2], bk, v[2], v[1], bk].flat(), G = [.045, .1, .06], D = [.05, .035, .025], L = [.55, .56, .52]; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute([D, D, D, L, L, L, G, G, G, G, G, G].flat(), 3)); g.computeVertexNormals(); instanced(scene, g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .7, side: T.DoubleSide }), peaks); }
  schoolEntrance(scene);
  { // the sun mural on the school's gym, straightened from four street photos (Mapillary, CC BY-SA)
    const b = map.b[121], p = b.poly, A = p[28], E = p[29], L = Math.hypot(E[0] - A[0], E[1] - A[1]), n = [(E[1] - A[1]) / L, -(E[0] - A[0]) / L], h = b.H - .15, g = new T.PlaneGeometry(L - .25, h), M = new T.Mesh(g, new T.MeshStandardMaterial({ map: photo.mural, color: '#b9b9b9', roughness: .95 })); photo.mural.wrapS = photo.mural.wrapT = T.ClampToEdgeWrapping;
    { // glazed stairwell with brown panels and a red door, on the west wing
      const A = p[5], E = p[6], L = Math.hypot(E[0] - A[0], E[1] - A[1]), u = [(E[0] - A[0]) / L, (E[1] - A[1]) / L], n = [u[1], -u[0]], t = L - 7.5, c = (q, ...g) => g.map(v => tint(v, q)), w = '#d9dcda', G = [...c(w, box(4, b.H, .1, 0, b.H / 2, 0)), ...c('#3a2420', box(1.3, b.H - 3.8, .05, 0, 3 + (b.H - 3.8) / 2, .06)), ...c('#a3402a', box(1.25, 2.1, .06, 0, 1.15, .07)), ...c('#8fa0a6', box(1.7, .05, .9, 0, 2.45, .45))];
      for (const s of [-1, 1]) for (let y = .35; y < b.H - 1.2; y += .68) G.push(...c('#6d8088', box(1, .56, .04, s * 1.28, y + .28, .06))); const q = new T.Mesh(mergeGeometries(G), new T.MeshStandardMaterial({ vertexColors: true, roughness: .45 })); q.position.set(A[0] + u[0] * t + n[0] * .05, b.base, A[1] + u[1] * t + n[1] * .05); q.rotation.y = Math.atan2(n[0], n[1]); q.castShadow = q.receiveShadow = true; scene.add(q); }
    M.position.set((A[0] + E[0]) / 2 + n[0] * .05, b.base + h / 2, (A[1] + E[1]) / 2 + n[1] * .05); M.rotation.y = Math.atan2(n[0], n[1]); M.receiveShadow = true; scene.add(M); }
  createSigns(scene, signed); for (const o of scene.children) if (!own0.has(o)) standalone(o);
  return shops;
}
// The low link between the school's two wings, with the entrance: brown boards in white frames, a tin canopy, two wooden double doors
function schoolEntrance(scene) {
  const b = map.b[121], p = b.poly, Q = 4.45, m = [], A = p[4], E = p[2], L = Math.hypot(E[0] - A[0], E[1] - A[1]), u = [(E[0] - A[0]) / L, (E[1] - A[1]) / L], n = [-u[1], u[0]], D = Math.hypot(p[17][0] - A[0], p[17][1] - A[1]);
  const c = (k, x, y, z, w, h, d) => m.push(tint(box(w, h, d, x, y + h / 2, z), k)), W = '#dcdad2', BR = '#3b2219', OC = '#c98a3c', X0 = -L / 2; // x along the wall, z towards the square
  c('#8d8a83', 0, 0, -D / 2, L, Q, D - .1); c('#3b3f40', 0, Q, -D / 2, L, .06, D);
  const cols = [.06, .75, 1.45, 2.15, 3.1, 4.05, 5, 6, 6.9, 7.9, 8.6, 9.3, 10.2, 11.2, 12.2, 13.2, 14.2, 15.2, 16.2, 17.2, 18].map(v => X0 + v * L / 18.8);
  for (let i = 0; i < cols.length; i++) { const x = cols[i], w = (cols[i + 1] ?? L / 2) - x, k = x + w / 2, dark = i % 4 === 1 || i % 4 === 2; c(W, x, 0, .05, .11, Q, .08); c(BR, k, .15, .02, w, 1.9, .05); c(dark ? '#5f7078' : BR, k, 2.35, .02, w, 1.15, .05); c(i % 3 ? '#b9b8b0' : '#8a8880', k, 3.65, .02, w, .7, .05); } for (const y of [0, 2.1, 3.5, 4.33]) c(W, 0, y, .05, L, .12, .09);
  const x1 = 7.3 + X0 + .4, x2 = x1 + 8.2, mid = (x1 + x2) / 2, F = 1.5; // the porch, west door at x1, east door at x2
  c('#a59f92', mid, 0, F / 2 + .4, 8.6, .13, F + .8); for (const [a, o] of [[x1 + 1.15, 0], [x2 - 1.3, 1]]) { const w = o ? 2.6 : 2.3; c(OC, a, .13, F - .1, w, 2.02, .08); c('#5a3a1c', a, .13, F - .05, .03, 2, .04); for (let i = 0; i < (o ? 8 : 6); i++) c(o ? '#4a3320' : '#7d8a8a', a - w / 2 + (i + .5) * w / (o ? 8 : 6), o ? 1.35 : .95, F - .05, .17, o ? .32 : .95, .02); if (o) for (let y = 0; y < 5; y++) c('#a66f2c', a, .3 + y * .19, F - .05, w - .2, .02, .02); c('#c9ccca', a + .12, 1.05, F, .03, .2, .05); }
  for (const x of [x1 + 2.4, mid + .1, x2 - 2.7]) c(W, x, .13, F - .1, .12, 2.02, .1); c(BR, mid - .15, .3, F - .14, 3.2, 1.85, .05); c('#c6cbcc', mid - .95, 1.05, F - .02, 1.1, .95, .04); for (const s of [-1, 1]) c(BR, s < 0 ? x1 : x2, .13, F / 2, .08, 2.02, F);
  m.push(tint(box(9, .07, 2).rotateX(.24).translate(mid, 2.45, .95), '#767c7c')); for (let i = 0; i < 10; i++) m.push(tint(box(.03, .05, 2).rotateX(.24).translate(mid - 4.4 + i * .98, 2.51, .95), '#5d6363')); for (const x of [mid - 3.2, mid + 2.4]) { c('#a8674a', x, Q, -2.4, 1, 1.05, .8); c('#4a2e22', x, Q + .35, -1.99, .7, .5, .03); }
  const M = new T.Mesh(mergeGeometries(m.map(g => g.index ? g.toNonIndexed() : g)), new T.MeshStandardMaterial({ vertexColors: true, roughness: .75 })); M.position.set((A[0] + E[0]) / 2, b.base, (A[1] + E[1]) / 2); M.rotation.y = Math.atan2(-u[1], u[0]); M.castShadow = M.receiveShadow = true; scene.add(M);
  const w = []; for (const [a, e] of [[p[2], p[19]], [p[17], p[4]]]) { const l = Math.hypot(e[0] - a[0], e[1] - a[1]); w.push(tint(box(l, b.H - Q, .1).rotateY(Math.atan2(a[1] - e[1], e[0] - a[0])).translate((a[0] + e[0]) / 2, Q + (b.H - Q) / 2, (a[1] + e[1]) / 2), '#cb9558')); } const I = new T.Mesh(mergeGeometries(w), M.material); I.position.y = b.base; I.receiveShadow = true; scene.add(I);
  for (let x = x1; x <= x2; x += .8) addObstacle((A[0] + E[0]) / 2 + u[0] * x + n[0] * 1, (A[1] + E[1]) / 2 + u[1] * x + n[1] * 1, .6, 'wall');
}
export const boards = []; // every board as it hangs, for tests/physical.mjs
// Where each board goes: next to its shop, clear of its neighbours and of the hall-door porches, its top under the first-floor balconies
function layBoards(list) { const done = [];
  for (const s of list) { const q = s.best, b = q.b, n = q.n, hall = b.eave > .2, side = s.sign.side, lev = Math.max(1, Math.round(b.H / 2.85)), fl = b.H / lev, tall = b.H > 6, W1 = Math.min(s.sign.w, q.L - .1), h = side ? s.sign.h : s.sign.h * W1 / s.sign.w, Y0 = b.base + (s.sign.up || 0) + (hall ? Math.min(2.68, b.H - .66) : tall ? fl - .3 - h : Math.min(2.55, b.H - .1 - h));
    const half = side ? .15 : W1 / 2, lo = Math.min(half, q.L / 2), hi = Math.max(q.L - half, q.L / 2), pos = t => [q.x - n[1] * (t - q.t), q.z + n[0] * (t - q.t)], t0 = Math.max(lo, Math.min(hi, q.t)); let best = null;
    for (let k = 0; k < 80 && !best; k++) { const t = t0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * .2; if (t < lo || t > hi) continue; const [x, z] = pos(t), hits = (X, Z, w, N) => { const u = (X - x) * n[1] - (Z - z) * n[0], v = (X - x) * n[0] + (Z - z) * n[1]; return n[0] * N[0] + n[1] * N[1] > .9 && Math.abs(v) < 1 && Math.abs(u) < half + w; };
      if (!done.some(d => hits(d.X, d.Z, (d.side ? .15 : d.W1 / 2) + .06, d.n) && Y0 < d.Y0 + d.h && d.Y0 < Y0 + h) && !(tall && entries.some(e => hits(e.x, e.z, 1.3, [e.nx, e.nz])))) best = [x, z]; }
    s.lay = best && { n, W1, h, side, X: best[0], Z: best[1], O: (hall ? b.eave - .02 : .16) + .01, Y0 }; if (best) done.push(s.lay); else console.warn('no room for board', s.n); }
  return list.filter(s => s.lay); }
// keep something w metres wide within the wall it hangs on
const along = (q, w) => { const k = Math.max(w / 2, Math.min(q.L - w / 2, q.t)) - q.t; return [q.x - q.n[1] * k, q.z + q.n[0] * k]; };
function createSigns(scene, list) { // shop boards as the photos show them (signs.js), all in one picture
  const K = 110, W = 2048, at = []; let x = 0, y = 0, row = 0; for (const s of list) { const w = Math.ceil(s.sign.w * K) + 4, h = Math.ceil(s.sign.h * K) + 4; if (x + w > W) { x = 0; y += row; row = 0; } at.push([x, y]); x += w; row = Math.max(row, h); }
  const Hh = Math.max(64, y + row), [c, g] = canvas(W, Hh), P = [], U = [], I = [], N = []; list.forEach((s, i) => paintSign(g, s.sign, at[i][0] + 2, at[i][1] + 2, K));
  boards.length = 0; list.forEach((s, i) => { const { w, h, side } = s.sign, { n, W1, X, Z, O, Y0 } = s.lay, rx = n[1], rz = -n[0], [px, py] = at[i], u0 = (px + 2) / W, u1 = u0 + w * K / W, v1 = 1 - (py + 2) / Hh, v0 = v1 - h * K / Hh;
    boards.push({ n: s.n, x: X, z: Z, y: Y0, h: side ? h : h * W1 / w, w: W1, nx: n[0], nz: n[1], o: O, side: side || 0 });
    const quad = (A, B, m) => { const e = P.length / 3; for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const q = a ? B : A; P.push(q[0], Y0 + b * h * (side ? 1 : W1 / w), q[1]); N.push(m[0], 0, m[1]); U.push(a ? u1 : u0, b ? v1 : v0); } I.push(e, e + 1, e + 2, e, e + 2, e + 3); };
    if (side) { const a = [X + n[0] * (O + .1), Z + n[1] * (O + .1)], b = [X + n[0] * (O + .1 + w), Z + n[1] * (O + .1 + w)], e = .02; quad(a.map((v, q) => v + [rx, rz][q] * e), b.map((v, q) => v + [rx, rz][q] * e), [rx, rz]); quad(b.map((v, q) => v - [rx, rz][q] * e), a.map((v, q) => v - [rx, rz][q] * e), [-rx, -rz]); }
    else quad([X - rx * W1 / 2 + n[0] * O, Z - rz * W1 / 2 + n[1] * O], [X + rx * W1 / 2 + n[0] * O, Z + rz * W1 / 2 + n[1] * O], n); });
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); G.setIndex(I);
  const t = tex(c), m = new T.MeshStandardMaterial({ map: t, roughness: .5, emissiveMap: t, emissive: '#fff', emissiveIntensity: .05, side: T.FrontSide, alphaTest: .4 }); createSigns.mat = m; scene.add(new T.Mesh(G, m));
}
export const signGlow = v => { if (createSigns.mat) createSigns.mat.emissiveIntensity = v; };
