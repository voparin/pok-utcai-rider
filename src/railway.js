// The Esztergom railway: embankment, the concrete-block wall along Pók utca, two bridges, station platform, stairs, two foot tunnels.
// Lines, step counts and platform height: OpenStreetMap; heights and shapes: panoramas of 2025-26. Masts, wires, platform roof and lift are not measured, so they are missing (docs/hianyzik.md).
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { addObstacle, map, pts, rng, BOUNDS } from './geo.js';
import { box, tint } from './buildings.js';
import { canvas, tex } from './textures.js';
import { height, standalone } from './terrain.js';
import { bankY, BANKS, BLOCK, CREST, RAIL, TH, TUNNELS, TW, WALL } from './bank.js';
const plain = g => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); return g; }, mat = o => new T.MeshStandardMaterial({ roughness: .9, side: T.DoubleSide, ...o });
const STONE = '#a39c8c', CONC = '#a9a7a0', TEAL = '#2b7f74', GREY = '#9ba1a3', TURF = '#8b8c5c';
function add(scene, geos, extra = {}) { const m = new T.Mesh(mergeGeometries(geos.map(plain)), mat({ vertexColors: true, ...extra })); m.castShadow = m.receiveShadow = true; standalone(m); scene.add(m); return m; }
// a level frame along the track: x along, z across to the south, y absolute
function frame(scene, [ax, az], [bx, bz], geos) { const m = add(scene, geos); m.position.set(ax, 0, az); m.rotation.y = -Math.atan2(bz - az, bx - ax); return m; }
const rail = (x0, x1, y, z, h = 1.05) => { const L = x1 - x0, n = Math.max(1, Math.round(L / 2.2)), g = [.45, .75, 1].map(k => box(L, .05, .05, (x0 + x1) / 2, y + h * k, z)); for (let i = 0; i <= n; i++) g.push(box(.06, h, .06, x0 + L * i / n, y + h / 2, z)); return g.map(q => tint(q, GREY)); };
function quads() { const P = [], C = [], c = new T.Color(); return { P, C, q(a, b, d, e, col) { c.set(col); for (const p of [a, b, d, a, d, e]) { P.push(...p); C.push(c.r, c.g, c.b); } }, geo() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); return g; } }; }
function banks(scene) {
  const Q = quads(), W = [], U = []; const guard = (x, z, r = .55) => { if (x > BOUNDS.x0 - 5 && x < BOUNDS.x1 + 5 && z < BOUNDS.z1 + 5) addObstacle(x, z, r, 'wall'); };
  for (const [n, b] of BANKS.entries()) {
    const X = new Set([b.x0, b.x1]); for (let x = Math.ceil(b.x0 / 3) * 3; x < b.x1; x += 3) X.add(x); for (const c of b.cuts) X.add(c - .01), X.add(c + .01); const S = [...X].filter(x => x >= b.x0 && x <= b.x1).sort((p, q) => p - q);
    const row = x => { const e = 1e-3, [nz, nh] = b.nT(Math.min(b.x1 - e, Math.max(b.x0 + e, x))), [sz, sh] = b.sT(x), a = b.nC(x), d = b.sC(x), gy = (z, h) => height(x, z) + h - (h ? 0 : .15); return [[x, gy(nz, nh), nz], [x, CREST, a], [x, CREST, d], [x, gy(sz, sh), sz]]; };
    for (let i = 1; i < S.length; i++) { const p = row(S[i - 1]), q = row(S[i]), stone = n === 1 && S[i] < -434, g = TURF; if (S[i] - S[i - 1] < .05 && n === 0) continue; Q.q(p[0], q[0], q[1], p[1], stone ? STONE : g); Q.q(p[1], q[1], q[2], p[2], '#857d72'); Q.q(p[2], q[2], q[3], p[3], g); }
    for (const x of [b.x0, b.x1]) { const r = row(x), f = r.map(([X, , z]) => [X, height(X, z) - .3, z]); for (let k = 1; k < 4; k++) Q.q(f[k - 1], f[k], r[k], r[k - 1], CONC); }
    for (let x = b.x0 + .4; x < b.x1; x += .9) { const [a, h] = b.nT(x), [c, k] = b.sT(x); if (n || h !== BLOCK) guard(x, a + .5); if (k !== BLOCK) guard(x, c - .5); }
  }
  const q0 = Q.geo(), pos = q0.attributes.position, uv = new Float32Array(pos.count * 2); for (let i = 0; i < pos.count; i++) uv.set([pos.getX(i) / 7, (pos.getZ(i) + pos.getY(i) * .6) / 7], i * 2); q0.setAttribute('uv', new T.BufferAttribute(uv, 2));
  const [tc, tg] = canvas(256), rn = rng(5); tg.fillStyle = '#d8d8d2'; tg.fillRect(0, 0, 256, 256); for (let i = 0; i < 2600; i++) { const v = 150 + rn() * 105 | 0; tg.fillStyle = `rgba(${v},${v},${v - 20},.5)`; tg.fillRect(rn() * 256, rn() * 256, 1.5 + rn() * 2, 3 + rn() * 8); } const tt = tex(tc); tt.wrapS = tt.wrapT = T.RepeatWrapping;
  const m = new T.Mesh(q0, mat({ vertexColors: true, roughness: 1, map: tt })); m.castShadow = m.receiveShadow = true; standalone(m); scene.add(m);
  // the wall: courses of long grey concrete blocks
  const [c, g] = canvas(256); g.fillStyle = '#8a867c'; g.fillRect(0, 0, 256, 256); for (let j = 0; j < 8; j++) for (let i = -1; i < 3; i++) { const v = 150 + ((i * 7 + j * 13) % 5) * 5; g.fillStyle = `rgb(${v},${v - 5},${v - 16})`; g.fillRect(i * 112 + (j % 2) * 56 + 1, j * 32 + 1, 110, 29); } const t = tex(c); t.wrapS = t.wrapT = T.RepeatWrapping;
  const xs = [-404, -364.5, -359.5, -279, -274.8, -204, -130, -103, -71].flatMap((x, i, a) => i ? Array.from({ length: Math.ceil((x - a[i - 1]) / 4) }, (_, k, n = Math.ceil((x - a[i - 1]) / 4)) => a[i - 1] + (x - a[i - 1]) * (k + 1) / n) : [x]);
  for (let i = 1; i < xs.length; i++) { const v = x => { const z = WALL.z(x), y = height(x, z); return [x, z, y - .3, y + WALL.h(x)]; }, [a, az, a0, a1] = v(xs[i - 1]), [d, dz, d0, d1] = v(xs[i]), e = .35;
    for (const [p, uv] of [[[a, a0, az], [a / 4, a0]], [[d, d0, dz], [d / 4, d0]], [[d, d1, dz], [d / 4, d1]], [[a, a0, az], [a / 4, a0]], [[d, d1, dz], [d / 4, d1]], [[a, a1, az], [a / 4, a1]], [[a, a1, az], [0, 0]], [[d, d1, dz], [.1, 0]], [[d, d1, dz + e], [.1, .1]], [[a, a1, az], [0, 0]], [[d, d1, dz + e], [.1, .1]], [[a, a1, az + e], [0, .1]]]) { W.push(...p); U.push(uv[0], uv[1] / 1.6); } }
  const w = new T.BufferGeometry(); w.setAttribute('position', new T.Float32BufferAttribute(W, 3)); w.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); w.computeVertexNormals(); const wm = new T.Mesh(w, mat({ map: t })); wm.castShadow = wm.receiveShadow = true; standalone(wm); scene.add(wm);
}
function tracks(scene) { // ballast is the crest; sleepers and two rails on it
  const g = [], lines = [398696026, 398696027, 8022098, 60521646, 398696025, 333925643, 333925641, 333925642, 687182870, 1294615152, 376211712];
  for (const w of map.rail) if (lines.includes(w.id)) { const p = pts(w.p); for (let i = 1; i < p.length; i++) { let [a, b] = [p[i - 1], p[i]]; if (Math.max(a[0], b[0]) < -720) continue; const L = Math.hypot(b[0] - a[0], b[1] - a[1]), r = -Math.atan2(b[1] - a[1], b[0] - a[0]), at = q => q.rotateY(r).translate(a[0], 0, a[1]);
    for (const s of [-.76, .76]) g.push(tint(at(box(L, .16, .08, L / 2, RAIL - .08, s)), '#7c6f66')); for (let d = .4; d < L; d += 1.2) if (a[0] + (b[0] - a[0]) * d / L > -720) g.push(tint(at(box(.26, .14, 2.5, d, RAIL - .19, 0)), '#968f84')); } }
  add(scene, g);
}
const O = [-503.7, 278.5], E = [-443.4, 288.9], at = (u, v) => { const L = Math.hypot(E[0] - O[0], E[1] - O[1]), c = (E[0] - O[0]) / L, s = (E[1] - O[1]) / L; return [O[0] + u * c - v * s, O[1] + u * s + v * c]; };
function mainBridge(scene) { // 61 m over Szentendrei út and the suburban line; soffit 5.0 m, fascia to 5.6 m, handrail to 6.6 m above the road (0.85)
  const B = 5.85, L = 61.2, D = 13.1, g = [], c = (q, k) => g.push(tint(q, k));
  c(box(L, .25, D, L / 2, B + .45, D / 2), '#3f4845'); for (let u = 1; u < 52; u += 2.4) c(box(.3, .4, D - .4, u, B + .22, D / 2), '#39423f');
  for (const v of [0, D]) c(box(L, .6, .18, L / 2, B + .3, v), TEAL), g.push(...rail(0, L, B + .6, v, 1)); for (const v of [1.7, 5.8, 7.1, 11.2]) c(box(L, 1.75, .3, L / 2, B + .95, v), TEAL);
  // east abutment of rough stone with the arched foot passage; outline cut out with the hole
  const s = new T.Shape([[52.3, -.5], [61.2, -.5], [61.2, B], [52.3, B]].map(p => new T.Vector2(...p))), y0 = .8, u0 = 55.6, R = 1.85, sp = y0 + 1.35, hole = new T.Path(); hole.moveTo(u0 - R, y0 - .9); hole.lineTo(u0 + R, y0 - .9); hole.lineTo(u0 + R, sp); hole.absarc(u0, sp, R, 0, Math.PI); hole.lineTo(u0 - R, y0 - .9); s.holes.push(hole);
  { const [cv, x] = canvas(256), rn = rng(7); x.fillStyle = '#75705f'; x.fillRect(0, 0, 256, 256); for (let j = 0; j < 8; j++) for (let a = -(rn() * 40); a < 256;) { const w = 26 + rn() * 34, v = 150 + rn() * 50 | 0; x.fillStyle = `rgb(${v},${v - 8},${v - 26})`; x.fillRect(a + 1.5, j * 32 + 1.5, w - 3, 29); a += w; } const t = tex(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1 / 2.6, 1 / 2.6);
    const m = new T.Mesh(new T.ExtrudeGeometry(s, { depth: D - .6, bevelEnabled: false, curveSegments: 10 }).translate(0, 0, .3), mat({ map: t })); m.castShadow = m.receiveShadow = true; standalone(m); m.position.set(O[0], 0, O[1]); m.rotation.y = -Math.atan2(E[1] - O[1], E[0] - O[0]); scene.add(m);
    const pier = new T.Shape([[36.8, -.5], [38.3, -.5], [38.3, B], [36.8, B]].map(p => new T.Vector2(...p))), n = new T.Mesh(new T.ExtrudeGeometry(pier, { depth: D - .6, bevelEnabled: false }).translate(0, 0, .3), m.material); n.castShadow = n.receiveShadow = true; standalone(n); n.position.copy(m.position); n.rotation.copy(m.rotation); scene.add(n); }
  c(box(8.9, .9, .1, 56.75, B - .45, .25), '#6b5a4c'); // rust-brown beam end above the masonry
  const ring = new T.Shape(); ring.moveTo(u0 + R, -.2); ring.lineTo(u0 + R + .75, -.2); ring.lineTo(u0 + R + .75, sp); ring.absarc(u0, sp, R + .75, 0, Math.PI); ring.lineTo(u0 - R - .75, -.2); ring.lineTo(u0 - R, -.2); ring.lineTo(u0 - R, sp); ring.absarc(u0, sp, R, Math.PI, 0, true); for (const v of [.22, D - .37]) c(new T.ExtrudeGeometry(ring, { depth: .15, bevelEnabled: false, curveSegments: 12 }).translate(0, 0, v), '#b9b6ac');
  for (const [a, b, k] of [[22.4, 24, '#b5b2a9'], [-.6, .4, '#b5b2a9']]) c(box(b - a, B + .5, D - .5, (a + b) / 2, B / 2 - .25, D / 2), k);
  frame(scene, O, E, g);
  { const [cv, x] = canvas(64); x.fillStyle = '#e9e7e1'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#c0312a'; for (const k of [-64, 0, 64]) { x.beginPath(); x.moveTo(k, 64); x.lineTo(k + 32, 64); x.lineTo(k + 96, 0); x.lineTo(k + 64, 0); x.fill(); } const t = tex(cv); t.wrapS = T.RepeatWrapping; t.repeat.set(60, 1); const m = new T.Mesh(new T.PlaneGeometry(27.6, .3).rotateY(Math.PI).translate(38.2, B + .12, -.1), mat({ map: t })); standalone(m); m.position.set(O[0], 0, O[1]); m.rotation.y = -Math.atan2(E[1] - O[1], E[0] - O[0]); scene.add(m); }
  const wall = (u, v, r) => addObstacle(...at(u, v), r, 'wall'); for (let v = .4; v < D; v += .8) { for (const u of [37.55, 23.2, 0]) wall(u, v, .8); wall(53, v, .7); for (let u = 58.2; u < 61; u += 1) wall(u, v, .7); }
}
function eastBridge(scene) { // single-track truss bridge, 59 m
  const L = 59.1, B = 5.9, g = [], c = (q, k = TEAL) => g.push(tint(q, k)), n = 8, H = 5; c(box(L, .8, 5.6, L / 2, B + .4, 0), '#3a5f59');
  for (const v of [-2.7, 2.7]) { c(box(L, .8, .4, L / 2, B + .4, v)); const p = L / n; c(box(L - p, .4, .4, L / 2, B + .8 + H, v)); for (let i = 0; i < n; i++) for (const s of [0, 1]) { const l = Math.hypot(p / 2, H), q = box(l, .34, .34).rotateZ(s ? -Math.atan2(H, p / 2) : Math.atan2(H, p / 2)); c(q.translate(p * (i + .25 + s * .5), B + .8 + H / 2, v)); } }
  g.push(...rail(0, L, B + .8, -3.6)); c(box(L, .1, .9, L / 2, B + .75, -3.2), GREY); for (const [a, b] of [[-3.5, .3], [L - .3, L + 3.5]]) c(box(b - a, B + 1.4, 8, (a + b) / 2, B / 2 - .5, 0), CONC), g.push(...rail(a, b, B + .3, -4));
  frame(scene, [-67.2, 357.3], [-8.9, 366.9], g);
}
function station(scene) { // platform 0.55 m high (map), 33 steps up from the stop, 10 more to the platform, two tunnels
  const P = [[-517.3, 278.5], [-714.2, 244.7], [-713.6, 240.9], [-516.6, 274.4]], s = new T.Shape(P.map(p => new T.Vector2(p[0], -p[1]))), g = [tint(new T.ExtrudeGeometry(s, { depth: .75, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, CREST + .02, 0), CONC)]; add(scene, g);
  const y0 = height(-487.2, 264.8), W = 6.15, flight = (a, b, n, lo, hi, w) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), q = [], k = Math.hypot(L, hi - lo), an = Math.atan2(hi - lo, L); for (let i = 0; i < n; i++) q.push(tint(box(L / n + .04, .06, w, L * (i + .5) / n, lo + (hi - lo) * (i + 1) / n - .03, 0), CONC)); for (const v of [-w / 2, w / 2]) { q.push(tint(box(k, .3, .1).rotateZ(an).translate(L / 2, (lo + hi) / 2 - .05, v), TEAL)); for (const h of [.5, .95]) q.push(tint(box(k, .05, .05).rotateZ(an).translate(L / 2, (lo + hi) / 2 + h, v), GREY)); for (let i = 0; i <= 6; i++) q.push(tint(box(.05, .95, .05, L * i / 6, lo + (hi - lo) * i / 6 + .48, v), GREY)); } frame(scene, a, b, q); };
  flight([-487.2, 264.8], [-489.7, 278.2], 33, y0, W, 2.2); flight([-503.7, 275.7], [-517.3, 273.2], 10, W, CREST + .77, 2.4);
  frame(scene, [-488.6, 278.4], [-503.7, 275.7], [tint(box(15.3, .3, 2.3, 7.65, W - .15, 0), TEAL), ...rail(0, 15.3, W, -1.15), ...rail(0, 15.3, W, 1.15)]);
  for (let t = .05; t < 1; t += .06) addObstacle(-487.2 - 2.5 * t, 264.8 + 13.4 * t, 1.05, 'wall');
  // canopies on posts and the lift tower: outlines from the map, 3 m and 4.5 m above the platform by eye from photos; whatever stands beside the bank reaches the ground
  for (const b of map.b) if (b.k === 'roof' && b.p[0] < -505 && b.p[1] > 260) { const p = pts(b.p), sh = new T.Shape(p.map(q => new T.Vector2(q[0], -q[1]))), lift = b.a < 20, y = CREST + .75, foot = (x, z) => { const g = height(x, z); return g + bankY(x, z, g); }, lo = Math.min(...p.map(q => foot(...q))), h = lift ? y + 4.5 - lo : .22, k = [tint(new T.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, lift ? lo - .2 : y + 3, 0), lift ? '#cfcfc9' : '#6f7675')];
    if (!lift) { const cx = p.reduce((s, q) => s + q[0], 0) / p.length, cz = p.reduce((s, q) => s + q[1], 0) / p.length; for (const q of p.slice(0, 4)) { const X = q[0] + (cx - q[0]) * .15, Z = q[1] + (cz - q[1]) * .15, f = foot(X, Z); k.push(tint(box(.18, y + 3 - f, .18, X, (y + 3 + f) / 2, Z), GREY)); } } else addObstacle((p[0][0] + p[2][0]) / 2, (p[0][1] + p[2][1]) / 2, 1.7, 'wall'); add(scene, k); }
  // tunnels: one concrete block, two openings
  const [a, b] = TUNNELS, mid = i => [(a[i] + b[i]) / 2, (a[i + 1] + b[i + 1]) / 2], A = mid(0), Z = mid(2), L = Math.hypot(Z[0] - A[0], Z[1] - A[1]), y = height(...A), q = []; for (const v of [-1.95, 1.95]) for (const e of [-1, 1]) if (e * v < 0) continue; else q.push(tint(box(L, TH + .3, 4 - 1.95 - TW / 2, L / 2, y + TH / 2 - .15, e * (4 + 1.95 + TW / 2) / 2), '#d9d6cc'));
  q.push(tint(box(L, TH + .3, 3.9 - TW, L / 2, y + TH / 2 - .15, 0), '#d9d6cc'), tint(box(L, BLOCK - TH, 8, L / 2, y + (BLOCK + TH) / 2, 0), '#c9c6bd')); for (const x of [0, L]) for (const v of [-3.9, 3.9]) q.push(tint(box(.05, .9, .05, x, y + BLOCK + .45, v), GREY)); for (const x of [0, L]) for (const h of [.45, .9]) q.push(tint(box(.05, .05, 7.8, x, y + BLOCK + h, 0), GREY)); frame(scene, A, Z, q);
  const ux = (Z[0] - A[0]) / L, uz = (Z[1] - A[1]) / L; for (let d = .3; d < L; d += .6) for (const v of [0, -3.75, 3.75]) addObstacle(A[0] + ux * d - uz * v, A[1] + uz * d + ux * v, .3, 'wall');
}
export function createRailway(scene) { banks(scene); tracks(scene); mainBridge(scene); eastBridge(scene); station(scene); }
