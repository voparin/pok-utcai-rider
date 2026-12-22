// Ground height as a short cosine series, evaluated both here and in every vertex shader, so flat code stays flat.
import * as T from 'three';
import things from './things.json';
const { x0, z0, w, d, k: K, m: M, c } = things.terrain, cl = (v, a, b) => Math.max(a, Math.min(b, v));
const a = new Float64Array(K), b = new Float64Array(M);
export function height(x, z) {
  const u = Math.cos(Math.PI * cl((x - x0) / w, 0, 1)), v = Math.cos(Math.PI * cl((z - z0) / d, 0, 1)); a[0] = b[0] = 1; a[1] = u; b[1] = v;
  for (let i = 2; i < K; i++) a[i] = 2 * u * a[i - 1] - a[i - 2]; for (let i = 2; i < M; i++) b[i] = 2 * v * b[i - 1] - b[i - 2];
  let s = 0; for (let j = 0; j < M; j++) { let r = 0; for (let i = 0; i < K; i++) r += c[j * K + i] * a[i]; s += r * b[j]; } return s;
}
export const slope = (x, z, ang) => { const e = 1.5, dx = Math.sin(ang) * e, dz = Math.cos(ang) * e; return (height(x + dx, z + dz) - height(x - dx, z - dz)) / (2 * e); };
const f = v => v.toFixed(4), row = j => { let s = f(c[j * K]); for (let i = 1; i < K; i++) s += `+(${f(c[j * K + i])})*a${i}`; return s; };
const seq = (n, v, N) => { let s = ''; for (let i = 2; i < N; i++) s += `float ${n}${i}=2.*${v}*${n}${i - 1}-${i === 2 ? '1.' : n + (i - 2)};`; return s; };
export const GLSL_H = `float terrainH(vec2 p){float a1=cos(3.14159265*clamp((p.x-(${f(x0)}))/${f(w)},0.,1.)),b1=cos(3.14159265*clamp((p.y-(${f(z0)}))/${f(d)},0.,1.));${seq('a', 'a1', K)}${seq('b', 'b1', M)}return ${Array.from({ length: M }, (_, j) => j ? `(${row(j)})*b${j}` : `(${row(j)})`).join('+')};}`;
const C = T.ShaderChunk, need = (s, x) => { if (!s.includes(x)) throw new Error('shader chunk changed: ' + x); };
need(C.project_vertex, 'mvPosition = modelViewMatrix * mvPosition;'); need(C.worldpos_vertex, 'worldPosition = modelMatrix * worldPosition;');
C.project_vertex = `#ifndef NO_TERRAIN\n#define HAS_TERRAIN\n#endif\n` + C.project_vertex.replace('mvPosition = modelViewMatrix * mvPosition;', '#ifdef NO_TERRAIN\nmvPosition = modelViewMatrix * mvPosition;\n#else\nmvPosition = modelMatrix * mvPosition; mvPosition.y += terrainH( mvPosition.xz ); mvPosition = viewMatrix * mvPosition;\n#endif');
C.worldpos_vertex = C.worldpos_vertex.replace('worldPosition = modelMatrix * worldPosition;', 'worldPosition = modelMatrix * worldPosition;\n#ifndef NO_TERRAIN\nworldPosition.y += terrainH( worldPosition.xz );\n#endif');
C.common += '\n#ifndef NO_TERRAIN\n' + GLSL_H + '\n#endif\n';
// Objects that already carry their own height (buildings, the bike) opt out.
const depth = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }); depth.defines = { NO_TERRAIN: '' };
export function standalone(o) { o.traverse(m => { if (!m.isMesh) return; for (const q of [].concat(m.material)) if (!q.defines || !('NO_TERRAIN' in q.defines)) { q.defines = { ...q.defines, NO_TERRAIN: '' }; q.needsUpdate = true; } m.customDepthMaterial = depth; }); }
export function looseBounds(scene) { const done = new Set(); scene.traverse(m => { if (!m.isMesh || m.isInstancedMesh && !m.boundingSphere) return; if (m.isInstancedMesh) m.boundingSphere.radius += 5; else if (!done.has(m.geometry)) { done.add(m.geometry); m.geometry.computeBoundingSphere(); m.geometry.boundingSphere.radius += 5; } }); }
