// The running track of the park between Kanóc utca and Vízimalom sétány: sand-coloured poured surface with dark stretches and a pale edging, traced on the 360 photos (docs/naplo.md), and the stairs up the mound with their two handrails.
import * as T from 'three'; import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { TRACK, addObstacle } from './geo.js'; import { height, standalone } from './terrain.js';
const V = (x, y, z) => new T.Vector3(x, y, z);
const X0 = -245, Z0 = -140, W = 156, H = 100, K = 8; let map;
// painted into the ground itself (ground.js), so it lies on the mound without gaps
export const trackArea = new T.Vector4(X0, Z0, W, H);
export function trackMap() { if (map) return map; const c = document.createElement('canvas'); c.width = W * K; c.height = H * K; const g = c.getContext('2d'), q = new T.CatmullRomCurve3(TRACK.p.map(([x, z]) => V(x, 0, z)), false, 'centripetal').getSpacedPoints(600); g.scale(K, K); g.translate(-X0, -Z0); g.lineJoin = 'round';
  const line = (w, col) => { g.beginPath(); for (const v of q) g.lineTo(v.x, v.z); g.lineWidth = w; g.strokeStyle = col; g.stroke(); }; line(TRACK.w + .2, '#b4b3ad'); line(TRACK.w, '#b98f52');
  for (const [x, z, r] of TRACK.dark) { g.save(); g.beginPath(); g.arc(x, z, r, 0, 7); g.clip(); line(TRACK.w, '#3b3e42'); g.restore(); }
  map = new T.CanvasTexture(c); map.flipY = false; map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8; return map; }
export function createTrack(scene) {
  for (const [ax, az, bx, bz, wide, rails] of [[...TRACK.stairs, 2.1, 1], [21.9, 199.9, 22.5, 194.9, 1.7, 0]]) { // stairs; the second leads from the lane behind Lőpormalom utca up to the street (photo 23,206)
    const L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, y0 = height(ax, az), y1 = height(bx, bz), k = Math.max(4, Math.round((y1 - y0) / (rails ? .15 : .185))), d = L / k, A = Math.atan2(ux, uz), S = [], R = [], at = (t, o, y) => V(ax + ux * t - uz * o, y, az + uz * t + ux * o);
    for (let i = 0; i < k; i++) { const t = (i + .5) * d, y = y0 + (y1 - y0) * (i + 1) / k, q = at(t, 0, y - .2); S.push(new T.BoxGeometry(wide, .4, d + .02).rotateY(A).translate(q.x, q.y + .03, q.z)); }
    const rod = (a, b, r) => { const e = b.clone().sub(a), l = e.length(); R.push(new T.CylinderGeometry(r, r, l, 8).translate(0, l / 2, 0).applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), e.normalize())).translate(a.x, a.y, a.z)); };
    if (rails) for (const s of [-1, 1]) { const H = t => y0 + (y1 - y0) * t / L; for (const h of [.9, .5]) rod(at(-.3, s * 1.12, H(0) + h), at(L + .3, s * 1.12, H(L) + h), .021); for (let t = 0; t <= L + .01; t += L / 4) { rod(at(t, s * 1.12, H(t) - .1), at(t, s * 1.12, H(t) + .9), .021); const q = at(t, s * 1.12, 0); addObstacle(q.x, q.z, .1, 'rail'); } }
    for (const [G, col, ro, me] of rails ? [[S, '#9a9890', .95, 0], [R, '#8f9699', .5, .5]] : [[S, '#8f8a7d', .95, 0]]) { const M = new T.Mesh(mergeGeometries(G), new T.MeshStandardMaterial({ color: col, roughness: ro, metalness: me })); M.castShadow = M.receiveShadow = true; scene.add(M); standalone(M); } }
}
