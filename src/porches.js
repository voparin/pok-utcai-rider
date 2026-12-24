// Stair entrances of the panel blocks: ten steps up to the hall door, the bin shed built against them, parapet or tube rail, porch roof.
// Colours, sides and shapes read off 360-degree street photos (tools/fronts.py); the number of doors per wall checked against OpenStreetMap house numbers.
import { STREETS } from './streets/index.js';
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { addObstacle } from './geo.js';
import { SIDE } from './layouts.js'; import { height } from './terrain.js';
import { canvas, tex } from './textures.js';
const box = (w, h, d, x = 0, y = 0, z = 0) => new T.BoxGeometry(w, h, d).translate(x, y, z).toNonIndexed();
const tint = (g, c) => { const k = new T.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; };
export const Y = 1.75, N = 10, TREAD = .3, LAND = 1.1, DEEP = LAND + (N - 1) * TREAD, HALF = .75;
// c shed, l louvres, r rail, t lid, p solid parapet, roof: metal (small) or glass (framed screen), base: darker foot of the shed
const GREEN = '#2f6148', RED = '#a8352c', GREY = '#8b8f8c', DARK = '#3a3634';
const STYLE = {
  64: { c: '#4a2a26', r: '#2b4a38' }, 65: { c: '#46231f', r: '#24402f', l: '#2c5b42', roof: 'tray' }, 66: { c: '#3f7a3c', r: GREEN }, 67: { c: '#b5c4a6', r: GREEN }, 68: { c: '#5a332e', r: GREY }, 69: { c: '#553029', r: GREEN }, 70: { c: '#2f6b3c', r: GREEN, l: GREEN }, 71: { c: '#c9cfae', r: GREEN, l: GREEN }, 115: { c: '#4f9a4a', r: GREY },
  112: { c: '#e0d3b4', base: '#5a332a', r: '#5a332a', p: 1, roof: 'glass' }, 113: { c: '#cfa984', r: RED, t: GREEN, l: '#e4e0d6', p: 1, roof: 'glass' }, 114: { c: '#3f6b45', r: RED, l: '#8c3a30', p: 1, roof: 'glass' },
  118: { c: '#dcdad0', r: GREEN, l: '#23483a', p: 1, roof: 'tray' }, 135: { r: GREY }, 136: { c: '#cf8544', r: '#b9804f', l: '#e4e0d6' },
  139: { foot: 1, r: '#b32a2a', roof: 'hood' }, 142: { foot: 1, r: '#a03a22', roof: 'hood' }, '139_0': { r: RED, roof: 'awning' }, '141_8': { r: RED, roof: 'awning' }, 140: { r: '#b4552e', roof: 'shed' }, 141: { r: '#8f3527', roof: 'shed' },
  145: { c: '#9cae98', r: RED, l: '#e4e0d6', p: 1, roof: 'glass' }, 146: { foot: 1, cage: 1, c: '#55843f', r: RED, l: '#e4e0d6', p: 1, roof: 'glass' }, 148: { foot: 1, cage: 1, c: '#4a7a3f', r: GREY, l: '#e4e0d6', p: 1, roof: 'glass' }, 149: { c: '#3f7d3a', r: GREEN, p: 1, roof: 'glass' },
  '146_14': { c: '#55843f', r: RED, l: '#e4e0d6', p: 1, roof: 'glass' }, // Pákász utca side: no framed sides read there
};
const styleOf = e => STYLE[e.id + '_' + e.e] || STYLE[e.id]; // a wall of its own first, then the house
// Names painted on the gables where a photo shows them, or the door's house number is in OpenStreetMap
const NAMES = { // one wall a line; a street file may add its own with `names`
  '47_5': [null, '6. VÍZIMOLNÁR KÖZ'],
  '47_8': ['7. TÓGA UTCA'],
  '48_6': ['1. VÍZIMOLNÁR KÖZ', '3. VÍZIMOLNÁR KÖZ'],
  '48_7': ['5. VÍZIMOLNÁR KÖZ', '7. VÍZIMOLNÁR KÖZ', '9. VÍZIMOLNÁR KÖZ'],
  '49_5': ['1. VÁROSFAL KÖZ'],
  '49_6': ['3. VÁROSFAL KÖZ', '5. VÁROSFAL KÖZ'],
  '50_5': ['4. SULYOK U.', '2. SULYOK U.'],
  '50_7': ['1. ŐRLŐ KÖZ', '3. ŐRLŐ KÖZ'],
  '50_8': ['5. ŐRLŐ KÖZ'],
  '52_5': ['12. VÍZIMOLNÁR KÖZ'],
  '52_6': ['9. TÓGA UTCA'],
  '53_6': ['ŐRLŐ U. 21', 'ŐRLŐ U. 23'],
  '53_7': ['VÍZIMOLNÁR U. 33'],
  '53_8': ['SULYOK U. 8', 'SULYOK U. 6'],
  '54_5': ['SULYOK UTCA 5', 'SULYOK UTCA 7'],
  '54_6': ['VÍZIMOLNÁR U. 35'],
  '54_7': ['TÓGA U. 14'],
  '84_5': ['TÓGA U. 8'],
  '84_6': ['TÓGA U. 6', 'TÓGA U. 4'],
  '84_8': ['SULYOK U. 1', 'SULYOK U. 3'],
  '75_4': [null, 'ŐRLŐ U. 3', 'ŐRLŐ U. 5'],
  '75_0': [null, null, 'ŐRLŐ U. 1'],
  '82_4': [null, 'ŐRLŐ U. 9', 'ŐRLŐ U. 11'],
  '82_0': [null, null, 'ŐRLŐ U. 7'],
  '79_0': [null, null, 'ŐRLŐ UTCA 13'],
  ...Object.assign({}, ...STREETS.map(s => s.names || {})),
};
const slope = z => Y * (1 - Math.max(0, Math.min(1, (z - LAND) / (DEEP - LAND))));
const tube = (a, b, r = .025) => { const A = new T.Vector3(...a), d = new T.Vector3(...b).sub(A), l = d.length(); return new T.CylinderGeometry(r, r, l, 6).translate(0, l / 2, 0).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())).translate(...a).toNonIndexed(); };
const plate = (pts, w, x) => { const s = new T.Shape(pts.map(p => new T.Vector2(-p[0], p[1]))); return new T.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }).rotateY(Math.PI / 2).translate(x - w / 2, 0, 0).toNonIndexed(); }; // outline in z,y, thickness along x
function rail(out, x, c) { for (const h of [.5, .95]) out.push(tint(tube([x, Y + h, .05], [x, Y + h, LAND]), c), tint(tube([x, Y + h, LAND], [x, h, DEEP]), c)); for (const z of [.06, LAND, 2.45, DEEP]) out.push(tint(tube([x, slope(z) - .05, z], [x, slope(z) + .95, z]), c)); }
export function gable(y, deep, tile = '#7d3a2a') { // brown board front under a small tiled saddle roof
  const w = 1.45, h = .95, P = [[-w, y, deep], [w, y, deep], [0, y + h, deep]], B = [0, y + h, 0], g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([...P, P[0], P[2], B, P[0], B, [-w, y, 0], P[2], P[1], [w, y, 0], P[2], [w, y, 0], B].flat(), 3)); g.computeVertexNormals();
  const n = 15, col = []; for (let i = 0; i < n; i++) { const c = new T.Color(i < 3 ? '#3a241c' : tile); col.push(c.r, c.g, c.b); } g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); return [g, ...[-1, 1].map(s => tint(tube([s * (w - .15), y + .05, .02], [s * (w - .15), y + .05, deep - .05], .05), '#3a241c'))];
}
function steps(side, HALF = .75) { const out = [tint(box(2 * HALF, Y + .6, LAND, 0, (Y - .6) / 2, LAND / 2), '#b3aa9b')];
  for (let i = 1; i < N; i++) { const h = Y - i * Y / N, z0 = LAND + (i - 1) * TREAD, c = i % 2 ? '#b5ac9e' : '#aaa193'; out.push(tint(box(2 * HALF, h + .6, TREAD, 0, (h - .6) / 2, z0 + TREAD / 2), c)); const f = i - 6; if (f > 0 && side) out.push(tint(new T.CylinderGeometry(f * TREAD, f * TREAD, h + .6, 6, 1, false, side > 0 ? 0 : -Math.PI / 2, Math.PI / 2).translate(side * HALF, (h - .6) / 2, DEEP - 3 * TREAD).toNonIndexed(), c)); }
  return out; }
// Őrlő utca 1-17: a landing on the wall and a wide flight turned aside, boards along both; degrees the flight is turned, in the order of the doors along the wall
const TURN = { '75_0': [-45, -40], '75_4': [-45], '79_0': [-45, -25], '79_4': [-45], '82_0': [-45, 0], '82_4': [-45] }, BOARD = { 75: '#6d3022', 79: '#33241f', 82: '#33241f' };
export const footOf = (id, e, i) => { const t = (TURN[id + '_' + e]?.[i] ?? 0) * Math.PI / 180, l = 1 + 9 * .3 + .9; return [Math.sin(t) * l, .8 + Math.cos(t) * l]; }; // where the flight meets the ground, from the door
function turned(e, i) {
  const c = BOARD[e.id], w = .95, a = (TURN[e.id + '_' + e.e][i] || 0) * Math.PI / 180, out = [], F = [tint(box(2 * w, .22, 1.1, 0, Y - .11, .45), '#b3aa9b')];
  for (let k = 1; k < N; k++) { const h = Y - k * Y / N; F.push(tint(box(2 * w, .3, .33, 0, h - .15, 1 + (k - .5) * .3), k % 2 ? '#c3bbad' : '#b8b0a2')); }
  const s0 = z => Y * (1 - Math.max(0, Math.min(1, (z - 1) / 2.7)));
  for (const s of [-1, 1]) { F.push(tint(plate([[.1, Y - .24], [1, Y - .24], [3.7, -.24], [3.7, .92], [1, Y + .92], [.1, Y + .92]], .05, s * (w + .03)), c));
    for (let k = 0; k < 16; k++) { const z = .2 + k * .225, d = new T.Color(c).multiplyScalar(.62); F.push(tint(plate([[z, s0(z) + .06], [z + .04, s0(z + .04) + .06], [z + .44 > 3.7 ? 3.7 : z + .44, s0(z + .4) + .86], [z + .4 > 3.66 ? 3.66 : z + .4, s0(z + .36) + .86]], .065, s * (w + .03)), d)); }
    for (const z of [1, 3.66]) F.push(tint(box(.1, 1.05, .1, s * (w + .03), s0(z) + .48, z), c)); }
  out.push(...F.map(g => g.rotateY(a).translate(0, 0, .8)), tint(box(2, .24, 1.25, 0, Y - .12, .62), '#b3aa9b'), tint(box(1.5, Y + .5, .9, 0, (Y - .5) / 2 - .13, .45), '#8f887c'));
  if (e.id !== 82) out.push(tint(new T.CylinderGeometry(.8, .8, .9, 10, 1, true, -.95, 1.9).rotateX(-Math.PI / 2).toNonIndexed().translate(0, Y + 1.75, .45), '#a9b3b2')); // small arched canopy
  return out;
}
// Csónakház utca 139 and 142: wide steps between two timber rails, a steep corrugated red roof on two posts, boarded sides (straightened photos: roof 5.9 m up at the wall, eave 3.95 m, 1.5 m deep, 2.6 m wide)
function hood({ r: c }) {
  const H = 1.1, out = steps(0, H), dark = '#' + new T.Color(c).multiplyScalar(.72).getHexString(), a = [Y + 4.1, .04], b = [Y + 2.2, 1.5], w = 1.3, bar = (x, A, B, s) => { const dy = B[0] - A[0], dz = B[1] - A[1], l = Math.hypot(dy, dz); out.push(tint(box(.05, s, l).rotateX(-Math.atan2(dy, dz)).translate(x, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2), c)); };
  for (const s of [-1, 1]) { const x = s * (H + .06);
    for (const h of [.45, .92]) { bar(x, [Y + h, .05], [Y + h, LAND], .11); bar(x, [Y + h, LAND], [h + .05, DEEP], .11); } for (const z of [LAND + .9, LAND + 1.8, DEEP]) out.push(tint(box(.09, 1, .09, x, slope(z) + .48, z), c));
    out.push(tint(box(.1, 2.75, .1, x, Y + .9, 1.4), c), tint(box(.1, 2.75, .1, x, Y + .9, .07), c), tint(plate([[.05, Y + 2.15], [1.45, Y + 2.15], [.05, Y + 3.98]], .04, x), dark)); }
  const n = 26, L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = -Math.atan2(b[0] - a[0], b[1] - a[1]), light = '#' + new T.Color(c).multiplyScalar(1.12).getHexString();
  for (let i = 0; i < n; i++) out.push(tint(box(2 * w / n, i % 2 ? .05 : .025, L).rotateX(t).translate(-w + (i + .5) * 2 * w / n, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2), i % 2 ? light : dark)); // ribs of the sheet
  out.push(tint(box(2 * w, .1, .06, 0, b[0] - .04, 1.44), c)); return out;
}
function porch(e, side) {
  if (BOARD[e.id]) return turned(e, e.nth);
  if (e.low) { const out = [], h = .7; for (let i = 0; i < 4; i++) out.push(tint(box(1.6, h - i * .175 + .6, i ? TREAD : LAND, 0, (h - i * .175 - .6) / 2, i ? LAND + (i - .5) * TREAD : LAND / 2), '#b3aa9b')); return out; }
  const hd = styleOf(e)?.roof === 'hood', out = hd ? hood(styleOf(e)) : steps(side), more = styleOf(e)?.foot ? Math.round((e.y - height(e.x + e.nx * (DEEP + .3), e.z + e.nz * (DEEP + .3))) / .175) : 0; for (let i = 1; i <= more; i++) out.push(tint(box(hd ? 2.2 : 1.5, .6, TREAD, 0, -(i - 1) * .175 - .3, DEEP + (i - .5) * TREAD), i % 2 ? '#aaa193' : '#b5ac9e')); // where the ground lies lower than the foot of the ten steps
  if (hd) return out;
  if (e.pitched) { for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { const y = .12 + k * .15; out.push(tint(plate([[0, Y + y], [LAND, Y + y], [DEEP, y], [DEEP, y + .1], [LAND, Y + y + .1], [0, Y + y + .1]], .04, s * .8), '#3b2820')); } for (const s of [-1, 1]) for (const z of [.06, LAND, DEEP - .05]) out.push(tint(box(.08, 1.05, .08, s * .8, slope(z) + .5, z), '#3b2820')); return out.concat(gable(Y + 2.25, 1.45)); }
  const S = styleOf(e) || {}, far = side || 1;
  if (side) { const x = side * (HALF + .775), H = 2.95; out.push(tint(box(1.55, H + .6, 2.2, x, (H - .6) / 2, 1.1), S.c)); if (S.base) out.push(tint(box(1.57, 1.1, 2.22, x, -.05, 1.11), S.base)); out.push(tint(box(1.72, .1, 2.42).rotateX(.05).translate(x, H + .1, 1.18), S.t || DARK));
    const o = side * (HALF + 1.56), l = S.l || S.c; out.push(tint(box(.05, 2.2, 1.5, o, 1.2, 1.15), l)); const d = '#' + new T.Color(l).multiplyScalar(.6).getHexString(); for (let k = 0; k < 11; k++) out.push(tint(box(.04, .05, 1.4, o + side * .03, .25 + k * .19, 1.15), d)); }
  const sides = side ? [-side] : [-1, 1];
  for (const s of sides) if (S.p) { out.push(tint(plate([[0, -.6], [DEEP, -.6], [DEEP, .85], [LAND, Y + .85], [0, Y + .85]], .12, s * (HALF + .06)), S.c || '#b3aa9b')); const x = s * (HALF + .06); out.push(tint(tube([x, Y + .93, 0], [x, Y + .93, LAND], .035), S.r), tint(tube([x, Y + .93, LAND], [x, .93, DEEP], .035), S.r), tint(tube([x, 0, DEEP + .04], [x, .93, DEEP + .04], .035), S.r)); } else rail(out, s * HALF, S.r || GREY);
  const top = Y + 2.35;
  if (e.id === 145 && e.e === 5) { const c = S.r, w = 1.4, h = .5, d = 1.45, u = Math.atan2(h, w), q = Math.hypot(w, h); for (const s of [-1, 1]) { out.push(tint(box(q, .03, d).rotateZ(-s * u).translate(s * w / 2, top + h / 2, d / 2), '#aeb8b6')); for (const z of [.03, d]) out.push(tint(tube([0, top + h, z], [s * w, top, z], .035), c)); out.push(tint(tube([s * w, top, 0], [s * w, top, d], .035), c), tint(tube([s * 1.05, s * side > 0 ? 2.95 : Y + .9, d - .1], [s * 1.05, top + .1, d - .1]), c)); } out.push(tint(tube([0, top + h, 0], [0, top + h, d], .035), c)); } // gabled glass roof, Pákász utca 2 and 4
  else if (S.roof === 'glass') { out.push(tint(box(2.6, .05, 1.5).rotateX(.09).translate(0, top, .75), '#9aa3a0')); const c = S.r; for (const z of [0, 1.45]) out.push(tint(box(2.66, .05, .05, 0, top + (z ? -.07 : .07), z), c)); for (const x of [-far * 1, far * 1.28]) out.push(tint(tube([x, x * side > 0 ? 2.95 : Y + .9, 1.05], [x, top - .04, 1.05]), c)); }
  else if (S.roof === 'awning') { const d = 1.45, hi = Y + 4.3, lo = Y + 2.75, a = Math.atan2(hi - lo, d), l = Math.hypot(d, hi - lo); for (let k = 0; k < 14; k++) out.push(tint(box(.19, k % 2 ? .05 : .03, l, -1.27 + k * .195, 0, 0).rotateX(a).translate(0, (hi + lo) / 2, d / 2), k % 2 ? '#b8352a' : '#93271f')); for (const x of [-1.25, 1.25]) for (const z of [.06, d - .06]) out.push(tint(box(.09, lo + (hi - lo) * (1 - z / d), .09, x, (lo + (hi - lo) * (1 - z / d)) / 2, z), '#a5382c')); } // steep red corrugated sheet on four posts (Pákász utca)
  else if (S.roof === 'shed') { // Varsa utca: a sheet roof sloping down from the wall over a timber frame, boarded cheeks under it
    const a = .62, L = 2.05, y0 = Y + 3.75, dark = '#' + new T.Color(S.r).multiplyScalar(.7).getHexString(); out.push(tint(box(3.1, .05, L, 0, 0, L / 2).rotateX(a).translate(0, y0, 0), S.r)); for (let k = -10; k <= 10; k++) out.push(tint(box(.05, .04, L, k * .148, .04, L / 2).rotateX(a).translate(0, y0, 0), k % 2 ? S.r : dark));
    for (const s of [-1, 1]) { out.push(tint(box(.12, y0 - 1.2, .12, s * 1.38, (y0 - 1.2) / 2, 1.5), S.r), tint(box(.12, Y + 2.4, .12, s * 1.38, (Y + 2.4) / 2, .08), S.r)); for (const h of [Y + .05, Y + .95, Y + 2.35]) out.push(tint(box(.08, .1, 1.45, s * 1.38, h, .78), S.r)); for (let k = 0; k < 6; k++) out.push(tint(box(.05, .1, 1.4, s * 1.38, Y + .22 + k * .125, .78), dark)); } out.push(tint(box(2.9, .16, .1, 0, Y + 2.4, 1.5), S.r)); }
  else if (S.roof === 'tray') { for (const x of [-1, 1]) out.push(tint(box(1.25, .06, 1.25).rotateZ(x * .045).translate(x * .62, top - .02, .68), S.r)); out.push(tint(box(2.1, .16, .06, 0, top - .14, .04), S.r)); } // two shallow wings in a green frame
  else { const g = new T.CylinderGeometry(1.35, 1.35, 1.1, 10, 1, true, -.75, 1.5).rotateX(-Math.PI / 2).toNonIndexed(); out.push(tint(g.translate(0, top - 1.05, .55), S.p ? S.r : '#8d9490')); for (const x of [-.85, .85]) out.push(tint(tube([x, top - .35, .02], [x, top - .06, 1.05], .02), S.r || GREY)); }
  if (S.cage) for (const x of [-1, 1]) { const y0 = x * side > 0 ? 2.98 : Y + .95, X = x * (x * side > 0 ? .8 : HALF + .06); for (const z of [.05, .75, 1.45]) out.push(tint(tube([X, y0, z], [X, top - .05, z], .022), S.r)); for (let y = y0 + .02; y < top; y += .62) out.push(tint(tube([X, y, .05], [X, y, 1.45], .022), S.r)); } // the framed sides under the roof (146, 148)
  return out;
}
export function createPorches(scene, list, grounds) { // list: stair entrances, grounds: street-level doors of the pitched-roof houses
  const walls = new Map(), names = []; for (const e of [...list, ...grounds]) { const k = e.id + '_' + e.e; if (!walls.has(k)) walls.set(k, []); walls.get(k).push(e); }
  const geo = []; for (const [k, W] of walls) W.sort((a, b) => a.t - b.t).forEach((e, i) => {
    const c = (SIDE[k] || 'R')[i] ?? '-', side = e.ground || e.pitched || e.low ? 0 : c === 'R' ? 1 : c === 'L' ? -1 : 0, put = g => g.rotateY(Math.atan2(e.nx, e.nz)).translate(e.x, e.y, e.z); e.side = side; e.nth = i;
    const parts = e.ground ? gable(2.4, 1.2, e.id === 49 ? '#3b302b' : undefined) : porch(e, side); geo.push(...parts.map(put)); const at = (x, z) => [e.x + e.nx * z + e.nz * x, e.z + e.nz * z - e.nx * x];
    if (BOARD[e.id] && !e.ground) { const [X, Z] = footOf(e.id, e.e, i), l = Math.hypot(X, Z - .8); for (const q of [.2, 1.2, 2.2, 3]) addObstacle(...at(X * q / l, .8 + (Z - .8) * q / l), .85, 'stair'); } else if (!e.ground) for (const z of e.low ? [.5, 1.4] : [.6, 1.8, 3]) addObstacle(...at(0, z), .85, 'stair'); if (side) for (const z of [.7, 1.5]) addObstacle(...at(side * 1.52, z), .8, 'stair');
    const n = NAMES[k]?.[i]; if (n) names.push([n, e]);
  });
  const M = new T.Mesh(mergeGeometries(geo), new T.MeshStandardMaterial({ vertexColors: true, roughness: .75, side: T.DoubleSide })); M.castShadow = M.receiveShadow = true; scene.add(M);
  if (names.length) { const H = 48, [c, g] = canvas(512, H * names.length); g.clearRect(0, 0, 512, H * names.length); g.fillStyle = '#ece6d8'; g.textAlign = 'center'; g.font = '700 38px Barlow'; names.forEach(([n], i) => g.fillText(n, 256, i * H + 38, 500)); const t = tex(c);
    const q = names.map(([, e], i) => { const p = new T.PlaneGeometry(1.5, .16), u = p.attributes.uv; for (let j = 0; j < 4; j++) u.setY(j, 1 - (i + 1 - u.getY(j)) / names.length); const [y, z] = e.ground ? [2.55, 1.22] : [Y + 2.4, 1.47]; return p.translate(0, y, z).rotateY(Math.atan2(e.nx, e.nz)).translate(e.x, e.y, e.z); }); scene.add(new T.Mesh(mergeGeometries(q), new T.MeshStandardMaterial({ map: t, transparent: true, roughness: .8 }))); }
}
