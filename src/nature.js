import { bankY } from './bank.js'; import { height } from './terrain.js';
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { track, map, pts, rng, isGrass, road, path, bld, placed, wood, pitch, play, dirt, parking, addObstacle, mobile, BOUNDS, OX, OZ, SIZE } from './geo.js';
import { barkTex } from './textures.js';
import { photo } from './photos.js';
import { tint, onSteps, boards } from './buildings.js';
import { PLANTS, HEDGES, CLEAR, LOWCLEAR } from './plants.js';
import TREES from './trees.json';
export const wind = { value: 0 }, planted = [];   // planted: every tree and shrub as it stands, for tools/crowns.py
export const SPEC = { // unit trees are built at real size, then scaled a little per instance
  broad: { h: 11, trunk: .2, y: 7.2, rx: 3.7, ry: 3.9, n: 165, s: 2.05 }, birch: { h: 11, trunk: .13, y: 6.6, rx: 2.3, ry: 4.4, n: 140, s: 1.7 },
  poplar: { h: 21, trunk: .24, y: 11.6, rx: 1.75, ry: 9.6, n: 210, s: 1.9, lob: 24 }, pine: { h: 12, trunk: .18, y: 6.4, rx: 2.7, ry: 5.8, n: 140, s: 2, cone: 1, flat: 1, lob: 20 }, spruce: { h: 14, trunk: .2, y: 7.4, rx: 2.9, ry: 7.2, n: 190, s: 1.7, cone: 1, flat: 1, lob: 26 }, thuja: { h: 8, trunk: .12, y: 4.2, rx: 1.25, ry: 4.1, n: 130, s: 1.15, lob: 18 }, plum: { h: 6, trunk: .13, y: 4, rx: 2.4, ry: 2.2, n: 130, s: 1.45 }, golden: { h: 7, trunk: .15, y: 4.9, rx: 2.9, ry: 2.4, n: 140, s: 1.6 },
  willow: { h: 12, trunk: .42, y: 6.6, rx: 5, ry: 5.4, n: 220, s: 2.2, weep: 1, lob: 18 }, juniper: { h: 0, trunk: 0, y: .7, rx: 1.9, ry: .8, n: 40, s: 1.3, flat: 1 }, bush: { h: 0, trunk: 0, y: .75, rx: 1, ry: .8, n: 24, s: 1.1 },
};
function leaves(sp, r, dens) { // photographed sprigs hung on a dozen or so boughs, so the crown gets gaps and a broken outline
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
  broad: ['broad', 1.0, 1.12, .8], birch: ['birch', 1.25, 1.35, .85], poplar: ['poplar', 1.25, 1.32, .95], pine: ['pine', .85, .95, .8], willow: ['willow', 1.0, 1.1, .75], spruce: ['pine', .72, .92, .86], thuja: ['pine', .9, 1.2, .7], plum: ['broad', 1.15, .42, .5], golden: ['broad', 1.2, 1.2, .72], juniper: ['pine', 1.05, 1.15, 1.15], bush: ['poplar', 1.05, 1.2, .8] };
function limb(a, b, r0, r1, seg = 7) { const d = b.clone().sub(a), g = new T.CylinderGeometry(r1, r0, d.length(), seg, 1, true).translate(0, d.length() / 2, 0); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, u.getY(i) * d.length() / 2); return g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())).translate(a.x, a.y, a.z); }
function trunk(sp, r, near) {
  const top = new T.Vector3((r() - .5) * .5, sp.h * .82, (r() - .5) * .5), mid = new T.Vector3((r() - .5) * .3, sp.h * .3, (r() - .5) * .3), g = [limb(new T.Vector3(0, -.1, 0), new T.Vector3(0, .35, 0), sp.trunk * 1.45, sp.trunk * 1.1), limb(new T.Vector3(0, .3, 0), mid, sp.trunk * 1.1, sp.trunk * .8), limb(mid, top, sp.trunk * .8, sp.trunk * .2)];
  if (near > 1) { // bare in winter: boughs that bend upwards and fork into twigs
    const m = Math.round(near / 4), _ = 0; for (let i = 0; i < m; i++) { const t = .02 + i / m * .92, a = mid.clone().lerp(top, t), an = i * 2.4 + r(), l = Math.max(.5, sp.rx * 1.25 * Math.sqrt(Math.max(.05, 1 - (t * 1.5 - .45) ** 2 * .9)) * (.75 + r() * .4)), up = sp.rx < 2 ? 1.5 : .45 + t * .8, e = a.clone().add(new T.Vector3(Math.cos(an) * l * .6, l * up * .4, Math.sin(an) * l * .6)), f = e.clone().add(new T.Vector3(Math.cos(an) * l * .4, l * up * .6, Math.sin(an) * l * .4)), w = sp.trunk * .5 * (1 - t * .6); g.push(limb(a, e, w, w * .55, 5), limb(e, f, w * .55, .012, 4));
      for (let k = 0; k < (near > 30 ? 5 : 2); k++) { const q = e.clone().lerp(k % 2 ? f : a, r() * .8), b = an + (r() - .5) * 2.4, d = l * (.25 + r() * .3); g.push(limb(q, q.clone().add(new T.Vector3(Math.cos(b) * d, d * (sp.weep ? -.9 : .8), Math.sin(b) * d)), w * .28, .008, 3)); } }
  } else if (near) for (let i = 0; i < 9; i++) { const t = r() * .75, a = mid.clone().lerp(top, t), an = r() * 6.28, l = sp.rx * (.5 + r() * .45); g.push(limb(a, a.clone().add(new T.Vector3(Math.cos(an) * l, l * (sp.rx < 2 ? 1.6 : .75), Math.sin(an) * l)), sp.trunk * .42 * (1 - t * .5), .02, 5)); }
  return mergeGeometries(g);
}
const Q = new URLSearchParams(location.search), CROWN = +(Q.get('crown') || 1.5), TALL = +(Q.get('tall') || 1), BUSHY = +(Q.get('bushy') || 1.2); // sizes tried against the photos with tests/photo.mjs
export function createNature(scene) {
  const r = rng(42), T_ = { broad: [], birch: [], poplar: [], pine: [], spruce: [], thuja: [], plum: [], golden: [], willow: [], juniper: [], bush: [] }, grid = new Map(), key = (x, z) => ((x / 4) | 0) + ',' + ((z / 4) | 0);
  const near = (x, z, d) => { for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) for (const t of grid.get(((x / 4 | 0) + i) + ',' + ((z / 4 | 0) + j)) || []) if (Math.hypot(t[0] - x, t[1] - z) < d) return true; return false; };
  const put = (k, x, z, s = .8 + r() * .45) => { const R = SPEC[k].h ? SPEC[k].trunk * s + .15 : SPEC[k].rx * s * .9, e = onSteps(x, z, R); if (e) { if (!SPEC[k].h) return; const v = (x - e.x) * e.nx + (z - e.z) * e.nz, m = 3.9 + R - v; x += e.nx * m; z += e.nz * m; } /* photo positions are good to a metre or two: a tree that lands on the steps stands just in front of them */ if (track(x, z) < 1.62 + (SPEC[k].h ? SPEC[k].trunk * s : SPEC[k].rx * s * .9)) return; placed.push([SPEC[k].h ? 'tree' : 'bush', x, z, SPEC[k].h ? SPEC[k].trunk * s : SPEC[k].rx * s * .9]); T_[k].push({ x, z, y: bankY(x, z, height(x, z)), s, r: r() * 6.28, c: .82 + r() * .36, w: r() }); const g = key(x, z); if (!grid.has(g)) grid.set(g, []); grid.get(g).push([x, z]); if (SPEC[k].h) addObstacle(x, z, SPEC[k].trunk * s * 1.3, 'tree'); };
  // a shrub stays clear of pavements, roads and parked cars: moved back a little and made narrower, never lower; left out where there is no room
  const cars = new Map(); for (const q of placed) if (q[0] === 'car') { const k = (q[1] >> 3) + ',' + (q[2] >> 3); if (!cars.has(k)) cars.set(k, []); cars.get(k).push(q); }
  const free = (x, z) => { let d = Math.min(path(x, z), road(x, z), parking(x, z), bld(x, z), track(x, z) - 1.6); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const [, a, b, h, L, W] of cars.get(((x >> 3) + i) + ',' + ((z >> 3) + j)) || []) { const e = x - a, f = z - b, u = Math.max(0, Math.abs(e * Math.sin(h) + f * Math.cos(h)) - L / 2), v = Math.max(0, Math.abs(e * Math.cos(h) - f * Math.sin(h)) - W / 2); d = Math.min(d, Math.hypot(u, v)); } return d; };
  const shrub = (x, z, s) => { if (CLEAR.some(o => Math.hypot(x - o[0], z - o[1]) < o[2]) || LOWCLEAR.some(o => Math.hypot(x - o[0], z - o[1]) < o[2])) return; if (x > 2 && x < 25 && z > -136 && z < -93) return; /* the garden between the gyms has only grasses (fitness.js) */ let d = free(x, z); for (let k = 0; k < 5 && d < s * .9 - .1; k++) { const e = .3, gx = free(x + e, z) - free(x - e, z), gz = free(x, z + e) - free(x, z - e), l = Math.hypot(gx, gz); if (l < .05) break; const X = x + gx / l * .25, Z = z + gz / l * .25, n = free(X, Z); if (n <= d) break; x = X; z = Z; d = n; } const w = Math.min(s, (d + .1) / .9); if (w < .47) return; put('bush', x, z, w); T_.bush.at(-1).h = s; return [x, z]; };
  const pick = (x, z) => { const q = r(), p = Math.sin(x * .011) + Math.cos(z * .013); return p > 1.4 && q < .3 ? 'poplar' : q < .66 ? 'broad' : q < .78 ? 'birch' : q < .9 ? 'pine' : q < .97 ? 'willow' : 'poplar'; };
  const calm = (k, x, z) => (k === 'pine' || k === 'willow') && Math.min(path(x, z), road(x, z), dirt(x, z)) < (k === 'pine' ? 3.7 : 5.5) ? 'birch' : k;   // no low branches over paths
  const ok = (x, z) => road(x, z) > .35 && path(x, z) > .3 && bld(x, z) > 1.8 && parking(x, z) > .2;
  // a measured tree may stand among the parking bays, on its own patch, as long as no car is there
  const amid = (x, z) => { if (!(road(x, z) > .35 && path(x, z) > .3 && bld(x, z) > 1.8)) return false; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const [, a, b, h, L, W] of cars.get(((x >> 3) + i) + ',' + ((z >> 3) + j)) || []) { const e = x - a, f = z - b; if (Math.abs(e * Math.sin(h) + f * Math.cos(h)) < L / 2 + .45 && Math.abs(e * Math.cos(h) - f * Math.sin(h)) < W / 2 + .35) return false; } return true; };
  for (const [k, x, z, s, fit] of PLANTS) if (road(x, z) > 0 && bld(x, z) > .8) { if (SPEC[k].h) { let X = x, Z = z; for (let i = 0; i < 6 && path(X, Z) < .25; i++) { const gx = path(X + .3, Z) - path(X - .3, Z), gz = path(X, Z + .3) - path(X, Z - .3), l = Math.hypot(gx, gz) || 1; X += gx / l * .25; Z += gz / l * .25; } const n = T_[k].length; put(k, X, Z, s); if (fit && T_[k].length > n) T_[k].at(-1).fit = fit; } else shrub(x, z, s); }
  for (const [h, ...f] of HEDGES) { const p = pts(f); for (let i = 1; i < p.length; i++) { const L = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); for (let t = 0; t < L; t += .8) { const x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t / L, z = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t / L; if (road(x, z) > .4 && path(x, z) > .3 && bld(x, z) > .5) { const q = !CLEAR.some(o => Math.hypot(x - o[0], z - o[1]) < o[2]) && shrub(x, z, h * .8 + r() * .15); if (q) addObstacle(...q, .4, 'hedge'); } } } }
  for (const [x, z] of map.trees) if (ok(x, z) && !near(x, z, 3.5)) put('broad', x, z);
  for (const f of map.rows) { const p = pts(f); for (let i = 1; i < p.length; i++) { const L = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); for (let t = 0; t < L; t += 7) { const x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t / L, z = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t / L; if (ok(x, z) && !near(x, z, 4)) put('broad', x, z); } } }
  for (let a = -.2; a < 2.6; a += .2) { const x = -400 + Math.cos(a - .9) * 9.5, z = -82 - Math.abs(Math.sin(a - .9)) * 0 + Math.sin(a - .9) * 9.5; if (ok(x, z)) { const s = Math.min(1.1 + r() * .4, (free(x, z) + .15) / 1.71); if (s > .35) put('juniper', x, z, s); } }
  for (const [k, x, z, s] of [['pine', -386, -97, .8], ['pine', -391, -100, .9], ['poplar', -384, -104, 1.05], ['willow', -388, -45, .95]]) if (ok(x, z)) put(k, x, z, s);
  // Measured trees (tools/plant.py): place and size are real; the kind (5th value) was read off photos, without it the tree is an ordinary broadleaf.
  for (const [i, [x, z, h, , kind, fit]] of TREES.entries()) {
    if (h < 0) { if (road(x, z) > -1.6 && path(x, z) > -.9 && parking(x, z) > -1.6 && dirt(x, z) > -.4 && play(x, z) > -.5 && bld(x, z) > .3 && !(mobile && r() < .4)) { const n = T_.bush.length; shrub(x, z, -h * .62 + r() * .15); if (T_.bush.length > n) T_.bush.at(-1).src = -2 - i; } continue; }
    if (CLEAR.some(o => Math.hypot(x - o[0], z - o[1]) < o[2]) || (mobile && r() < .25)) continue;
    // positions are good to a metre or two: a trunk that lands on a road, path or wall goes to the nearest free place within 3 m
    let X = x, Z = z; if (!amid(x, z)) { let hit = false; for (let d = .25; d <= 3 && !hit; d += .25) for (let a = 0; a < 6.28 && !hit; a += .3) if (amid(x + Math.cos(a) * d, z + Math.sin(a) * d)) { X = x + Math.cos(a) * d; Z = z + Math.sin(a) * d; hit = true; } if (!hit) continue; }
    if (near(X, Z, h > 8 ? 3.2 : 2.6)) continue;
    const K = KINDS[kind || 0], n = T_[K].length; put(K, X, Z, Math.min(1.7, Math.max(.42, h / SPEC[K].h)));
    if (T_[K].length > n) { const t = T_[K].at(-1); t.src = i; if (fit) t.fit = fit; }
  }
  // The canopy map ends at the edge of the estate; beyond it woods are filled loosely
  for (let gz = OZ + 10; gz < OZ + SIZE - 10; gz += 7) for (let gx = OX + 10; gx < OX + SIZE - 10; gx += 7) {
    const x = gx + r() * 7, z = gz + r() * 7, w = wood(x, z) < 0; if (x > -558 && x < 518 && z > -468 && z < 388) continue;
    if (isGrass(x, z, .9) && bld(x, z) > 3.4 && !near(x, z, w ? 3.5 : 6) && r() < (w ? .85 : .4)) put(w && r() < .4 ? 'poplar' : calm(pick(x, z), x, z), x, z);
  }
  for (let i = 0; i < (mobile ? 1500 : 4200); i++) { const x = BOUNDS.x0 + r() * (BOUNDS.x1 - BOUNDS.x0), z = BOUNDS.z0 + r() * (BOUNDS.z1 - BOUNDS.z0), b = bld(x, z); if (!(x > -558 && x < 518 && z > -468 && z < 388) && isGrass(x, z, .9) && b > 1.1 && ((b < 3 && r() < .5) || wood(x, z) < 0 || r() < .02) && !(x < -485 && z < 250)) put(b > 2.6 && r() < .22 ? 'juniper' : 'bush', x, z, .6 + r() * .9); }
  const shaderSway = m => { m.onBeforeCompile = s => { s.uniforms.wind = wind; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float wind;').replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat ph=instanceMatrix[3].x*.3+instanceMatrix[3].z*.2; float sw=position.y*.006; transformed.x+=sin(wind*1.1+ph)*sw+sin(wind*3.7+position.x*2.+position.y)*.025; transformed.z+=cos(wind*.9+ph)*sw+cos(wind*3.1+position.z*2.)*.02;\n#endif'); s.fragmentShader = s.fragmentShader.replace('#include <alphatest_fragment>', '{ vec2 a=dFdx(vMapUv*512.),b=dFdy(vMapUv*512.); diffuseColor.a*=1.+max(0.,.25*log2(max(dot(a,a)*dot(b,b),1e-6)))*.32; vec3 fc=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))); diffuseColor.a*=smoothstep(.12,.34,abs(dot(fc,normalize(vViewPosition))))*smoothstep(.5,1.3,length(vViewPosition)); }\n#include <alphatest_fragment>').replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);').replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n#if NUM_DIR_LIGHTS>0\nreflectedLight.directDiffuse+=diffuseColor.rgb*directionalLights[0].color*pow(max(dot(-geometryViewDir,directionalLights[0].direction),0.),3.)*.22;\n#endif'); }; return m; };
  for (const t of T_.bush) for (const q of boards) { const v = (t.x - q.x) * q.nx + (t.z - q.z) * q.nz, u = (t.x - q.x) * q.nz - (t.z - q.z) * q.nx; if (v > 0 && v < 8 && Math.abs(u) < q.w / 2 + .8) t.h = Math.min(t.h || t.s, .72); }   // the photos show these boards over the shrubs, so the shrubs are low there
  const sets = [], EVER = new Set(['pine', 'spruce', 'thuja', 'juniper']); let sea = 1; const FALL = [[2.3, 1.2, .35], [2.15, .82, .3], [1.45, 1.12, .5], [2.05, 1.42, .4], [1.15, 1.05, .8]];
  for (const k in T_) {
    const sp = SPEC[k], list = T_[k]; if (!list.length) continue;
    const lm = shaderSway(new T.MeshStandardMaterial({ map: photo['leaf_' + LEAF[k][0]], color: new T.Color(...LEAF[k].slice(1)), alphaTest: .35, side: T.DoubleSide, roughness: 1, vertexColors: true, envMapIntensity: .9 })), bm = new T.MeshStandardMaterial({ map: k === 'birch' ? barkTex(true) : photo.bark, color: k === 'birch' ? '#fff' : '#a08c74', roughness: 1 });
    const mk = (g, m, n, sh) => { const M = new T.InstancedMesh(g, m, n); M.count = 0; M.userData.plant = 1; M.frustumCulled = false; M.castShadow = sh; M.receiveShadow = true; M.setColorAt(0, new T.Color(1, 1, 1)); scene.add(M); return M; };
    const nN = Math.min(list.length, mobile ? 60 : !sp.h ? 300 : 170);
    sets.push({ k, lm, ever: EVER.has(k), sp, wide: !sp.h ? 1 : sp.cone || k === 'thuja' || k === 'poplar' ? 1.15 : CROWN, list, nN, bush: !sp.h, nL: mk(leaves(sp, rng(9), mobile ? .7 : 1), lm, nN, true), nT: sp.h ? mk(trunk(sp, rng(8), true), bm, nN, true) : null, fL: mk(leaves(sp, rng(9), !sp.h ? .35 : .25), lm, list.length, false), fT: sp.h ? mk(trunk(sp, rng(8), false), bm, list.length, false) : null });
  }
  for (const s of sets) for (const t of s.list) planted.push([Object.keys(SPEC).find(k => SPEC[k] === s.sp), t.x, t.z, t.y, t.s * s.wide, (t.h ? t.h * BUSHY : t.s * TALL) * (.92 + t.w * .2), t.src ?? -1, t.fit || 0]);
  const o = new T.Object3D(), c = new T.Color(), last = new T.Vector2(1e9, 0); const D = mobile ? 38 : 72;
  const season = i => { sea = i; last.set(1e9, 0); for (const s of sets) { const [R, G, B] = LEAF[s.k].slice(1); if (i === 0 && s.k === 'plum') s.lm.color.setRGB(2.6, 1.9, 2.3); else if (i === 0 && !s.ever) s.lm.color.setRGB(R * 1.12, G * 1.14, B * .82); else if (i === 3 && s.bush && !s.ever) s.lm.color.setRGB(R * 1.05, G * .62, B * .6); else s.lm.color.setRGB(R, G, B);
    if (!s.sp.h || s.ever) continue; const bare = i === 3; s.nL.visible = s.fL.visible = !bare; s.g0 ??= [s.nT.geometry, s.fT.geometry]; if (bare) s.g1 ??= [trunk(s.sp, rng(8), 60), trunk(s.sp, rng(8), 28)]; const g = bare ? s.g1 : s.g0; s.nT.geometry = g[0]; s.fT.geometry = g[1]; } };
  return Object.assign((cam, dir) => { // choose detailed or cheap copies as the camera moves
    if (Math.hypot(cam.x - last.x, cam.z - last.y) < 6) return; last.set(cam.x, cam.z);
    for (const s of sets) {
      let a = 0, b = 0; const lim = s.bush ? (mobile ? 90 : 190) : 1e9;
      for (const t of s.list) { const d = Math.hypot(t.x - cam.x, t.z - cam.z); if (d > lim) continue; const nr = d < (s.bush ? D * .6 : D) && a < s.nN; o.position.set(t.x, t.y, t.z); o.rotation.y = t.r; if (t.fit) o.scale.set(t.s, t.fit[1] / s.sp.h, t.s); else o.scale.set(t.s * s.wide, (t.h ? t.h * BUSHY : t.s * TALL) * (.92 + t.w * .2), t.s * s.wide); o.updateMatrix(); const i = nr ? a++ : b++, L = nr ? s.nL : s.fL, K = nr ? s.nT : s.fT; K?.setMatrixAt(i, o.matrix);
        if (t.fit) { const [R, H, B] = t.fit, v = (H - B) / 2 / s.sp.ry; o.scale.set(R / s.sp.rx, v, R / s.sp.rx); o.position.y = t.y + (H + B) / 2 - s.sp.y * v; o.updateMatrix(); }   // crown measured on the photos: radius, top, bottom
        c.setRGB(t.c * (.92 + t.w * .22), t.c, t.c * .9); if (sea === 2 && !s.ever) { const f = FALL[s.k === 'birch' || s.k === 'poplar' ? 3 : (t.r * 7 | 0) % (s.bush ? 5 : 4)]; c.r *= f[0]; c.g *= f[1]; c.b *= f[2]; } L.setMatrixAt(i, o.matrix); L.setColorAt(i, c); }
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
