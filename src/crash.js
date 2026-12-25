// Crash mode (hidden, key G): what we drive into bends the vehicle where it was hit, in proportion to the speed, and it stays bent.
// Panels are cut finer only where they are hit and pushed in; wheels buckle, mirrors come off, glass cracks, pieces fall and lie about.
// Nothing here touches a vehicle while the mode is off; on foot (walk, pets) and on the sled nothing ever happens. Ride frame: -z forward, metres.
import * as T from 'three';
import { height, standalone } from './terrain.js';
import { bld } from './geo.js';
import { canvas, tex } from './textures.js';
// half width, reach to the front and to the back, height of the middle of a blow and how far up and down it goes, finest edge, the most a point may give
const V = {
  car: { crumple: 1, w: .9, f: 2.15, r: 1.8, y: .72, ry: .5, edge: .09, max: .45, paint: '#2b567f' },
  moto: { crumple: .4, w: .36, f: .75, r: 1.36, y: .68, ry: .6, edge: .05, max: .2, paint: '#7d1210' },
  bike: { crumple: .4, w: .3, f: .6, r: 1.25, y: .62, ry: .6, edge: .05, max: .16, paint: '#9c1b19' },
  scooter: { crumple: .4, w: .24, f: .38, r: .92, y: .45, ry: .65, edge: .04, max: .13, paint: '#d8452e' },
};
const GLASS = 160, SOLID = 110, LIFE = 60, cl = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a);
const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
// smooth noise of a place, so that points that coincide move together and no seam opens
function noise(x, y, z) { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let s = 0; for (let n = 0; n < 8; n++) { const a = n & 1, b = n >> 1 & 1, c = n >> 2; const w = (a ? x - i : 1 - x + i) * (b ? y - j : 1 - y + j) * (c ? z - k : 1 - z + k); s += w * hash(i + a, j + b, k + c); } return s * 2 - 1; }

// Split every long edge near the blow; the choice depends on the edge alone, so neighbouring triangles stay joined. A split
// triangle's first piece takes its place and the rest go to the end, so what is not struck is copied over in one go.
function refine(geo, M, at, reach, edge) {
  const names = Object.keys(geo.attributes), A = names.map(n => geo.attributes[n].array), size = names.map(n => geo.attributes[n].itemSize), P = names.indexOf('position'), n = geo.attributes.position.count, e = M.elements, at0 = [];
  let o = 0; for (let q = 0; q < names.length; q++) { at0.push(o); o += size[q]; }
  const Pos = A[P], R = new Float32Array(n * 3); for (let i = 0; i < n * 3; i += 3) { const x = Pos[i], y = Pos[i + 1], z = Pos[i + 2]; R[i] = e[0] * x + e[4] * y + e[8] * z + e[12]; R[i + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; R[i + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; }
  // a corner: all its values in a row, and its place in the vehicle's frame at the end
  const long = (ax, ay, az, bx, by, bz) => { const l2 = (ax - bx) ** 2 + (ay - by) ** 2 + (az - bz) ** 2; if (l2 <= edge * edge) return false; const l = Math.sqrt(l2), r = reach + l / 2; return ((ax + bx) / 2 - at.x) ** 2 + ((ay + by) / 2 - at.y) ** 2 + ((az + bz) / 2 - at.z) ** 2 < r * r; };
  const longV = (a, b) => long(a[o], a[o + 1], a[o + 2], b[o], b[o + 1], b[o + 2]), mid = (a, b) => a.map((v, i) => (v + b[i]) / 2);
  const corner = i => { const v = new Array(o + 3); for (let q = 0; q < names.length; q++) for (let c = 0; c < size[q]; c++) v[at0[q] + c] = A[q][i * size[q] + c]; v[o] = R[i * 3]; v[o + 1] = R[i * 3 + 1]; v[o + 2] = R[i * 3 + 2]; return v; };
  const split = (a, b, c, depth, out) => {
    let L = [longV(a, b), longV(b, c), longV(c, a)]; const k = L[0] + L[1] + L[2];
    if (!k || depth > 5) { out.push(a, b, c); return; }
    const turn = () => { [a, b, c] = [b, c, a]; L = [L[1], L[2], L[0]]; };
    if (k === 1) while (!L[0]) turn(); else if (k === 2) while (L[2]) turn();
    const d = depth + 1;
    if (k === 1) { const ab = mid(a, b); split(a, ab, c, d, out); split(ab, b, c, d, out); }
    else if (k === 2) { const ab = mid(a, b), bc = mid(b, c); split(ab, b, bc, d, out); split(a, ab, bc, d, out); split(a, bc, c, d, out); }
    else { const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a); split(a, ab, ca, d, out); split(ab, b, bc, d, out); split(ca, bc, c, d, out); split(ab, bc, ca, d, out); }
  };
  const where = [], pieces = []; let extra = 0;
  for (let t = 0; t < n; t += 3) {
    const i = t * 3; if (!(long(R[i], R[i + 1], R[i + 2], R[i + 3], R[i + 4], R[i + 5]) || long(R[i + 3], R[i + 4], R[i + 5], R[i + 6], R[i + 7], R[i + 8]) || long(R[i + 6], R[i + 7], R[i + 8], R[i], R[i + 1], R[i + 2]))) continue;
    const out = []; split(corner(t), corner(t + 1), corner(t + 2), 0, out); where.push(t); pieces.push(out); extra += out.length - 3;
  }
  if (!where.length) return geo;
  const B = A.map((a, q) => { const b = new Float32Array((n + extra) * size[q]); b.set(a); return b; }); let end = n;
  pieces.forEach((out, j) => out.forEach((v, k) => { const i = k < 3 ? where[j] + k : end++; for (let q = 0; q < names.length; q++) for (let c = 0; c < size[q]; c++) B[q][i * size[q] + c] = v[at0[q] + c]; }));
  const g = new T.BufferGeometry(); names.forEach((k, q) => g.setAttribute(k, new T.BufferAttribute(B[q], size[q]))); geo.dispose(); return g;
}
// How one point of the vehicle (ride frame, changed in place) gives under the blow h; true if it moved
function give(p, o, h, V1) {
  const rx = p.x - h.c.x, rz = p.z - h.c.z, t = rx * h.d.x + rz * h.d.z, lx = rx - t * h.d.x, lz = rz - t * h.d.z, dy = p.y - h.c.y;
  if (t > h.len || t < -.35) return false;
  const w = Math.exp(-(lx * lx + lz * lz) / (h.rl * h.rl) - (dy > 0 ? dy * dy / (V1.ry * V1.ry) : dy * dy / (V1.ry * V1.ry * 2))), q = 1 - cl(t / h.len, 0, 1), m = h.depth * w * Math.pow(q, 1.3);
  const u = cl(t / h.len, 0, 1), fold = h.depth * w * Math.sin(Math.PI * u) * (p.y > h.c.y ? .75 : .1); // sheet metal stands up in a ridge behind the blow
  if (m < .002 && fold < .002) return false;
  const f = 4.2, nx = noise(o.x * f, o.y * f, o.z * f), ny = noise(o.x * f + 17, o.y * f, o.z * f), nz = noise(o.x * f, o.y * f + 31, o.z * f), c = (m * .24 + fold * .16) * V1.crumple;
  p.x += h.d.x * m + nx * c; p.y += fold * (1 + .35 * nx) + ny * c; p.z += h.d.z * m + nz * c;
  const dx = p.x - o.x, ey = p.y - o.y, dz = p.z - o.z, l = Math.hypot(dx, ey, dz); if (l > V1.max) p.set(o.x + dx * V1.max / l, o.y + ey * V1.max / l, o.z + dz * V1.max / l); if (p.y < .03) p.y = Math.min(o.y, .03);
  return true;
}

export function createCrash(scene, bike) {
  const solidM = new T.MeshStandardMaterial({ roughness: .45, metalness: .25, side: T.DoubleSide }), glassM = new T.MeshStandardMaterial({ color: '#cfe4ea', roughness: .08, metalness: .6, side: T.DoubleSide, transparent: true, opacity: .75 });
  const shard = new T.BufferGeometry(); shard.setAttribute('position', new T.Float32BufferAttribute([-1, 0, -.6, 1, 0, -.2, -.1, 0, 1], 3)); shard.computeVertexNormals();
  const chunk = new T.BoxGeometry(2, .5, 1.3);
  const heap = (geo, mat, n, colour) => { const m = new T.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.receiveShadow = true; const Z = new T.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < n; i++) { m.setMatrixAt(i, Z); if (colour) m.setColorAt(i, new T.Color('#111111')); } m.userData.cls = 'other'; m.name = 'debris'; m.visible = false; scene.add(m); standalone(m); return { m, L: [], next: 0, n }; };
  const glass = heap(shard, glassM, GLASS), solid = heap(chunk, solidM, SOLID, true); let parts = []; // whole parts that came off
  // cracks in the windscreen of the car: a sheet in the frame between the two front pillars, drawn on as the blows add up
  const [cc, cg] = canvas(1024, 512), ct = tex(cc), screen = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ map: ct, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false }));
  screen.geometry.setAttribute('position', new T.Float32BufferAttribute([-.77, .955, -1.015, .77, .955, -1.015, -.62, 1.425, -.33, .62, 1.425, -.33], 3)); screen.geometry.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 1, 1], 2)); screen.geometry.setIndex([0, 1, 2, 1, 3, 2]); screen.name = 'cracks'; screen.visible = false;
  // the same cracks on the outer shell's windscreen, seen from outside (key C; bike.js shows it only there)
  { const o = new T.Mesh(new T.BufferGeometry(), screen.material); o.geometry.setAttribute('position', new T.Float32BufferAttribute([-.74, 1.045, -1.255, .74, 1.045, -1.255, -.58, 1.485, -.455, .58, 1.485, -.455], 3)); o.geometry.setAttribute('uv', screen.geometry.attributes.uv); o.geometry.setIndex([0, 1, 2, 1, 3, 2]); o.name = 'cracks-out'; o.visible = false; screen.add(o); }
  bike.build('car').g.add(screen); standalone(screen);
  const crack = (u, v, k) => {
    const x = u * 1024, y = (1 - v) * 512, R = 90 + k * 520, N = Math.round(9 + k * 16), A = []; cg.lineCap = 'round';
    for (let i = 0; i < N; i++) A.push((i + rnd(-.3, .3)) / N * Math.PI * 2);
    const rays = A.map(a => { const P = [[x, y]]; let r = 0, q = a; while (r < R * rnd(.5, 1.1)) { r += rnd(18, 55); q += rnd(-.16, .16); P.push([x + Math.cos(q) * r, y + Math.sin(q) * r]); } return P; });
    const line = (P, w, s) => { cg.strokeStyle = s; cg.lineWidth = w; cg.beginPath(); P.forEach(([a, b], i) => i ? cg.lineTo(a, b) : cg.moveTo(a, b)); cg.stroke(); };
    for (const P of rays) { line(P, 3.5, 'rgba(20,30,36,.35)'); line(P, 1.6, 'rgba(236,246,250,.66)'); }
    for (let ring = 1; ring <= 2 + Math.round(k * 4); ring++) for (let i = 0; i < N; i++) { const p = rays[i][Math.min(rays[i].length - 1, ring)], q = rays[(i + 1) % N][Math.min(rays[(i + 1) % N].length - 1, ring)]; if (Math.random() < .75) line([p, [(p[0] + q[0]) / 2 + rnd(-8, 8), (p[1] + q[1]) / 2 + rnd(-8, 8)], q], 1.1, 'rgba(236,246,250,.5)'); }
    const g = cg.createRadialGradient(x, y, 0, x, y, 25 + k * 80); g.addColorStop(0, 'rgba(240,248,250,.9)'); g.addColorStop(1, 'rgba(240,248,250,0)'); cg.fillStyle = g; cg.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < k * 700; i++) { const a = rnd(0, 7), r = Math.random() ** 2 * R * .5; cg.fillStyle = `rgba(232,244,248,${rnd(.25, .8)})`; cg.fillRect(x + Math.cos(a) * r, y + Math.sin(a) * r, rnd(2, 7), rnd(2, 7)); }
    ct.needsUpdate = true;
  };

  let on = false, clock = 0, last = -9, bent = []; // bent: what to put back
  const M4 = new T.Matrix4(), Mi = new T.Matrix4(), p = new T.Vector3(), o = new T.Vector3(), Q = new T.Quaternion();
  const toRide = (obj, g) => { const m = new T.Matrix4(); for (let q = obj; q && q !== g; q = q.parent) { q.updateMatrix(); m.premultiply(q.matrix); } return m; };

  // every rigid mesh of the vehicle itself: not the rider, not the cargo; wheels and wing mirrors are dealt with apart
  function panels(ride, f) { const walk = q => { if (q.userData.flesh || q === ride.bag || q === screen || /^(wheel|wing|cargo|mirror)/.test(q.name)) return; if (q.isMesh && !q.isSkinnedMesh) f(q); for (const c of q.children) walk(c); }; walk(ride.g); }
  function dent(mesh, g, h, V1) {
    M4.copy(toRide(mesh, g)); Mi.copy(M4).invert();
    let geo = mesh.geometry; if (!geo.boundingSphere) geo.computeBoundingSphere(); const s = geo.boundingSphere; if (p.copy(s.center).applyMatrix4(M4).distanceTo(h.c) > s.radius + h.len + .6) return;
    if (!mesh.userData.whole) { const c = geo.index ? geo.toNonIndexed() : geo.clone(); c.setAttribute('p0', c.attributes.position.clone()); mesh.userData.whole = geo; geo = c; bent.push(mesh); }
    geo = mesh.geometry = refine(geo, M4, h.c, h.len + .15, V1.edge);
    const P = geo.attributes.position, P0 = geo.attributes.p0, N = geo.attributes.normal, moved = new Uint8Array(P.count);
    const e = M4.elements; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), t = (e[0] * x + e[4] * y + e[8] * z + e[12] - h.c.x) * h.d.x + (e[2] * x + e[6] * y + e[10] * z + e[14] - h.c.z) * h.d.z; if (t > h.len || t < -.35) continue; p.set(x, y, z).applyMatrix4(M4); o.fromBufferAttribute(P0, i).applyMatrix4(M4); if (!give(p, o, h, V1)) continue; p.applyMatrix4(Mi); P.setXYZ(i, p.x, p.y, p.z); moved[i] = 1; }
    // creased metal catches the light flat by flat
    const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), n = new T.Vector3();
    if (N) for (let i = 0; i < P.count; i += 3) { if (!(moved[i] || moved[i + 1] || moved[i + 2])) continue; a.fromBufferAttribute(P, i); b.fromBufferAttribute(P, i + 1); c.fromBufferAttribute(P, i + 2); n.copy(c).sub(b).cross(a.sub(b)).normalize(); if (!n.lengthSq()) continue; for (let j = i; j < i + 3; j++) if (n.x * N.getX(j) + n.y * N.getY(j) + n.z * N.getZ(j) < 0) { n.negate(); break; } for (let j = i; j < i + 3; j++) N.setXYZ(j, n.x, n.y, n.z); }
    P.needsUpdate = true; if (N) N.needsUpdate = true; geo.computeBoundingSphere();
  }
  // a buckled wheel: out of true in a figure of eight, and flattened where it was struck
  function buckle(w, k, front) {
    w.traverse(m => {
      if (!m.isMesh) return;
      if (!m.userData.whole) { m.userData.whole = m.geometry; m.geometry = m.geometry.clone(); bent.push(m); }
      const P = m.geometry.attributes.position; let R = 0; for (let i = 0; i < P.count; i++) R = Math.max(R, Math.hypot(P.getY(i), P.getZ(i))); const A = R * (.04 + .2 * k), a0 = front ? Math.PI : 0, have = m.userData.warp || 0;
      for (let i = 0; i < P.count; i++) { const y = P.getY(i), z = P.getZ(i), r = Math.hypot(y, z), th = Math.atan2(y, z), s = 1 - .22 * k * Math.max(0, Math.cos(th - a0)) ** 6 * (r / R); P.setXYZ(i, cl(P.getX(i) + A * Math.sin(2 * th + have) * (r / R) ** 2, -.13 - Math.abs(P.getX(i)) * .2, .13 + Math.abs(P.getX(i)) * .2), y * s, z * s); }
      m.userData.warp = have + .7; P.needsUpdate = true; m.geometry.computeVertexNormals(); m.geometry.computeBoundingSphere();
    });
  }

  function drop(heap, x, y, z, vx, vy, vz, size, colour) {
    const i = heap.next; heap.next = (i + 1) % heap.n; heap.L[i] = { x, y, z, vx, vy, vz, size, ax: rnd(0, 6), ay: rnd(0, 6), az: rnd(0, 6), wx: rnd(-14, 14), wy: rnd(-14, 14), wz: rnd(-14, 14), life: LIFE, rest: false }; heap.m.visible = true; if (colour) { heap.m.setColorAt(i, new T.Color(colour)); heap.m.instanceColor.needsUpdate = true; }
  }
  // a whole wing mirror comes off with its housing
  function tear(w, out) {
    if (!w.visible) return false; w.updateWorldMatrix(true, true); const c = w.clone(true); for (const q of [...c.children]) if (q.name.startsWith('mirror-')) c.remove(q); w.matrixWorld.decompose(c.position, c.quaternion, c.scale); c.userData.cls = 'other'; scene.add(c);
    const q = { o: c, x: c.position.x, y: c.position.y, z: c.position.z, vx: out.x, vy: rnd(.6, 1.6), vz: out.z, ax: c.rotation.x, ay: c.rotation.y, az: c.rotation.z, wx: rnd(-8, 8), wy: rnd(-8, 8), wz: rnd(-8, 8), size: .06, life: LIFE, rest: false }; parts.push(q); if (parts.length > 4) scene.remove(parts.shift().o);
    for (let i = 0; i < 12; i++) drop(glass, q.x, q.y, q.z, out.x + rnd(-1, 1), rnd(0, 1.8), out.z + rnd(-1, 1), rnd(.012, .03));
    w.visible = false; return true;
  }
  const fall = (q, dt) => {
    q.life -= dt; if (q.rest) return false; q.vy -= 9.81 * dt; const x = q.x + q.vx * dt, z = q.z + q.vz * dt; if (bld(x, z) < .03 && bld(q.x, q.z) >= .03) { q.vx *= -.3; q.vz *= -.3; } else { q.x = x; q.z = z; }
    q.y += q.vy * dt; q.ax += q.wx * dt; q.ay += q.wy * dt; q.az += q.wz * dt; const g = height(q.x, q.z) + (q.o ? q.size : .006 + Math.random() * .002);
    if (q.y <= g) { q.y = g; if (q.vy < -1.2) { q.vy *= -.28; q.vx *= .6; q.vz *= .6; q.wx *= .5; q.wy *= .5; q.wz *= .5; } else { q.vy = 0; const s = Math.exp(-7 * dt); q.vx *= s; q.vz *= s; q.ax = q.az = 0; q.wx = q.wz = 0; q.wy *= s; if (Math.hypot(q.vx, q.vz) < .08) q.rest = true; } }
    return true;
  };
  const E = new T.Euler(), S = new T.Vector3(), Zero = new T.Matrix4().makeScale(0, 0, 0);
  const lay = (heap, dt) => { let any = false; heap.L.forEach((q, i) => { if (!q) return; const moved = fall(q, dt); if (q.life <= 0) { heap.m.setMatrixAt(i, Zero); heap.L[i] = null; any = true; return; } if (!moved && q.drawn) return; q.drawn = q.rest; any = true; heap.m.setMatrixAt(i, M4.compose(p.set(q.x, q.y, q.z), Q.setFromEuler(E.set(q.ax, q.ay, q.az)), S.setScalar(q.size))); }); if (any) heap.m.instanceMatrix.needsUpdate = true; };
  const sweep = () => { for (const h of [glass, solid]) { h.L.length = 0; h.next = 0; for (let i = 0; i < h.n; i++) h.m.setMatrixAt(i, Zero); h.m.instanceMatrix.needsUpdate = true; h.m.visible = false; } for (const q of parts) scene.remove(q.o); parts = []; };

  // the vehicle as new; what already lies on the road stays unless the mode is switched off
  function repair() {
    for (const m of bent) { m.geometry.dispose(); m.geometry = m.userData.whole; delete m.userData.whole; delete m.userData.warp; }
    bent = [];
    for (const k in bike.rides) bike.rides[k].g.traverse(q => { if ((q.name === 'cargo' || q === bike.rides[k].bag) && q.userData.p0) q.position.copy(q.userData.p0); if (/^wing/.test(q.name)) q.visible = true; if (/^wheel/.test(q.name)) { q.rotation.y = 0; if (q.userData.p0) q.position.copy(q.userData.p0); } });
    cg.clearRect(0, 0, 1024, 512); ct.needsUpdate = true; screen.visible = false; const had = bike.dmg; bike.dmg = null; last = -9; if (had) bike.setNight(bike.night);
  }

  return {
    get on() { return on; }, get count() { return { glass: glass.L.filter(Boolean).length, solid: solid.L.filter(Boolean).length, parts: parts.length, caps: [glass.n, solid.n, 4] }; },
    toggle() { on = !on; if (!on) { repair(); sweep(); } return on; }, repair,
    update(dt) { clock += dt; if (!glass.m.visible && !solid.m.visible && !parts.length) return; lay(glass, dt); lay(solid, dt); parts = parts.filter(q => { fall(q, dt); if (q.life <= 0) { scene.remove(q.o); return false; } q.o.position.set(q.x, q.y, q.z); q.o.rotation.set(q.ax, q.ay, q.az); return true; }); },
    // s: speed into the obstacle; (nx, nz): from the obstacle towards us; at: which collision circle, metres ahead of the middle
    hit(kind, s, nx, nz, at = 0) {
      const V1 = V[bike.mode]; if (!on || !V1 || kind === 'person' || s < 1.4 || clock - last < .35) return false; last = clock;
      const k = cl((s - 1.2) / (bike.M.drive ? 11 : 6), .04, 1), car = bike.mode === 'car', ride = bike.rides[bike.mode], g = ride.g, sn = Math.sin(bike.a), cs = Math.cos(bike.a), lx = -nx * cs + nz * sn, lz = -(nx * sn + nz * cs);
      const endOn = Math.abs(lz) >= Math.abs(lx) * .7, front = endOn ? lz > 0 : at >= 0, c = new T.Vector3(0, V1.y, 0), d = new T.Vector3();
      if (endOn) { const off = Math.abs(lx) > .15 ? -Math.sign(lx) : Math.random() < .5 ? -1 : 1; c.x = off * V1.w * cl(Math.abs(lx) * 1.4 + rnd(.1, .45), 0, .9); c.z = front ? -V1.f : V1.r; d.set(lx * .35, 0, Math.sign(lz) || 1); }
      else { c.x = lx > 0 ? -V1.w : V1.w; c.z = cl(-at - lz * .6, -V1.f * .8, V1.r * .8); d.set(Math.sign(lx), 0, lz * .3); }
      d.normalize(); const side = Math.sign(c.x) || 1;
      const h = { c, d, depth: (car ? .09 + .36 * k : .035 + .13 * k) * (endOn ? 1 : .65), len: car ? (endOn ? .55 + .6 * k : .5 + .2 * k) : .35 + .3 * k, rl: car ? .5 + .5 * k : .3 + .2 * k };
      const D = bike.dmg ||= { total: 0, pull: 0, twist: 0, wobble: 0, lamp: false, blows: 0, glass: 0, off: [], pose() { pose(); } };
      D.blows++; D.total = Math.min(1, D.total + .04 + k * .65); if (k > .2) { D.pull = cl(D.pull + side * (k - .1) * .9, -1, 1); if (!car) D.twist = cl(D.twist + side * (k - .1) * .5, -.4, .4); } if (!car) D.wobble = Math.min(1, D.wobble + k * .9);
      panels(ride, m => dent(m, g, h, V1));
      // wheels go with their forks, and buckle
      g.traverse(w => {
        if (!/^wheel/.test(w.name)) return; const isFront = w.name === 'wheel-f'; if (isFront !== front) return; const m = toRide(w.parent, g), inv = m.clone().invert(), at0 = (w.userData.p0 ||= w.position.clone());
        p.copy(w.position).applyMatrix4(m); o.copy(at0).applyMatrix4(m); if (give(p, o, { ...h, depth: h.depth * .7, c: new T.Vector3(h.c.x * .3, p.y, h.c.z) }, V1)) { p.y = o.y; p.x = o.x + (p.x - o.x) * .4; w.position.copy(p.applyMatrix4(inv)); } if (k > .08) buckle(w, k, isFront);
      });
      // what rides on it goes with it: the basket's load and the bag
      if (!car) for (const q of [g.getObjectByName('cargo'), ride.bag]) { if (!q || !q.parent) continue; const at0 = (q.userData.p0 ||= q.position.clone()), m = toRide(q.parent, g), centre = q === ride.bag ? at0 : new T.Vector3(.02, .86, -.23); o.copy(centre).applyMatrix4(m); p.copy(o).add(q.position).sub(at0); if (give(p, o, h, V1)) { const v0 = o.clone(); q.position.copy(at0).add(p.applyMatrix4(m.clone().invert())).sub(v0.applyMatrix4(m.clone().invert())); } }
      // wing mirrors: the one on the side that was struck, both when it is a very hard blow
      const out = new T.Vector3();
      g.traverse(w => { if (!/^wing/.test(w.name) || !w.visible) return; const sd = w.name.endsWith('left') ? -1 : 1; if ((!endOn && sd === side && k > .08) || (sd === side && k > .35) || k > .75) { out.set((cs * -sd) * rnd(.8, 2) + sn * bike.v * .2, 0, (-sn * -sd) * rnd(.8, 2) + cs * bike.v * .2); if (tear(w, out)) D.off.push(w.name); } });
      if (car && k > .2 && (front || !endOn)) { D.glass = Math.min(1, D.glass + k); crack(cl(.5 + side * rnd(.05, .33), .08, .92), rnd(.25, .65), k); if (D.glass > .8) crack(rnd(.15, .85), rnd(.2, .8), k * .45); screen.visible = true; }
      if (front && k > .18) D.lamp = true;
      // pieces off the place that was struck
      const wx = bike.x - c.x * cs - c.z * sn, wz = bike.z + c.x * sn - c.z * cs, wy = height(bike.x, bike.z) + c.y, px = wx + nx * .12, pz = wz + nz * .12;
      const v = () => [nx * rnd(.2, 1 + s * .2) + rnd(-1, 1) * (.4 + k * 1.4), rnd(0, 1.2 + k * 2.2), nz * rnd(.2, 1 + s * .2) + rnd(-1, 1) * (.4 + k * 1.4)];
      const glassy = Math.round(k * (car ? 60 : bike.mode === 'moto' ? 30 : 8)) + (front && k > .18 ? 8 : 0), bits = Math.round(2 + k * (car ? 34 : 16));
      for (let i = 0; i < glassy; i++) drop(glass, px + rnd(-.25, .25), wy + rnd(-.1, .15), pz + rnd(-.25, .25), ...v(), rnd(.008, car ? .035 : .022));
      for (let i = 0; i < bits; i++) drop(solid, px + rnd(-.3, .3), wy + rnd(-.25, .15), pz + rnd(-.3, .3), ...v(), rnd(.008, car ? .05 : .025) * (i % 7 ? 1 : 1.8), i % 3 ? '#17181a' : V1.paint);
      bike.setNight(bike.night); return true;
    },
  };
  // what has to be set again after the vehicle has posed itself each frame
  function pose() {
    const D = bike.dmg, ride = bike.rides[bike.mode]; if (!D) return;
    if (bike.mode === 'car') { const w = ride.g.getObjectByName('helm'); if (w) w.rotation.z -= D.pull * .45; return; }
    ride.bars.rotation.y += D.twist; const f = ride.bars.getObjectByName('wheel-f'); if (f) { f.rotation.order = 'YXZ'; f.rotation.y = -D.twist * .8; }
  }
}
