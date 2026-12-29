// Ground height as a short cosine series, evaluated both here and in every vertex shader, so flat code stays flat.
import * as T from 'three';
import things from './things.json';
import PART from './part.json';
const { x0, z0, w, d, k: K, m: M, c } = things.terrain, cl = (v, a, b) => Math.max(a, Math.min(b, v));
// Mounds the series is too coarse for: centre, two radii, turn, height, edge (2 = bell, more = flat top). Fitted to the skyline of the lawn in the 360 photos on one half of them, checked on the other (docs/naplo.md).
export const HILLS = things.hills.map(([x, z, a, b, t, h, p]) => ({ x, z, h, p: p / 2, ax: Math.cos(t) / a, az: Math.sin(t) / a, bx: -Math.sin(t) / b, bz: Math.cos(t) / b, r: Math.max(a, b) * 1.9 }));
const mound = (x, z) => { let s = 0; for (const q of HILLS) { const X = x - q.x, Z = z - q.z; if (Math.abs(X) > q.r || Math.abs(Z) > q.r) continue; const u = X * q.ax + Z * q.az, v = X * q.bx + Z * q.bz, e = Math.pow(u * u + v * v, q.p); if (e < 6) s += q.h * (Math.exp(-e) - .0024788); } return s; };
// Mounds with a measured foot: height x smoothstep(0, width, distance inside each edge), so the streets and parking bays round them stay level
export const MOUNDS = things.mounds; const outline = (x, z) => { let s = 0; for (const q of MOUNDS) { let h = q.h; for (const [X, Z, nx, nz, w] of q.e) { const t = cl(((x - X) * nx + (z - Z) * nz) / w, 0, 1); if (!t) { h = 0; break; } h *= t * t * (3 - 2 * t); } s += h; } return s; };
export const raised = (x, z) => mound(x, z) + outline(x, z);
// The ground falls behind the south houses of Lőpormalom utca: street side at street level, garages, back lane and the gardens beyond 1.85 m lower.
// Measured on photos set plumb by their own house edges (tools/plumb.py): nine steps at 22,195, the lane rising again west of x -20, level to its end at x 172 (docs/naplo.md 24). q: metres behind the front walls.
export const LOW = { h: 1.85, z: 191.4, k: .1235, homes: [55, 57, 58, 59, 61, 63] };
const ss = (a, b, v) => { const t = cl((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export function low(x, z) { if (x < -72 || x > 204 || z < 170 || z > 335) return 0;
  const q = z - LOW.z - LOW.k * x, g = Math.exp(-(((x - 94) / 7) ** 2)) + .7 * Math.exp(-(((x - 56) / 5) ** 2)); // two streets run down in place of the steep bank
  return LOW.h * ss(-72, -18, x) * (1 - ss(180, 204, x)) * ss(.7 - 6 * g, 5.8 + 8 * g, q) * (1 - ss(110, 150, x) * ss(240, 285, z)) * (1 - ss(290, 335, z)); }
// The Romai part (docs/naplo.md 61): promenade level, bank and river bed as a profile over the distance d west of the mapped shore line. Zero west of x 505 (the old estate).
// Heights (y of the model): the promenade is level at L (the public elevation data is level along it); the water stands 2.4 m below it, read off the water's edge in the photos (+-0.7 m).
export const PART_LEVEL = -1.8, WATER = PART_LEVEL - 2.4;
const PROF = [[-12, -4.6], [2, -2.55], [13, -1.9], [20, 0]];   // [metres west of the shore line, height relative to the promenade]
const SH = PART.shore; export const shoreX = z => { let x = SH[0][0]; for (let i = 1; i < SH.length; i++) x += (SH[i][0] - SH[i - 1][0]) * cl((z - SH[i - 1][1]) / (SH[i][1] - SH[i - 1][1]), 0, 1); return x; };
// by the slipway (z -485 .. -425) the ground falls from the walk's edge on: elevation angles of the water's edge (-8 deg), the slipway's end (-10) and the upturned boat
// (-12.5) on the panorama from 743.4,-466.7. With the profile above, the walk's crest hid all three.
const SLIP = [[-12, -4.6], [3, -2.4], [9, -2.3], [15, -2.05], [24, 0]], SLIP_Z = [-485, -472, -445, -425];
// the yacht yard's slipway (z -63 .. -47): one even concrete plane from the walk down to the water; the water's edge stands -10.7 degrees from 699.9,-54.8 and 698.5,-42.5 (21 m),
// and the whole ramp is seen from the walk, so no crest and no flat shelf
const SLIP2 = [[-12, -4.6], [2, -2.65], [4, -2.4], [21, 0], [24, 0]], SLIP2_Z = [-68, -63, -47, -40];
const along = (T, d) => { let y = PART_LEVEL + T[0][1]; for (let i = 1; i < T.length; i++) y += (T[i][1] - T[i - 1][1]) * cl((d - T[i - 1][0]) / (T[i][0] - T[i - 1][0]), 0, 1); return y; };
const prof = (d, z) => { const w = ss(SLIP_Z[0], SLIP_Z[1], z) * (1 - ss(SLIP_Z[2], SLIP_Z[3], z)), y = along(PROF, d); const w2 = ss(SLIP2_Z[0], SLIP2_Z[1], z) * (1 - ss(SLIP2_Z[2], SLIP2_Z[3], z)), a = y + (along(SLIP, d) - y) * w; return a + (along(SLIP2, d) - a) * w2; };
export const shoreDist = (x, z) => shoreX(z) - x;
// The walk is level across. Where it runs less than 20 m from the water the bank's slope is squeezed into what is left east of it (2.2 m from its middle); without this the
// walk lay on a 15 degree slope at z -340 .. -230 (the game looked down its own path at the trunks of -329).
const WK = PART.prom.reduce((a, p) => (a.length && p[1] <= a[a.length - 1][1] || a.push(p), a), []), walkX = z => { let x = WK[0][0]; for (let i = 1; i < WK.length; i++) x += (WK[i][0] - WK[i - 1][0]) * cl((z - WK[i - 1][1]) / (WK[i][1] - WK[i - 1][1]), 0, 1); return x; };
const SQ = [-440, -420, 282, 297];   // only here so far: north of -600, between -600 and -440 and south of 282 the walk still tilts (docs/hianyzik.md), where the mesh cannot follow the new crest
const TER = [-268, -262, -214, -178], TER_X = 735.9;   // the beer garden's terrace is level out to its fence (728.8,-254 looking east)
const squeeze = (d, z) => { const on = ss(SQ[0], SQ[1], z) * (1 - ss(SQ[2], SQ[3], z)), Ws = 20 + (Math.max(8, shoreX(z) - walkX(z) - 3) - 20) * on, W = Ws + (Math.max(8, shoreX(z) - TER_X) - Ws) * ss(TER[0], TER[1], z) * (1 - ss(TER[2], TER[3], z)); if (d <= 0 || W >= 20) return d; const k = 20 / W, t = cl((d - W + 1.5) / 3, 0, 1); return Math.min(d, W + 1.5) * k - 1.5 * k * t * t; };   // the crest is rounded over 3 m: the mesh cannot follow a kink that runs across its columns
// North of z -520 (Rozgonyi Piroska utca) the ground comes down to the walk's level over 160 m, not 55: the street's photos show it all but level, with cars parked along it
// (docs/utcak/rozgonyi-piroska.md); the drop itself is not measured. The same in GLSL_BANK.
const EASY = [-520, -470, 30, 190];
const bank = (x, z, s) => { if (x <= 505) return s; const d = shoreX(z) - x, w = ss(505, 575, x) * (1 - ss(75, 130, d) - (ss(EASY[2], EASY[3], d) - ss(75, 130, d)) * (1 - ss(EASY[0], EASY[1], z))); return s + (prof(squeeze(d, z), z) - s) * w; };
// The Aranyhegyi stream (docs/naplo.md 61): a lined channel about 22 m across and 3 m deep under the footbridge, then down to the Danube. Line: the map's stream; depth and width:
// panoramas round 572,413 (+-0.5 m in depth, +-1 m in width). [x, z] of its middle:
export const STREAM = [[458.5, 409.7], [583.5, 424.5], [649.6, 444.5]], BED = PART_LEVEL - 3.0, BED_HALF = 1.5, BANK_SLOPE = .33;
export const streamZ = x => { let z = STREAM[0][1]; for (let i = 1; i < STREAM.length; i++) z += (STREAM[i][1] - STREAM[i - 1][1]) * cl((x - STREAM[i - 1][0]) / (STREAM[i][0] - STREAM[i - 1][0]), 0, 1); return z; };
const channel = (x, z, h) => x <= 520 ? h : h - ss(520, 535, x) * Math.max(0, h - (BED + Math.max(0, Math.abs(z - streamZ(x)) - BED_HALF) * BANK_SLOPE)) * (Math.abs(z - streamZ(x)) < 24 ? 1 : 0);
const a = new Float64Array(K), b = new Float64Array(M);
export function height(x, z) {
  const u = Math.cos(Math.PI * cl((x - x0) / w, 0, 1)), v = Math.cos(Math.PI * cl((z - z0) / d, 0, 1)); a[0] = b[0] = 1; a[1] = u; b[1] = v;
  for (let i = 2; i < K; i++) a[i] = 2 * u * a[i - 1] - a[i - 2]; for (let i = 2; i < M; i++) b[i] = 2 * v * b[i - 1] - b[i - 2];
  let s = 0; for (let j = 0; j < M; j++) { let r = 0; for (let i = 0; i < K; i++) r += c[j * K + i] * a[i]; s += r * b[j]; } return channel(x, z, bank(x, z, s + raised(x, z) - low(x, z)));
}
export const slope = (x, z, ang) => { const e = 1.5, dx = Math.sin(ang) * e, dz = Math.cos(ang) * e; return (height(x + dx, z + dz) - height(x - dx, z - dz)) / (2 * e); };
const f = v => v.toFixed(5), row = j => { let s = f(c[j * K]); for (let i = 1; i < K; i++) s += `+(${f(c[j * K + i])})*a${i}`; return s; };
const seq = (n, v, N) => { let s = ''; for (let i = 2; i < N; i++) s += `float ${n}${i}=2.*${v}*${n}${i - 1}-${i === 2 ? '1.' : n + (i - 2)};`; return s; };
const g2 = v => v.toFixed(3), ramp = (v, T, k) => T.slice(1).map((q, i) => `+${g2(q[k] - T[i][k])}*clamp((${v}-(${g2(T[i][1 - k])}))/${g2(q[1 - k] - T[i][1 - k])},0.,1.)`).join('');
const GLSL_BANK = `if(p.x>505.){float d=${g2(SH[0][0])}${ramp('p.y', SH, 0)}-p.x;float W=20.+(max(8.,d+p.x-(${g2(WK[0][0])}${ramp('p.y', WK, 0)})-3.)-20.)*smoothstep(${g2(SQ[0])},${g2(SQ[1])},p.y)*(1.-smoothstep(${g2(SQ[2])},${g2(SQ[3])},p.y));W+=(max(8.,d+p.x-${g2(TER_X)})-W)*smoothstep(${g2(TER[0])},${g2(TER[1])},p.y)*(1.-smoothstep(${g2(TER[2])},${g2(TER[3])},p.y));float e=d;if(d>0.&&W<20.){float t=clamp((d-W+1.5)/3.,0.,1.);e=(min(d,W+1.5)-1.5*t*t)*20./W;}float y=${g2(PART_LEVEL + PROF[0][1])}${ramp('e', PROF, 1)};float y2=${g2(PART_LEVEL + SLIP[0][1])}${ramp('e', SLIP, 1)};y=mix(y,y2,smoothstep(${g2(SLIP_Z[0])},${g2(SLIP_Z[1])},p.y)*(1.-smoothstep(${g2(SLIP_Z[2])},${g2(SLIP_Z[3])},p.y)));float y3=${g2(PART_LEVEL + SLIP2[0][1])}${ramp('e', SLIP2, 1)};y=mix(y,y3,smoothstep(${g2(SLIP2_Z[0])},${g2(SLIP2_Z[1])},p.y)*(1.-smoothstep(${g2(SLIP2_Z[2])},${g2(SLIP2_Z[3])},p.y)));s=mix(s,y,smoothstep(505.,575.,p.x)*(1.-mix(smoothstep(75.,130.,d),smoothstep(30.,190.,d),1.-smoothstep(-520.,-470.,p.y))));}if(p.x>520.){float q=abs(p.y-(${g2(STREAM[0][1])}${ramp('p.x', STREAM.map(([x, z]) => [z, x]), 0)}));if(q<24.)s-=smoothstep(520.,535.,p.x)*max(0.,s-(${g2(BED)}+max(0.,q-${g2(BED_HALF)})*${g2(BANK_SLOPE)}));}`;
export const GLSL_H = `float terrainH(vec2 p){float a1=cos(3.14159265*clamp((p.x-(${f(x0)}))/${f(w)},0.,1.)),b1=cos(3.14159265*clamp((p.y-(${f(z0)}))/${f(d)},0.,1.));${seq('a', 'a1', K)}${seq('b', 'b1', M)}float s=${Array.from({ length: M }, (_, j) => j ? `(${row(j)})*b${j}` : `(${row(j)})`).join('+')};vec2 q;float e;${HILLS.map(q => `q=p-vec2(${f(q.x)},${f(q.z)});e=pow(dot(vec2(dot(q,vec2(${f(q.ax)},${f(q.az)})),dot(q,vec2(${f(q.bx)},${f(q.bz)}))),vec2(dot(q,vec2(${f(q.ax)},${f(q.az)})),dot(q,vec2(${f(q.bx)},${f(q.bz)}))))+1e-9,${f(q.p)});if(e<6.)s+=${f(q.h)}*(exp(-e)-.0024788);`).join('')}${MOUNDS.map(q => `s+=${f(q.h)}${q.e.map(([X, Z, nx, nz, w]) => `*smoothstep(0.,${f(w)},dot(p-vec2(${f(X)},${f(Z)}),vec2(${f(nx)},${f(nz)})))`).join('')};`).join('')}if(p.x>-72.&&p.x<204.&&p.y>170.&&p.y<335.){float k=p.y-${f(LOW.z)}-${f(LOW.k)}*p.x,m=(p.x-94.)/7.,n=(p.x-56.)/5.,g=exp(-m*m)+.7*exp(-n*n);s-=${f(LOW.h)}*smoothstep(-72.,-18.,p.x)*(1.-smoothstep(180.,204.,p.x))*smoothstep(.7-6.*g,5.8+8.*g,k)*(1.-smoothstep(110.,150.,p.x)*smoothstep(240.,285.,p.y))*(1.-smoothstep(290.,335.,p.y));}${GLSL_BANK}return s;}`;
const C = T.ShaderChunk, need = (s, x) => { if (!s.includes(x)) throw new Error('shader chunk changed: ' + x); };
need(C.project_vertex, 'mvPosition = modelViewMatrix * mvPosition;'); need(C.worldpos_vertex, 'worldPosition = modelMatrix * worldPosition;');
C.project_vertex = `#ifndef NO_TERRAIN\n#define HAS_TERRAIN\n#endif\n` + C.project_vertex.replace('mvPosition = modelViewMatrix * mvPosition;', '#ifdef NO_TERRAIN\nvLift = 1e3; mvPosition = modelViewMatrix * mvPosition;\n#else\nmvPosition = modelMatrix * mvPosition; vLift = mvPosition.y; mvPosition.y += terrainH( mvPosition.xz ); mvPosition = viewMatrix * mvPosition;\n#endif');
C.worldpos_vertex = C.worldpos_vertex.replace('worldPosition = modelMatrix * worldPosition;', 'worldPosition = modelMatrix * worldPosition;\n#ifndef NO_TERRAIN\nworldPosition.y += terrainH( worldPosition.xz );\n#endif');
C.common += '\nvarying float vLift;\n#ifndef NO_TERRAIN\n' + GLSL_H + '\n#endif\n';
// Objects that already carry their own height (buildings, the bike) opt out.
const depth = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }); depth.defines = { NO_TERRAIN: '' };
export function standalone(o) { o.traverse(m => { if (!m.isMesh) return; for (const q of [].concat(m.material)) if (!q.defines || !('NO_TERRAIN' in q.defines)) { q.defines = { ...q.defines, NO_TERRAIN: '' }; q.needsUpdate = true; } m.customDepthMaterial = depth; }); }
export function looseBounds(scene) { const done = new Set(); scene.traverse(m => { if (!m.isMesh || m.isInstancedMesh && !m.boundingSphere) return; if (m.isInstancedMesh) m.boundingSphere.radius += 5; else if (!done.has(m.geometry)) { done.add(m.geometry); m.geometry.computeBoundingSphere(); m.geometry.boundingSphere.radius += 5; } }); }
