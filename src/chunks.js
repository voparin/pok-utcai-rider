// The bank's brush, its things and houses are each built as one long mesh: 700 m of it was drawn, and drawn again for the shadows, wherever one stood (2.1 of 9.4 million triangles at Vaci Mihaly ter, 300 m away).
// splitLong cuts such meshes into 64 m cells, so what is behind the camera or outside the shadow's box is left out; brush too far to tell apart is not drawn at all.
import * as T from 'three';
const CELL = 64;
export function splitLong(scene, mobile, least = 40000) {
  const thin = [], long = []; scene.updateMatrixWorld();
  scene.traverse(m => { if (!m.isMesh || m.isInstancedMesh || Array.isArray(m.material) || m.children.length || Object.keys(m.geometry.morphAttributes).length || m.geometry.groups.length || m.geometry.drawRange.count !== Infinity) return; let q = m, cls; while (q && !(cls = q.userData.cls)) q = q.parent; const g = m.geometry, n = (g.index ? g.index.count : g.attributes.position.count) / 3; if (cls === 'ground' || cls === 'sky' || n < least) return; g.computeBoundingBox(); const s = g.boundingBox.getSize(new T.Vector3()); if (Math.max(s.x, s.z) > CELL * 1.5) long.push([m, n, cls]); });
  for (const [m, n, cls] of long) { const g = m.geometry, ix = g.index?.array, P = g.attributes.position, cells = new Map();
    for (let t = 0; t < n; t++) { const a = ix ? ix[t * 3] : t * 3, k = Math.floor(P.getX(a) / CELL) + ',' + Math.floor(P.getZ(a) / CELL); let c = cells.get(k); if (!c) cells.set(k, c = []); c.push(t); }
    for (const c of cells.values()) { const G = new T.BufferGeometry(); let pick;
      if (ix) { const to = new Map(), I = new Uint32Array(c.length * 3); c.forEach((t, i) => { for (let j = 0; j < 3; j++) { const v = ix[t * 3 + j]; let w = to.get(v); if (w === undefined) to.set(v, w = to.size); I[i * 3 + j] = w; } }); G.setIndex(new T.BufferAttribute(I, 1)); pick = [...to.keys()]; } else { pick = new Uint32Array(c.length * 3); c.forEach((t, i) => { pick[i * 3] = t * 3; pick[i * 3 + 1] = t * 3 + 1; pick[i * 3 + 2] = t * 3 + 2; }); }
      for (const [name, A] of Object.entries(g.attributes)) { const w = A.itemSize, src = A.array, o = new src.constructor(pick.length * w); for (let i = 0; i < pick.length; i++) for (let j = 0; j < w; j++) o[i * w + j] = src[pick[i] * w + j]; G.setAttribute(name, new T.BufferAttribute(o, w, A.normalized)); }
      const q = new T.Mesh(G, m.material); q.castShadow = m.castShadow; q.receiveShadow = m.receiveShadow; q.renderOrder = m.renderOrder; q.visible = m.visible; q.customDepthMaterial = m.customDepthMaterial; q.userData = { ...m.userData, cls }; q.position.copy(m.position); q.quaternion.copy(m.quaternion); q.scale.copy(m.scale); m.parent.add(q);
      if (cls === 'veg') { G.computeBoundingSphere(); thin.push([q, m.localToWorld(G.boundingSphere.center.clone()), G.boundingSphere.radius]); } }
    m.removeFromParent(); g.dispose(); }
  const far = mobile ? 150 : 240; return cam => { for (const [q, c, r] of thin) q.geometry.setDrawRange(0, Math.hypot(c.x - cam.x, c.z - cam.z) - r < far ? Infinity : 0); }; // the draw range, not .visible: the season uses that one
}
