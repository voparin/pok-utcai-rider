import { bankY } from './bank.js'; import { height } from './terrain.js';
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { track, map, pts, rng, isGrass, isGrassOld, road, path, bld, placed, wood, pitch, play, dirt, parking, addObstacle, unplace, mobile, BOUNDS, OX, OZ, allowed, polySD } from './geo.js';
import { barkTex, canvas } from './textures.js';
import { uLitter } from './season.js';
import { photo } from './photos.js';
import { tint, onSteps, boards } from './buildings.js';
import { KNOWN, PLANTS, HEDGES, CLEAR, LOWCLEAR } from './plants.js';
import TREES from './trees.json';
import { all } from './streets/index.js';
const NOSHRUB = all('noshrub'); // circles where a measured shrub of trees.json is not on the photos
import PART from './part.json';
import PT from './part-things.json';
import SHAPES from './part-shapes.json';
import SHRUBS from './part-shrubs.json';
import COL from './part-colours.json';   // autumn colour of the bank's plants as the November panoramas show it (tools/part-colours.py)
export const wind = { value: 0 }, planted = [], handFit = new Set(), treeFate = []; // treeFate: [reason, x, z, i] for every measured tree that was moved or left out by a rule (tests/physical.mjs counts them)
   // handFit: planted rows whose crown a street file measured by hand   // planted: every tree and shrub as it stands, for tools/crowns.py
export const SPEC = { // unit trees are built at real size, then scaled a little per instance
  broad: { h: 11, trunk: .2, y: 7.2, rx: 3.7, ry: 3.9, n: 165, s: 2.05 }, birch: { h: 11, trunk: .13, y: 6.6, rx: 2.3, ry: 4.4, n: 140, s: 1.7 },
  poplar: { h: 21, trunk: .24, y: 11.6, rx: 1.75, ry: 9.6, n: 210, s: 1.9, lob: 24 }, pine: { h: 12, trunk: .18, y: 6.4, rx: 2.7, ry: 5.8, n: 140, s: 2, cone: 1, flat: 1, lob: 20 }, spruce: { h: 14, trunk: .2, y: 7.4, rx: 2.9, ry: 7.2, n: 190, s: 1.7, cone: 1, flat: 1, lob: 26 }, thuja: { h: 8, trunk: .12, y: 4.2, rx: 1.25, ry: 4.1, n: 130, s: 1.15, lob: 18 }, plum: { h: 6, trunk: .13, y: 4, rx: 2.4, ry: 2.2, n: 130, s: 1.45 }, golden: { h: 7, trunk: .15, y: 4.9, rx: 2.9, ry: 2.4, n: 140, s: 1.6 },
  plane: { h: 16, trunk: .34, y: 10, rx: 4.6, ry: 6.4, n: 230, s: 2.1, lob: 20 }, silver: { h: 14, trunk: .2, y: 7.4, rx: 2.9, ry: 7.2, n: 190, s: 1.7, cone: 1, flat: 1, lob: 26 },
  willow: { h: 12, trunk: .42, y: 6.6, rx: 5, ry: 5.4, n: 220, s: 2.2, weep: 1, lob: 18 }, // the bank's thick trunks, split at 2-4 m into crooked limbs (panoramas of 8 December): two shapes, leaves and colours of the broadleaf
  fork1: { h: 11, trunk: .2, y: 7.4, rx: 3.6, ry: 3.6, n: 165, s: 2.05, fork: 3, as: 'broad' }, fork2: { h: 11, trunk: .2, y: 7.4, rx: 3.6, ry: 3.6, n: 165, s: 2.05, fork: 2, as: 'broad' },
  cedar: { h: 14, trunk: .2, y: 8.6, rx: 3.1, ry: 5, n: 210, s: 1.6, cone: 1, flat: 1, lob: 24 }, // the Lido garden's dark conifers: bare to 4 m, then drooping boughs
  willow2: { h: 11, trunk: .3, y: 8.4, rx: 5, ry: 3.2, n: 200, s: 1.9, weep: 1, lob: 18, as: 'willow', hang: 330 }, // the one willow before the boathouse: a dome of hanging branches down to about 2 m, the dark trunk under it
  bankp: { h: 14, trunk: .22, y: 9.5, rx: 1.6, ry: 6.2, n: 120, s: 1.1, as: 'poplar', late: 1 }, // the columnar poplars behind the fences, bare from November
  bankd: { h: 11, trunk: .2, y: 7.2, rx: 3.7, ry: 3.9, n: 165, s: 1.15, as: 'broad', late: 1 }, // the bank's read trunks: a broadleaf that is nearly bare and brown in autumn (panoramas of November and December)
  juniper: { h: 0, trunk: 0, y: .7, rx: 1.9, ry: .8, n: 40, s: 1.3, flat: 1 }, bush: { h: 0, trunk: 0, y: .75, rx: 1, ry: .8, n: 24, s: 1.1 },
  chestnut: { h: 16, trunk: .34, y: 10.5, rx: 5.5, ry: 5.5, n: 430, s: 2.15, lob: 24, arm: .62, as: 'broad' }, // the old horse chestnuts whose crowns close over Rozgonyi Piroska utca: a broadleaf's leaf, far denser
  sapling: { h: 8, trunk: .09, y: 5.4, rx: 2, ry: 2.6, n: 110, s: 1.25, arm: .42, as: 'broad' }, // the young trees of the same street: a thin stem, short boughs
};
// the hanging branches of a weeping willow: each starts on the upper dome of the crown and drops, the lowest to about 2 m; [start, middle, end] of every strand, the same for leaves and bare wood
function strands(sp) { const r = rng(31); return Array.from({ length: sp.hang }, () => { const u = -.15 + 1.15 * r(), a = r() * 6.283, w = Math.sqrt(1 - u * u) * (.82 + r() * .22), T0 = new T.Vector3(Math.cos(a) * w * sp.rx, sp.y + u * sp.ry * .85, Math.sin(a) * w * sp.rx), out = 1.04 + r() * .1, end = 2.6 + r() * r() * 3.4; return [T0, new T.Vector3(T0.x * out, (T0.y + end) / 2 + .3, T0.z * out), new T.Vector3(T0.x * (out + .02) + (r() - .5) * .4, Math.min(end, T0.y - .8), T0.z * (out + .02) + (r() - .5) * .4)]; }); }
function hung(sp, r, dens) { // leaves along the strands: narrow cards hanging
  const P = [], N = [], U = [], I = [], C = [], S = strands(sp), v = new T.Vector3(), q = new T.Quaternion(), e = new T.Euler(), per = Math.max(2, Math.round(13 * dens)), sz = sp.s * (dens < 1 ? .62 : .42);
  for (const [a, b, c] of S) for (let j = 0; j < per; j++) { const t = (j + r()) / per, p = t < .5 ? a.clone().lerp(b, t * 2) : b.clone().lerp(c, t * 2 - 1); q.setFromEuler(e.set((r() - .5) * .35, r() * 6.283, (r() - .5) * .3, 'YXZ'));
    const nn = new T.Vector3(p.x, sp.rx * .5, p.z).normalize(), k = P.length / 3, ao = .6 + .4 * t * (.7 + r() * .3);
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { v.set(x * sz * .34, y * sz * 1.15, 0).applyQuaternion(q); P.push(p.x + v.x, p.y + v.y, p.z + v.z); N.push(nn.x, nn.y, nn.z); U.push(x / 2 + .5, y / 2 + .5); C.push(ao, ao, ao); } I.push(k, k + 1, k + 2, k, k + 2, k + 3); }
  const g = new T.BufferGeometry(); g.setIndex(I); for (const [n, a, s] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2], ['color', C, 3]]) g.setAttribute(n, new T.Float32BufferAttribute(a, s)); return g;
}
function weeping(sp, near) { // the wood: a short thick trunk, boughs that arch up into the dome; bare in winter the strands are thin hanging twigs
  const r = rng(17), V = (x, y, z) => new T.Vector3(x, y, z), R = sp.trunk, F = V(.1, 3.2, 0), g = [limb(V(0, -.1, 0), V(0, .4, 0), R * 1.5, R * 1.15), limb(V(0, .4, 0), F, R * 1.15, R * .9)];
  for (let i = 0; i < 9; i++) { const a = i * 2.4 + r(), l = sp.rx * (.45 + r() * .4), K = V(Math.cos(a) * l * .45, sp.y - .6 + r() * 1.4, Math.sin(a) * l * .45), E = V(Math.cos(a) * l, sp.y + r() * 1.8, Math.sin(a) * l); g.push(limb(F, K, R * .5, R * .27, near ? 6 : 3), limb(K, E, R * .27, R * .07, near ? 5 : 3)); }
  if (near > 1) strands(sp).forEach((s, i) => { if (near < 30 && i % 3) return; g.push(limb(s[0], s[1], .024, .017, 3), limb(s[1], s[2], .017, .009, 3)); });
  return mergeGeometries(g);
}
function leaves(sp, r, dens) { // photographed sprigs hung on a dozen or so boughs, so the crown gets gaps and a broken outline
  if (sp.hang) return hung(sp, r, dens);
  const P = [], N = [], U = [], I = [], C = [], v = new T.Vector3(), q = new T.Quaternion(), e = new T.Euler(), n = Math.round(sp.n * dens), sz = sp.s * (dens < 1 ? 1.55 : 1), rb = rng(21), B = [], nb = sp.h ? sp.lob || 15 : 5;
  for (let i = 0; i < nb; i++) { const u = 1 - 2 * (i + .5) / nb, a = i * 2.4 + rb() * .7, w = sp.cone ? Math.max(.1, (1 - u) * .6) : Math.sqrt(1 - u * u * .85), k = .5 + rb() * .22; B.push([Math.cos(a) * w * k * sp.rx, sp.y + u * sp.ry * .74, Math.sin(a) * w * k * sp.rx, .3 + rb() * .16]); }
  for (let i = 0; i < n; i++) {
    const b = B[i % nb], a = r() * 6.283, u = r() * 2 - 1, rad = .35 + .65 * Math.cbrt(r()), rr = Math.sqrt(1 - u * u), R = b[3] * sp.rx * 1.35, V = Math.min(b[3] * sp.ry * .95, R * 1.7);
    const cx = b[0] + Math.cos(a) * rr * rad * R, cz = b[2] + Math.sin(a) * rr * rad * R, cy = b[1] + u * rad * V - (sp.weep ? r() * r() * 3.2 : 0);
    if (sp.weep || sp.flat) q.setFromEuler(e.set((r() - .5) * .5 + (sp.flat ? -1.1 : 0), r() * 6.28, (r() - .5) * .4, 'YXZ')); else q.setFromEuler(e.set((r() - .5) * 2, r() * 6.28, (r() - .5) * 1.4, 'YXZ'));
    const s = sz * (.7 + r() * .6), k = P.length / 3, out = Math.min(1, Math.hypot(cx / sp.rx, (cy - sp.y) / sp.ry, cz / sp.rx)), ao = (.34 + .66 * out) * (.78 + .22 * (u + 1) / 2);
    const nn = new T.Vector3((cx - b[0]) / R * .6 + cx / sp.rx * .7, (cy - b[1]) / V * .6 + (cy - sp.y) / sp.ry * .6 + .4, (cz - b[2]) / R * .6 + cz / sp.rx * .7).normalize();
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { v.set(x * s / 2, y * s / 2 * (sp.weep ? 1.5 : 1), 0).applyQuaternion(q); P.push(cx + v.x, Math.max(.05, cy + v.y), cz + v.z); N.push(nn.x, nn.y, nn.z); U.push(x / 2 + .5, y / 2 + .5); C.push(ao, ao, ao); } I.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
}
const KINDS = ['broad', 'willow', 'birch', 'spruce', 'pine', 'thuja', 'poplar', 'plum', 'golden']; // order of tools/plant.py
const LEAF = { // photo sprig and colour correction per species
  broad: ['broad', 1.0, 1.12, .8], birch: ['birch', 1.25, 1.35, .85], poplar: ['poplar', 1.25, 1.32, .95], pine: ['pine', .85, .95, .8], willow: ['willow', 1.0, 1.1, .75], spruce: ['pine', .72, .92, .86], plane: ['broad', 1.15, 1.25, .8], silver: ['pine', 1.15, 1.45, 1.75], thuja: ['pine', .9, 1.2, .7], plum: ['broad', 1.15, .42, .5], golden: ['broad', 1.2, 1.2, .72], cedar: ['pine', .55, .72, .7], juniper: ['pine', 1.05, 1.15, 1.15], bush: ['poplar', 1.05, 1.2, .8] };
function limb(a, b, r0, r1, seg = 7) { const d = b.clone().sub(a), g = new T.CylinderGeometry(r1, r0, d.length(), seg, 1, true).translate(0, d.length() / 2, 0); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, u.getY(i) * d.length() / 2); return g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())).translate(a.x, a.y, a.z); }
function forked(sp, r, near) {
  const V = (x, y, z) => new T.Vector3(x, y, z), R = sp.trunk, low = sp.fork === 3 ? 2.4 : 3.6, F = V((r() - .5) * .25, low, (r() - .5) * .25);
  const g = [limb(V(0, -.1, 0), V(0, .35, 0), R * 1.45, R * 1.12), limb(V(0, .35, 0), F, R * 1.12, R * .92)], turn = r() * 6.283;
  for (let i = 0; i < sp.fork; i++) {
    const an = turn + i * 6.283 / sp.fork + (r() - .5) * .8, out = sp.rx * (.3 + r() * .25), top = sp.h * (.76 + r() * .14);
    const K = V(F.x + Math.cos(an) * out, low + (top - low) * (.35 + r() * .15), F.z + Math.sin(an) * out), E = V(F.x + Math.cos(an + (r() - .5) * .9) * out * 1.25, top, F.z + Math.sin(an + (r() - .5) * .9) * out * 1.25);
    g.push(limb(F, K, R * .68, R * .46), limb(K, E, R * .46, R * .2));
    for (let k = 0; k < (near ? 5 : 2); k++) { const a = (k % 2 ? K.clone().lerp(E, .25 + r() * .7) : F.clone().lerp(K, .45 + r() * .55)), b = an + (r() - .5) * 2.8, l = sp.rx * (.3 + r() * .35), e = a.clone().add(V(Math.cos(b) * l, l * (.25 + r() * .7), Math.sin(b) * l));
      g.push(limb(a, e, R * .24, R * .09, near ? 5 : 3));
      if (near) for (let j = 0; j < 3; j++) { const q = a.clone().lerp(e, .3 + r() * .7), c = b + (r() - .5) * 2.6, d = l * (.3 + r() * .4); g.push(limb(q, q.clone().add(V(Math.cos(c) * d, d * (.4 + r() * .8), Math.sin(c) * d)), R * .08, R * .02, 3)); } }
  }
  return mergeGeometries(g);
}
function trunk(sp, r, near) {
  if (sp.fork) return forked(sp, r, near);
  if (sp.hang) return weeping(sp, near);
  const top = new T.Vector3((r() - .5) * .5, sp.h * .82, (r() - .5) * .5), mid = new T.Vector3((r() - .5) * .3, sp.h * .3, (r() - .5) * .3), g = [limb(new T.Vector3(0, -.1, 0), new T.Vector3(0, .35, 0), sp.trunk * 1.45, sp.trunk * 1.1), limb(new T.Vector3(0, .3, 0), mid, sp.trunk * 1.1, sp.trunk * .8), limb(mid, top, sp.trunk * .8, sp.trunk * .2)];
  if (near > 1) { // bare in winter: boughs that bend upwards and fork into twigs
    const m = Math.round(near / 4), _ = 0; for (let i = 0; i < m; i++) { const t = .02 + i / m * .92, a = mid.clone().lerp(top, t), an = i * 2.4 + r(), l = Math.max(.5, sp.rx * 1.25 * Math.sqrt(Math.max(.05, 1 - (t * 1.5 - .45) ** 2 * .9)) * (.75 + r() * .4)), up = sp.rx < 2 ? 1.5 : .45 + t * .8, e = a.clone().add(new T.Vector3(Math.cos(an) * l * .6, l * up * .4, Math.sin(an) * l * .6)), f = e.clone().add(new T.Vector3(Math.cos(an) * l * .4, l * up * .6, Math.sin(an) * l * .4)), w = sp.trunk * .5 * (1 - t * .6); g.push(limb(a, e, w, w * .55, 5), limb(e, f, w * .55, .012, 4));
      for (let k = 0; k < (near > 30 ? 5 : 2); k++) { const q = e.clone().lerp(k % 2 ? f : a, r() * .8), b = an + (r() - .5) * 2.4, d = l * (.25 + r() * .3); g.push(limb(q, q.clone().add(new T.Vector3(Math.cos(b) * d, d * (sp.weep ? -.9 : .8), Math.sin(b) * d)), w * .28, .008, 3)); } }
  } else if (near) for (let i = 0; i < 9; i++) { const t = r() * .75, a = mid.clone().lerp(top, t), an = r() * 6.28, l = sp.rx * (.5 + r() * .45) * (sp.arm || 1) /* (a wide crown's boughs stay inside its leaves) */; g.push(limb(a, a.clone().add(new T.Vector3(Math.cos(an) * l, l * (sp.rx < 2 ? 1.6 : .75), Math.sin(an) * l)), sp.trunk * .42 * (1 - t * .5), .02, 5)); if (sp.late) { const e = a.clone().add(new T.Vector3(Math.cos(an) * l, l * (sp.rx < 2 ? 1.6 : .75), Math.sin(an) * l)); for (let j = 0; j < 8; j++) { const q = a.clone().lerp(e, .3 + r() * .7), c = an + (r() - .5) * 3, d = l * (.25 + r() * .35); g.push(limb(q, q.clone().add(new T.Vector3(Math.cos(c) * d, d * (.3 + r() * 1.1), Math.sin(c) * d)), sp.trunk * .09, .006, 3)); } } }
  return mergeGeometries(g);
}
// A bank trunk drawn through the points read on its panorama: foot, bend, fork, top; the stems of one foot share a massive base. Twigs at the tips and along the upper wood are the bare crown.
function shaped(sh, y) {
  const r = rng(sh.n.split('').reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0), V = q => new T.Vector3(sh.x + q[0], y + q[1], sh.z + q[2]), g = [];
  const twig = (a, l, w) => { const an = r() * 6.283, e = a.clone().add(new T.Vector3(Math.cos(an) * l * .7, l * (.25 + r() * .7), Math.sin(an) * l * .7)); g.push(limb(a, e, w, .012, 4)); const m = a.clone().lerp(e, .35 + r() * .4), b = an + (r() - .5) * 2.6; g.push(limb(m, m.clone().add(new T.Vector3(Math.cos(b) * l * .4, l * (.1 + r() * .5), Math.sin(b) * l * .4)), w * .6, .008, 3)); for (const f of [.55, .95]) { const m2 = a.clone().lerp(e, f), c = an + (r() - .5) * 3.4; g.push(limb(m2, m2.clone().add(new T.Vector3(Math.cos(c) * l * .28, l * (.08 + r() * .35), Math.sin(c) * l * .28)), .011, .005, 3)); } };
  for (const p of sh.paths) {
    const q = p.p, n = q.length;
    g.push(limb(V([q[0][0], q[0][1] - .5, q[0][2]]), V(q[0]), q[0][3] * .66, q[0][3] * .55, 9));
    for (let i = 1; i < n; i++) g.push(limb(V(q[i - 1]).lerp(V(q[i]), -.04), V(q[i]).lerp(V(q[i - 1]), -.04), q[i - 1][3] / 2, q[i][3] / 2, p.base || q[i][3] > .3 ? 9 : 5));
    if (p.base) continue;
    for (let i = 1; i < n; i++) if (i > n / 2) for (let k = 0; k < 7; k++) twig(V(q[i - 1]).lerp(V(q[i]), r()), .7 + r() * 1.1, Math.min(.05, q[i][3] * .3));
    for (let k = 0; k < 11; k++) twig(V(q[n - 1]), .8 + r() * 1.2, Math.min(.05, q[n - 1][3] * .4));
  }
  return mergeGeometries(g);
}
// a bare thicket as photographed (the Danube bank, December): stems from many feet over its width, leaning and crossing every way, a tangle of dead growth down to the ground,
// twigs, and here and there a dry leaf still hanging
function whips(sh, y, dry) {
  const r = rng(Math.round(sh.x * 97 + sh.z * 31) >>> 0 || 1), F = new T.Vector3(sh.x, y - .1, sh.z), g = [], tall = sh.h >= 4.5;
  const V3 = (dx, dy, dz) => new T.Vector3(dx, dy, dz), at = R => { const a = r() * 6.283, d = Math.sqrt(r()) * R; return F.clone().add(V3(Math.cos(a) * d, 0, Math.sin(a) * d)); };
  const jog = (q, v, up, side) => q.clone().add(V3((r() - .5) * side, v * up, (r() - .5) * side));
  const leaf = q => { const a = r() * 6.283, l = .035 + r() * .03, u = [Math.cos(a) * l, (r() - .5) * l, Math.sin(a) * l], v = [(r() - .5) * l * .5, -l * 1.1, (r() - .5) * l * .5]; dry.push(q.x - u[0], q.y - u[1], q.z - u[2], q.x + v[0], q.y + v[1], q.z + v[2], q.x + u[0], q.y + u[1], q.z + u[2]); };
  // a twig rises in two bends from where it leaves the stem
  const twig = (q, l, w) => { const a = r() * 6.283, o = l * (.15 + r() * .35), B = q.clone().add(V3(Math.cos(a) * o, l * (.2 + r() * .45), Math.sin(a) * o)), C = jog(B, l, .15 + r() * .3, l * .5); g.push(limb(q, B, w, w * .6, 3), limb(B, C, w * .6, .0025, 3)); if (r() < .28) leaf(C); if (r() < .15) leaf(B); };
  const n = Math.round((tall ? 20 : 20 + sh.w * 11) * (sh.dens ?? 1));
  for (let i = 0; i < n; i++) { const A = at(sh.w * .44), top = sh.h * (.35 + r() * .65), side = sh.w * .22 + sh.h * .08, M = jog(A, top, .34, side), N = jog(M, top, .33, side), E = jog(N, top, .33, side * 1.3), w = .006 + r() * (tall ? .03 : .011);
    g.push(limb(A, M, w, w * .8, 3), limb(M, N, w * .8, w * .5, 3), limb(N, E, w * .5, .003, 3));
    for (let k = 0; k < 10; k++) { const t = .15 + r() * .85, q = t < .34 ? A.clone().lerp(M, t * 3) : t < .67 ? M.clone().lerp(N, (t - .34) * 3) : N.clone().lerp(E, (t - .67) * 3); twig(q, .14 + r() * Math.min(.55, sh.h * .18), w * .3 + .0025); } }
  // the dead growth at the foot: bent stalks and fallen brush
  for (let i = 0, m = Math.round(30 + sh.w * 22); i < m; i++) { const A = at(sh.w * .58), a = r() * 6.283, l = .12 + r() * .3, B = A.clone().add(V3(Math.cos(a) * l, .12 + r() * Math.min(.6, sh.h * .28), Math.sin(a) * l)), C = jog(B, .3, r() - .4, .45); g.push(limb(A, B, .005 + r() * .005, .004, 3), limb(B, C, .004, .002, 3)); if (r() < .5) leaf(B); }
  // single tall stems over the clump, where the stretch has them (tools/part-brush.py)
  if (sh.tall > sh.h + .8) for (let i = 0; i < 2; i++) { const A = at(sh.w * .4), top = sh.tall * (.8 + r() * .2), M = jog(A, top, .5, sh.w * .4), E = jog(M, top, .5, sh.w * .5); g.push(limb(A, M, .028, .018, 3), limb(M, E, .018, .004, 3)); for (let k = 0; k < 8; k++) twig((k < 4 ? A : M).clone().lerp(k < 4 ? M : E, .2 + r() * .8), .25 + r() * .4, .007); }
  const m = mergeGeometries(g), t = sh.tint || [1, 1, 1], c = new Float32Array(m.attributes.position.count * 3); for (let i = 0; i < c.length; i++) c[i] = t[i % 3]; m.setAttribute('color', new T.BufferAttribute(c, 3));
  return m;
}
const Q = new URLSearchParams(location.search), CROWN = +(Q.get('crown') || 1.5), TALL = +(Q.get('tall') || 1), BUSHY = +(Q.get('bushy') || 1.2); // sizes tried against the photos with tests/photo.mjs
export function createNature(scene) {
  const r = rng(42), T_ = { broad: [], birch: [], poplar: [], pine: [], spruce: [], thuja: [], plum: [], golden: [], willow: [], plane: [], silver: [], juniper: [], bush: [], fork1: [], fork2: [], cedar: [], willow2: [], bankd: [], bankp: [], chestnut: [], sapling: [] }, grid = new Map(), key = (x, z) => ((x / 4) | 0) + ',' + ((z / 4) | 0);
  let cur = 0; // what is being planted: 1 a measured tree, 0 anything else (tests and the duplicate rule below read it)
  const near = (x, z, d, only) => { for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) for (const t of grid.get(((x / 4 | 0) + i) + ',' + ((z / 4 | 0) + j)) || []) if (Math.hypot(t[0] - x, t[1] - z) < d && (only === undefined || t[2] === only)) return true; return false; };
  const put = (k, x, z, s, r = rng((Math.round(x * 10) * 73856093 ^ Math.round(z * 10) * 19349663) >>> 0 || 1)) => { s ??= .8 + r() * .45; /* a plant's own dice, thrown by its spot: planting one street must not change the trees of the others */ const R = SPEC[k].h ? SPEC[k].trunk * s + .15 : SPEC[k].rx * s * .9, e = onSteps(x, z, R); if (e) { if (!SPEC[k].h) return; const v = (x - e.x) * e.nx + (z - e.z) * e.nz, m = 3.9 + R - v; x += e.nx * m; z += e.nz * m; } /* photo positions are good to a metre or two: a tree that lands on the steps stands just in front of them */ if (track(x, z) < 1.62 + (SPEC[k].h ? SPEC[k].trunk * s : SPEC[k].rx * s * .9)) return; placed.push([SPEC[k].h ? 'tree' : 'bush', x, z, SPEC[k].h ? SPEC[k].trunk * s : SPEC[k].rx * s * .9]); T_[k].push({ x, z, y: bankY(x, z, height(x, z)), s, r: r() * 6.28, c: .82 + r() * .36, w: r() }); const g = key(x, z); if (!grid.has(g)) grid.set(g, []); grid.get(g).push([x, z, cur]); if (SPEC[k].h) addObstacle(x, z, SPEC[k].trunk * s * 1.3, 'tree'); };
  // a shrub stays clear of pavements, roads and parked cars: moved back a little and made narrower, never lower; left out where there is no room
  const cars = new Map(); for (const q of placed) if (q[0] === 'car') { const k = (q[1] >> 3) + ',' + (q[2] >> 3); if (!cars.has(k)) cars.set(k, []); cars.get(k).push(q); }
  const free = (x, z) => { let d = Math.min(path(x, z), dirt(x, z), road(x, z), parking(x, z), bld(x, z), track(x, z) - 1.6); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const [, a, b, h, L, W] of cars.get(((x >> 3) + i) + ',' + ((z >> 3) + j)) || []) { const e = x - a, f = z - b, u = Math.max(0, Math.abs(e * Math.sin(h) + f * Math.cos(h)) - L / 2), v = Math.max(0, Math.abs(e * Math.cos(h) - f * Math.sin(h)) - W / 2); d = Math.min(d, Math.hypot(u, v)); } return d; };
  const shrub = (x, z, s) => { if (CLEAR.some(o => Math.hypot(x - o[0], z - o[1]) < o[2]) || LOWCLEAR.some(o => Math.hypot(x - o[0], z - o[1]) < o[2])) return; if (x > 2 && x < 25 && z > -136 && z < -93) return; /* the garden between the gyms has only grasses (fitness.js) */ let d = free(x, z); for (let k = 0; k < 5 && d < s * .9 - .1; k++) { const e = .3, gx = free(x + e, z) - free(x - e, z), gz = free(x, z + e) - free(x, z - e), l = Math.hypot(gx, gz); if (l < .05) break; const X = x + gx / l * .25, Z = z + gz / l * .25, n = free(X, Z); if (n <= d) break; x = X; z = Z; d = n; } const w = Math.min(s, (d + .1) / .9); if (w < .47) return; put('bush', x, z, w); T_.bush.at(-1).h = s; return [x, z]; };
  const pick = (x, z) => { const q = r(), p = Math.sin(x * .011) + Math.cos(z * .013); return p > 1.4 && q < .3 ? 'poplar' : q < .66 ? 'broad' : q < .78 ? 'birch' : q < .9 ? 'pine' : q < .97 ? 'willow' : 'poplar'; };
  const calm = (k, x, z) => (k === 'pine' || k === 'willow') && Math.min(path(x, z), road(x, z), dirt(x, z)) < (k === 'pine' ? 3.7 : 5.5) ? 'birch' : k;   // no low branches over paths
  const ok = (x, z) => road(x, z) > .35 && path(x, z) > .3 && bld(x, z) > 1.8 && parking(x, z) > .2;
  // a measured tree may stand among the parking bays, on its own patch, as long as no car is there
  const amid = (x, z) => { if (!(road(x, z) > .35 && path(x, z) > .3 && bld(x, z) > 1.8)) return false; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const [, a, b, h, L, W] of cars.get(((x >> 3) + i) + ',' + ((z >> 3) + j)) || []) { const e = x - a, f = z - b; if (Math.abs(e * Math.sin(h) + f * Math.cos(h)) < L / 2 + .45 && Math.abs(e * Math.cos(h) - f * Math.sin(h)) < W / 2 + .35) return false; } return true; };
  for (const [k, x, z, s, fit, dye, col] of PLANTS) if (road(x, z) > 0 && bld(x, z) > .8) { if (SPEC[k].h) { let X = x, Z = z; for (let i = 0; i < 6 && path(X, Z) < .25; i++) { const gx = path(X + .3, Z) - path(X - .3, Z), gz = path(X, Z + .3) - path(X, Z - .3), l = Math.hypot(gx, gz) || 1; X += gx / l * .25; Z += gz / l * .25; } const n = T_[k].length; put(k, X, Z, s); if (T_[k].length > n) { if (fit) T_[k].at(-1).fit = fit; if (dye) T_[k].at(-1).dye = dye; Object.assign(T_[k].at(-1), { own: 1, col: col || undefined }); } } else { const n = T_.bush.length; shrub(x, z, s); if (T_.bush.length > n) Object.assign(T_.bush.at(-1), { own: 1, col: col || undefined }); } } // col: the autumn colour a street file read off its photos (BANK below); own: placed by hand, never cleared by `nodice`
  for (const [h, ...f] of HEDGES) { const p = pts(f); for (let i = 1; i < p.length; i++) { const L = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); for (let t = 0; t < L; t += .8) { const x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t / L, z = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t / L; if (road(x, z) > .4 && path(x, z) > .3 && bld(x, z) > .5) { const q = !CLEAR.some(o => Math.hypot(x - o[0], z - o[1]) < o[2]) && shrub(x, z, h * .8 + r() * .15); if (q) addObstacle(...q, .4, 'hedge'); } } } }
  // OpenStreetMap trees and tree rows only outside the estate: inside it every tree is measured on the photos (tools/plant.py, crowns.py), and a broadleaf every 7 m along a mapped row
  // stood beside the measured ones as a second, rule-made row (the service road north of Lopormalom utca: a wall of leaves where the photos see trunks and open ground)
  const osm = (x, z) => !(x > -558 && x < 518 && z > -468 && z < 388);
  for (const [x, z] of map.trees) if (osm(x, z) && ok(x, z) && !near(x, z, 3.5)) put('broad', x, z);
  for (const f of map.rows) { const p = pts(f); for (let i = 1; i < p.length; i++) { const L = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); for (let t = 0; t < L; t += 7) { const x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t / L, z = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t / L; if (osm(x, z) && ok(x, z) && !near(x, z, 4)) put('broad', x, z); } } }
  for (let a = -.2; a < 2.6; a += .2) { const x = -400 + Math.cos(a - .9) * 9.5, z = -82 - Math.abs(Math.sin(a - .9)) * 0 + Math.sin(a - .9) * 9.5; if (ok(x, z)) { const s = Math.min(1.1 + r() * .4, (free(x, z) + .15) / 1.71); if (s > .35) put('juniper', x, z, s); } }
  for (const [k, x, z, s] of [['pine', -386, -97, .8], ['pine', -391, -100, .9], ['poplar', -384, -104, 1.05], ['willow', -388, -45, .95]]) if (ok(x, z)) put(k, x, z, s);
  // Street trees are pruned to the road clearance (4.5 m; the photos show the crowns high over the lanes): a fitted crown that reaches over a carriageway gets its lower edge lifted until
  // its surface stays 3.6 m over every point of the lane, the top unchanged (tests/physical.mjs: 'lomb alacsonyan az uttest folott'; crowns measured by hand in a street file stay as they are)
  function pruned(x, z, [R, H, B]) { let need = B; for (let u = -.9; u <= .9; u += .3) for (let v = -.9; v <= .9; v += .3) { const q = Math.hypot(u, v); if (q > .9 || road(x + u * R, z + v * R) >= -.3) continue; const c = Math.sqrt(1 - q * q); need = Math.max(need, (7.2 - H * (1 - c)) / (1 + c)); } if (need <= B) return [R, H, B]; if (need <= H - 1.5) return [R, H, need]; const r = R * .85; return r < .4 ? [R, H, H - 1.5] : pruned(x, z, [r, H, B]); };   // a crown too short to clear the lane is drawn narrower instead
  // Measured trees (tools/plant.py): place and size are real; the kind (5th value) was read off photos, without it the tree is an ordinary broadleaf.
  for (const [i, [x0, z0, h, , kind, fit0]] of TREES.entries()) { const know = h > 0 && KNOWN.find(q => Math.hypot(q[0] - x0, q[1] - z0) < .6), [x, z] = know?.[5] || [x0, z0], fit = know?.[3] || fit0;
    if (h < 0) { if (!NOSHRUB.some(o => Math.hypot(x - o[0], z - o[1]) < o[2]) && road(x, z) > -1.6 && path(x, z) > -.9 && parking(x, z) > -1.6 && dirt(x, z) > -.4 && play(x, z) > -.5 && bld(x, z) > .3 && !(mobile && r() < .4)) { const n = T_.bush.length; shrub(x, z, -h * .62 + r() * .15); if (T_.bush.length > n) T_.bush.at(-1).src = -2 - i; } continue; }
    if (CLEAR.some(o => Math.hypot(x - o[0], z - o[1]) < o[2])) { treeFate.push(['clear', x, z, i]); continue; } if (mobile && r() < .25) continue;
    // positions are good to a metre or two: a trunk that lands on a road, path or wall goes to the nearest free place within 3 m
    let X = x, Z = z; if (!amid(x, z)) { let hit = false; for (let d = .25; d <= 3 && !hit; d += .25) for (let a = 0; a < 6.28 && !hit; a += .3) if (amid(x + Math.cos(a) * d, z + Math.sin(a) * d)) { X = x + Math.cos(a) * d; Z = z + Math.sin(a) * d; hit = true; } if (!hit) { treeFate.push(['no room', x, z, i]); continue; } treeFate.push(['moved', x, z, i, Math.hypot(X - x, Z - z), X, Z]); }
    // two measured trees this close are one tree seen twice; a measured shrub or a hand plant beside a measured tree does not take its place: with them all kept, every
    // agreement score went up (docs/naplo.md 52.)
    if (near(X, Z, h > 8 ? 3.2 : 2.6, 1)) { treeFate.push(['near plant', X, Z, i]); continue; }
    const K = know?.[2] || KINDS[kind || 0], n = T_[K].length; cur = 1; put(K, X, Z, Math.min(1.7, Math.max(.42, h / SPEC[K].h))); cur = 0;
    if (T_[K].length > n) { const t = T_[K].at(-1); t.src = i; if (fit) t.fit = know?.[3] ? fit : pruned(X, Z, fit); if (know?.[3]) t.hand = 1; if (know?.[4]) t.dye = know[4]; }
  }
  // The canopy map ends at the edge of the estate; beyond it woods are filled loosely
  for (let gz = OZ + 10; gz < OZ + 1270; gz += 7) for (let gx = OX + 10; gx < OX + 1270; gx += 7) { // the old 1280 m square: the same dice as before the field grew
    const x = gx + r() * 7, z = gz + r() * 7, w = wood(x, z) < 0; if (x > -558 && x < 518 && z > -468 && z < 388) continue;
    if (isGrassOld(x, z, .9) && bld(x, z) > 3.4 && !near(x, z, w ? 3.5 : 6) && r() < (w ? .85 : .4)) { const k = w && r() < .4 ? 'poplar' : calm(pick(x, z), x, z), n = T_[k].length; put(k, x, z); if (T_[k].length > n && x > BOUNDS.x1 && !w) T_[k].at(-1).loose = 1; } // loose: east of the estate, on open ground, seen from the Romai part
  }
  for (let i = 0; i < (mobile ? 1500 : 4200); i++) { const x = BOUNDS.x0 + r() * (BOUNDS.x1 - BOUNDS.x0), z = BOUNDS.z0 + r() * (BOUNDS.z1 - BOUNDS.z0), b = bld(x, z); if (!(x > -558 && x < 518 && z > -468 && z < 388) && isGrassOld(x, z, .9) && b > 1.1 && ((b < 3 && r() < .5) || wood(x, z) < 0 || r() < .02) && !(x < -485 && z < 250)) put(b > 2.6 && r() < .22 ? 'juniper' : 'bush', x, z, .6 + r() * .9); }
  // The Romai part (docs/naplo.md 61): nothing placed by rule stays there; what stands is what was marked on the panoramas. Height and crown follow the trunk's width: not measured.
  // (and what the dice put where one of the part's streets now runs goes too)
  // East of the estate a tree the dice put on open ground has no source and is seen from the bank: taken out (mapped woodland stays). Nothing by rule on the stream's banks either.
  const inPart = t => t.loose || t.x > 520 && t.x < 650 && t.z > 385 && t.z < 480 && t.src === undefined || PART.clear.some(p => polySD(p, t.x, t.z) < 0) || isGrassOld(t.x, t.z, .6) && !isGrass(t.x, t.z, .6);
  const TURNS = all('turns'), NODICE = all('nodice'), diced = t => !t.own && t.src === undefined && NODICE.some(([x0, z0, x1, z1]) => t.x > x0 && t.x < x1 && t.z > z0 && t.z < z1); // nodice: [x0, z0, x1, z1] boxes of a street read on the photos: nothing the dice or the map's tree rows put there stays
  // nor a bush of the dice between the walk and the water (tests/part.mjs): the bank's bushes are the ones read on the photographs
  const atZ = (P, z) => { let i = 1; const Q = P.filter((q, j) => !j || q[1] > P[j - 1][1]); while (i < Q.length - 1 && z > Q[i][1]) i++; return Q[i - 1][0] + (Q[i][0] - Q[i - 1][0]) * Math.max(0, Math.min(1, (z - Q[i - 1][1]) / (Q[i][1] - Q[i - 1][1] || 1))); };
  T_.bush = T_.bush.filter(t => !(t.x > 600 && t.z > -750 && t.z < 411 && t.src === undefined && !t.own && t.x > atZ(PART.prom, t.z) && t.x < atZ(PART.shore, t.z) + 2) || void unplace(t.x, t.z));
  for (const k in T_) T_[k] = T_[k].filter(t => !(inPart(t) || diced(t)) || void unplace(t.x, t.z));
  const plant = (k, x, z, s) => { const wk = (x, z) => Math.min(path(x, z), road(x, z)), need = SPEC[k].h ? SPEC[k].trunk * s + .3 : SPEC[k].rx * s + .1; for (let i = 0; i < 14 && wk(x, z) < need; i++) { const gx = wk(x + .3, z) - wk(x - .3, z), gz = wk(x, z + .3) - wk(x, z - .3), l = Math.hypot(gx, gz) || 1; x += gx / l * .25; z += gz / l * .25; } if (wk(x, z) >= need - .15 && bld(x, z) > .5) put(k, x, z, s); };
  cur = 1;
  // Trunk at breast height: .84 of the width marked at the foot (30 trunks read on crops at 1.3 m against their marks; median .41 m). t.dbh gives the drawn trunk that width.
  const colour = (n, x, z) => { if (n) n.col = COL[`${x.toFixed(1)}:${z.toFixed(1)}`]; }, bare = [], dry = [];
  for (const q of PT.things) { const w = Math.min(1.1, q.w || .4), split = q.k === 't' && q.h && !q.white && !q.lean && q.ls === undefined && (q.w || 0) > .5, k = split ? (Math.abs(Math.round(q.x * 7 + q.z * 13)) % 2 ? 'fork1' : 'fork2') : { t: 'broad', p: 'birch', v: 'willow', td: 'cedar', vh: 'willow2', tl: 'poplar' }[q.k];
    if (k) { const n = T_[k].length; (q.h ? put : plant)(k, q.x, q.z, k === 'broad' || split ? Math.max(.75, Math.min(1.55, .75 + .7 * w)) : k === 'birch' ? 1.45 : 1); if (T_[k].length > n) colour(T_[k].at(-1), q.x, q.z); if (T_[k].length > n) Object.assign(T_[k].at(-1), { fall: k === 'willow2' ? [.21, .115, .022] /* brown-yellow as photographed */ : undefined, sh: q.sh && SHAPES.find(t => t.n === q.sh), white: !!q.white, lean: (q.lean || 0) * Math.PI / 180, south: (q.ls || 0) * Math.PI / 180, tall: q.h, wide: q.r }); if (T_[k].length > n && q.w) T_[k].at(-1).dbh = .84 * Math.min(1.3, q.w); const last = T_[k].length > n && T_[k].at(-1); const west = q.x > (q.z > 180 ? 600 : 640) && q.x < 712 && q.z > -45 && q.z < 405; if (last && (west || last.sh && last.sh.date >= '2026-11' || (k === 'broad' || k === 'willow2') && q.x > 680 && q.x < 780 && q.z > -232 && q.z < -130) /* photographed in November and December */) { last.fall = [.2, .105, .035]; T_[k === 'poplar' || k === 'birch' ? 'bankp' : 'bankd'].push(T_[k].pop()); } }
    else if (q.k === 'c') plant('thuja', q.x, q.z, 1.1); else if (q.k === 'tp') plant('poplar', q.x, q.z, .8); else if (q.k === 'tc') plant('spruce', q.x, q.z, 1.2); else if (q.k === 'bw') { const h = { x: q.x, z: q.z, w: 1.8, h: 1.5 }; bare.push(whips(h, bankY(q.x, q.z, height(q.x, q.z)), dry)); placed.push(['bush', q.x, q.z, .5]); } else if (q.k === 'bs') { const n = T_.bush.length; plant('bush', q.x, q.z, 1.5); if (T_.bush.length > n) colour(T_.bush.at(-1), q.x, q.z); } }
  for (const l of PT.lines) if (l.k === 'H') for (let i = 1; i < l.p.length; i++) { const a = l.p[i - 1], b = l.p[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 14) for (let s = 0; s < L; s += .8) { const n = T_.bush.length; plant('bush', a[0] + (b[0] - a[0]) * s / L, a[1] + (b[1] - a[1]) * s / L, 1.3); if (T_.bush.length > n) colour(T_.bush.at(-1), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } }
  for (const t of T_.bush) if (t.x > 640 && t.x < 712 && t.z > -45 && t.z < 405 && !t.fall && !t.own) t.fall = [.16, .09, .03]; // brown, as on the December panoramas
  for (let x = 545; x <= 600; x += 1.1) plant('thuja', x, 398.4 + (x - 545) * .02, 1.25); // the tall thuja hedge north of the stream path (panoramas 573,427 and 557,405)
  cur = 0;
  { const m = new T.MeshStandardMaterial({ map: photo.bark, color: '#a08c74', roughness: 1 }); m.defines = { ...m.defines, SNOW_BOUGH: '' };
    let pale; for (const k in T_) for (const t of T_[k]) if (t.sh) { const g = new T.Mesh(shaped(t.sh, bankY(t.sh.x, t.sh.z, height(t.sh.x, t.sh.z))), t.white ? pale ||= Object.assign(m.clone(), { color: new T.Color(1.7, 1.7, 1.62) }) : m); g.userData.plant = 1; g.userData.tree = 'shaped'; g.castShadow = g.receiveShadow = true; scene.add(g); } }
  { const m = new T.MeshStandardMaterial({ map: photo.bark, color: '#8f735c', roughness: 1, vertexColors: true }), g = [...bare];
    for (const q of SHRUBS) if (track(q.x, q.z) > 1.62 + q.w * .3) { if (q.k === 'bare') { g.push(whips(q, bankY(q.x, q.z, height(q.x, q.z)), dry)); placed.push(['bush', q.x, q.z, q.w * .3]); } else { const n = T_.bush.length; put('bush', q.x, q.z, q.w / (2 * SPEC.bush.rx) /* width as read */); if (T_.bush.length > n) Object.assign(T_.bush.at(-1), { h: q.h / (SPEC.bush.y + SPEC.bush.ry) / BUSHY, fall: q.k === 'yellow' ? [.26, .19, .025] : [.11, .13, .03] }); } }
    if (g.length) { const M = new T.Mesh(mergeGeometries(g), m); M.userData.plant = 1; M.userData.tree = 'shrubs'; M.castShadow = true; scene.add(M); } if (dry.length) { const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(dry, 3)); G.computeVertexNormals(); const M = new T.Mesh(G, new T.MeshStandardMaterial({ color: '#7d5432', roughness: 1, side: T.DoubleSide })); M.userData.plant = 1; M.userData.tree = 'shrubs'; scene.add(M); } }
  const THIN = 'if(fract(sin(float(gl_VertexID/4)*12.9898+ph)*43758.5453)<uThin) transformed=vec3(0.);';   // drops whole sprigs: a sparser crown without another geometry
  const shaderSway = m => { const u = m.userData.season = { uThin: { value: 0 }, uGrey: { value: 0 } }; m.onBeforeCompile = s => { s.uniforms.wind = wind; Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float wind,uThin;').replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat ph=instanceMatrix[3].x*.3+instanceMatrix[3].z*.2; float sw=position.y*.006; transformed.x+=sin(wind*1.1+ph)*sw+sin(wind*3.7+position.x*2.+position.y)*.025; transformed.z+=cos(wind*.9+ph)*sw+cos(wind*3.1+position.z*2.)*.02; ' + THIN + '\n#endif'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uGrey;').replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(sampledDiffuseColor.rgb,vec3(.3,.6,.1))*7.),uGrey);').replace('#include <alphatest_fragment>', '{ vec2 a=dFdx(vMapUv*512.),b=dFdy(vMapUv*512.); diffuseColor.a*=1.+max(0.,.25*log2(max(dot(a,a)*dot(b,b),1e-6)))*.32; vec3 fc=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))); diffuseColor.a*=smoothstep(.12,.34,abs(dot(fc,normalize(vViewPosition))))*smoothstep(.5,1.3,length(vViewPosition)); }\n#include <alphatest_fragment>').replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);').replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n#if NUM_DIR_LIGHTS>0\nreflectedLight.directDiffuse+=diffuseColor.rgb*directionalLights[0].color*pow(max(dot(-geometryViewDir,directionalLights[0].direction),0.),3.)*.22;\n#endif'); }; return m; };
  const shade = m => { const d = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }), u = m.userData.season; d.onBeforeCompile = s => { s.uniforms.uThin = u.uThin; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uThin;').replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat ph=instanceMatrix[3].x*.3+instanceMatrix[3].z*.2; ' + THIN + '\n#endif'); }; return d; };
  for (const t of T_.bush) for (const q of boards) { const v = (t.x - q.x) * q.nx + (t.z - q.z) * q.nz, u = (t.x - q.x) * q.nz - (t.z - q.z) * q.nx; if (v > 0 && v < 8 && Math.abs(u) < q.w / 2 + .8) t.h = Math.min(t.h || t.s, .72); }   // the photos show these boards over the shrubs, so the shrubs are low there
  const sets = [], EVER = new Set(['pine', 'spruce', 'silver', 'thuja', 'juniper', 'cedar']); let sea = 1;
  for (const k in T_) {
    const sp = SPEC[k], list = T_[k]; if (!list.length) continue;
    const K_ = sp.as || k;
    const lm = shaderSway(new T.MeshStandardMaterial({ map: photo['leaf_' + LEAF[K_][0]], color: new T.Color(...LEAF[K_].slice(1)), alphaTest: .35, side: T.DoubleSide, roughness: 1, vertexColors: true, envMapIntensity: .9 })), bm = new T.MeshStandardMaterial({ map: k === 'birch' ? barkTex(true) : photo.bark, color: k === 'birch' ? '#fff' : k === 'plane' ? '#e9dfc8' : '#a08c74', roughness: 1 }); bm.defines = { ...bm.defines, SNOW_BOUGH: '' };   // thin boughs: snow along the whole upper half
    const mk = (g, m, n, sh) => { const M = new T.InstancedMesh(g, m, n); M.count = 0; M.userData.plant = 1; M.frustumCulled = false; M.castShadow = sh; M.receiveShadow = true; M.setColorAt(0, new T.Color(1, 1, 1)); scene.add(M); return M; };
    const nN = Math.min(list.length, mobile ? 60 : !sp.h ? 300 : 170);
    sets.push({ k: sp.as || k, lm, ever: EVER.has(k), sp, wide: !sp.h ? 1 : sp.cone || k === 'thuja' || k === 'poplar' ? 1.15 : CROWN, list, nN, bush: !sp.h, nL: mk(leaves(sp, rng(9), mobile ? .7 : 1), lm, nN, true), nT: sp.h ? mk(trunk(sp, rng(8), true), bm, nN, true) : null, fL: mk(leaves(sp, rng(9), !sp.h ? .35 : .25), lm, list.length, false), fT: sp.h ? mk(trunk(sp, rng(8), false), bm, list.length, false) : null });
    { const s = sets.at(-1); for (const m of [s.nL, s.fL, s.nT, s.fT]) if (m) m.userData.tree = !sp.h ? 'bush' : m === s.nT || m === s.fT ? 'trunk' : 'crown'; s.nL.customDepthMaterial = shade(lm); s.nL.userData.cheap = s.fL; if (s.nT) s.nT.userData.cheap = s.fT; } // what the mirrors draw instead
  }
  for (const s of sets) if (s.sp.h) for (const t of s.list) if (!t.hand && !t.tall) { const sx = t.s * s.wide, sy = t.s * TALL * (.92 + t.w * .2), f = t.fit || [s.sp.rx * sx, (s.sp.y + s.sp.ry) * sy, (s.sp.y - s.sp.ry) * sy], p = pruned(t.x, t.z, f); if (p[2] > f[2]) t.fit = p; }   // every tree, measured or filled in
  for (const s of sets) for (const t of s.list) planted.push([Object.keys(SPEC).find(k => SPEC[k] === s.sp), t.x, t.z, t.y, t.s * s.wide, (t.h ? t.h * BUSHY : t.s * TALL) * (.92 + t.w * .2), t.src ?? -1, t.fit || 0]) && t.hand && handFit.add(planted.length - 1);
  const NONE = new T.Matrix4().makeScale(0, 0, 0), DUSK = new T.Color(.62, .56, .5) /* the willow's dark stem */;
  const PALE = new T.Color(1.5, 1.5, 1.55), PLAIN = new T.Color(1, 1, 1), WHITE = new T.Color(8, 8, 7.4) /* white poplar */, EAST = new T.Quaternion(), AXIS = new T.Vector3(0, 0, 1), XAXIS = new T.Vector3(1, 0, 0); // the bank's trunks are grey in the photos, lighter than the estate's bark
  const o = new T.Object3D(), c = new T.Color(), last = new T.Vector2(1e9, 0); const D = mobile ? 38 : 72;
  // Seasons. Outside summer the leaf photo gives only light and shade, the colour is the instance's (linear RGB); evergreens never change.
  // spring: young, sparse, the bare boughs showing through, the plums in blossom; autumn: by species, the unnamed broadleaves mixed; winter: bare, shrubs thinned to brown
  const SPRING = { broad: [.25, .43, .06], birch: [.33, .48, .08], poplar: [.3, .42, .07], willow: [.4, .5, .08], golden: [.48, .52, .07], plane: [.3, .42, .07], plum: [.95, .5, .62], bush: [.22, .37, .05] };
  const FALL = { birch: [[.72, .46, .03]], poplar: [[.62, .42, .03]], willow: [[.38, .37, .05]], golden: [[.68, .38, .02]], plane: [[.45, .2, .03]], plum: [[.24, .035, .05]],
    broad: [[.66, .19, .012], [.42, .045, .015], [.68, .4, .025], [.48, .24, .02], [.27, .25, .03]], bush: [[.2, .21, .035], [.24, .22, .035], [.45, .24, .02], [.34, .045, .02], [.55, .37, .03]] };
  // the bank (east of the estate): yellow, ochre and brown as photographed; what was not read is plain yellow-brown, nothing red
  const BANK = { y: [.68, .44, .035], o: [.55, .29, .025], b: [.3, .16, .03], l: [.4, .35, .05], g: [.24, .27, .04], u: [.5, .31, .035], d: [.11, .15, .028] /* still dark green (street files) */ };
  const season = i => { sea = i; last.set(1e9, 0); for (const s of sets) { const u = s.lm.userData.season, own = s.ever || i === 1; u.uGrey.value = own ? 0 : 1; u.uThin.value = s.ever ? 0 : s.bush ? [.42, 0, .1, .68][i] : [s.k === 'plum' ? .2 : .66, 0, s.sp.late ? .84 : .18, 0][i]; if (own) s.lm.color.setRGB(...LEAF[s.k].slice(1)); else s.lm.color.setRGB(1, 1, 1);
    if (!s.sp.h || s.ever) continue; const twigs = i === 0 || i === 3; s.nL.visible = s.fL.visible = i !== 3; s.g0 ??= [s.nT.geometry, s.fT.geometry]; if (twigs) s.g1 ??= [trunk(s.sp, rng(8), 60), trunk(s.sp, rng(8), 28)]; const g = twigs ? s.g1 : s.g0; s.nT.geometry = g[0]; s.fT.geometry = g[1]; } };
  { // where the leaves fall: under the broadleaved crowns as they stand, and a little round the shrubs (1 m a texel, the ground's own frame)
    const [c, g] = canvas(1440, 1210); g.fillStyle = '#000'; g.fillRect(0, 0, 1440, 1210); g.globalCompositeOperation = 'lighter';
    for (const s of sets) if (!s.ever) for (const t of s.list) { const R = (t.x > 512 ? 1.5 : 1) * (s.bush ? s.sp.rx * t.s * 1.3 : (t.fit ? t.fit[0] : s.sp.rx * t.s * s.wide) * 1.35 + .5), x = t.x + 560, z = t.z + 780, q = g.createRadialGradient(x, z, 0, x, z, R); q.addColorStop(0, s.bush ? '#666' : '#ccc'); q.addColorStop(.6, s.bush ? '#444' : '#999'); q.addColorStop(1, '#000'); g.fillStyle = q; g.fillRect(x - R, z - R, 2 * R, 2 * R); }
    uLitter.value = new T.CanvasTexture(c); uLitter.value.flipY = false; uLitter.value.colorSpace = T.NoColorSpace; }
  return Object.assign((cam, dir) => { // choose detailed or cheap copies as the camera moves
    if (Math.hypot(cam.x - last.x, cam.z - last.y) < 6) return; last.set(cam.x, cam.z);
    for (const s of sets) {
      let a = 0, b = 0, by = 0; const far = t => Math.hypot(t.x - cam.x, t.z - cam.z); s.near ??= [...s.list]; const lim = s.bush ? (mobile ? 90 : 190) : 1e9;
      for (const t of s.near.sort((p, q) => far(p) - far(q))) { const d = far(t); if (d > lim) continue; const nr = d < (s.bush ? D * .6 : D) && a < s.nN; o.position.set(t.x + (t.sh ? t.sh.c[0] : 0), t.y, t.z + (t.sh ? t.sh.c[1] : 0)); o.rotation.set(0, t.r, 0); if (t.lean) o.quaternion.premultiply(EAST.setFromAxisAngle(AXIS, -t.lean)); if (t.south) o.quaternion.premultiply(EAST.setFromAxisAngle(XAXIS, t.south)); if (t.fit) o.scale.set(t.s, t.fit[1] / s.sp.h, t.s); else o.scale.set(t.s * s.wide, (t.h ? t.h * BUSHY : t.s * TALL) * (.92 + t.w * .2), t.s * s.wide); o.updateMatrix(); const i = nr ? a++ : b++, L = nr ? s.nL : s.fL, K = nr ? s.nT : s.fT, trunkAt = () => { if (!t.dbh) return K?.setMatrixAt(i, o.matrix); const x = o.scale.x, z = o.scale.z, f = Math.max(.45, Math.min(1.5, t.dbh / (2.1 * s.sp.trunk * x))); o.scale.x *= f; o.scale.z *= f; o.updateMatrix(); K.setMatrixAt(i, o.matrix); o.scale.x = x; o.scale.z = z; o.updateMatrix(); K.setColorAt(i, t.white ? WHITE : t.fall ? DUSK : PALE); }; trunkAt(); if (!t.dbh) K?.setColorAt(i, t.white ? WHITE : PLAIN);
        if (t.tall) { const v = t.tall / (s.sp.y + s.sp.ry); o.scale.y = v; o.updateMatrix(); if (K) { const x = o.scale.x, z = o.scale.z, f = t.dbh ? t.dbh / (2.1 * s.sp.trunk * x) : 1; o.scale.x *= f; o.scale.z *= f; o.updateMatrix(); K.setMatrixAt(i, o.matrix); o.scale.x = x; o.scale.z = z; o.updateMatrix(); } const R = (t.wide || s.sp.rx * t.s) / s.sp.rx; o.scale.set(R, v, R); o.updateMatrix(); }
        if (t.sh && K) K.setMatrixAt(i, NONE);
        if (t.fit) { const [R, H, B] = t.fit, v = (H - B) / 2 / s.sp.ry; o.scale.set(R / s.sp.rx, v, R / s.sp.rx); o.position.y = t.y + (H + B) / 2 - s.sp.y * v; o.updateMatrix(); }   // crown measured on the photos: radius, top, bottom
        if (sea === 1 || s.ever) { c.setRGB(t.c * (.92 + t.w * .22), t.c, t.c * .9); if (t.dye) { c.r *= t.dye[0]; c.g *= t.dye[1]; c.b *= t.dye[2]; } } else { const f = sea === 3 ? [.15, .095, .05] : sea === 0 ? SPRING[s.k] : t.fall ? t.fall : t.col || t.x > 510 || TURNS.some(([x0, z0, x1, z1]) => t.x > x0 && t.x < x1 && t.z > z0 && t.z < z1) ? BANK[t.col || 'u'] : FALL[s.k][(t.r * 7 | 0) % FALL[s.k].length], k = .8 + t.w * .4; c.setRGB(f[0] * k, f[1] * k, f[2] * k); } L.setMatrixAt(i, o.matrix); L.setColorAt(i, c); if (!nr && d < 150) by = b; }
      for (const m of [s.fL, s.fT]) if (m) m.userData.by = by; // nearest first, so the mirrors can stop early
      for (const [m, n] of [[s.nL, a], [s.nT, a], [s.fL, b], [s.fT, b]]) if (m) { m.count = n; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
    }
  }, { season });
}
export function createFluff(scene) { // "nyárfapihe": poplar seed drifting through the estate every May
  const n = mobile ? 350 : 1100, r = rng(12), R = 26, p = new Float32Array(n * 3).map(() => r() * R * 2), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3));
  const u = { cam: { value: new T.Vector3() }, tm: { value: 0 }, k: { value: 1 }, col: { value: new T.Color('#fff') } };
  const m = new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, vertexShader: `uniform vec3 cam; uniform float tm,k; varying float a; void main(){ vec3 q=position; q.x+=tm*.7+sin(tm*.6+position.y)*.8; q.z+=tm*.25+cos(tm*.5+position.x)*.8; q.y=mod(position.y-tm*.16+sin(tm*.8+position.x)*.3,12.)+cam.y-1.6; q.xz=cam.xz+mod(q.xz-cam.xz,${R * 2}.)-${R}.; vec4 v=viewMatrix*vec4(q,1.); gl_Position=projectionMatrix*v; float d=-v.z; a=smoothstep(.4,1.5,d)*(1.-smoothstep(14.,${R}.,d)); gl_PointSize=clamp(k*(.018+.012*fract(position.x*7.))/d,1.,14.); }`, fragmentShader: 'uniform vec3 col; varying float a; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(col,smoothstep(.5,.1,d)*a*.8);\n#include <colorspace_fragment>\n}' });
  const M = new T.Points(g, m); M.frustumCulled = false; scene.add(M); return (c, t, h, lum) => { u.cam.value.copy(c); u.tm.value = t; u.k.value = h; u.col.value.setScalar(lum); M.visible = lum > 0; };
}
