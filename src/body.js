// Your own body as you see it: hands that really hold things, sleeves and trousers that bend at the joint, shoes, a torso for the shadow.
// Everything is in the ride's frame: origin on the ground, -z forward, metres.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import H from './hand.json';
import { canvas, tex } from './textures.js';
import { mobile } from './geo.js';
export const V = (x, y, z) => new T.Vector3(x, y, z);
const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer, i16 = (s, k) => Float32Array.from(new Int16Array(bytes(s)), v => v / k);

// ---- Materials ----------------------------------------------------------------------------
const NOISE = `float hs(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));} float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 dent(vec3 sp,vec3 n,float h,float fd){vec2 dh=vec2(dFdx(h),dFdy(h));vec3 sx=dFdx(sp),sy=dFdy(sp),r1=cross(sy,n),r2=cross(n,sx);float d=dot(sx,r1)*fd;return normalize(abs(d)*n-sign(d)*(dh.x*r1+dh.y*r2));}`;
// aD = nail plate coordinates and distance to the nearest knuckle (cm), aE = open sky and warmth, aR = place on the open hand
function handMat(glove) {
  const m = new T.MeshStandardMaterial({ color: glove ? '#1b1a1a' : '#d19a7c', roughness: glove ? .52 : .56 });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aD; attribute vec2 aE; attribute vec3 aR; varying vec4 vD; varying vec2 vE; varying vec3 vR;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvD=aD; vE=aE; vR=aR;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vD; varying vec2 vE; varying vec3 vR; float nailM; float hgt; ${NOISE}`)
      .replace('#include <map_fragment>', `float big=ns(vR*90.), fine=ns(vR*900.), pore=ns(vR*2300.); float kn=exp(-vD.w*vD.w*5.);
        ${glove ? `nailM=0.; float seam=1.-smoothstep(.0,.05,abs(abs(vD.w)-1.15)); hgt=kn*sin(vD.w*15.+big*3.)*.00035+(fine-.5)*.00022+(pore-.5)*.0001-seam*.0004; diffuseColor.rgb*=(.8+.5*big+.25*fine)*(1.-.35*seam); diffuseColor.rgb*=mix(.35,1.,vE.x);`
        : `float e=length(vec2(pow(abs(vD.x),2.4),pow(abs(vD.y),2.6))); nailM=(1.-smoothstep(.8,.98,e))*smoothstep(.15,.4,vD.z); float rim=smoothstep(.75,1.,e)*(1.-smoothstep(1.,1.35,e))*smoothstep(.1,.4,vD.z);
        hgt=kn*(sin(vD.w*21.+big*4.)*.00016-.0001)+(fine-.5)*.00012+(pore-.5)*.00005+nailM*.00035-rim*.0002;
        vec3 sk=diffuseColor.rgb*(.9+.2*big)*(.95+.1*fine); sk=mix(sk,sk*vec3(1.12,.74,.68),clamp(vE.y*.75+(big-.5)*.35,0.,1.)); sk*=1.-kn*.16*(.5+.5*sin(vD.w*21.+big*4.));
        vec3 nl=mix(vec3(.74,.42,.34),vec3(.80,.62,.52),smoothstep(.62,.8,vD.y)); nl=mix(nl,vec3(.79,.54,.45),(1.-smoothstep(.0,.25,abs(vD.y+.75)))*.6); sk=mix(sk,nl,nailM*.85); sk*=1.-rim*.35; sk*=mix(vec3(.42,.2,.15),vec3(1.),smoothstep(0.,.85,vE.x)); diffuseColor.rgb=sk;`}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor+(fine-.5)*.12,.24,nailM);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=dent(-vViewPosition,normal,hgt,faceDirection);');
  }; m.customProgramCacheKey = () => 'hand' + !!glove; return m;
}
const texs = {}; // woven, knitted and leather grain, tileable
function weave(kind) {
  if (texs[kind]) return texs[kind]; const S = 128, [c, g] = canvas(S), [d, h] = canvas(S), A = g.createImageData(S, S), Q = h.createImageData(S, S); let seed = 5; const r = () => (seed = seed * 16807 % 2147483647) / 2147483647, W = Math.PI * 2 / S;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    let v, k; if (kind === 'denim') { v = .5 + .5 * Math.sin((x + y) * W * 16); k = .74 + v * .3 + (r() - .5) * .22; } else if (kind === 'knit') { const q = (x * 8 / S) % 1, a = Math.abs(q - .5) * 2; v = Math.pow(Math.abs(Math.sin((y * 8 / S + a * .5) * Math.PI)), .6) * (1 - a * a * .5); k = .78 + v * .22 + (r() - .5) * .1; } else { v = .5 + .22 * Math.sin(x * W * 5 + 2 * Math.sin(y * W * 4)) + .22 * Math.sin(y * W * 7 + 2 * Math.sin(x * W * 3)) + (r() - .5) * .3; k = .85 + v * .2; }
    const i = (y * S + x) * 4; A.data[i] = A.data[i + 1] = A.data[i + 2] = Math.min(255, k * 235); Q.data[i] = Q.data[i + 1] = Q.data[i + 2] = v * 255; A.data[i + 3] = Q.data[i + 3] = 255;
  } g.putImageData(A, 0, 0); h.putImageData(Q, 0, 0); return texs[kind] = { map: tex(c, { repeat: true }), bumpMap: tex(d, { repeat: true, srgb: false }) };
}
export const cloth = (color, kind = 'knit', o = {}) => new T.MeshStandardMaterial({ color, ...weave(kind), bumpScale: kind === 'leather' ? .6 : 1.2, roughness: kind === 'leather' ? .5 : .95, vertexColors: true, side: T.DoubleSide, ...o });

// ---- Hands --------------------------------------------------------------------------------
const handG = {};
export function handGeo(pose, s, puff = 0) {
  const key = pose + s + puff; if (handG[key]) return handG[key]; const q = H.poses[pose], n = H.n, g = new T.BufferGeometry(), P = i16(q.p, 20000), I = new Uint16Array(bytes(H.i)), R = i16(H.rest, 10000), N = new Int8Array(bytes(H.nail)), J = new Int8Array(bytes(H.joint)), A = new Uint8Array(bytes(q.ao)), W = new Uint8Array(bytes(H.warm)), F = new Uint8Array(bytes(H.fore));
  if (s < 0) { for (let i = 0; i < n; i++) { P[i * 3] *= -1; R[i * 3] *= -1; } for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; }
  const D = new Float32Array(n * 4), E = new Float32Array(n * 2), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4); for (let i = 0; i < n; i++) { D.set([N[i * 3] / 31, N[i * 3 + 1] / 31, N[i * 3 + 2] / 31, J[i] / 60], i * 4); E.set([A[i] / 255, W[i] / 255], i * 2); si[i * 4 + 1] = 1; sw[i * 4] = 1 - F[i] / 255; sw[i * 4 + 1] = F[i] / 255; }
  const set = (k, a, m) => g.setAttribute(k, new T.BufferAttribute(a, m)); set('position', P, 3); set('aR', R, 3); set('aD', D, 4); set('aE', E, 2); set('skinIndex', si, 4); set('skinWeight', sw, 4); g.setIndex(new T.BufferAttribute(I, 1)); g.computeVertexNormals();
  if (puff) { const M = g.attributes.normal.array; for (let i = 0; i < P.length; i++) P[i] += M[i] * puff; } g.userData.wrist = V(...q.w); return handG[key] = g;
}

// ---- Limbs: a tube along z with a soft joint in the middle -----------------------------------
const fold = x => { const v = .5 + .5 * Math.sin(x); return v * v; };
// rad(z, a) = [x radius, y radius]; crease(z, a) = depth of folds in metres (positive = out)
export function tubeG(z0, z1, rings, segs, rad, crease = () => 0, scale = 62, joint = null, blend = .07) {
  if (mobile) { rings = Math.max(4, Math.round(rings * .6)); segs = Math.round(segs * .6); }
  const P = [], C = [], U = [], I = [], si = [], sw = [];
  for (let j = 0; j <= rings; j++) for (let i = 0; i <= segs; i++) {
    const z = z0 + (z1 - z0) * j / rings, a = i / segs * Math.PI * 2, [rx, ry, ox = 0, oy = 0] = rad(z, a), c = crease(z, a); P.push(ox + Math.cos(a) * (rx + c), oy + Math.sin(a) * (ry + c), z); const k = Math.max(.35, Math.min(1.12, .92 + c * 55)); C.push(k, k, k); U.push(i / segs * Math.max(3, Math.round(6.28 * rx * scale)), z * scale);
    if (joint !== null) { const w = Math.max(-1, Math.min(1, (z - joint) / blend)); si.push(0, 1, 2, 0); sw.push(Math.max(0, -w), 1 - Math.abs(w), Math.max(0, w), 0); } if (i < segs && j < rings) { const p = j * (segs + 1) + i; I.push(p, p + 1, p + segs + 1, p + 1, p + segs + 2, p + segs + 1); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); if (joint !== null) { g.setAttribute('skinIndex', new T.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.Float32BufferAttribute(sw, 4)); } g.setIndex(I); g.computeVertexNormals();
  const N = g.attributes.normal; for (let j = 0; j <= rings; j++) { const a = j * (segs + 1), b = a + segs, v = V(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, ...v); N.setXYZ(b, ...v); } return g;
}
const mix = (a, b, t) => a + (b - a) * t, lerpT = (T0, z) => { for (let i = 1; i < T0.length; i++) if (z <= T0[i][0]) { const [a, p] = T0[i - 1], [b, q] = T0[i], t = Math.max(0, (z - a) / (b - a)), e = t * t * (3 - 2 * t); return mix(p, q, e); } return T0.at(-1)[1]; };
const UP = .315, LO = .282, TH = .44, SH = .42; // upper arm, forearm, thigh, shin
const bone = g => { const b = new T.Bone(); g.add(b); return b; }, hold = (geo, mat, bones, inv, g) => { const m = new T.SkinnedMesh(geo, mat); m.bind(new T.Skeleton(bones, inv), new T.Matrix4()); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m); return m; };
const back = z => new T.Matrix4().makeTranslation(0, 0, -z), M0 = new T.Matrix4(), X = V(0, 0, 0), Y = V(0, 0, 0), Z = V(0, 0, 0), D = V(0, 0, 0);
const face = (q, dir, side) => { Z.copy(dir).normalize(); X.copy(side).addScaledVector(Z, -side.dot(Z)).normalize(); Y.crossVectors(Z, X); q.setFromRotationMatrix(M0.makeBasis(X, Y, Z)); };
// Two-bone reach: bends towards `pole`; when the target is too far the root gives way, as a shoulder does
function reach(root, target, l1, l2, pole, bones) {
  D.subVectors(target, root); let d = D.length(); const S = root.clone(); if (d > (l1 + l2) * .985) { S.addScaledVector(D, (d - (l1 + l2) * .985) / d); D.subVectors(target, S); d = D.length(); } D.normalize(); const p = pole.clone().addScaledVector(D, -pole.dot(D)).normalize(), c = Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))), k = S.clone().addScaledVector(D, l1 * c).addScaledVector(p, l1 * Math.sqrt(1 - c * c)), side = V(0, 0, 0).crossVectors(p, D).normalize();
  const a = k.clone().sub(S), b = target.clone().sub(k); bones[0].position.copy(S); bones[1].position.copy(k); bones[2].position.copy(k); face(bones[0].quaternion, a, side); face(bones[2].quaternion, b, side); bones[1].quaternion.slerpQuaternions(bones[0].quaternion, bones[2].quaternion, .5); return k;
}
const ball = (r, x, y, z, a = 1, b = 1, c = 1) => new T.SphereGeometry(r, 20, 14).scale(a, b, c).translate(x, y, z), plain = l => mergeGeometries(l.map(g => { const q = g.index ? g.toNonIndexed() : g; for (const k in q.attributes) if (k !== 'position' && k !== 'normal') q.deleteAttribute(k); return q; }));

// ---- Shoes ----------------------------------------------------------------------------------
// Toe towards -z, sole on y = 0, ankle above the origin
function shoe(boot) {
  const L0 = .084, L1 = -.206, cap = t => Math.sqrt(Math.max(0, 1 - Math.abs(2 * t - 1) ** (t < .5 ? 9 : 6.5))), wide = t => cap(t) * lerpT([[0, .032], [.2, .0355], [.42, .034], [.7, .0475], [.85, .046], [1, .037]], t), tall = t => (.35 + .65 * cap(t)) * lerpT([[0, .092], [.2, .105], [.34, .098], [.55, .069], [.74, .05], [1, .043]], t), bend = t => -.014 * Math.max(0, t - .3) ** 1.5, spring = t => .085 * Math.max(0, t - .74) ** 2;
  const base = t => .021 + .008 * (1 - t) + spring(t), pt = (a, t) => { const p = 1 - .14 * Math.sin(a) ** 3 * (t < .5 ? 1 : .3), c = Math.cos(a); return [Math.sign(c) * Math.abs(c) ** .74 * wide(t) * p + bend(t), base(t) + Math.sin(a) ** .8 * tall(t)]; }, at = (x, t) => { let lo = 0, hi = Math.PI / 2; for (let k = 0; k < 18; k++) { const m = (lo + hi) / 2; if (pt(m, t)[0] - bend(t) > Math.abs(x)) lo = m; else hi = m; } return pt(hi, t)[1]; };
  const g = new T.BufferGeometry(), P = [], C = [], I = [], U = [], n = mobile ? 34 : 64, m = mobile ? 16 : 30; for (let j = 0; j <= n; j++) for (let i = 0; i <= m; i++) {
    const t = .5 - .5 * Math.cos(Math.PI * j / n), a = Math.PI * i / m, [x, y] = pt(a, t), up = Math.sin(a); P.push(x, y - (t > .3 && t < .66 && up > .93 ? .003 : 0) + .0011 * Math.sin(t * 95) * (t > .66 && t < .76 ? up : 0), mix(L0, L1, t));
    let q = [1, 1, 1]; const edge = f => Math.abs(f) < .013; if (edge(t - .78 - .05 * up) || edge(t - .22 + .06 * up) || t > .3 && t < .68 && edge((up - .93) * .4)) q = [.55, .55, .55]; else if (!boot && t < .2 - .06 * up) q = [.33, .42, .6]; const k = .72 + .28 * Math.min(1, up * 3.5); C.push(q[0] * k, q[1] * k, q[2] * k); U.push(i / m * 11, t * 20); if (i < m && j < n) { const p = j * (m + 1) + i; I.push(p, p + 1, p + m + 1, p + 1, p + m + 2, p + m + 1); } } g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  const collar = tubeG(boot ? -.03 : -.03, boot ? .16 : .022, 12, 24, z => boot ? [.04, .052] : [.034 + .1 * Math.max(0, z) , .046 + .1 * Math.max(0, z)], (z, a) => boot ? .003 * fold(z * 90 + Math.sin(a)) * (z < .1 ? 1 : 0) : z > .012 ? .0025 : 0, 70).rotateX(-Math.PI / 2).translate(0, .108, .028), sock = tubeG(0, .1, 4, 20, () => [.031, .037], () => -.004, 60).rotateX(-Math.PI / 2).translate(0, .1, .03);
  const O = [], S = []; for (const s of [1, -1]) for (let i = 0; i <= 40; i++) { const t = .5 - .5 * Math.cos(Math.PI * (s > 0 ? i : 40 - i) / 40); O.push([s * (wide(t) + .004) + bend(t), mix(L0 + .005, L1 - .006, t), t]); }
  const N = O.length, sp = [], sc = [], si = [], lay = [[0, .97, .4], [.002, 1, .4], [.007, 1, .4], [.0075, 1.005, 1], [.6, 1.012, 1], [1, 1.004, 1], [1.12, .97, .9]]; for (const [y, k, c] of lay) for (const [x, z, t] of O) { sp.push((x - bend(t)) * k + bend(t), y < .01 ? spring(t) * (1 - y * 20) + y : spring(t) + (base(t) - spring(t)) * y, z * k); sc.push(c, c, c); } for (let r = 0; r < lay.length - 1; r++) for (let i = 0; i < N; i++) { const a = r * N + i, b = r * N + (i + 1) % N; si.push(a, b, a + N, b, b + N, a + N); } const sole = new T.BufferGeometry(); sole.setAttribute('position', new T.Float32BufferAttribute(sp, 3)); sole.setAttribute('color', new T.Float32BufferAttribute(sc, 3)); sole.setIndex(si); sole.computeVertexNormals();
  for (let i = 0; i < 6; i++) { const t = .345 + i * .052, w = .0215 - i * .0009, q = []; for (let k = -3; k <= 3; k++) { const x = w * k / 3; q.push(V(x + bend(t), at(x, t) + .0012 - (Math.abs(k) === 3 ? .003 : 0), mix(L0, L1, t + (i % 2 ? 1 : -1) * k * .002))); } S.push(new T.TubeGeometry(new T.CatmullRomCurve3(q), 12, .0024, 6).scale(1, 1, 1)); }
  if (!boot) { const y = at(0, .33) + .004, z = mix(L0, L1, .335); for (const s of [-1, 1]) { S.push(new T.TubeGeometry(new T.CatmullRomCurve3([V(0, y, z), V(.014 * s, y + .008, z - .004), V(.03 * s, y - .002, z - .012), V(.022 * s, y - .006, z - .016), V(0, y, z)]), 20, .0019, 6), new T.TubeGeometry(new T.CatmullRomCurve3([V(0, y, z), V(.012 * s, y - .003, z - .02), V(.026 * s, y - .02, z - .036)]), 12, .0019, 6)); } }
  return { upper: mergeGeometries((boot ? [g, collar] : [g, collar, sock]).map(q => q.toNonIndexed())), sole: mergeGeometries([bare(sole), paint(plain(S), boot ? .5 : 1.12)]) };
}
const shoes = {}, bare = q => { const k = q.toNonIndexed(); k.deleteAttribute('uv'); return k; }, paint = (q, v) => { q.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(q.attributes.position.count * 3).fill(v), 3)); return q; };
// Turn a grip: `along` = the bar from thumb to little finger, `up` = roughly where the back of the hand faces
export function aim(o, s, along, up) { const x = along.clone().multiplyScalar(s).normalize(), y = up.clone().addScaledVector(x, -up.dot(x)).normalize(); o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, V(0, 0, 0).crossVectors(x, y))); }
// ---- The person -----------------------------------------------------------------------------
/* o: eye [y, z], shoulder/hip [half width, y, z], x = middle of the body, top/legs = cloth materials, leather, boot, helmet */
export function person(g, o) {
  const cx = o.x || 0, leather = o.leather, skin = handMat(false), arms = [], legs = [], sh = o.shoulder, hp = o.hip, lp = [];
  const sleeveG = s => { const end = UP + LO - (leather ? .012 : .05); // rest: shoulder at 0, elbow at UP, wrist at UP + LO
    const R = [[0, .06], [.1, .056], [UP - .03, .048], [UP + .04, .049], [UP + .12, .046], [end - .05, .0415], [end - .008, leather ? .037 : .0395], [end, leather ? .037 : .035]]; return tubeG(-.055, end, 70, 30, (z, a) => { const r = z < 0 ? .06 * Math.sqrt(Math.max(0, 1 - (z / .055) ** 2)) : lerpT(R, z); return [r, r * .94]; }, (z, a) => { if (z < -.02) return 0; const el = Math.exp(-(((z - UP) / .085) ** 2)), cf = Math.exp(-(((z - end + .07) / .05) ** 2)), q = leather ? 1.35 : 1; return q * (el * .0062 * fold(z * 118 + 1.5 * Math.sin(a * 2 + s) + Math.sin(a - 1)) * (.45 + .55 * Math.sin(a) ** 2) + cf * .005 * fold(z * 170 + 2 * Math.sin(a + s)) + .0026 * fold(z * 47 + a * 2 + 2 * Math.sin(a * 3 + z * 9)) - .002); }, 62, UP, .075); };
  const cuffG = () => leather ? tubeG(UP + LO - .03, UP + LO + .004, 5, 26, () => [.0385, .036], () => 0, 62, UP) : tubeG(UP + LO - .058, UP + LO - .008, 12, 48, (z, a) => { const e = (z - UP - LO + .058) / .05; return [.0325 - .002 * e + .002 * Math.sin(e * 3.1), .0295 - .0035 * e + .002 * Math.sin(e * 3.1)]; }, (z, a) => .0011 * Math.sin(a * 24), 62, UP);
  function arm(s, parent, { pose = 'bar', at = V(0, 0, 0), along = V(s, 0, 0), up = V(0, 1, 0), pole = [.7 * s, -1, .15], glove = leather } = {}) {
    const grip = new T.Object3D(); grip.position.copy(at); aim(grip, s, along, up); parent.add(grip); const geo = handGeo(pose, s, glove ? .0017 : 0), hb = [bone(g), bone(g)], sb = [bone(g), bone(g), bone(g)], w = geo.userData.wrist, atWrist = new T.Matrix4().makeTranslation(-w.x, -w.y, -w.z);
    const inv = [back(0), back(UP), back(UP)], meshes = [hold(geo, glove ? handMat(true) : skin, hb, [atWrist, atWrist], g), hold(sleeveG(s), o.top, sb, inv, g), hold(cuffG(), o.cuff || o.top, sb, inv, g)]; meshes[2].castShadow = false; if (mobile) for (const m of meshes) m.castShadow = false; // on phones only torso, head and vehicle cast the shadow
    const root = V(cx + sh[0] * s, sh[1], sh[2]), P = V(...pole), W = V(0, 0, 0), K = new T.Matrix4(), q = new T.Quaternion(), sc = V(1, 1, 1), sideV = V(0, 0, 0);
    arms.push({ grip, hb, root, meshes, move() { // from the bar to the wrist to the elbow
      K.identity(); for (let p = grip; p && p !== g; p = p.parent) { p.updateMatrix(); K.premultiply(p.matrix); } K.decompose(W, q, sc); W.copy(w).applyMatrix4(K); hb[0].position.copy(W); hb[0].quaternion.copy(q); const E = reach(root, W, UP, LO, P, sb); sideV.set(1, 0, 0).applyQuaternion(q); hb[1].position.copy(W); face(hb[1].quaternion, D.subVectors(E, W), sideV); } }); return arms.at(-1);
  }
  const legG = s => { const end = TH + SH - .03, R = [[0, .092], [.12, .086], [TH - .06, .068], [TH + .03, .064], [TH + .14, .062], [end - .1, .058], [end, .062]]; return tubeG(-.03, end, 74, 34, (z, a) => { const r = lerpT(R, z); return [r * .96, r * 1.04]; }, (z, a) => { const kn = Math.exp(-(((z - TH) / .1) ** 2)), hem = Math.exp(-(((z - end + .05) / .06) ** 2)); return (leather ? .8 : 1) * (kn * .006 * fold(z * 92 + 1.4 * Math.sin(a * 2 + s)) * (.35 + .65 * fold(a + Math.PI)) + hem * .0085 * fold(z * 105 + 1.8 * Math.sin(a + s * 2)) + .0034 * fold(z * 33 + a * 2 + 2 * Math.sin(a * 2 + z * 7)) - .002); }, 34, TH, .1); };
  function leg(s, foot = V(.09 * s, 0, 0), toe = .12) {
    const lb = [bone(g), bone(g), bone(g)], F = new T.Group(), _ = F.userData.flesh = true, k = o.boot ? 'boot' : 'shoe', q = shoes[k] ??= shoe(o.boot); g.add(F); hold(legG(s), o.legs, lb, [back(0), back(TH), back(TH)], g).castShadow = !mobile; const add = (geo, m) => { const M = new T.Mesh(geo, m); M.castShadow = geo === q.upper && !mobile; M.receiveShadow = true; F.add(M); }; add(q.upper, o.shoeMat); add(q.sole, o.soleMat); F.position.copy(foot); F.rotation.set(0, -toe * s, 0, 'YXZ');
    const root = V(cx + hp[0] * s, hp[1], hp[2]), A = V(0, 0, 0), pole = V(.12 * s, .25, -1); const L = { foot: F, root, pole, move() { A.set(0, .1, .02).applyEuler(F.rotation).add(F.position); reach(root, A, TH, SH, pole, lb); } }; legs.push(L); return L;
  }
  { // chest, shoulders, neck; the head only casts a shadow, since the camera sits inside it
    const a = V(cx, hp[1] - .03, Math.max(hp[2], o.eye[1] + .06)), b = V(cx, sh[1] + .05, Math.max(sh[2] + .03, o.eye[1] + .11)), L = a.distanceTo(b), geo = tubeG(0, L, 30, 40, z => { const t = z / L; return [lerpT([[0, .158], [.3, .15], [.72, .19], [.86, .2], [.95, .14], [1, .062]], t), lerpT([[0, .112], [.35, .108], [.7, .118], [.9, .085], [1, .055]], t)]; }, (z, q) => .005 * fold(z * 30 + 2 * Math.sin(q * 2)) * (z < L * .85 ? 1 : 0) + .004 * fold(q * 3 + z * 12)); const m = new T.Mesh(geo, o.top); m.userData.flesh = true; m.position.copy(a); face(m.quaternion, b.clone().sub(a), V(1, 0, 0)); m.castShadow = m.receiveShadow = true; g.add(m);
    const hip = new T.Mesh(tubeG(-.1, .05, 8, 30, z => [.165 - Math.max(0, -z - .04) * .7, .12]), o.legs); hip.userData.flesh = true; hip.position.copy(a).add(V(0, .03, 0)); hip.quaternion.copy(m.quaternion); hip.castShadow = !mobile; g.add(hip);
    const head = new T.Mesh(plain([ball(.1, cx, o.headY ?? o.eye[0] + .03, o.headZ ?? o.eye[1] + .07, .8, 1.2, 1), ball(.055, cx, sh[1] + .1, sh[2] + .03, 1, 1.5, 1), ...o.helmet ? [ball(.14, cx, o.eye[0] + .06, o.eye[1] + .07)] : []]), new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); head.castShadow = true; head.userData.flesh = true; g.add(head);
    // seen from outside (key C) the head is drawn: skin, or the helmet's dark shell
    head.userData.shown = new T.MeshStandardMaterial({ color: o.helmet ? '#1d1f22' : '#c99a7c', roughness: o.helmet ? .35 : .7, defines: { NO_TERRAIN: '' } }); head.userData.hidden = head.material; head.name = 'head'; // NO_TERRAIN: the rider already stands on the ground
  }
  return { arm, leg, arms, legs, move() { for (const a of arms) if (a.shown !== false) a.move(); for (const l of legs) l.move(); } };
}
