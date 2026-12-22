import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { map, pts, rng, isGrass, road, path, bld, parking, play, addObstacle, DRIVE, BOUNDS, polySD } from './geo.js';
import { box, tint, instanced } from './buildings.js';
import { canvas, tex } from './textures.js';
import { createPlaces } from './places.js';
import { createStreet, things, settle, facing, orangeBench, bollards } from './street.js';
const cyl = (r, h, x = 0, y = 0, z = 0, s = 8) => new T.CylinderGeometry(r, r, h, s).translate(x, y + h / 2, z);
const pipe = (a, b, r) => { const A = new T.Vector3(...a), d = new T.Vector3(...b).sub(A), l = d.length(); return new T.CylinderGeometry(r, r, l, 7).translate(0, l / 2, 0).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())).translate(...a); };
export function createProps(scene) {
  const r = rng(99), vc = new T.MeshStandardMaterial({ vertexColors: true, roughness: .7 }), inB = (x, z) => x > BOUNDS.x0 && x < BOUNDS.x1 && z > BOUNDS.z0 && z < BOUNDS.z1;
  // Lamps where the photos show them
  const lamps = things.lamps.map(([x, z]) => settle(x, z, { rd: .5, wall: .9, walk: .15 })).filter(Boolean).map(([x, z]) => ({ x, z, r: facing(x, z) }));
  lamps.forEach(l => { l.big = road(l.x, l.z) < 3; addObstacle(l.x, l.z, .12, 'post'); });
  const big = lamps.filter(l => l.big), small = lamps.filter(l => !l.big), post = new T.MeshStandardMaterial({ color: '#a19d94', roughness: .9 }), glow = new T.MeshStandardMaterial({ color: '#e9e6da', emissive: '#ffcf8a', emissiveIntensity: 0 });
  instanced(scene, mergeGeometries([new T.CylinderGeometry(.11, .19, 7.4, 4).rotateY(Math.PI / 4).toNonIndexed().translate(0, 3.7, 0), pipe([0, 7.3, 0], [0, 7.44, 1.4], .035).toNonIndexed(), box(.26, .14, .62, 0, 7.47, 1.6).toNonIndexed()]), post, big); instanced(scene, box(.2, .04, .5, 0, 7.37, 1.6), glow, big, { shadow: false });
  instanced(scene, mergeGeometries([new T.CylinderGeometry(.09, .15, 4.8, 4).rotateY(Math.PI / 4).toNonIndexed().translate(0, 2.4, 0), box(.3, .16, .5, 0, 4.86, .12).toNonIndexed()]), post, small); instanced(scene, box(.24, .05, .4, 0, 4.76, .14), glow, small, { shadow: false });
  const [pc, pg] = canvas(128); const gr = pg.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,190,110,.75)'); gr.addColorStop(.4, 'rgba(255,170,90,.28)'); gr.addColorStop(1, 'rgba(255,160,80,0)'); pg.fillStyle = gr; pg.fillRect(0, 0, 128, 128);
  const pool = new T.MeshBasicMaterial({ map: tex(pc), transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: 0, color: new T.Color(2.2, 2.2, 2.2), polygonOffset: true, polygonOffsetFactor: -4, fog: false }); const pools = instanced(scene, new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), pool, lamps.map(l => ({ x: l.x + (l.big ? Math.sin(l.r) * 1.6 : 0), z: l.z + (l.big ? Math.cos(l.r) * 1.6 : 0), y: .03, s: l.big ? 17 : 11 })), { shadow: false });
  const [hc, hg] = canvas(64); const h2 = hg.createRadialGradient(32, 32, 0, 32, 32, 32); h2.addColorStop(0, 'rgba(255,225,170,1)'); h2.addColorStop(.2, 'rgba(255,190,110,.35)'); h2.addColorStop(1, 'rgba(255,170,90,0)'); hg.fillStyle = h2; hg.fillRect(0, 0, 64, 64);
  const hp = new Float32Array(lamps.flatMap(l => l.big ? [l.x + Math.sin(l.r) * 1.6, 7.33, l.z + Math.cos(l.r) * 1.6] : [l.x, 4.7, l.z])), hG = new T.BufferGeometry(); hG.setAttribute('position', new T.BufferAttribute(hp, 3)); const halo = new T.PointsMaterial({ map: tex(hc), size: 3.2, transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: 0, fog: false }), halos = new T.Points(hG, halo); scene.add(halos);

  // Benches face the nearest path
  const face = (x, z) => { let b = [9, 0]; for (let a = 0; a < 6.28; a += .4) { const d = Math.min(path(x + Math.sin(a) * 1.5, z + Math.cos(a) * 1.5), road(x + Math.sin(a) * 1.5, z + Math.cos(a) * 1.5)); if (d < b[0]) b = [d, a]; } return b[1]; };
  const wood = '#8a5a34', grey = '#a39c90', slat = '#8d8376', iron = '#15191b'; // black tube frame with curled arms, weathered planks
  const curve = (P, rad) => new T.TubeGeometry(new T.CatmullRomCurve3(P.map(p => new T.Vector3(...p))), 18, rad, 6), bench = mergeGeometries([...[-.2, -.03, .14].map(z => box(1.62, .04, .15, 0, .45, z)), ...[.64, .82].map((y, i) => box(1.62, .15, .035).rotateX(-.2).translate(0, y, -.3 - i * .04))].map(g => tint(g, slat)).concat([-.84, .84].flatMap(x => [tint(curve([[x, 0, -.3], [x, .3, -.27], [x, .44, -.1], [x, .44, .16], [x, .32, .28], [x, 0, .3]], .028), iron), tint(curve([[x, .4, -.24], [x, .92, -.36]], .026), iron), tint(curve([[x, .62, -.3], [x, .7, -.05], [x, .68, .2], [x, .55, .32], [x, .4, .26]], .026), iron)])));
  const B = things.benches.map(([x, z]) => settle(x, z, { rd: .9, wall: .7, walk: .35 })).filter(Boolean).map(([x, z], i) => ({ x, z, r: face(x, z), o: i % 5 < 2 })).filter(b => Math.hypot(b.x + 444, b.z - 9.3) > 7);
  instanced(scene, bench, vc, B.filter(b => !b.o)); instanced(scene, orangeBench(), vc, B.filter(b => b.o)); B.forEach(b => addObstacle(b.x, b.z, .55, 'bench'));
  createStreet(scene, vc);

  // Courtyard life: carpet frames, ping-pong tables, clothes lines, recycling islands
  const spots = (n, clr, test) => { const o = []; for (let i = 0; i < 6000 && o.length < n; i++) { const x = -470 + r() * 910, z = -330 + r() * 540; if (isGrass(x, z, 2) && bld(x, z) > 3.2 && test(x, z) && o.every(q => Math.hypot(q.x - x, q.z - z) > clr)) { o.push({ x, z, r: r() * 3.14 }); addObstacle(x, z, .8, 'frame'); } } return o; };
  const near = (x, z) => map.b.some(b => b.c && Math.abs(b.cx - x) < 45 && Math.abs(b.cz - z) < 45 && polySD(b.poly, x, z) < 14);
  const red = '#b02a20'; instanced(scene, mergeGeometries([pipe([-1.1, 0, 0], [-1.1, 1.9, 0], .035), pipe([1.1, 0, 0], [1.1, 1.9, 0], .035), pipe([-1.1, 1.9, 0], [1.1, 1.9, 0], .035), pipe([-1.1, 1.2, .5], [1.1, 1.2, .5], .035), pipe([-1.1, 0, .5], [-1.1, 1.2, .5], .035), pipe([1.1, 0, .5], [1.1, 1.2, .5], .035), pipe([-1.1, 1.2, .5], [-1.1, 1.9, 0], .03), pipe([1.1, 1.2, .5], [1.1, 1.9, 0], .03)].map(g => tint(g, red))), vc, spots(34, 45, near));
  instanced(scene, mergeGeometries([tint(box(2.74, .09, 1.52, 0, .74, 0), '#8f958f'), tint(box(.04, .2, 1.5, 0, .88, 0), '#555b58'), tint(box(.25, .7, 1.1, -.8, .35, 0), grey), tint(box(.25, .7, 1.1, .8, .35, 0), grey)]), vc, spots(12, 90, near));
  // Playground kit
  createPlaces(scene); for (const a of map.areas)
    if (a.k === 'pitch' && a.sp === 'soccer') { const p = pts(a.p); let l = [0]; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length], d = Math.hypot(q[0] - p[i][0], q[1] - p[i][1]); if (d > l[0]) l = [d, (q[0] - p[i][0]) / d, (q[1] - p[i][1]) / d]; } const cx = p.reduce((s, q) => s + q[0], 0) / p.length, cz = p.reduce((s, q) => s + q[1], 0) / p.length; instanced(scene, mergeGeometries([pipe([-1.5, 0, 0], [-1.5, 2, 0], .05), pipe([1.5, 0, 0], [1.5, 2, 0], .05), pipe([-1.5, 2, 0], [1.5, 2, 0], .05)]), new T.MeshStandardMaterial({ color: '#e8e8e8' }), [-1, 1].map(s => ({ x: cx + l[1] * s * l[0] * .44, z: cz + l[2] * s * l[0] * .44, r: Math.atan2(l[1], l[2]) }))); }
  // Wire fences
  const [fc, fg] = canvas(128); fg.strokeStyle = '#8b938c'; fg.lineWidth = 3; for (let i = -4; i < 9; i++) { fg.beginPath(); fg.moveTo(i * 32, 0); fg.lineTo(i * 32 + 128, 128); fg.moveTo(i * 32 + 128, 0); fg.lineTo(i * 32, 128); fg.stroke(); } fg.fillStyle = '#5c6a5e'; fg.fillRect(0, 0, 128, 7); fg.fillRect(0, 0, 6, 128);
  const fences = []; for (const f of map.fences) { const p = pts(f); for (let i = 1; i < p.length; i++) { const dx = p[i][0] - p[i - 1][0], dz = p[i][1] - p[i - 1][1], L = Math.hypot(dx, dz), n = Math.ceil(L / 2); for (let k = 0; k < n; k++) { const x = p[i - 1][0] + dx * (k + .5) / n, z = p[i - 1][1] + dz * (k + .5) / n; if (road(x, z) < 1 || path(x, z) < .8 || bld(x, z) < 0 || !inB(x, z)) continue; fences.push({ x, z, r: Math.atan2(-dz, dx), s: [L / n, 1.3, 1] }); addObstacle(x, z, .8, 'fence'); } } }
  instanced(scene, new T.PlaneGeometry(1, 1).translate(0, .5, 0), new T.MeshStandardMaterial({ map: tex(fc), alphaTest: .35, side: T.DoubleSide }), fences, { shadow: false });
  // The octagonal fountain on Római sétány: pale stone rim, turquoise lining, dry most of the year
  { const P = [[3.55, 0], [3.55, .42], [3.72, .46], [3.72, .6], [3.15, .6], [3.15, .46], [2.95, .44], [2.95, .3], [2.75, .28], [2.75, .1], [0, .1]].map(p => new T.Vector2(...p)), col = ['#b3a48f', '#c4b6a2', '#d3c7b4', '#d3c7b4', '#bfb19c', '#3f9d94', '#4fb0a4', '#3f9d94', '#a79c8a', '#8b8478'];
    const g = mergeGeometries(col.map((c, i) => { const q = new T.LatheGeometry([P[i], P[i + 1]], 8).toNonIndexed(); q.computeVertexNormals(); return tint(q, c); }).concat([[0, 0], [1.6, .4], [-1.3, 1.1]].map(([x, z]) => tint(cyl(.03, .5, x, .1, z).toNonIndexed(), '#8f8a80')))), m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .9, side: T.DoubleSide })); m.position.set(-400.2, 0, -82.2); m.rotation.y = .39; m.castShadow = m.receiveShadow = true; scene.add(m); addObstacle(-400.2, -82.2, 3.6, 'wall'); }
  streetSigns(scene, inB); busStops(scene, vc);
  return n => { glow.emissiveIntensity = n * 5; pool.opacity = Math.max(0, n * 1.1 - .3); halo.opacity = Math.max(0, n * 1.1 - .2); pools.visible = halos.visible = n > .3; };
}
function streetSigns(scene, inB) { // Budapest style: white plate, district above, street name below
  const names = [...new Set(map.roads.filter(r => r.n && DRIVE.has(r.k)).map(r => r.n))].slice(0, 64), [c, g] = canvas(1024, 64 * names.length / 1 | 0);
  names.forEach((n, i) => { const y = i * 64; g.fillStyle = '#f4f3ee'; g.fillRect(0, y, 1024, 64); g.strokeStyle = '#1d1f22'; g.lineWidth = 2; g.strokeRect(4, y + 4, 316, 56); g.fillStyle = '#17191c'; g.textAlign = 'center'; g.font = '500 14px Barlow'; g.fillText('III. ker.  Rómaifürdő', 162, y + 20); g.font = '600 32px Barlow Condensed'; g.fillText(n, 162, y + 50, 300); });
  const nodes = new Map(); for (const r of map.roads) if (r.n && DRIVE.has(r.k)) { const p = pts(r.p); p.forEach((q, i) => { const k = q.join(); if (!nodes.has(k)) nodes.set(k, { q, w: 0, s: [] }); const o = p[i + 1] || p[i - 1], n = nodes.get(k); n.w = Math.max(n.w, r.w); if (!n.s.some(s => s.n === r.n)) n.s.push({ n: r.n, a: Math.atan2(o[0] - q[0], o[1] - q[1]) }); }); }
  const P = [], N = [], U = [], I = [], posts = [];
  for (const { q, w, s } of nodes.values()) if (s.length > 1 && inB(...q)) {
    let at; for (let a = .8; a < 7 && !at; a += .5) for (const d of [w / 2 + 1.2, w / 2 + 2.6]) { const x = q[0] + Math.sin(a) * d, z = q[1] + Math.cos(a) * d; if (isGrass(x, z, .2) && bld(x, z) > .6) { at = [x, z]; break; } }
    if (!at || posts.some(p => Math.hypot(p.x - at[0], p.z - at[1]) < 14)) continue; posts.push({ x: at[0], z: at[1] }); addObstacle(at[0], at[1], .08, 'post');
    { const a = s[0].a; posts[posts.length - 1] = { x: at[0] + Math.sin(a) * .58, z: at[1] + Math.cos(a) * .58 }; posts.push({ x: at[0] - Math.sin(a) * .58, z: at[1] - Math.cos(a) * .58 }); }
    s.slice(0, 1).forEach((t, k) => { const i = names.indexOf(t.n); if (i < 0) return; const dx = Math.sin(t.a), dz = Math.cos(t.a), y = .62 + k * .27; for (const f of [1, -1]) { const e = P.length / 3; for (const [a, b] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { P.push(at[0] + dx * a * .55 * f + dz * f * .035, y + b * .24, at[1] + dz * a * .55 * f - dx * f * .035); N.push(dz * f, 0, -dx * f); U.push((a < 0 ? 324 : 0) / 1024, 1 - (i + 1 - b) / names.length); } I.push(e, e + 2, e + 1, e, e + 3, e + 2); } });
  }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); G.setIndex(I);
  scene.add(new T.Mesh(G, new T.MeshStandardMaterial({ map: tex(c), roughness: .5, side: T.DoubleSide }))); instanced(scene, cyl(.035, 1.2), new T.MeshStandardMaterial({ color: '#e6e5df', roughness: .6 }), posts);
}
function busStops(scene, vc) {
  const L = map.stops.map(({ p: [x, z] }) => { let b = [9, 0]; for (let a = 0; a < 6.28; a += .2) { const d = road(x + Math.sin(a) * 2.5, z + Math.cos(a) * 2.5); if (d < b[0]) b = [d, a]; } let k = 0; while (road(x, z) < 1.1 && k++ < 14) { x -= Math.sin(b[1]) * .5; z -= Math.cos(b[1]) * .5; } return { x, z, r: b[1] }; }).filter(s => bld(s.x, s.z) > 1.6);
  L.forEach(s => addObstacle(s.x, s.z, 1.1, 'frame'));
  instanced(scene, mergeGeometries([...[-.72, .72].map(z => tint(box(3.8, .07, .07, 0, 2.42, z), '#7d8486')), ...[-1.8, 0, 1.8].map(x => tint(box(.06, .06, 1.5, x, 2.42, 0), '#7d8486')), ...[[-1.8, -.65], [0, -.65], [1.8, -.65]].map(([x, z]) => tint(box(.07, 2.4, .07, x, 1.2, z), '#7d8486')), tint(box(2.4, .05, .36, -.4, .48, -.4), '#8a6a4a'), tint(box(.16, 1.95, 1.25, 1.84, 1.15, 0), '#1a1c1e'), tint(cyl(.035, 2.9, 2.9, 0, .6), '#8b8f90'), tint(box(.5, .62, .04, 2.9, 2.6, .6), '#1e5fae'), tint(box(.4, .2, .05, 2.9, 2.62, .6), '#f2f2ee')]), vc, L);
  const glass = new T.MeshStandardMaterial({ color: '#9cc4bd', transparent: true, opacity: .34, roughness: .08 }); instanced(scene, mergeGeometries([box(3.5, 1.8, .03, 0, 1.3, -.66), box(3.8, .03, 1.45, 0, 2.47, 0)]), glass, L, { shadow: false });
  { const [c, g] = canvas(256, 384); g.fillStyle = '#27566b'; g.fillRect(0, 0, 256, 384); g.fillStyle = '#e8b04a'; g.beginPath(); g.arc(128, 170, 78, 0, 7); g.fill(); g.fillStyle = '#27566b'; g.fillRect(0, 200, 256, 60); g.fillStyle = '#f3efe2'; g.textAlign = 'center'; g.font = '600 54px Barlow Condensed'; g.fillText('RÓMAIFÜRDŐ', 128, 310, 230); g.font = '500 26px Barlow'; g.fillText('nyáron is, télen is', 128, 348, 220); const m = new T.MeshStandardMaterial({ map: tex(c), roughness: .3 }), q = new T.PlaneGeometry(1.05, 1.62); instanced(scene, mergeGeometries([q.clone().rotateY(Math.PI / 2).translate(1.93, 1.2, 0), q.clone().rotateY(-Math.PI / 2).translate(1.75, 1.2, 0)]), m, L, { shadow: false }); }
  bollards(scene);
}
