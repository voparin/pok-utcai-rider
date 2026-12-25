// The Romai part: the Danube bank from the railway bridge to Rozgonyi Piroska utca (docs/naplo.md 61). The land, the roads and what may be entered are in src/part.json (tools/build-part.mjs).
import * as T from 'three';
import PART from './part.json';
import { height, standalone, WATER, PART_LEVEL, shoreDist } from './terrain.js';
import { canvas, tex } from './textures.js';
import { rng } from './geo.js';
import { wind } from './nature.js';

const lin = P => z => { let i = 1; while (i < P.length - 1 && z > P[i][1]) i++; const a = P[i - 1], b = P[i]; return a[0] + (b[0] - a[0]) * Math.max(0, Math.min(1, (z - a[1]) / (b[1] - a[1] || 1))); };
export const shoreX = lin(PART.shore);
// a strip that lies on the ground (the shader lifts it): stations across [x(z), ...], a row every few metres
function ribbon(scene, z0, z1, step, cross, mat, y, tile) {
  const P = [], U = [], I = [], n = cross.length; let rows = 0;
  for (let z = z0; z <= z1 + .1; z += step, rows++) for (const f of cross) { const x = f(z); P.push(x, y, z); U.push(x / tile, z / tile); }
  for (let j = 1; j < rows; j++) for (let i = 1; i < n; i++) { const a = (j - 1) * n + i - 1, b = a + 1, c = a + n, d = c + 1; I.push(a, c, b, b, c, d); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('normal', new T.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(I);
  const m = new T.Mesh(g, mat); m.receiveShadow = true; m.userData.cls = 'ground'; scene.add(m); return m;
}
function grain(base, spots, n, seed, big = 2) {
  const [c, g] = canvas(256), r = rng(seed); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < n; i++) { g.fillStyle = spots[r() * spots.length | 0]; const x = r() * 256, y = r() * 256, s = 1 + r() * r() * big; for (const [X, Y] of [[x, y], [x - 256, y], [x, y - 256]]) g.fillRect(X, Y, s, s); }
  const t = tex(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t;
}
const over = (map, o = {}) => new T.MeshStandardMaterial({ map, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: T.DoubleSide, ...o });

function river(scene, noise) {
  // the beach: pale sand from the foot of the grass bank into the water (photos 742,-339; 765,-598)
  const sand = over(grain('#b5a283', ['#a08d6e', '#c4b394', '#8c7a60', '#cfc1a4'], 2600, 11));
  const at = d => z => shoreX(z) - d; ribbon(scene, -800, 520, 4, [17.5, 14, 10, 7, 4, 2, -2, -8].map(at), sand, .02, 3);
  // water: a level sheet with two drifting ripple fields; the far bank is out of reach of the map
  const u = { tm: wind, nz: { value: noise } };
  const water = new T.MeshStandardMaterial({ color: '#66747a', roughness: .14, metalness: .55, envMapIntensity: 1.1 }); water.defines = { NO_TERRAIN: '', NO_SNOW: '' };
  water.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 wq;').replace('#include <begin_vertex>', '#include <begin_vertex>\nwq=(modelMatrix*vec4(transformed,1.)).xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 wq; uniform float tm; uniform sampler2D nz;').replace('#include <normal_fragment_maps>', `{ vec2 a=texture2D(nz,wq*.031+vec2(.004,-.021)*tm).rg-.5, b=texture2D(nz,wq.yx*.097+vec2(.028,.009)*tm).gb-.5, c=texture2D(nz,wq*.011+vec2(.002,-.006)*tm).br-.5;
      vec2 q=(a*.07+b*.05+c*.06)*(1.-.6*smoothstep(60.,400.,vViewPosition.z)); normal=normalize(normal+(viewMatrix*vec4(q.x,0.,q.y,0.)).xyz); }`);
  };
  const FAR = 380, P = [], I = [];
  for (let z = -1100, j = 0; z <= 900; z += 50, j++) { const a = shoreX(Math.max(-726, Math.min(519, z))); P.push(a - 9, WATER, z, a + FAR, WATER, z); if (j) I.push(2 * j - 2, 2 * j, 2 * j - 1, 2 * j - 1, 2 * j, 2 * j + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(I);
  const m = new T.Mesh(g, water); m.userData.cls = 'ground'; scene.add(m);
  farBank(scene, FAR);
}
// The far bank as the photos show it: a low shore and an unbroken belt of bare trees about 2 degrees high. Its distance (380 m) is beyond the map that was fetched.
function farBank(scene, FAR) {
  const [c, g] = canvas(1024, 128), r = rng(31);
  for (let i = 0; i < 520; i++) { const x = r() * 1024, h = 40 + r() * r() * 75, w = 9 + r() * 16; g.fillStyle = ['rgba(58,55,50,.55)', 'rgba(74,68,58,.5)', 'rgba(45,48,42,.6)'][r() * 3 | 0];
    for (const X of [x, x - 1024, x + 1024]) { g.beginPath(); g.ellipse(X, 118 - h * .55, w, h * .55, 0, 0, 7); g.fill(); } }
  g.fillStyle = '#4d4b41'; g.fillRect(0, 104, 1024, 18); g.fillStyle = '#8c806a'; g.fillRect(0, 122, 1024, 6);
  const t = tex(c); t.wrapS = T.RepeatWrapping;
  const P = [], U = [], I = [];
  for (let z = -1100, j = 0; z <= 900; z += 50, j++) { const x = shoreX(Math.max(-726, Math.min(519, z))) + FAR - 2; P.push(x, WATER - .1, z, x, WATER + 17, z); U.push(z / 140, 0, z / 140, 1); if (j) I.push(2 * j - 2, 2 * j - 1, 2 * j, 2 * j, 2 * j - 1, 2 * j + 1); }
  const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(P, 3)); q.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); q.setIndex(I);
  const m = new T.MeshBasicMaterial({ map: t, alphaTest: .35, side: T.DoubleSide, color: '#b9bcc0' }); m.defines = { NO_TERRAIN: '', NO_SNOW: '' }; const M = new T.Mesh(q, m); M.userData.cls = 'building'; scene.add(M);
}
export function createPart(scene, noise) {
  river(scene, noise);
}
