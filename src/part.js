import { uLitter } from './season.js';
// The Romai part: the Danube bank from the railway bridge to Rozgonyi Piroska utca (docs/naplo.md 61). The land, the roads and what may be entered are in src/part.json (tools/build-part.mjs).
import * as T from 'three';
import { drawn, uSea, LEAVES } from './ground.js';
import PART from './part.json';
import THINGS from './part-things.json';
import { height, standalone, WATER, PART_LEVEL, shoreDist, STREAM, streamZ, BED, BED_HALF, BANK_SLOPE } from './terrain.js';
import { canvas, tex } from './textures.js';
import { rng, addObstacle, path, dirt } from './geo.js';
import { BANKS } from './bank.js';
import { westSide } from './west.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { wind } from './nature.js';

const lin = P => z => { let i = 1; while (i < P.length - 1 && z > P[i][1]) i++; const a = P[i - 1], b = P[i]; return a[0] + (b[0] - a[0]) * Math.max(0, Math.min(1, (z - a[1]) / (b[1] - a[1] || 1))); };
export const shoreX = lin(PART.shore);
// a strip that lies on the ground (the shader lifts it): stations across [x(z), ...], a row every few metres
// the bank bends along four lines beside the water (the profile of terrain.js): a strip needs a column on each, or it sinks into the crest
const kinked = (xs, z) => [...xs, ...[24, 20, 15, 13, 9, 3, 2, -12].map(d => Math.max(xs[0], Math.min(xs[xs.length - 1], shoreX(z) - d)))].sort((a, b) => a - b);
function ribbon(scene, z0, z1, step, cross, mat, y, tile) {
  const P = [], U = [], I = [], n = cross.length + 8; let rows = 0;
  for (let z = z0; z <= z1 + .1; z += step, rows++) for (const x of kinked(cross.map(f => f(z)), z)) { P.push(x, y + drawn(x, z) - height(x, z) /* on the ground as drawn, not on height(): the mesh is up to 15 cm off it */, z); U.push(x / tile, z / tile); }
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
// fallen leaves on a surface of the strip, in autumn without snow: the ground's own leaves and leaf map (nature.js), `much` of their density
function leafy(mat, much) {
  mat.onBeforeCompile = s => { Object.assign(s.uniforms, { uSea, tL: uLitter, much: { value: much } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 wl;').replace('#include <begin_vertex>', '#include <begin_vertex>\nwl=(modelMatrix*vec4(transformed,1.)).xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 wl; uniform vec4 uSea; uniform sampler2D tL; uniform float much;\n' + LEAVES).replace('#include <map_fragment>', `#include <map_fragment>
if(uSea.w>0.&&uSnow.x<=0.){ float lit=texture2D(tL,(wl-vec2(-560.,-780.))/vec2(1440.,1210.)).r; float d=clamp((.12+lit*1.2)*much,0.,.95); vec4 lv=leaves(wl,d,smoothstep(10.,30.,length(vViewPosition))); diffuseColor.rgb=mix(diffuseColor.rgb,lv.rgb,lv.a); }`); };
  mat.customProgramCacheKey = () => 'leafy'; return mat;
}

// grey concrete pavers in staggered courses; one tile is 1.6 m
function pavers() {
  const [c, g] = canvas(256), r = rng(29), w = 32, h = 16; g.fillStyle = '#77756f'; g.fillRect(0, 0, 256, 256);
  for (let j = 0; j < 16; j++) for (let i = 0; i < 9; i++) { const v = 148 + r() * 22 | 0; g.fillStyle = `rgb(${v},${v - 2},${v - 7})`; g.fillRect(i * w - (j % 2) * w / 2 + 1, j * h + 1, w - 2, h - 2); }
  const t = tex(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t;
}
// the Lido garden: gravel behind the brick kerb, paving slabs along the house (746,-406, 746,-396, 747,-417)
const PATCHES = [[733.6, 741.1, -415, -392, 'gravel'], [695.5, 705, -2.4, .8, 'gravel'], [686.5, 689.8, 8, 11.5, 'gravel'], [729.6, 733.6, -415.5, -392.5, 'blocks'], [726, 740.9, -431.5, -419.8, 'blocks'],
  [741.3, 745, -431, -391, 'earth'],                                                   // leaf-covered bare ground under the planes (744,-424; 746,-406)
  [739, 744, -391, -371, 'gravel'], [733, 744, -371, -345, 'earth'],                   // gravel beside the way, trodden earth under the willow (746,-383; 743,-357); the grass between stays
  [720, 733, -345, -322, 'earth'], [722.6, 737, -302, -282, 'earth'], [722.4, 733, -275, -258, 'earth'], [731, 735.6, -261.5, -236, 'gravel'], [715, 730, -256, -228, 'gravel'], [720, 729.4, -228, -207, 'blocks'], [729.4, 732.4, -228, -207, 'earth'], [715, 725, -207, -196, 'gravel'], [700, 715, -227, -217.5, 'blocks'], [703, 706.5, -151.8, -148.4, 'blocks'], [683, 697, -138, -126, 'gravel'], [709.5, 717, -184, -175, 'blocks'], [724, 732, -325, -303, 'gravel'], [733, 741.4, -345, -312, 'gravel'],                                                    // the worn yard before the Csonakhaz and the boathouse (742,-339; 742,-348 az 260)
  [722, 734, -376, -368, 'court'], [696, 702.8, -101, -81, 'pebble'], [690, 707, -112.4, -111, 'blocks'], [690, 697.5, -130, -119, 'court'], [694.5, 701.6, -80, -68, 'earth'], [689.3, 699, -58.7, -52, 'concrete'], [711.5, 718, -115, -100, 'earth'], [727, 735, -381.5, -377, 'asphalt']];                // the sand court and the grey decking before the restaurant (743,-367 az 270; 745,-376)
// the ways as measured, each in its own surface
function ways(scene) {
  const M0 = { gravel: over(grain('#a39a8c', ['#8b8377', '#b9b1a3', '#6f685d', '#c8c1b4', '#8a6f48'], 3200, 23)), earth: over(grain('#76695a', ['#655849', '#857766', '#554a3e', '#94866f', '#8a6238', '#7a4f2e'], 2600, 31, 3)), blocks: over(pavers()), asphalt: over(grain('#6e6e6c', ['#5f5f5e', '#80807d', '#4f4f4f'], 1800, 41, 1)) };
  const M = Object.fromEntries(Object.entries(M0).map(([k, m]) => [k, leafy(m, k === 'earth' ? .45 : .2)])); M.court = over(grain('#a87a5e', ['#98694f', '#b98a6c', '#8a5c45'], 1800, 41)); M.concrete = leafy(over(grain('#a9a69d', ['#99968d', '#b8b5ac', '#86837a'], 2000, 53)), .15); M.pebble = leafy(over(grain('#a8a397', ['#c6c2b7', '#8a8478', '#d6d3ca', '#776f62'], 3400, 47)), .3);
  const kerb = new T.MeshStandardMaterial({ color: '#8f8c84', roughness: .95 });
  // flat pieces of ground read off the panoramas: [x0, x1, z0, z1, surface]
  for (const [x0, x1, z0, z1, k] of PATCHES) { const nx = Math.ceil((x1 - x0) * 3), nz = Math.ceil((z1 - z0) * 3), P = [], U = [], I = []; /* a third of a metre: coarser sank into the bank by the way */
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = x0 + (x1 - x0) * i / nx, z = z0 + (z1 - z0) * j / nz; P.push(x, (k === 'earth' ? .025 : .029) + drawn(x, z) - height(x, z), z); U.push(x / 2.5, z / 2.5); }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1; I.push(a, c, b, b, c, c + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('normal', new T.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(I);
    const m = new T.Mesh(g, M[k]); m.receiveShadow = true; m.userData.cls = 'ground'; scene.add(m); }
  for (const w of PART.ways) { const zs = w.s.map(q => q[0]), L = lin(w.s.map(q => [q[1], q[0]])), R = lin(w.s.map(q => [q[2], q[0]]));
    ribbon(scene, zs[0], zs.at(-1), 1, Array.from({ length: 9 }, (_, i) => z => L(z) + (R(z) - L(z)) * i / 8) /* the way lies over the crest of the bank: a flat strip from edge to edge sank into it */, M[w.kind], w.side ? .064 : .072, w.kind === 'blocks' ? 1.6 : 2.5);
    if (w.kerb) for (const E of [L, R]) { const g = []; for (let z = zs[0]; z < zs.at(-1); z += 1) { const a = E(z), b = E(Math.min(zs.at(-1), z + 1)), l = Math.min(1, zs.at(-1) - z), x = (a + b) / 2, q = new T.BoxGeometry(.14, .1, Math.hypot(b - a, l)).rotateY(Math.atan2(b - a, l)).translate(x, drawn(x, z + l / 2) - height(x, z + l / 2) + .053, z + l / 2); g.push(q); }
      const m = new T.Mesh(mergeGeometries(g), kerb); m.receiveShadow = true; m.userData.cls = 'ground'; scene.add(m); } }
}
// The stream under the footbridge (terrain.js cuts its channel): concrete lining, a trickle of water, the white-railed footbridge, its stairs (panoramas round 572,413).
function stream(scene) {
  // strips along the channel, from x0 to x1, at the given distances from its middle; on the ground as drawn
  const along = (x0, x1, off, mat, lift, tile) => { const P = [], U = [], I = [], n = off.length; let rows = 0;
    for (let x = x0; x <= x1 + .01; x += 1, rows++) for (const q of off) { const z = streamZ(x) + q; P.push(x, drawn(x, z) - height(x, z) + lift, z); U.push(x / tile, z / tile); }
    for (let j = 1; j < rows; j++) for (let i = 1; i < n; i++) { const a = (j - 1) * n + i - 1, b = a + 1, c = a + n, d = c + 1; I.push(a, b, c, b, d, c); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('normal', new T.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(I);
    const m = new T.Mesh(g, mat); m.receiveShadow = true; m.userData.cls = 'ground'; scene.add(m); };
  const [c, g] = canvas(256), r = rng(53); g.fillStyle = '#8a867c'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 2600; i++) { g.fillStyle = ['#7b776e', '#99958a', '#6d685e', '#6f6a4e'][r() * 4 | 0]; g.fillRect(r() * 256, r() * 256, 2 + r() * 3, 2 + r() * 3); } g.fillStyle = '#5d594f'; for (let v = 0; v < 256; v += 64) { g.fillRect(v, 0, 2, 256); g.fillRect(0, v, 256, 2); }
  const t = tex(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8;
  const off = []; for (let q = -6.5; q <= 6.51; q += .5) off.push(q); along(524, 626, off, over(t), .025, 4);
  along(524, 626, [-.9, 0, .9], over(null, { color: '#4d5a57', roughness: .15, metalness: .4 }), .045, 2);
  // the footbridge: deck level with the two banks, concrete side walls, white tube rails on posts
  const A = [572.6, 410.6], B = [569.2, 435.4], L = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / L, uz = (B[1] - A[1]) / L, turn = Math.atan2(ux, uz), y0 = height(...A), y1 = height(...B);
  const conc = [], white = [], on = (s, v) => [A[0] + ux * s - uz * v, A[1] + uz * s + ux * v], Y = s => y0 + (y1 - y0) * s / L,
    bar = (list, s, v, len, w, h, y) => { const [x, z] = on(s, v); list.push(new T.BoxGeometry(w, h, len).rotateY(turn).translate(x, Y(s) + y, z)); };
  bar(conc, L / 2, 0, L, 2.5, .25, -.1);
  for (const v of [-1.4, 1.4]) { bar(conc, L / 2, v, L, .35, .9, -.15); for (const y of [.75, 1.3]) bar(white, L / 2, v, L, .07, .07, y); for (let s = .2; s <= L; s += 2) bar(white, s, v, .07, .07, 1.0, .8); }
  // stairs down the two banks, east of the bridge: the south one at x 582, the north one at x 578
  for (const [x, side] of [[582, 1], [578, -1]]) for (let q = 2.4; q < 10.4; q += .4) { const z = streamZ(x) + side * q, y = height(x, z); conc.push(new T.BoxGeometry(1.4, .3, .44).translate(x, y - .02, z)); }
  for (const [list, mat] of [[conc, new T.MeshStandardMaterial({ color: '#98948a', roughness: .95 })], [white, new T.MeshStandardMaterial({ color: '#e6e6e2', roughness: .5 })]]) { const geo = mergeGeometries(list); const m = new T.Mesh(geo, mat); standalone(m); m.castShadow = m.receiveShadow = true; m.userData.cls = 'other'; scene.add(m); }
}
// Hekkmester's open terrace at the walk (photos 754,-546; 758,-554; top view): raised paving with curved steps, two red menu columns under the big board, the menu stand,
// the Coca-Cola cooler and the white ice-cream kiosk opposite. Feet read on the 754,-546 panorama: about +-0.7 m.
// The terraces between Rozgonyi Piroska utca and the squash hall, z -515 to -425 (panoramas at 747,-520; 746,-505; 745,-489; 744,-475; 743,-457; 743,-447; 742,-438; 744,-429; ground points read at camera height 1.8)
function terraces(scene) {
  const G = [], at = (x, z, y = 0) => height(x, z) + y;
  const sign = (w, h, lines, bg, fg, x, y, z, turn) => { const [c, g] = canvas(1024, Math.max(32, Math.round(1024 * h / w))); g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    const s = c.height / lines.length; lines.forEach((t, i) => { g.font = `700 ${s * .78}px Barlow Condensed, sans-serif`; g.fillText(t, 512, (i + .5) * s, 990); });
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tex(c), roughness: .8 })); m.position.set(x, y, z); m.rotation.y = turn; m.userData.cls = 'other'; standalone(m); scene.add(m); };
  const box = (w, h, d, x, y, z, c, turn = 0) => G.push(paint(new T.BoxGeometry(w, h, d).rotateY(turn), c).translate(x, at(x, z, y), z));
  const cyl = (r0, r1, h, x, y, z, c, n = 10) => G.push(paint(new T.CylinderGeometry(r1, r0, h, n), c).translate(x, at(x, z, y + h / 2), z));
  const rail = (a, b, h, c, step = 1.4, mids = [.5]) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / step));
    for (const y of [h, ...mids.map(m => m * h)]) G.push(beam(a, b, at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, y - .03), .06, .05, c));
    for (let i = 0; i <= n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, z = a[1] + (b[1] - a[1]) * i / n; G.push(post(x, at(x, z), at(x, z, h), z, .06, c)); } };
  const solid = (a, b, r = .2) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let s = 0; s <= L; s += .3) addObstacle(a[0] + (b[0] - a[0]) * s / L, a[1] + (b[1] - a[1]) * s / L, r, 'wall'); };
  // green picket fences in front of the cream tents
  for (const [a, b] of [[[748, -496.4], [748.1, -490.1]], [[746.9, -484.8], [746, -482.5]]]) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let s = 0; s <= L; s += .11) G.push(post(a[0] + (b[0] - a[0]) * s / L, at(a[0], a[1]), at(a[0], a[1], .95 + .08 * Math.sin(s / L * Math.PI)), a[1] + (b[1] - a[1]) * s / L, .06, '#1f5a38'));
    G.push(beam(a, b, at(a[0], a[1], .55), .07, .04, '#1f5a38')); solid(a, b); }
  // the river-side rail behind the tents
  rail([754.5, -496], [754.3, -480], 1.05, '#3a2c22', 1.6, [.55]); solid([754.5, -496], [754.3, -480]);
  // the white frame with two rails round the "Üdvözlünk" terrace, its blue top beam, picnic tables, the white bicycle hoops
  for (const [a, b] of [[[749, -508.3], [749.2, -503.2]], [[749.2, -503.2], [749.6, -500.8]], [[749.6, -500.8], [750.5, -497.6]]]) { rail(a, b, 1.15, '#eceae2', 2.4, [.55]); G.push(beam(a, b, at(a[0], a[1], 2.45), .12, .1, '#3d9aa8')); for (const p of [a, b]) G.push(post(p[0], at(...p), at(p[0], p[1], 2.5), p[1], .09, '#eceae2')); solid(a, b); }
  for (const [x, z] of [[752.6, -501.5], [753.6, -499]]) { box(1.6, .06, .7, x, .76, z, '#5a3a24', 1.5); for (const d of [-.62, .62]) box(1.6, .05, .25, x + d, .45, z, '#5a3a24', 1.5); for (const d of [-.6, .6]) box(.08, .76, .5, x, .38, z + d, '#5a3a24'); addObstacle(x, z, .8, 'wall'); }
  const hoop = (x, z, turn, c) => G.push(paint(new T.TorusGeometry(.33, .022, 5, 14, Math.PI), c).rotateY(turn).translate(x, at(x, z, .02), z));
  for (let i = 0; i < 6; i++) hoop(748.3 + i * .32, -510.6 + i * .28, -.85, '#e8e8e4');
  for (let i = 0; i < 9; i++) hoop(750.9 + i * .02, -519.4 + i * .36, 0, '#2a2c2e');   // the black hoops along the playground fence
  // closed cream parasols by the tents
  for (const [x, z] of [[748.9, -502.3], [748.6, -499.6]]) { cyl(.04, .04, 2.6, x, 0, z, '#d8d8d2'); cyl(.2, .05, 1.3, x, 1.35, z, '#e2d8bc'); addObstacle(x, z, .15, 'wall'); }
  // the clear dome on its floor, two blue chairs and a table inside, the two green barrel tables
  { const [x, z] = [751.4, -513.5], m = new T.Mesh(new T.SphereGeometry(1.8, 20, 10, 0, Math.PI * 2, 0, Math.PI * .6).translate(x, at(x, z, .56), z), new T.MeshStandardMaterial({ color: '#dfe8ee', transparent: true, opacity: .34, roughness: .1, metalness: .1, side: T.DoubleSide, depthWrite: false })); m.userData.cls = 'other'; standalone(m); scene.add(m);
    box(3, .05, 3, x, .02, z, '#5a3426'); G.push(paint(new T.TorusGeometry(1.75, .05, 5, 28).rotateX(Math.PI / 2), '#eceeee').translate(x, at(x, z, .1), z)); cyl(.35, .35, .04, x, .72, z, '#3a3c3e'); cyl(.03, .03, .72, x, 0, z, '#3a3c3e'); for (const d of [-.8, .8]) { box(.45, .05, .45, x + d, .45, z, '#3f8fc8'); box(.05, .5, .45, x + d * 1.3, .7, z, '#3f8fc8'); } addObstacle(x, z, 1.7, 'wall'); }
  for (const [x, z] of [[750.8, -514.9], [749.6, -510.8]]) { cyl(.2, .2, 1.05, x, 0, z, '#1f4a34'); cyl(.42, .42, .06, x, 1.05, z, '#7aa394', 16); cyl(.34, .34, .06, x, .02, z, '#1f4a34', 16); addObstacle(x, z, .4, 'wall'); }
  // the Party Cocktail counter: a green frame with cream panels; the green stair rail and the steps down to the beach beside it
  for (const [a, b] of [[[746.6, -477.2], [747, -475.7]], [[747, -475.2], [747.1, -473.8]]]) { G.push(beam(a, b, at(a[0], a[1], .08), .92, .05, '#e6d9a8'), beam(a, b, at(a[0], a[1], 1.0), .06, .08, '#1f5a38')); solid(a, b); }
  for (const [x, z] of [[746.6, -477.2], [747, -475.7], [747, -475.2], [747.1, -473.8], [749.4, -477], [749.6, -474]]) G.push(post(x, at(x, z), at(x, z, 2.35), z, .08, '#1f5a38'));
  G.push(shape([[746.4, at(746.4, -477.6, 2.35), -477.6], [746.9, at(746.9, -473.4, 2.35), -473.4], [749.9, at(749.9, -473.6, 2.55), -473.6], [749.6, at(749.6, -477.5, 2.55), -477.5]], '#e8dfc4'), beam([746.4, -477.6], [746.9, -473.4], at(746.65, -475.5, 2.05), .38, .04, '#e8dfc4'));
  sign(3.2, .34, ['PARTY SÖRKERT'], '#e8dfc4', '#2a2620', 746.42, at(746.65, -475.5, 2.24), -475.5, -Math.PI / 2 - .12);
  for (const z of [-476.45, -474.5]) sign(1.3, .72, ['PARTY', 'COCKTAIL'], '#e6d9a8', '#7a3a24', 746.6 + (z + 476.45) * .15, at(746.8, z, .55), z, -Math.PI / 2 - .12);
  sign(9.8, .5, ['ÉTEL KIADÁS     PARTYSÖRKERT     ITAL KIADÁS'], '#e8e2d2', '#a8323a', 741.73, at(741.7, -487.4, 2.32), -487.4, Math.PI / 2);
  rail([749.4, -477], [749.6, -474], 1.05, '#1f5a38'); rail([748, -473.6], [752.6, -473], 1.0, '#1f5a38'); solid([747, -473.6], [752.6, -473]); solid([747, -477.4], [749.6, -477]);
  // ÉTEL KIADÁS / ITAL KIADÁS: the striped roof on four brown posts before the kiosk, two white counter cabinets
  G.push(shape([[739.6, at(739.6, -492.6, 2.72), -492.6], [741.7, at(741.7, -492.6, 2.42), -492.6], [741.7, at(741.7, -482.3, 2.42), -482.3], [739.6, at(739.6, -482.3, 2.72), -482.3]], '#d9d3c4'), beam([741.7, -492.6], [741.7, -482.3], at(741.7, -487, 2.18), .28, .04, '#e8e2d2'));
  for (const [x, z] of [[741.4, -485.2], [741.4, -488.9], [741.6, -490.9], [741.7, -492.5]]) { G.push(post(x, at(x, z), at(x, z, 2.45), z, .1, '#4a241c')); addObstacle(x, z, .1, 'wall'); }
  for (const z of [-484.3, -485.3]) { box(.5, .95, .75, 739.9, .48, z, '#1c1c1e'); box(.04, .75, .65, 740.17, .45, z, '#eceae4'); }
  // the green wheeled container and the reed screens west of the walk, south of the tents
  box(1.3, .95, 1.0, 730.9, .62, -471, '#2e6b3a', .2); box(1.36, .08, 1.06, 730.9, 1.14, -471, '#255a30', .2); for (const d of [-.5, .5]) cyl(.1, .1, .2, 730.9 + d, 0, -471, '#151515'); addObstacle(730.9, -471, .8, 'wall');
  for (const [a, b] of [[[735.4, -475.6], [735.6, -473.4]], [[735.7, -473.2], [736.4, -471.4]]]) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let s = 0; s < L; s += .07) G.push(post(a[0] + (b[0] - a[0]) * s / L, at(...a), at(a[0], a[1], 1.75 + .06 * ((s * 9.7) % 1)), a[1] + (b[1] - a[1]) * s / L, .055, (s * 5.3) % 1 < .5 ? '#a48a62' : '#8c744f')); solid(a, b); }
  // the chained posts along the squash hall's river wall
  for (let z = -453; z <= -440.5; z += 1.6) { cyl(.05, .05, .7, 726, 0, z, '#8a6a3a', 6); if (z < -442) for (let k = 0; k < 4; k++) G.push(beam([726, z + .4 * k], [726, z + .4 * (k + 1)], at(726, z, .6 - .13 * Math.sin((k + .5) / 4 * Math.PI)), .03, .03, '#2a2c2e')); addObstacle(726, z, .1, 'wall'); }
  // the restaurant's river front: standing paddle boards, the food banner on its fence, a menu post
  for (const [x, z] of [[735.3, -429.7], [733, -430.1], [730, -432.9]]) { G.push(paint(new T.SphereGeometry(1, 10, 8).scale(.32, 1.35, .07).rotateY(2.36), '#1f7f92').translate(x, at(x, z, 1.35), z)); addObstacle(x, z, .25, 'wall'); }
  rail([734.8, -429.9], [730.2, -432.6], 1.0, '#4a2e22', .9, [.6]); solid([734.8, -429.9], [730.2, -432.6]);
  G.push(beam([734.6, -430], [731, -432.1], at(732.8, -431, .25), .65, .03, '#d8cbb0'));
  for (let i = 0; i < 4; i++) { const x = 734.1 - i * .82, z = -430.3 - i * .48; box(.45, .38, .02, x + .02, .58, z + .035, '#c8622c', .53); }
  // the concrete steps down the bank beside the cocktail counter and the slipway to the water (panoramas of 8 December from 743,-467, 743,-457 and 744,-476; feet read on the ground, ±1 m)
  for (let i = 0; i < 5; i++) { const x = 747 + i * .6; box(.62, .14, 2, x, -.04, -471, '#b9b6ae'); }
  { const a = [748, -466.6], b = [759, -465.1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), turn = -Math.atan2(b[1] - a[1], b[0] - a[0]);
    for (let s = 0; s < L; s += .5) box(.56, .1, 1.15, a[0] + (b[0] - a[0]) * s / L, .02, a[1] + (b[1] - a[1]) * s / L, '#aeaba3', turn); }
  // the upturned boat on the sand
  G.push(paint(new T.SphereGeometry(1, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2).scale(.62, .45, 1.8).rotateY(-.58), '#4a5054').translate(759.7, at(759.7, -455.8, .14), -455.8)); solid([759.2, -454.8], [760.3, -456.8], .5);
  // the vending machine at the west tent (October panoramas from 744,-472, 746,-476 and 742,-472)
  box(.6, 1.75, 1.45, 737.9, .9, -477, '#e9ecee'); box(.04, 1.1, .5, 738.22, 1.05, -477, '#2f86c8'); for (const d of [-.48, .48]) box(.03, .7, .38, 738.21, 1.2, -477 + d, '#5a6a78'); solid([737.9, -477.6], [737.9, -476.4], .4);
  // the Lido garden seen from the walk (panoramas of 8 December from 746,-406, 746,-396 and 744,-424; distances from the elevation of each foot, camera 1.6 m, +-0.5 m):
  // the low brick kerb with rope posts, the clipped thuja hedge, the black menu board in its trough, the teal posts round the paved yard, the dark-roofed pavilion
  { const tube = (a, b, r, c) => { const A = new T.Vector3(...a), d = new T.Vector3(...b).sub(A), L = d.length(); return paint(new T.CylinderGeometry(r, r, L, 5, 1, true).translate(0, L / 2, 0).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())).translate(A.x, A.y, A.z), c); };
    // a clipped block of foliage: a rough body and many small sprigs over it
    const clipped = (x, z, w, h, len) => { const g = new T.BoxGeometry(w * .86, h * .93, len * .93, 8, 8, 20), q = g.attributes.position, dice = rng(Math.round(x * 31 - z * 7)); for (let i = 0; i < q.count; i++) { const k = Math.sin(q.getX(i) * 23.1 + q.getY(i) * 17.3 + q.getZ(i) * 29.7) * .045; q.setXYZ(i, q.getX(i) * (1 + k * 2), q.getY(i) + k, q.getZ(i) + k); }
      G.push(paint(g, '#1b2e1c').translate(x, at(x, z, h / 2), z));
      for (let i = 0; i < 1500; i++) { const f = dice(), u = dice() - .5, v = dice() - .5, s = .07 + dice() * .06; const P = f < .28 ? [u * w, h / 2 - .02, v * len] : f < .9 ? [(f < .59 ? -.5 : .5) * w * .92, u * h, v * len] : [u * w, v * h, (f < .95 ? -.5 : .5) * len * .96];
        const t = new T.ConeGeometry(s * .7, s * 1.6, 3).rotateX(dice() * 3 - 1.5).rotateZ(dice() * 3 - 1.5); G.push(paint(t, ['#24401f', '#2f4a28', '#182a18', '#3b5530'][i % 4]).translate(x + P[0], at(x, z, h / 2) + P[1], z + P[2])); } };
    const run = (a, b, c, h = .28) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); G.push(beam(a, b, at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, h / 2), .22, h, c)); solid(a, b, .15); return L; };
    const ropes = (a, b, c, y = 0) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 2)); for (let i = 0; i <= n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, z = a[1] + (b[1] - a[1]) * i / n; cyl(.055, .05, .95, x, y, z, c, 6);
      if (i < n) { const x1 = a[0] + (b[0] - a[0]) * (i + .5) / n, z1 = a[1] + (b[1] - a[1]) * (i + .5) / n, x2 = a[0] + (b[0] - a[0]) * (i + 1) / n, z2 = a[1] + (b[1] - a[1]) * (i + 1) / n; G.push(beam([x, z], [x1, z1], at(x1, z1, y + .68), .035, .035, '#cfc8b8'), beam([x1, z1], [x2, z2], at(x1, z1, y + .68), .035, .035, '#cfc8b8')); } } };
    // the brick kerb, course by course, and on it white posts with ball lamps by turns with turquoise ones, the rope sagging between (panoramas 746,-406 and 746,-392)
    const brick = ['#a89c86', '#958a77', '#b4a892', '#9d8f7a'];
    for (let c = 0; c < 5; c++) for (let z = -414 + (c % 2) * .13, k = c; z < -397.5; z += .27, k++) box(.24, .082, .25, 741.15, .045 + c * .09, z, brick[k % 4]);
    solid([741.15, -414], [741.15, -397.5], .15);
    for (let i = 0; i <= 11; i++) { const z = -414 + i * 1.5, white = i % 2 === 0, x = 741.15; cyl(.055, .05, .8, x, .45, z, white ? '#e4e2da' : '#1f7f8a', 6);
      G.push(paint(new T.SphereGeometry(white ? .11 : .07, 8, 6), white ? '#eef0ea' : '#1f7f8a').translate(x, at(x, z, 1.33), z));
      if (i < 11) for (let j = 0; j < 4; j++) { const y = k => 1.12 - .22 * (1 - (2 * k / 4 - 1) ** 2); G.push(tube([x, at(x, z + j * .375, y(j)), z + j * .375], [x, at(x, z + (j + 1) * .375, y(j + 1)), z + (j + 1) * .375], .028, '#cfc8b8')); } }
    // the narrow way of concrete slabs from the walk to the porch, a square slab where it starts (747,-417)
    for (let i = 0; i < 9; i++) { const t = (i + .5) / 9, x = 745.2 - 6 * t, z = -417.6 + 5 * t; box(.86, .05, 1.0, x, .03, z, i % 2 ? '#aaa9a4' : '#b3b2ad', Math.atan2(-6, 5)); }
    box(1.3, .05, 1.3, 743.7, .032, -417.4, '#bcbbb5', Math.atan2(-6.2, 4.6));
    // the stepped kerb of rough stones in front of the clipped thujas
    for (let z = -400.4, k = 0; z < -391.6; z += .62, k++) { const x = 744.25 + .22 * Math.sin(z * .7); box(.3, .17 + .03 * (k % 2), .58, x, .08, z, ['#a7a39a', '#96928a', '#b2ada2'][k % 3], .05 * Math.sin(z * 3)); }
    // two clipped thuja blocks (746,-396 and 747,-401)
    for (const [z0, z1] of [[-395.2, -392.4], [-399.8, -396.8]]) { clipped(743.3, (z0 + z1) / 2, .95, 1.3, z1 - z0); solid([743.3, z0 + .2], [743.3, z1 - .2], .45); }
    // dark wooden benches, the bench table, the white frame over a table and a furled parasol, on the gravel
    const bench = (x, z, turn, w = 1.6) => { const c = '#3b2a1f', ca = Math.cos(turn), sa = Math.sin(turn), P = (u, v, y, bw, bh, bd) => box(bw, bh, bd, x + u * ca + v * sa, y, z - u * sa + v * ca, c, turn);
      for (const v of [-.12, .06]) P(0, v, .46, w, .045, .16); for (const y of [.68, .86]) P(0, -.27, y, w, .12, .045); for (const u of [-w / 2 + .12, w / 2 - .12]) { P(u, -.25, .45, .09, .9, .09); P(u, .1, .23, .09, .46, .09); P(u, -.07, .2, .07, .07, .4); } addObstacle(x, z, .45, 'wall'); };
    bench(740.2, -403.4, Math.PI / 2); bench(736.6, -395.4, Math.PI / 2); bench(736.6, -397.3, Math.PI / 2);
    for (const [x, z] of [[739.7, -408.2], [740, -410.6]]) { box(1.7, .06, .75, x, .72, z, '#453126', Math.PI / 2); for (const dz of [-.65, .65]) box(.09, .7, .09, x, .36, z + dz, '#2e2019'); bench(x - .75, z, Math.PI / 2); bench(x + .75, z, -Math.PI / 2); }
    for (const dx of [-1.05, 1.05]) for (const dz of [-1.05, 1.05]) cyl(.045, .045, 2.35, 740 + dx, 0, -410.6 + dz, '#e8e8e2', 6);
    for (const d of [-1.05, 1.05]) { box(2.2, .09, .09, 740, 2.37, -410.6 + d, '#e8e8e2'); box(.09, .09, 2.2, 740 + d, 2.37, -410.6, '#e8e8e2'); } for (let k = -.7; k <= .7; k += .35) box(2.2, .04, .05, 740, 2.42, -410.6 + k, '#e8e8e2');
    cyl(.035, .035, 2.9, 740.1, 0, -405.6, '#c9c9c2', 6); cyl(.3, .06, 1.6, 740.1, 1.25, -405.6, '#8d8f88', 9); solid([740.1, -405.7], [740.1, -405.5], .12);
    // the bicycle rack along the yard's edge and the rope posts behind it
    for (let x = 735.4; x <= 740.8; x += .45) { for (const dz of [0, .12]) G.push(tube([x, at(x, -418.9, 0), -418.9 + dz], [x + .16, at(x, -418.9, .42), -418.9 + dz], .018, '#c4c8ca')); G.push(tube([x + .16, at(x, -418.9, .42), -418.9], [x + .16, at(x, -418.9, .42), -418.78], .018, '#c4c8ca')); }
    ropes([729.8, -419.6], [740.9, -419.6], '#1f7f8a'); solid([729.8, -419.6], [740.9, -419.6], .12);
    cyl(.13, .1, 7.2, 738.1, 0, -431.9, '#3d342a', 8); box(.3, .4, .03, 738.25, 1.45, -431.9, '#e8e8e0', 1.4); addObstacle(738.1, -431.9, .25, 'wall');   // the wooden pole beside them (crossed from 742,-433 and 744,-429)
    // two tall boats stood on end where the yard is entered (crossed from 742,-433 and 742,-438)
    for (const [x, z] of [[736.3, -430.9], [735.4, -432.6]]) { const gy = height(x, z), side = [[-.34, 0], [-.4, 1.2], [-.33, 2.5], [-.17, 3.3], [0, 3.75], [.17, 3.3], [.33, 2.5], [.4, 1.2], [.34, 0]];   // 3.7 m by the elevation from 742,-433
      for (const [d, c] of [[.12, '#1f6f74'], [-.12, '#1a5a5e']]) G.push(shape(side.map(([w, y]) => [x + d, gy + y, z + w]), c));
      for (let i = 1; i < side.length; i++) { const [a, b] = [side[i - 1], side[i]]; G.push(shape([[x - .12, gy + a[1], z + a[0]], [x + .12, gy + a[1], z + a[0]], [x + .12, gy + b[1], z + b[0]], [x - .12, gy + b[1], z + b[0]]], '#1f6f74')); }
      addObstacle(x, z, .45, 'wall'); }
    box(1.1, .55, .45, 741, .28, -423.4, '#17181a', 1.92); box(.8, 1.55, .07, 741, 1.35, -423.4, '#121a2a', 1.92); box(.6, .2, .08, 741, 1.92, -423.4, '#e8e8e4', 1.92); for (let j = 0; j < 7; j++) box(.56, .045, .08, 741, 1.65 - j * .15, -423.4, j % 3 ? '#8fa0b4' : '#4f8fc0', 1.92); solid([741.2, -423.9], [740.8, -422.9], .3);
    ropes([731, -431], [729.8, -418], '#1f7f8a'); solid([731, -431], [729.8, -418], .15);
    for (const dx of [-1.3, 1.3]) for (const dz of [-1.3, 1.3]) { cyl(.06, .06, 2.5, 739.4 + dx, 0, -386.6 + dz, '#1f6f74', 6); addObstacle(739.4 + dx, -386.6 + dz, .1, 'wall'); }
    G.push(paint(new T.ConeGeometry(2.3, .9, 4).rotateY(Math.PI / 4), '#2c3034').translate(739.4, at(739.4, -386.6, 2.95), -386.6));
    // the lantern posts beside it, the dark screen behind, and the little three-wheeled sweet van (on the pictures of both 4 and 8 December)
    for (const [x, z] of [[737.7, -384.6], [737.5, -386.4], [737.6, -388.4]]) { cyl(.04, .03, 1.45, x, 0, z, '#e4e4de', 6); cyl(.07, .13, .22, x, 1.45, z, '#f0efe6', 6); cyl(.15, .02, .1, x, 1.67, z, '#e4e4de', 6); addObstacle(x, z, .12, 'wall'); }
    { const a = [732.3, -386.8], b = [733.1, -391.2]; G.push(beam(a, b, at(732.7, -389, 0), 2.1, .12, '#23272a')); solid(a, b, .15); }
    { const x = 734.6, z = -393, side = 1.55;
      box(side, 1.75, 1.9, x, 1.5, z + .85, '#eceeea'); box(side + .06, .12, 2.0, x, 2.43, z + .85, '#d6d8d4'); box(side * .96, .62, 3.3, x, .66, z + .15, '#d9dbd6');
      box(side * .92, .75, 1.15, x, 1.02, z - .75, '#e07c22'); box(side * .9, .62, .95, x, 1.68, z - .68, '#e07c22'); box(side * .93, .4, .7, x, 1.72, z - .72, '#27333a'); box(side * .72, .42, .3, x, .85, z - 1.42, '#e07c22');
      for (const [dx, dz] of [[-.66, 1.35], [.66, 1.35], [0, -1.4]]) G.push(paint(new T.CylinderGeometry(.27, .27, .17, 12).rotateZ(Math.PI / 2), '#161718').translate(x + dx, at(x + dx, z + dz, .27), z + dz));
      G.push(paint(new T.CircleGeometry(.42, 18).rotateY(Math.PI / 2).scale(1, .68, 1), '#4a9fd0').translate(x + side / 2 + .015, at(x, z, 1.75), z + .9));
      for (let dz = -1.2; dz <= 1.4; dz += .5) addObstacle(x, z + dz, .8, 'wall'); } }
  // the wheeled bins by the walk, standing loose as they were left (four black, a green one behind): feet read on the panorama from 745.4,-386.3
  for (const [x, z, turn, c, lid] of [[743.5, -382.9, -.36, '#1b1d1f', '#242628'], [742.9, -383.1, -.55, '#1b1d1f', '#242628'], [742.65, -384, -.75, '#1b1d1f', '#242628'], [742.45, -384.85, -1.2, '#1b1d1f', '#242628'], [743, -382.05, -.4, '#25382a', '#4a6b50']]) { box(.55, .95, .66, x, .56, z, c, turn); box(.61, .09, .72, x, 1.08, z, lid, turn); addObstacle(x, z, .36, 'wall'); }
  // the low curved stone wall round the pavilion's walk side
  { const W = [[741.2, -384.7], [742.3, -385.7], [742.6, -386.4], [742.4, -387.1], [741.4, -387.6]]; for (let i = 1; i < W.length; i++) { const [a, c] = [W[i - 1], W[i]], L = Math.hypot(c[0] - a[0], c[1] - a[1]), n = Math.ceil(L / .34), turn = Math.atan2(c[0] - a[0], c[1] - a[1]); for (let k = 0; k < n; k++) { const x = a[0] + (c[0] - a[0]) * (k + .5) / n, z = a[1] + (c[1] - a[1]) * (k + .5) / n; box(.26, .3, L / n * .93, x, .15, z, ['#8e8a82', '#7b776f', '#9a968c'][(i + k) % 3], turn); box(.3, .07, L / n * .98, x, .335, z, '#a8a59c', turn); } solid(a, c, .2); } }
  // the thin poles of the yards north of the boathouse, and the overhead wires: from concrete pole to concrete pole along the walk, and between the yard poles
  { const wire = (a, b, ya, yb, sag = .3) => { let q = new T.Vector3(a[0], at(a[0], a[1], ya), a[1]); for (let i = 1; i <= 8; i++) { const t = i / 8, n = new T.Vector3(a[0] + (b[0] - a[0]) * t, at(a[0], a[1], ya) * (1 - t) + at(b[0], b[1], yb) * t - sag * 4 * t * (1 - t), a[1] + (b[1] - a[1]) * t), d = n.clone().sub(q); G.push(paint(new T.CylinderGeometry(.016, .016, d.length(), 3, 1, true).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize())).translate((q.x + n.x) / 2, (q.y + n.y) / 2, (q.z + n.z) / 2), '#1c1d1f')); q = n; } };
    for (const [x, z, h] of [[729.3, -327.6, 5.6], [729, -335.5, 6.7]]) { cyl(.11, .08, h, x, 0, z, '#6f6a60', 7); addObstacle(x, z, .16, 'wall'); }
    const bank = [[750.4, -414.1], [750.9, -387.1], [745.9, -354.7], [746.1, -315.5]]; for (let i = 1; i < bank.length; i++) wire(bank[i - 1], bank[i], 7.3, 7.3, .45);
    wire([729.3, -327.6], [729, -335.5], 5.45, 6.5, .12); wire([729, -335.5], [719.3, -346], 6.5, 6.8, .2); wire([745.9, -354.7], [729, -335.5], 7.3, 6.5, .4); }
  // capsule toy machines by the restaurant: red and yellow drums on posts
  for (let i = 0; i < 6; i++) { const x = 727.3 - (i % 3) * .34, z = -431.9 + (i % 3) * .2, y = i < 3 ? .5 : 1.05; if (i < 3) cyl(.04, .04, .5, x, 0, z, '#c8c8c4', 6); cyl(.16, .16, .14, x, y, z, '#c8321e'); cyl(.14, .14, .22, x, y + .14, z, '#d8e0e4'); cyl(.17, .17, .12, x, y + .36, z, '#e8b820'); addObstacle(x, z, .2, 'wall'); }
  // the white book-swap column (Római-parti KönyvMegálló)
  box(.75, 1.75, .45, 750.1, .9, -419.6, '#eeece6', -.7); box(.62, 1.1, .02, 749.92, 1.0, -419.8, '#2d4a72', -.7); addObstacle(750.1, -419.6, .45, 'wall');
  // the white notice on the leaning tree at the water and on the trunk by the walk
  box(.3, .2, .03, 750.3, 1.15, -434.3, '#f4f4f0', -1.1);
  // ---- z -330 .. -230 (docs/naplo.md 61): read on the panoramas of 8 and 4 December every 8 m, both sides
  // the boathouse restaurant behind its wall: open wooden terrace below, the storey hung with cream canvas above, the gable with its lettering behind (738.6,-310.2 and 737.4,-300.9 looking west)
  { const y0 = height(722, -311), Q = (P, c) => G.push(shape(P.map(([x, y, z]) => [x, y0 + y, z]), c)), east = (x, za, zb, a, b, c) => Q([[x, a, za], [x, a, zb], [x, b, zb], [x, b, za]], c), X = 721.6;
    east(720.3, -304.8, -317, 0, 2.6, '#1c1512');
    for (let z = -305.2; z > -316; z -= 2.1) box(.16, 2.6, .16, 722.4, 1.3, z, '#5a2c22');
    box(2.3, .16, 11.4, 721.4, 2.62, -310.8, '#4a2a20'); for (let z = -305.2; z > -316.4; z -= .5) box(.06, .5, .06, 722.45, 2.95, z, '#3a241c'); box(.1, .08, 11.4, 722.45, 3.2, -310.8, '#3a241c');
    for (const [za, zb, top] of [[-305.6, -308.9, 4.45], [-309, -311.7, 4.65], [-311.8, -315.4, 4.55]]) { east(X, za, zb, 2.75, top, '#d8cfb2'); east(X + .02, za, za - .12, 2.75, top, '#b9af92'); east(X + .02, (za + zb) / 2 - .02, (za + zb) / 2 - .1, 2.75, top - .15, '#c4baa0'); }
    east(X + .03, -310, -310.8, 3.55, 4.15, '#171310');
    Q([[720.4, 4.5, -305.2], [720.4, 4.5, -316], [720.4, 5.55, -310.6]], '#2e2723'); Q([[X + .3, 4.45, -305.2], [X + .3, 4.45, -316], [720.4, 4.75, -316], [720.4, 4.75, -305.2]], '#4b4844');
    sign(3.8, .45, ['CSÓNAKHÁZ'], '#2e2723', '#e8e4d8', 720.47, y0 + 5.08, -310.6, Math.PI / 2);
    east(721.7, -316.6, -321.5, 0, 2.3, '#5a2620'); Q([[722, 2.45, -316.4], [722, 2.45, -321.8], [719.5, 3.1, -321.8], [719.5, 3.1, -316.4]], '#3a302a');
    for (let z = -304.8; z >= -321.5; z -= .5) addObstacle(722.3, z, .35, 'wall'); }
  // the rubble wall in front of it: rounded pillars, the top scooped between them, two dark red rails from pillar to pillar, the ramp through the middle (739,-310 az 258 and 286); two closed white parasols
  { const X = 731.5, runs = [[-303.4, -304.7, -305.9, -307.1, -308.2], [-310.6, -311.75, -312.95, -314.55, -316.3]], grey = ['#8b877c', '#6f6b62', '#a09b8d', '#5d5a52', '#96907f', '#7d7668'], rnd = i => { const v = Math.sin(i * 127.1) * 43758.5453; return v - Math.floor(v); }; let n = 0;
    const stone = (x, y, z, r) => { G.push(paint(new T.DodecahedronGeometry(r).rotateX(rnd(n) * 3).rotateY(rnd(n + .5) * 3), grey[(rnd(n + .3) * grey.length) | 0]).translate(x, at(x, z, y), z)); n++; };
    for (const run of runs) { run.forEach((z, i) => { cyl(.27, .2, 1.18, X, 0, z, '#7b766a', 9); cyl(.2, .13, .13, X, 1.18, z, '#8b877c', 9); for (let k = 0; k < 46; k++) { const y = .05 + (k / 46) * 1.2, a = k * 2.4 + i, r = .27 - .06 * y; stone(X + Math.cos(a) * r, y, z + Math.sin(a) * r, .05 + .035 * rnd(k + i * 50)); }
        if (!i) return; const za = run[i - 1], top = t => .5 + .55 * Math.pow(Math.abs(2 * t - 1), 2.2); for (let k = 0; k < 8; k++) { const t = (k + .5) / 8; box(.3, top(t), (za - z) / 8 * 1.04, X, top(t) / 2, za + (z - za) * t, '#77736a'); }
        for (let k = 0; k < 64; k++) { const t = rnd(k + i * 17), y = rnd(k + i * 31) * top(t); stone(X + (k % 2 ? .15 : -.15), y + .03, za + (z - za) * t, .045 + .045 * rnd(k + 7)); } for (let k = 0; k < 9; k++) stone(X, top(k / 8), za + (z - za) * k / 8, .08);
        for (const y of [.78, 1.0]) G.push(beam([X, za], [X, z], at(X, (za + z) / 2, y), .05, .05, '#5c241c')); });
      solid([X, run[0]], [X, run[run.length - 1]], .35); }
    for (const [x, z] of [[729.8, -305.3], [729.4, -315]]) { cyl(.04, .04, 3.1, x, 0, z, '#8d8f88', 6); cyl(.28, .08, 1.7, x, 1.3, z, '#e4e2da', 9); addObstacle(x, z, .15, 'wall'); }
    box(.08, 1.15, 2.1, 732.7, .95, -304.5, '#f0efea'); for (const z of [-303.6, -305.4]) box(.06, 1.5, .06, 732.7, .75, z, '#3a3c3e'); sign(1.9, .5, ['CSÓNAKHÁZ RENDEZVÉNYHÁZ'], '#f0efea', '#2d4a72', 732.76, at(732.7, -304.5, 1.15), -304.5, Math.PI / 2);
    for (let k = 0; k < 14; k++) { const x = 731.6 + (k % 4) * .34, z = -317.2 - (k % 5) * .36, r = .2 + (k % 3) * .07; G.push(paint(new T.DodecahedronGeometry(r), ['#8a877e', '#76736a', '#98958c'][k % 3]).translate(x, at(x, z, r * .7), z)); } addObstacle(732, -318, .8, 'wall'); }
  // the club's iron fence between stone pillars, two gates in it
  { const A = [722.6, -297.5], B = [718.8, -259], L = Math.hypot(B[0] - A[0], B[1] - A[1]), P = t => [A[0] + (B[0] - A[0]) * t / L, A[1] + (B[1] - A[1]) * t / L];
    for (let t = 0; t <= L; t += 4.3) { const [x, z] = P(t); box(.45, 1.55, .45, x, .77, z, '#8d897d'); box(.55, .12, .55, x, 1.6, z, '#a29e92'); }
    for (let t = .1; t < L; t += .16) { const [x, z] = P(t); box(.025, 1.05, .025, x, .85, z, '#1b2a22'); }
    G.push(beam(A, B, at(720.7, -278, .4), .05, .05, '#1b2a22'), beam(A, B, at(720.7, -278, 1.3), .05, .05, '#1b2a22'), beam(A, B, at(720.7, -278, 0), .32, .24, '#8d897d')); solid(A, B, .2); }
  // the signs hung on the padel club's iron fence, and the club's own
  for (const [z, w, c, t] of [[-286.3, .75, '#e8e8e6', ['RÓMAI']], [-288.2, 1.1, '#dfe8ee', ['RÓMAI PADDLE']], [-291.6, .75, '#e8e8e6', ['RÓMAI']], [-271.2, .75, '#e8e8e6', ['RÓMAI']], [-268.4, 1.2, '#dfe8ee', ['RÓMAI PADDLE']]]) { const x = 722.6 - (z + 297.5) * .0987 + .05; box(.04, .8, w, x, .95, z, c); sign(w * .9, w > 1 ? .22 : .3, t, c, '#1d3f7a', x + .03, at(x, z, .95), z, Math.PI / 2); }
  // the kiosk in two parts by the water side (744,-282 and 730,-273 looking east): dark boarding, flat dark roof with an overhang, posters, the Kürtőskalács sign
  { box(2.3, 2.45, 2.7, 734.9, 1.22, -279.9, '#2a221c'); box(2.1, 2.25, 2.9, 735.1, 1.12, -277, '#77706a'); box(2.8, .12, 3.0, 734.7, 2.52, -280, '#3a2a22'); box(2.5, .1, 3.0, 734.9, 2.3, -277, '#4a423c');
    box(.05, .95, 2.2, 733.72, .75, -280, '#27488a'); box(.05, .7, .5, 734.0, 1.55, -277.6, '#e8e0d8'); box(.05, .35, .42, 734.0, .9, -277.2, '#d8a0c0'); sign(1.9, .24, ['Kürtőskalács'], '#e8e4da', '#2a2420', 733.66, at(733.7, -280, 2.05), -280, -Math.PI / 2);
    for (let z = -281.2; z <= -275.6; z += .5) addObstacle(734.6, z, 1.1, 'wall'); }
  // the stone bench by the kiosk, the two small notices on stakes over the bank, the tall dark pole on the terrace
  box(.45, .42, 1.6, 734.7, .24, -283.6, '#8d897d', .5); addObstacle(734.7, -283.6, .6, 'wall');
  for (const [x, z] of [[736.5, -290.9], [735.6, -260.5]]) { cyl(.025, .025, 1.05, x, 0, z, '#24262a', 6); box(.03, .3, .42, x, 1.15, z, '#eeeee8'); addObstacle(x, z, .1, 'wall'); }
  cyl(.11, .08, 7, 730.4, 0, -238, '#2b221c', 8); addObstacle(730.4, -238, .2, 'wall');
  // the white kiosk with the red foot at the end of the terrace (727.7,-232 looking west)
  { box(3.4, 2.5, 3.2, 722.6, 1.25, -229.4, '#e8e6de'); box(3.45, .55, 3.25, 722.6, .28, -229.4, '#b2302a'); box(3.7, .14, 3.5, 722.6, 2.57, -229.4, '#d8d6ce'); box(.8, 1.05, .05, 722.6, 1.5, -231.02, '#6a3426'); box(.62, .86, .05, 722.6, 1.5, -231.04, '#9ab0b8'); box(.04, .86, .05, 722.6, 1.5, -231.06, '#6a3426'); box(.75, 1.15, .05, 723.75, 1.55, -231.02, '#c02c22'); for (let k = 0; k < 5; k++) box(.5, .04, .05, 723.75, 1.9 - k * .18, -231.04, '#f0e8e0'); for (let z = -230.6; z <= -228; z += .6) addObstacle(722.8, z, 1.6, 'wall');
    for (const z of [-229.3, -231.1, -232.4]) { box(.5, .45, 1.0, 725.3, .22, z, '#9a988f'); foliage(G, 725.3, at(725.3, z, .9), z, .34, .42, ['#4a5a2c', '#6b6a30', '#3c4a26'], .09); addObstacle(725.3, z, .45, 'wall'); } }
  // the Orange Garden's low dark front with its two lettered boards (725.2,-249.5 looking 229..255)
  { const t = 1.995, nx = .91, nz = -.41; box(3.7, 2.3, .3, 715.55, 1.15, -243.6, '#1d1714', t); box(4.1, .1, 1.2, 715.75, 2.36, -243.7, '#3a3632', t);
    sign(3.5, .65, ['ORANGE GARDEN'], '#1f3a22', '#e8682a', 715.75 + nx * .17, at(715.75, -243.6, .55), -243.6 + nz * .17, t); sign(1.9, .36, ['ORANGE BAR'], '#e8d8a8', '#2a1c14', 715.95 + nx * .2, at(715.75, -243.6, 2.1), -242.9 + nz * .2, t);
    solid([716.5, -241.9], [715, -245.2], .25); }
  // the Orange Garden's game board and closed parasols, and the yellow house with its balcony behind
  { box(.06, 1.25, 3.3, 714.6, 1.0, -249.3, '#1e3a3a'); sign(3.1, 1.05, ['GAME ZONE', 'CSOCSÓ · BASKETBALL', 'FLIPPER'], '#1e3a3a', '#f0d048', 714.64, at(714.6, -249.3, 1.0), -249.3, Math.PI / 2); solid([714.6, -251], [714.6, -247.6], .2);
    for (const [x, z] of [[716.3, -247.8], [717, -246.6]]) { cyl(.05, .05, 3.4, x, 0, z, '#8d8f88', 6); cyl(.34, .1, 2.1, x, 1.35, z, '#c9c3b0', 9); addObstacle(x, z, .2, 'wall'); }
    box(4.5, 5.2, 6, 701.5, 2.6, -247.5, '#d9c97e'); box(4.9, .16, 6.4, 701.5, 5.28, -247.5, '#5a564e'); box(.9, .1, 6, 704.1, 2.75, -247.5, '#cfc8b8'); for (let z = -244.8; z > -250.4; z -= .3) box(.04, .8, .04, 704.5, 3.2, z, '#e8e6de'); box(.06, .05, 6, 704.5, 3.62, -247.5, '#e8e6de'); for (const z of [-245.8, -247.6, -249.4]) box(.05, 1.3, 1.2, 703.78, 3.8, z, '#54707c'); }
  // the terrace over the bank: the brown picket fence, black lamp stakes, a string of bulbs
  { for (let z = -236; z >= -261; z -= .16) G.push(post(735.7, at(735.7, z), at(735.7, z, .85 + (Math.round(z / .16) % 14 ? 0 : .2)), z, .07, '#5a2e1c')); G.push(beam([735.7, -236], [735.7, -261], at(735.7, -248, .55), .07, .04, '#4a2416')); solid([735.7, -236], [735.7, -261], .15);
    for (const [x, z, h] of [[731.8, -254.6, 3.7], [731.9, -244.3, 3.5]]) { cyl(.05, .04, h, x, 0, z, '#1c1d1f', 6); addObstacle(x, z, .1, 'wall'); }
    for (let i = 0; i < 24; i++) { const z = -239 - i * .7, y = 2.9 - .25 * Math.sin((i % 8) / 8 * Math.PI); G.push(beam([735.3, z], [735.3, z - .7], at(735.3, -248, y), .015, .015, '#222324')); if (i % 2) G.push(paint(new T.SphereGeometry(.06, 6, 4), '#e8c860').translate(735.3, at(735.3, -248, y - .09), z)); } }
  const M = new T.Mesh(mergeGeometries(G), vc()); M.castShadow = M.receiveShadow = true; M.userData.cls = 'building'; standalone(M); scene.add(M);
}
// z -230 .. -130 (docs/naplo.md 61), read on the panoramas of 17 November, 4 and 8 December, both sides of the walk
// A clump of small leaves: flat diamonds turned every way through an ellipsoid (middle x, y, z; half width rx, half height ry), ragged at the rim so it reads as foliage.
// `leaf` is the leaf's length, at most 11 cm; `twig` draws thin dry stalks instead (a heap of cut or dead growth).
function foliage(G, x, y, z, rx, ry, cols, leaf = .1, twig = false, few = 1) { // few < 1: that share of the leaves, each as much larger
  const dice = rng(Math.round(x * 37 - z * 11 + y * 5)), L = Math.max(.05, Math.min(.11, leaf)), n = Math.round((rx * rx + 2 * rx * ry + .05) * (twig ? 650 : 7 / (L * L)) * few), P = [];
  const tris = cols.map(() => []);
  for (let i = 0; i < n; i++) { const t = dice() * Math.PI * 2, u = dice() * 2 - 1, w = Math.sqrt(1 - u * u), k = .45 + .65 * Math.sqrt(dice()), c = [x + Math.cos(t) * w * rx * k, y + u * ry * k, z + Math.sin(t) * w * rx * k];
    const a = new T.Vector3(dice() - .5, dice() - (twig ? .2 : .5), dice() - .5).normalize(), b = new T.Vector3(dice() - .5, dice() - .5, dice() - .5).cross(a).normalize(), l = (twig ? .34 : L / Math.sqrt(few)) * (.7 + dice() * .6), h = twig ? .006 : l * .32;
    const q = (s, v) => [c[0] + a.x * s + b.x * v, c[1] + a.y * s + b.y * v, c[2] + a.z * s + b.z * v], A = q(-l / 2, 0), B = q(0, h), C = q(l / 2, 0), D = q(0, -h); tris[i % cols.length].push(...A, ...B, ...C, ...A, ...C, ...D); }
  tris.forEach((v, i) => { if (!v.length) return; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); G.push(paint(g, cols[i])); });
}
function lane(scene) {
  const G = [], D = [] /* leaves that are gone in winter */, at = (x, z, y = 0) => height(x, z) + y;
  const sign = (w, h, lines, bg, fg, x, y, z, turn) => { const [c, g] = canvas(1024, Math.max(32, Math.round(1024 * h / w))); g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    const s = c.height / lines.length; lines.forEach((t, i) => { g.font = `700 ${s * .78}px Barlow Condensed, sans-serif`; g.fillText(t, 512, (i + .5) * s, 990); });
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tex(c), roughness: .8 })); m.position.set(x, y, z); m.rotation.y = turn; m.userData.cls = 'other'; standalone(m); scene.add(m); };
  const box = (w, h, d, x, y, z, c, turn = 0) => G.push(paint(new T.BoxGeometry(w, h, d).rotateY(turn), c).translate(x, at(x, z, y), z));
  const cyl = (r0, r1, h, x, y, z, c, n = 8) => G.push(paint(new T.CylinderGeometry(r1, r0, h, n), c).translate(x, at(x, z, y + h / 2), z));
  const solid = (a, b, r = .2) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let s = 0; s <= L; s += .3) addObstacle(a[0] + (b[0] - a[0]) * s / L, a[1] + (b[1] - a[1]) * s / L, r, 'wall'); }, block = (a, b, r = .3) => solid(a, b, r);
  const leaves = (x, z, y, rx, ry, cols, n, r = .17) => foliage(G, x, at(x, z, y), z, rx, ry, cols, r);
  // the white and red kiosk with its menu boards along the lane (726,-221 az 285 and 725,-212 az 330): front measured, 9.6 m
  { const A = [715.2, -226.3], L = 9.59, u = [.959, .282], n = [-.282, .959], y0 = height(720, -224.5), P = (s, o, y) => [A[0] + u[0] * s + n[0] * o, y0 + y, A[1] + u[1] * s + n[1] * o], q = (s0, s1, a, b, c, o = 0) => G.push(shape([P(s0, o, a), P(s1, o, a), P(s1, o, b), P(s0, o, b)], c));
    q(0, L, 0, 2.75, '#ecebe4'); q(0, L, 0, .5, '#b2302a', .012); q(0, L, 0, 2.75, '#ecebe4', -3.2); for (const s of [0, L]) { G.push(shape([P(s, 0, 0), P(s, -3.2, 0), P(s, -3.2, 2.75), P(s, 0, 2.75)], '#e4e3dc')); G.push(shape([P(s * .999, .014, 0), P(s * .999, -3.2, 0), P(s * .999, -3.2, .5), P(s * .999, .014, .5)], '#b2302a')); }
    G.push(shape([P(-.3, .75, 2.75), P(L + .3, .75, 2.75), P(L + .3, -3.5, 2.95), P(-.3, -3.5, 2.95)], '#d9d8d0'), shape([P(-.3, .75, 2.75), P(L + .3, .75, 2.75), P(L + .3, .75, 2.92), P(-.3, .75, 2.92)], '#f2f1ea'));
    for (let i = 0; i < 4; i++) { const s = 1.5 + i * 1.75; q(s, s + 1.6, .95, 1.95, '#9c2a22', .02); q(s + .08, s + 1.52, 1.03, 1.87, '#e8dfc4', .03); }
    q(1.5, 8.5, 2.1, 2.55, '#b52a20', .025); for (let i = 0; i < 26; i++) q(1.65 + i * .26, 1.65 + i * .26 + (i % 3 ? .17 : .08), 2.2 + (i % 2) * .14, 2.27 + (i % 2) * .14, '#f0e4d8', .035);
    q(1.4, 8.6, .9, .96, '#9c2a22', .22); q(8.95, 9.35, .5, 2.4, '#b2302a', .022);
    const t = Math.atan2(n[0], n[1]), m = P(5, .05, 2.66); sign(1.3, .22, ['ÉTLAP'], '#b52a20', '#f6ece0', m[0], m[1], m[2], t);
    block([A[0], A[1] - .2], [724.4, -223.8], .3); block([724.4, -223.6], [725.2, -226.4], .25); block([715.2, -226.3], [716.0, -229.2], .25); }
  // the post with the folded parasol and the Powerade stand with the bicycle hoops (726,-221 az 285)
  cyl(.06, .05, 2.75, 722.6, 0, -220.6, '#1d1e20'); cyl(.06, .3, .65, 722.6, 2.05, -220.6, '#7a4a28', 6); cyl(.3, .34, .12, 722.6, 2.7, -220.6, '#d8d6cc', 6); addObstacle(722.6, -220.6, .12, 'wall');
  for (const z of [-219.1, -220.7]) cyl(.025, .025, 1.15, 722.6, 0, z, '#17181a'); box(.05, .45, 1.7, 722.6, .92, -219.9, '#0f1216'); sign(1.65, .42, ['POWERADE', 'HIDRATÁCIÓS PONT'], '#0f1216', '#f0f4f8', 722.64, at(722.6, -219.9, .92), -219.9, Math.PI / 2);
  for (let i = 0; i < 6; i++) G.push(paint(new T.TorusGeometry(.2, .018, 4, 10, Math.PI), '#222327').rotateY(Math.PI / 2).translate(722.75, at(722.75, -219.3, .05), -219.3 - i * .24)); block([722.6, -219.1], [722.6, -220.7], .2);
  // the dark timber house with two gables to the river, green awning, white bargeboards (725,-212 az 260; 726,-221 az 230)
  { const X = 718.4, W = 712, y0 = height(718, -211), V = (x, y, z) => [x, y0 + y, z], Q = (c, ...p) => G.push(shape(p.map(q => V(...q)), c)), C = '#261c17', R = '#33302d';
    for (const [za, zb] of [[-216.4, -205.6]]) { Q(C, [X, 0, za], [X, 0, zb], [X, 3.2, zb], [X, 3.2, za]); Q(C, [W, 0, za], [W, 0, zb], [W, 3.2, zb], [W, 3.2, za]); for (const z of [za, zb]) Q(C, [W, 0, z], [X, 0, z], [X, 3.2, z], [W, 3.2, z]); }
    for (const [za, zb, top] of [[-216.6, -210.6, 5.5], [-210.6, -205.4, 4.8]]) { const m = (za + zb) / 2;
      Q(C, [X + .02, 3.2, za], [X + .02, 3.2, zb], [X + .02, top, m]); Q(R, [W - .3, 3.15, za], [X + .35, 3.15, za], [X + .35, top + .05, m], [W - .3, top + .05, m]); Q(R, [W - .3, 3.15, zb], [X + .35, 3.15, zb], [X + .35, top + .05, m], [W - .3, top + .05, m]);
      for (const z of [za, zb]) Q('#d8d4c8', [X + .37, 3.12, z], [X + .37, top + .06, m], [X + .37, top - .08, m], [X + .37, 3.0, z]);
      for (let k = -2; k <= 2; k++) Q('#4a3a2c', [X + .04, 3.3, m + k * .42 - .03], [X + .04, 3.3, m + k * .42 + .03], [X + .04, top - .35 - Math.abs(k) * .45, m + k * .42 + .03], [X + .04, top - .35 - Math.abs(k) * .45, m + k * .42 - .03]); }
    Q('#1f5a44', [X + .02, 2.85, -213.6], [X + .02, 2.85, -207.6], [X + 1.25, 2.45, -207.6], [X + 1.25, 2.45, -213.6]); Q('#e8e6da', [X + 1.26, 2.45, -213.6], [X + 1.26, 2.45, -207.6], [X + 1.26, 2.33, -207.6], [X + 1.26, 2.33, -213.6]);
    for (const z of [-214.9, -212.4, -210.2, -208]) { Q('#5a4a3a', [X + .03, .85, z - .55], [X + .03, .85, z + .55], [X + .03, 2.15, z + .55], [X + .03, 2.15, z - .55]); Q('#12161a', [X + .04, .93, z - .47], [X + .04, .93, z + .47], [X + .04, 2.07, z + .47], [X + .04, 2.07, z - .47]); }
    block([X - .3, -216.2], [X - .3, -205.8], .35); }
  // its terrace: stacked green chairs, the orange railing of crossed laths on a low kerb with the blue menu boards, a juniper, the white mast
  const xfence = (pts, h, c, base) => { for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(L / 1.2)), p = k => [a[0] + (b[0] - a[0]) * k / m, a[1] + (b[1] - a[1]) * k / m];
      for (let k = 0; k < m; k++) { const [s, e] = [p(k), p(k + 1)], g = Math.min(at(...s), at(...e)), v = (q, y) => [q[0], g + y, q[1]], w = .07;
        G.push(post(s[0], g - .05, g + h + .06, s[1], .11, c)); G.push(beam(s, e, g + h - w, w, .06, c), beam(s, e, g + base + .08, w, .06, c)); for (const [y0, y1] of [[base + .15, h - w], [h - w, base + .15]]) G.push(shape([v(s, y0), v(e, y1), v(e, y1 + (y1 > y0 ? -w : w)), v(s, y0 + (y1 > y0 ? w : -w))], c));
        if (base > 0) G.push(beam(s, e, g - .05, base + .05, .22, '#9a968c')); }
      G.push(post(b[0], at(...b) - .05, at(...b) + h + .06, b[1], .11, c)); solid(a, b, .15); } };
  xfence([[720.6, -212.9], [718.9, -207.3], [718, -204]], 1.15, '#b0612c', .35);
  for (const [s, w, c, t] of [[.45, 1.5, '#1f7fb4', ['NYÁRI TERASZ', 'ÉTEL · ITAL']], [1.25, .55, '#e8e4d8', ['Vágta Róma']]]) { const x = 720.6 - .292 * s * 2.9 + .09, z = -212.9 + .956 * s * 2.9; sign(w * .9, .55, t, c, c === '#1f7fb4' ? '#f6f8fa' : '#3a2a20', x, at(x, z, .78), z, 1.27); }
  for (const [x, z] of [[719.2, -211.6], [719.1, -210.6], [718.9, -209.3]]) for (let k = 0; k < 5; k++) box(.52, .07, .52, x, .55 + k * .16, z, '#1f5a3c');
  leaves(721.6, -213.5, .75, .5, .7, ['#1d3324', '#26402c', '#2e4a34'], 420, .065); leaves(721.8, -213.1, 1.35, .32, .5, ['#1d3324', '#2e4a34'], 160, .06); addObstacle(721.6, -213.5, .55, 'wall'); leaves(721.6, -213.4, .55, .72, .5, ['#1d3324', '#26402c'], 0, .11); leaves(721.5, -213.7, 1.1, .46, .55, ['#1d3324', '#2e4a34'], 0, .11);
  cyl(.07, .05, 7, 719.65, 0, -214.2, '#e6e6e2'); addObstacle(719.65, -214.2, .12, 'wall');
  // the restaurant's garden west of the lane: the same orange railing, black lanterns on its posts (714.5,-195 az 270)
  xfence([[704.5, -197], [712.1, -195.2], [711.2, -202]], 1.05, '#b0612c', 0);
  for (const [x, z] of [[712.1, -195.2], [709.6, -195.8], [707, -196.4], [711.6, -198.6]]) { cyl(.025, .025, .3, x, 1.1, z, '#17181a'); cyl(.07, .12, .2, x, 1.4, z, '#aab4b0', 4); cyl(.15, .02, .1, x, 1.6, z, '#17181a', 4); }
  for (const [x, z] of [[717.4, -192.7], [716.6, -191.6]]) { leaves(x, z, .5, .6, .5, ['#22361f', '#2e4228', '#1e2e1c'], 320, .06); addObstacle(x, z, .55, 'wall'); }
  // the river terrace: its dark red iron railing as measured from two cameras, stone troughs and wooden planters
  { const R = [[730.7, -228.0], [732.5, -227.0], [733.3, -225.8], [734.4, -223.3], [734.4, -219.5], [733.0, -215.8], [730.4, -210.7], [729.4, -208.8]], c = '#43211c';
    for (let i = 1; i < R.length; i++) { const [a, b] = [R[i - 1], R[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), p = s => [a[0] + (b[0] - a[0]) * s / L, a[1] + (b[1] - a[1]) * s / L];
      for (let s = 0; s < L; s += .15) { const [x, z] = p(s); G.push(post(x, at(x, z, .08), at(x, z, 1.0), z, .022, c)); } G.push(beam(a, b, at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, .98), .05, .05, c), beam(a, b, at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, .14), .035, .035, c)); G.push(post(a[0], at(...a), at(...a) + 1.08, a[1], .08, c)); solid(a, b, .15); } }
  for (const [x, z, turn] of [[730.3, -226.4, .3], [729.9, -224.3, -.4], [729.1, -219.8, -.2], [727.3, -213.7, .5]]) { box(.95, .42, .45, x, .21, z, '#8f8d84', turn); leaves(x, z, .56, .4, .18, ['#3c4a26', '#5a4a2a', '#2e3c20'], 0, .08); addObstacle(x, z, .45, 'wall'); }
  for (const [x, z] of [[730.6, -229.0], [730.8, -231.3]]) { box(.6, .55, .6, x, .28, z, '#7b4527'); leaves(x, z, .68, .28, .18, ['#3c4a26', '#5a4a2a', '#2e3c20'], 0, .08); addObstacle(x, z, .42, 'wall'); }
  // the deck restaurant over the bank: dark crossed railing, white posts, tables with benches (714.5,-195 az 70 and 130)
  xfence([[724, -191.2], [718.5, -194.7], [721.5, -199.8], [728, -202]], 1.0, '#4a2a1e', 0);
  for (const [x, z] of [[722, -198.3], [724, -193.4], [728.3, -199.5], [729.5, -194.5]]) { cyl(.06, .05, 3.0, x, 0, z, '#e4e4de'); addObstacle(x, z, .12, 'wall'); }
  for (const [x, z] of [[722.6, -195.8], [725.2, -196.3], [727.8, -196.8], [723.4, -199], [726, -199.6], [726.2, -193.6]]) { box(.7, .07, 1.5, x, .74, z, '#3a2420'); box(.1, .72, .1, x, .36, z, '#2a1a16'); for (const d of [-.62, .62]) { box(.28, .06, 1.5, x + d, .45, z, '#3a2420'); box(.08, .45, 1.2, x + d, .22, z, '#2a1a16'); } addObstacle(x, z, .9, 'wall'); }
  // behind the kiosk the galvanised refuse containers, by the dark house two green ones; the hired toilets; the car park's post bins under round signs and its grey pole
  for (const [x, z, c] of [[711.4, -227.9, '#9a9c9a'], [712.9, -227.7, '#8e9090'], [714.4, -227.5, '#9a9c9a'], [710.2, -214.4, '#24502e'], [710.3, -216.1, '#24502e']]) { box(1.15, .85, .8, x, .62, z, c); box(1.2, .16, .86, x, 1.12, z, c); for (const d of [-.45, .45]) box(.1, .2, .1, x + d, .1, z, '#1c1c1c'); addObstacle(x, z, .6, 'wall'); }
  for (const z of [-203.8, -202.6]) { box(1.05, 2.2, 1.1, 692.2, 1.1, z, '#b9bcbc'); box(.04, 1.9, .8, 692.74, 1.05, z, '#8a8e90'); addObstacle(692.2, z, .7, 'wall'); }
  for (const [x, z] of [[700.6, -201.6], [704.0, -200.7], [699.5, -193.8]]) { cyl(.035, .035, 2.4, x, 0, z, '#7d8084', 6); cyl(.19, .22, .55, x + .22, .45, z, '#3f9a30'); cyl(.3, .3, .04, x, 2.4, z, '#d8d8d4', 12); addObstacle(x, z, .3, 'wall'); }
  cyl(.11, .07, 9, 695.4, 0, -195.5, '#9b9d99'); addObstacle(695.4, -195.5, .15, 'wall');
  // the coffee house's garden: closed dark green parasols and the lettered timber porch (713,-201 on the crops of 4 December)
  for (const [x, z] of [[708.6, -199.6], [709.2, -203.4], [712.6, -207]]) { cyl(.04, .04, 2.5, x, 0, z, '#2a2a28', 6); cyl(.3, .07, 1.5, x, .95, z, '#1d4a34', 8); addObstacle(x, z, .2, 'wall'); }
  for (const x of [708.4, 710.6]) for (const z of [-202.2, -200]) { box(.14, 2.5, .14, x, 1.25, z, '#2a1c16'); addObstacle(x, z, .14, 'wall'); }
  box(2.6, .12, 2.6, 709.5, 2.55, -201.1, '#2e2420'); box(.08, .42, 2.2, 710.7, 2.3, -201.1, '#2a1c16'); sign(2.0, .34, ['KÁVÉHÁZ'], '#2a1c16', '#d8b868', 710.76, at(710.7, -201.1, 2.3), -201.1, Math.PI / 2);
  // the four flagpoles in the shrub bed (seen from 708.6,-140; the detector's strong spots)
  for (const x of [701.2, 702.5, 703.9, 705.1]) { cyl(.06, .035, 8, x, 0, -155.6, '#e8e8e4', 6); addObstacle(x, -155.6, .12, 'wall'); }
  // the kiosk's river end: a shuttered window and the down pipe (727.6,-227 az 270)
  for (const [t, y, w, h, c] of [[.27, 1.75, 1.3, 1.5, '#6c6e6a'], [.27, 2.52, 1.42, .08, '#8a8c88'], [.76, 1.4, .12, 2.7, '#7d8488']]) { const x = 724.4 + 1.5 * t + .05, z = -223.6 - 4.8 * t + .016; const g = new T.BoxGeometry(.05, h, w).rotateY(.303).translate(x, at(x, z, y), z); G.push(paint(g, c)); }
  // the turquoise villa's verandas to the river: posts, the floor and the crossed rail of the upper storey (708,-179 az 270 and 300)
  { const vx = z => 690.9 - (z + 187) * 2 / 19, teal = '#2f7f74', zs = [-186.8, -184.1, -181.4, -178.7, -176, -173.3, -170.6, -168.2];
    for (let i = 0; i < zs.length; i++) { const z = zs[i], x = vx(z); box(.16, 6.3, .16, x, 3.15, z, teal); if (!i) continue; const z0 = zs[i - 1], x0 = vx(z0), L = Math.hypot(x - x0, z - z0), turn = Math.atan2(x - x0, z - z0), mx = (x + x0) / 2, mz = (z + z0) / 2;
      for (const [y, h, w, c] of [[3.95, .18, .9, '#cfcdc4'], [5.05, .1, .12, teal], [4.15, .08, .1, teal], [6.25, .16, .14, teal]]) G.push(paint(new T.BoxGeometry(w, h, L).rotateY(turn).translate(mx - (w > .5 ? .4 : 0), at(mx, mz, y), mz), c));
      for (const k of [1, -1]) G.push(paint(new T.BoxGeometry(.06, .07, Math.hypot(L, .9)).rotateX(k * Math.atan2(.9, L)).rotateY(turn).translate(mx, at(mx, mz, 4.6), mz), teal)); } }
  { const vx = z => 690.9 - (z + 187) * 2 / 19, z0 = -186.8, z1 = -168.2, L = Math.hypot(z1 - z0, vx(z1) - vx(z0)), mx = (vx(z0) + vx(z1)) / 2 - .84, mz = (z0 + z1) / 2; // the shade under the verandas
    G.push(paint(new T.BoxGeometry(.04, 3.9, L).rotateY(Math.atan2(vx(z1) - vx(z0), z1 - z0)).translate(mx, at(mx, mz, 4.25), mz), '#3a423f')); }
  // the villa's carved gable over the middle of the verandas (709,-186 az 255), its two slopes grey like the roof
  { const vx = z => 690.9 - (z + 187) * 2 / 19, z0 = -183.3, zm = -180.7, z1 = -178.1, V = (z, y, back = 0) => [vx(z) + .12 - back, at(vx(z), z, y), z];
    G.push(shape([V(z0, 6.35), V(z1, 6.35), V(zm, 8.4)], '#2f7f74'), shape([V(z0, 6.35), V(zm, 8.4), V(zm, 8.4, 3), V(z0, 6.35, 3)], '#6d6a66'), shape([V(zm, 8.4), V(z1, 6.35), V(z1, 6.35, 3), V(zm, 8.4, 3)], '#6d6a66'));
    for (const [a, b] of [[z0, zm], [zm, z1]]) { const ya = a === zm ? 8.45 : 6.35, yb = b === zm ? 8.45 : 6.35, P = V(a, ya), Q = V(b, yb); G.push(shape([[P[0] + .04, P[1], P[2]], [Q[0] + .04, Q[1], Q[2]], [Q[0] + .04, Q[1] - .2, Q[2]], [P[0] + .04, P[1] - .2, P[2]]], '#3f9a8c')); } }
  // the clipped round shrub and the heap of dry twigs on the lawn before the blocks (708.7,-148 az 270)
  leaves(699.6, -152.1, .4, .75, .4, ['#2c4028', '#3a4a2a'], 380, .06); addObstacle(699.6, -152.1, .55, 'wall'); foliage(G, 705.2, at(705.2, -146, .32), -146, .6, .3, ['#4a3e30', '#5a4c3a', '#3c3228'], .1, true); addObstacle(705.2, -146, .45, 'wall');
  // the camera mast with its solar panel and notice, the wooden poles with their cabinet
  cyl(.06, .05, 4.3, 717.2, 0, -194.3, '#9a9c98'); box(.4, .5, .18, 717.1, 2.55, -194.3, '#d8d8d2'); box(.3, .2, .24, 717.2, 4.35, -194.3, '#e4e4e0'); G.push(paint(new T.BoxGeometry(1.0, .06, .55).rotateZ(-.9), '#3a4658').translate(717.65, at(717.2, -194.3, 3.35), -194.3)); box(.03, .42, .55, 717.1, 1.9, -194.3, '#eeeee8', -.4); addObstacle(717.2, -194.3, .12, 'wall');
  for (const [x, z] of [[713.6, -189.1], [714.7, -148.2]]) { cyl(.14, .1, 7.5, x, 0, z, '#5a4330'); addObstacle(x, z, .18, 'wall'); }
  box(.4, 1.2, .28, 713.45, .6, -189.35, '#b4b2a8', -.9); box(.03, .5, .4, 713.4, 1.5, -189.1, '#e8e0b0', -.9);
  box(.34, .55, .3, 713, .28, -147.35, '#a6a49c'); box(.12, .16, .32, 713, .38, -147.35, '#55534e'); addObstacle(713, -147.35, .25, 'wall');
  // the herringbone kiosk and its open porch (708,-179 az 90: its face 4.1 m from the camera)
  { const X = 712.3, E = 715.9, za = -182.4, zb = -178.3, y0 = height(712.5, -180), V = (x, y, z) => [x, y0 + y, z], Q = (c, ...p) => G.push(shape(p.map(q => V(...q)), c)), C = '#2e1d18', R = '#4a2e29';
    for (const x of [X, E]) Q(C, [x, 0, za], [x, 0, zb], [x, 2.3, zb], [x, 2.3, za]); for (const z of [za, zb]) Q(C, [X, 0, z], [E, 0, z], [E, 2.3, z], [X, 2.3, z]);
    for (let z = za + .05; z < zb - .3; z += .42) for (const [a, b] of [[.12, .6], [1.15, 1.63], [1.65, 2.13]]) { const up = ((z - za) / .42 | 0) % 2, p = up ? a : b - .07, q = up ? b - .07 : a; Q('#5a3a2e', [X - .012, p, z], [X - .012, q, z + .38], [X - .012, q + .07, z + .38], [X - .012, p + .07, z]); }
    for (const [z0, z1, a, b] of [[-182.3, -182.0, 1.17, 1.74], [-181.95, -181.6, 1.17, 1.74], [-181.5, -181.0, 1.3, 1.74], [-180.8, -180.3, 1.3, 1.74], [-180.8, -180.3, .75, 1.18], [-180.0, -179.4, 1.3, 1.74], [-181.6, -180.3, 1.85, 2.2]]) Q('#d9d8cc', [X - .02, a, z0], [X - .02, a, z1], [X - .02, b, z1], [X - .02, b, z0]);
    const m = (za + zb) / 2, o = .4, hip = 1.2; for (const [x0, x1, s] of [[X, E, 1]]) { const a = [x0 - o, 2.3, za - o], b = [x0 - o, 2.3, zb + o], c = [x1 + o, 2.3, zb + o], d = [x1 + o, 2.3, za - o], r0 = [x0 + hip, 3.65, m], r1 = [x1 - hip, 3.65, m]; Q(R, a, b, r0); Q(R, b, c, r1, r0); Q(R, c, d, r1); Q(R, d, a, r0, r1); G.push(beam([x0 - o, za - o], [x0 - o, zb + o], y0 + 2.22, .1, .1, '#e8e6e0')); }
    for (const z of [za + .12, zb - .1]) G.push(post(X - .08, y0, y0 + 2.25, z, .09, '#e8e6e0'));
    const P0 = zb, P1 = -175.2; for (const [x, z] of [[X + .25, P1 + .2], [E - .25, P1 + .2], [E - .25, P0 + .4]]) { G.push(post(x, y0, y0 + 2.2, z, .14, '#2a1a16')); addObstacle(x, z, .14, 'wall'); }
    Q(R, [X - .3, 2.15, P1 + .4], [E + .3, 2.15, P1 + .4], [E - 1, 3.2, (P0 + P1) / 2], [X + 1, 3.2, (P0 + P1) / 2]); Q(R, [X - .3, 2.15, P0 + .4], [E + .3, 2.15, P0 + .4], [E - 1, 3.2, (P0 + P1) / 2], [X + 1, 3.2, (P0 + P1) / 2]); Q(R, [X - .3, 2.15, P0 + .4], [X - .3, 2.15, P1 + .4], [X + 1, 3.2, (P0 + P1) / 2]); Q(R, [E + .3, 2.15, P0 + .4], [E + .3, 2.15, P1 + .4], [E - 1, 3.2, (P0 + P1) / 2]);
    sign(1.5, .34, ['JANCSI'], '#1f4a34', '#eef2e8', X - .28, y0 + 2.5, -175.9, -Math.PI / 2); block([X + .2, za], [X + .2, zb], .3); block([E - .2, za], [E - .2, zb], .3); }
  // the yellow and red chevron, the white arrow board of the kiosk, the tall notice board on the lawn
  cyl(.03, .03, .7, 711.4, 0, -185.2, '#8d9094'); box(.05, .62, .48, 711.4, .95, -185.2, '#d8e020'); for (const s of [-1, 1]) G.push(paint(new T.BoxGeometry(.02, .36, .12).rotateX(-s * .7), '#c02c20').translate(711.37, at(711.4, -185.2, .95 + s * .12), -185.2));
  
  for (const x of [706.15, 707.05]) cyl(.05, .05, 2.35, x, 0, -185.8, '#3a2a20'); box(.95, 1.25, .08, 706.6, 1.6, -185.8, '#4a3428'); box(.8, 1.05, .1, 706.6, 1.6, -185.8, '#cfc8b4'); block([706.15, -185.8], [707.05, -185.8], .2);
  // the white wall below the turquoise villa with its row of clipped shrubs, the shrub beds round the flagpole, closed parasols before the blocks
  { const x = 691, z0 = -188, z1 = -164; for (let z = z0; z < z1; z += 2) { box(.3, 1.45, 2.02, x, .72, z + 1, '#d9d7ce'); box(.38, .1, 2.02, x, 1.5, z + 1, '#b9b6ac'); } solid([x, z0], [x, z1], .3);
    for (let z = z0 + 1; z < z1; z += 1.6) { cyl(.05, .05, .5, x + .6, 0, z, '#4a3a28', 5); leaves(x + .6, z, .85, .36, .4, ['#4a3a2a', '#5a4632', '#3e3224'], 90, .07); addObstacle(x + .6, z, .35, 'wall'); } }
  for (let k = 0; k < 12; k++) { const x = 697.5 + k * .8, z = -157.2 + (k % 3 - 1) * .3; leaves(x, z, .22, .42, .22, ['#2c4028', '#3a4a2a', '#4a3a26'], 80, .06); addObstacle(x, z, .35, 'wall'); }
  for (const [x, z] of [[692, -146], [690, -148.5], [689, -151], [688.5, -153.5]]) { cyl(.04, .04, 2.9, x, 0, z, '#8d8f88', 6); cyl(.26, .08, 1.5, x, 1.2, z, '#dcd9ce', 9); addObstacle(x, z, .15, 'wall'); }
  // z -130 .. -30 (docs/naplo.md 61), panoramas of 13 and 27 October, 17 November, 4 and 8 December
  // the white bar house with its dark tiled roof: a ridge along the face, a cross gable over the middle, two white roller shutters in black frames (704.5,-82 az 283; 705.6,-86.6 az 270)
  { const A = [695.1, -86.7], B = [696.1, -94.7], L = 8.06, y0 = height(696, -90.7) - .02, u = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], n = [-u[1], u[0]],
      P = (s, y, o = 0) => [A[0] + u[0] * s + n[0] * o, y0 + y, A[1] + u[1] * s + n[1] * o], Q = (c, ...p) => G.push(shape(p, c)), W = '#ddd3bd', R = '#484b50', K = '#17181a', deep = 8.96, e = 2.85, r = 4.2;
    const q = (s0, s1, a, b, c, o) => Q(c, P(s0, a, o), P(s1, a, o), P(s1, b, o), P(s0, b, o));
    q(0, L, -.3, e, W, 0); q(0, L, -.3, e, W, -deep); for (const s of [0, L]) { Q(W, P(s, -.3), P(s, -.3, -deep), P(s, e, -deep), P(s, e)); Q(W, P(s, e), P(s, e, -deep), P(s, r, -deep / 2)); }
    for (const [o0, o1] of [[.35, -deep / 2], [-deep - .35, -deep / 2]]) Q(R, P(-.35, e - .06, o0), P(L + .35, e - .06, o0), P(L + .35, r + .02, o1), P(-.35, r + .02, o1));
    Q(W, P(1.2, e - .1, .02), P(6.8, e - .1, .02), P(4.1, 4.28, .02));
    for (const [a, b] of [[1.0, 4.1], [7.0, 4.1]]) { Q(R, P(a, e - .02, .36), P(b, 4.42, .36), P(b, 4.42, -1.9), P(a, e - .02, -1.9)); Q(K, P(a, e - .02, .37), P(b, 4.42, .37), P(b, 4.28, .37), P(a, e - .16, .37)); }
    for (const s of [-.35, L + .35]) Q(K, P(s, e - .06, .36), P(s, r + .02, -deep / 2), P(s, r - .1, -deep / 2), P(s, e - .18, .36));
    for (const [s0, s1, a, b] of [[2.71, 5.62, .2, 2.1], [6.27, 7.35, 1.15, 2.3]]) { q(s0 - .12, s1 + .12, a - .12, b + .12, K, .02); q(s0, s1, a, b, '#dfe0dc', .03); for (let y = a + .12; y < b; y += .12) q(s0, s1, y, y + .015, '#b9bab6', .035); }
    q(-.02, L + .02, 0, .3, '#cfcabe', .015);
    // the north side: a door, two small windows, the air conditioner
    const N = (x0, x1, a, b, c) => { const z = x => -94.7 + (x - 696.1) * .1236 - .02; Q(c, [x0, y0 + a, z(x0)], [x1, y0 + a, z(x1)], [x1, y0 + b, z(x1)], [x0, y0 + b, z(x0)]); };
    N(691.4, 692.4, 0, 2.1, '#5a4636'); N(693.2, 694.2, .9, 1.9, '#2c3036'); N(689.4, 690.2, .9, 1.9, '#2c3036'); box(.8, .5, .28, 690.6, 2.45, -95.56, '#e6e6e2', -.12); }
  // the beer sets on the white pebbles: a long dark table with a bench on either side, on iron legs; a single bench under the shutters
  const beer = (x, z, turn, both = true) => { const c = Math.cos(turn), sn = Math.sin(turn), to = (a, b) => [x + a * c + b * sn, z - a * sn + b * c];
    for (const [b, y, d] of both ? [[0, .74, .55], [-.62, .45, .26], [.62, .45, .26]] : [[0, .45, .26]]) { const [px, pz] = to(0, b); box(2.2, .05, d, px, y, pz, '#2f3133', turn); for (const a of [-.8, .8]) for (const e of [-d * .35, d * .35]) { const [lx, lz] = to(a, b + e); box(.04, y, .04, lx, y / 2, lz, '#202223', turn); } }
    solid(to(-1, 0), to(1, 0), both ? .6 : .2); };
  beer(697.6, -85.6, Math.PI / 2 + .12, false); beer(700.9, -84.3, .25); beer(700.3, -88.3, -.1); beer(699.4, -93.6, .05); beer(699.6, -98.2, .3);
  // wooden poles of the bank and their wire, the yellow notice on the pole at the slipway, its green bin and white post, the red hydrant
  const WD = '#54402e', POLES = [[712.2, -116], [708.6, -88], [705.8, -63.1], [702.4, -36.7]];
  for (const [x, z] of [...POLES, [698.5, -99.2]]) { cyl(.13, .09, 7.4, x, 0, z, WD); box(.16, .8, .14, x + .1, .4, z, '#a9a79e'); addObstacle(x, z, .17, 'wall'); }
  for (const [x, z] of POLES.slice(0, 2)) { box(.9, .06, .06, x - .45, 6.6, z, '#8d9094'); box(.5, .16, .24, x - 1.05, 6.55, z, '#c9ccc8'); }   // their lamps reach over the walk
  for (let i = 1; i < POLES.length; i++) G.push(beam(POLES[i - 1], POLES[i], at(...POLES[i - 1], 7.25), .02, .02, '#1e1f20'));
  sign(.36, .34, ['FÜRDŐZNI', 'ÉS HAJÓVAL', 'KIKÖTNI', 'TILOS!'], '#e8c21c', '#1c1a12', 705.66, at(705.8, -63.1, 2.5), -63.1, -Math.PI / 2);
  cyl(.19, .22, .55, 705.3, .45, -63.6, '#4ea82e'); cyl(.04, .04, .5, 705.3, 0, -63.6, '#444844'); addObstacle(705.3, -63.6, .24, 'wall');
  cyl(.13, .12, .75, 708.4, 0, -62.7, '#9a2a22'); cyl(.16, .1, .2, 708.4, .72, -62.7, '#9a2a22'); box(.42, .14, .14, 708.4, .5, -62.7, '#8a241e'); addObstacle(708.4, -62.7, .25, 'wall');
  // the camera mast with its solar panel, cabinet and notice (702.3,-39.8), the signs on the last pole and the concrete cabinet at its foot
  cyl(.055, .045, 4.4, 702.3, 0, -39.8, '#9a9c98'); box(.22, .5, .4, 702.15, 3.3, -39.8, '#d8d8d2'); box(.2, .18, .2, 702.3, 4.45, -39.8, '#e4e4e0'); G.push(paint(new T.BoxGeometry(.06, .95, .6).rotateZ(-.55), '#26303e').translate(702.6, at(702.3, -39.8, 3.75), -39.8)); addObstacle(702.3, -39.8, .12, 'wall');
  sign(.56, .46, ['KAMERÁVAL', 'MEGFIGYELT', 'TERÜLET'], '#eceee8', '#20242a', 702.22, at(702.3, -39.8, 2.1), -39.8, -Math.PI / 2);
  for (const [w, h, y, lines, bg, fg] of [[.4, .2, 3.05, ['MAK SZERVIZ'], '#eeeee6', '#24262a'], [.75, .4, 2.3, ['Csillag Öböl', '◀ 300 méter'], '#e6e0cc', '#2a2620'], [.62, .95, 1.4, ['A RÓMAI PART', 'HÁZIRENDJE', ' ', ' ', ' '], '#e8ecf0', '#1c3a6a']]) sign(w, h, lines, bg, fg, 702.26, at(702.4, -36.7, y), -36.7, -Math.PI / 2);
  box(.3, 1.0, .3, 702.25, .5, -36.2, '#a9a79e'); addObstacle(702.25, -36.2, .2, 'wall');
  // the yacht yard behind its salmon wall (the wall and green gate are marked lines): the banners and white boards over it, facing the walk
  { const WL = [[-84.2, 695.1], [-76, 695.3], [-74.5, 693.8], [-67.7, 691.2], [-57, 689.4], [-49.6, 688.6]], xw = z => { let k = 1; while (k < WL.length - 1 && z > WL[k][0]) k++; const [z0, x0] = WL[k - 1], [z1, x1] = WL[k]; return [x0 + (x1 - x0) * (z - z0) / (z1 - z0), (x1 - x0) / (z1 - z0)]; };
    for (const [z, w, h, lines, bg, fg] of [[-81.3, 2.5, .72, ['EVINRUDE'], '#e6e6e2', '#8a8c90'], [-78.4, 2.6, .72, ['EVINRUDE'], '#e6e6e2', '#8a8c90'], [-73.6, 2.6, .92, ['KIRÁLY MOTORCSÓNAK', 'YACHT SZERVIZ'], '#2a4a8c', '#eef2fa'], [-70.0, .95, .85, ['MERCURY', 'MARINER', 'SZERVIZ'], '#6a2438', '#f0e6ea'],
      [-65.6, 1.1, .8, ['Motorcsónak', 'javítás, téli', 'tárolás'], '#eeeee8', '#2a2c30'], [-62.6, 1.1, .8, ['Hajófelszerelés', 'bolt'], '#eeeee8', '#2a2c30']]) { const [x, m] = xw(z); sign(w, h, lines, bg, fg, x + .2, at(x, z, 1.38 + h / 2), z, Math.PI / 2 + Math.atan(m)); }
    for (const [z, h] of [[-80, 2.1], [-75, 2.3], [-70.5, 2.2], [-66.5, 2.2], [-63.8, 2.2]]) { const [x] = xw(z); cyl(.025, .025, h, x + .1, 0, z, '#3a3d40', 5); } }
  // the two-storey white container office behind the wall, on the map's footprint of building 340892450 (702.8,-72.4 az 280)
  box(4.4, 5.2, 6, 689.9, 2.6, -78.8, '#dfe0dc'); for (const y of [2.6, 5.25]) box(4.5, .14, 6.1, 689.9, y, -78.8, '#9a9c98'); for (const y of [1.5, 4.0]) for (const z of [-80.3, -77.6]) box(.06, .9, 1.0, 692.13, y, z, '#4a5660'); box(.3, .5, .75, 692.2, 4.1, -76.4, '#e8e8e4');
  // the banner on the wall north of the gate and the strutted pole with its lamp beside it (698.7,-34.1 az 270; 698.5,-42.5 az 270)
  sign(3.4, .95, ['MOTORCSÓNAK · HAJÓ'], '#d8d4de', '#b0503a', 688.3, at(688, -38, 1.85), -38, Math.PI / 2);
  cyl(.12, .09, 8, 687.9, 0, -35.6, '#54402e'); G.push(paint(new T.CylinderGeometry(.07, .07, 6.2, 6).rotateX(.42), '#54402e').translate(687.9, at(687.9, -35.6, 2.8), -36.9)); box(.9, .06, .06, 688.35, 7.7, -35.6, '#8d9094'); box(.5, .16, .24, 688.95, 7.65, -35.6, '#c9ccc8'); addObstacle(687.9, -35.6, .17, 'wall');
  // the wooden pole at the yard wall with its wires (702.8,-72.4 az 268), and the foot of the two conifers behind the wall
  cyl(.12, .09, 8.2, 691.9, 0, -68.1, '#54402e'); addObstacle(691.9, -68.1, .17, 'wall');
  for (const [x, z] of [[687, -41.3], [687, -46.7]]) foliage(G, x, at(x, z, 1.5), z, 1.2, 1.3, ['#2c3e28', '#364a2e', '#243420'], .11);
  // the pontoon off the slipway's end with its plank and railing frame (699.9,-54.8 az 75: deck -9.5 degrees, 23 m)
  { const y = WATER + .55, W2 = '#6a5a48'; G.push(paint(new T.BoxGeometry(3.2, .16, 5.6), W2).translate(722.9, y, -60), paint(new T.BoxGeometry(3.0, .5, 5.2), '#33363a').translate(722.9, y - .34, -60), paint(new T.BoxGeometry(2.6, .08, 1.1).rotateZ(-.14), '#7a6650').translate(720.3, y + .12, -58.4));
    for (const z of [-59.2, -57.7]) G.push(post(724.2, y, y + .9, z, .07, '#8a3a30')); G.push(beam([724.2, -59.2], [724.2, -57.7], y + .84, .07, .07, '#8a3a30'), beam([724.2, -59.2], [724.2, -57.7], y + .45, .05, .05, '#8a3a30')); }
  // round the bar house: the tall ivy-clad tree behind the container (704.5,-82 az 262; 705.6,-86.6 az 248), the dead trunk under its ivy on the lawn's edge (708.3,-103.5 az 270),
  // and the dense dark conifers behind the house, 11 to 12 m, left of the apartment block (crossed from 704.5,-82, 705.6,-86.6 and 708.3,-103.5, +-2 m)
  { const stick = (a, b, r0, r1, c) => { const A = new T.Vector3(a[0], at(a[0], a[2], a[1]), a[2]), B = new T.Vector3(b[0], at(b[0], b[2], b[1]), b[2]), d = B.clone().sub(A), L = d.length(), g = new T.CylinderGeometry(r1, r0, L, 5).translate(0, L / 2, 0).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())).translate(A.x, A.y, A.z); G.push(paint(g, c)); };
    const IVY = ['#1e2c1c', '#26381f', '#1a2416'], bark = '#46382c';
    { const x = 686.5, z = -80.6; stick([x, 0, z], [x, 11, z], .5, .32, bark); for (let k = 0; k < 7; k++) foliage(G, x, at(x, z, 2.2 + k * 1.45), z, 2.1 - (k % 2) * .3, 1.15, IVY, .11);
      for (const [dx, y, dz] of [[-3.5, 16, 1], [3, 15.5, -2], [1, 18, 2.5], [-1.5, 17.5, -3], [3.5, 13, 2], [-3, 13.5, -1.5]]) { const m = [x + dx * .45, (11 + y) / 2 + .6, z + dz * .45], e = [x + dx, y, z + dz]; stick([x, 10.4, z], m, .16, .09, bark); stick(m, e, .09, .02, bark); for (const [u, v, w] of [[1.2, .9, -.6], [-.6, 1.1, 1.2], [.4, 1.4, .3]]) stick(m, [m[0] + u, m[1] + v, m[2] + w], .04, .008, bark); }
      addObstacle(x, z, .55, 'wall'); }
    { const x = 700.2, z = -103.3; stick([x, 0, z], [x + .15, 3.4, z], .42, .3, '#5a4a38'); stick([x + .15, 3.4, z], [x - .1, 5.2, z + .1], .3, .12, '#5a4a38'); for (const [y, r, o] of [[3.3, 1.0, -.3], [4.4, 1.35, 0], [5.3, 1.15, .25], [2.2, .75, .3]]) foliage(G, x + o, at(x, z, y), z, r, r * .9, IVY, .1); addObstacle(x, z, .5, 'wall'); }
    for (const [x, z, h] of [[676.5, -83.5, 11], [675, -86.5, 12], [676, -89.5, 11.5], [674.5, -92.5, 12], [676.5, -95, 10.5], [675.5, -98, 11]]) { cyl(2.0, .2, h - 1.6, x, 1.0, z, '#1a271b', 8); for (let k = 0; k < 5; k++) { const y = 2 + k * (h - 2.6) / 4.4, r = 2.9 - k * .5; foliage(G, x, at(x, z, y), z, r, r * .62, ['#1e2e22', '#26382a', '#18241a'], .11); } addObstacle(x, z, 1, 'wall'); } }
  // z -30..80 (panoramas of 17 November to 8 December).
  { const y0 = at(688, 4.5, 0), V3 = (x, y, z) => [x, y0 + y, z], quad = (c, ...q) => G.push(shape(q.map(v => V3(...v)), c)), LOG = '#4a2c1e', ROOF = '#3e2620', DARK = '#1c1512', stick = (a, b, r0, r1, c, n = 6) => { const A = new T.Vector3(a[0], at(a[0], a[2], a[1]), a[2]), B = new T.Vector3(b[0], at(b[0], b[2], b[1]), b[2]), d = B.clone().sub(A), L = d.length(), g = new T.CylinderGeometry(r1, r0, L, n).translate(0, L / 2, 0).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())).translate(A.x, A.y, A.z); G.push(paint(g, c)); };
    // the SZITTYA PITA hut (measured on 22223801, 17467883 and 22514899: the map's outline is 6 m north of it): log walls, the east front with its door, menu board and notice, a north gable with the sign
    // and the shuttered counter, a porch on a red post with the white oven beside it
    const x0 = 684.4, x1 = 688, z0 = 2.2, z1 = 6.5, h = 2.4, mx = (x0 + x1) / 2;
    quad(LOG, [x1, -.1, z0], [x1, -.1, z1], [x1, h, z1], [x1, h, z0]); quad(LOG, [x0, -.1, z0], [x0, -.1, z1], [x0, h, z1], [x0, h, z0]); quad(LOG, [x0, -.1, z0], [x1, -.1, z0], [x1, h, z0], [x0, h, z0]); quad(LOG, [x0, -.1, z1], [x1, -.1, z1], [x1, h, z1], [x0, h, z1]);
    for (let y = .18; y < h; y += .19) { quad('#331d13', [x1 + .006, y, z0], [x1 + .006, y, z1], [x1 + .006, y + .025, z1], [x1 + .006, y + .025, z0]); quad('#331d13', [x0, y, z0 - .006], [x1, y, z0 - .006], [x1, y + .025, z0 - .006], [x0, y + .025, z0 - .006]); }
    quad(LOG, [x0, h, z0], [x1, h, z0], [mx, 4.15, z0]);
    for (const [s, e] of [[x0 - .45, 1], [x1 + .45, -1]]) { quad(ROOF, [s, h - .05, 1.6], [mx, 4.2, 1.6], [mx, 4.2, 5.3], [s, h - .05, 6.95]); }
    quad(ROOF, [x0 - .45, h - .05, 6.95], [x1 + .45, h - .05, 6.95], [mx, 4.2, 5.3]);
    for (const [s] of [[x0 - .45], [x1 + .45]]) G.push(beam([s, 1.6], [s, 6.95], y0 + h - .1, .09, .08, '#8d8578'));
    quad(DARK, [x1 + .012, .2, 4.55], [x1 + .012, .2, 5.6], [x1 + .012, 2.25, 5.6], [x1 + .012, 2.25, 4.55]); for (let z = 4.65; z < 5.6; z += .16) quad('#3a2a20', [x1 + .02, .25, z], [x1 + .02, .25, z + .02], [x1 + .02, 2.2, z + .02], [x1 + .02, 2.2, z]);
    quad('#5a4636', [x1 + .012, 1.14, 2.55], [x1 + .012, 1.14, 3.95], [x1 + .012, 2.34, 3.95], [x1 + .012, 2.34, 2.55]); quad('#1d2420', [x1 + .02, 1.2, 2.62], [x1 + .02, 1.2, 3.88], [x1 + .02, 2.28, 3.88], [x1 + .02, 2.28, 2.62]);
    for (let k = 0; k < 7; k++) quad('#c9cdc4', [x1 + .026, 2.12 - k * .13, 2.75 + (k % 3) * .08], [x1 + .026, 2.12 - k * .13, 3.6 + (k % 2) * .18], [x1 + .026, 2.14 - k * .13, 3.6 + (k % 2) * .18], [x1 + .026, 2.14 - k * .13, 2.75 + (k % 3) * .08]);
    sign(.34, .46, ['•'], '#e8e6df', '#5a5a5a', x1 + .025, y0 + 1.82, 6.0, Math.PI / 2);
    quad(DARK, [685.0, 1.05, z0 - .012], [687.4, 1.05, z0 - .012], [687.4, 2.2, z0 - .012], [685.0, 2.2, z0 - .012]); for (const x of [685.02, 686.2, 687.38]) quad('#3a241a', [x - .03, 1.05, z0 - .02], [x + .03, 1.05, z0 - .02], [x + .03, 2.2, z0 - .02], [x - .03, 2.2, z0 - .02]);
    box(2.6, .09, .34, 686.2, 1.0, z0 - .17, '#3a241a'); quad('#e4e2da', [684.55, 1.1, z0 - .02], [684.85, 1.1, z0 - .02], [684.85, 2.2, z0 - .02], [684.55, 2.2, z0 - .02]);
    sign(1.6, .34, ['SZITTYA PITA'], '#b9a25a', '#1c1208', mx, y0 + 2.85, z0 - .03, Math.PI);
    cyl(.05, .05, 2.4, 687.9, 0, 1.55, '#6e2a20', 8); quad(ROOF, [684.2, 2.32, z0], [688.4, 2.32, z0], [688.2, 2.12, .9], [684.4, 2.12, .9]);
    // the oven on its iron stand
    for (const [dx, dz] of [[-.35, -.3], [.35, -.3], [-.35, .3], [.35, .3]]) cyl(.03, .03, .75, 685.2 + dx, 0, 1.15 + dz, '#26221f', 5); box(.95, .08, .85, 685.2, .76, 1.15, '#2e2a26');
    G.push(paint(new T.SphereGeometry(.55, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 1.25, .9), '#e4e2dc').translate(685.2, at(685.2, 1.15, .8), 1.15)); quad(DARK, [685.73, .85, .95], [685.73, .85, 1.35], [685.73, 1.25, 1.35], [685.73, 1.25, .95]); cyl(.07, .07, 1.1, 684.95, 1.3, 1.15, '#35302b', 8);
    for (let z = .4; z < 7.4; z += .62) box(.6, .08, .58, 689.55, .03, z, ['#6f6c65', '#78756d'][Math.round(z / .62) % 2]); box(1.5, .2, 6.4, 688.45, .05, 4.1, '#77746c'); box(4.0, .12, 1.3, 686.3, .03, 1.2, '#706d66');
    // the raised foundation slab north of it with its curb, the ivy-clad post by the fence, the concrete pole with the cable
    box(3.0, .14, 6.0, 688.1, .05, 14.5, '#6f6d66'); box(.3, .1, 6.0, 689.45, .15, 14.5, '#7d7a72'); box(2.2, .06, .25, 688.0, .16, 13.2, '#57554f');
    cyl(.22, .18, 1.5, 681, 0, 10.3, '#4a4438', 8); for (const [y, r] of [[.5, .42], [1.05, .5], [1.55, .36]]) foliage(G, 681, at(681, 10.3, y), 10.3, r, r * .9, ['#1e2c1c', '#26381f', '#1a2416'], .09); addObstacle(681, 10.3, .4, 'wall');
    stick([686.0, 0, 34.4], [685.9, 5.2, 34.5], .14, .1, '#6a5543', 8); addObstacle(686, 34.4, .18, 'wall');
    solid([x0, z0], [x1, z0]); solid([x1, z0], [x1, z1]); solid([x1, z1], [x0, z1]); solid([x0, z1], [x0, z0]); addObstacle(685.2, 1.15, .55, 'wall');
    // the dark tarp, the white rubble, the broken slab of an old concrete wall, the leaning light pole
    G.push(paint(new T.SphereGeometry(1, 9, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(.55, .95, .9), '#26303a').translate(686.0, at(686.0, -3.8, 0), -3.8)); addObstacle(686.0, -3.8, .7, 'wall');
    for (const [x, z, a, b] of [[685.9, -5.1, .5, .35], [685.6, -5.7, .35, .3], [686.3, -5.5, .3, .25], [685.8, -4.6, .25, .2]]) box(a, .12, b, x, .07, z, '#d9d9d4', x * z);
    box(.3, 1.9, 2.3, 680.2, .9, -9.4, '#a19d92'); box(.34, .25, .7, 680.2, 1.1, -9.1, '#6a4a38'); solid([680.2, -10.5], [680.2, -8.3], .25);
    stick([684.4, 0, -6.9], [684.2, 8.6, -8.4], .15, .1, '#b4b1a8', 8); addObstacle(684.4, -6.9, .2, 'wall');
    // the poles, the sign post, the blue tap and the north pole at the mouth of Aelia Sabina koz are the street's own (src/streets/aelia-sabina-koz.js); they stood here twice
    // the two ivy-clad columns south of the mouth: the tall poplar (681.8,-12.3: 14720086, 22223801, 30236652) and the trunk beside it (684.2,-12.9: 14720086, 22223801, 14727361)
    for (const [x, z, h, r] of [[681.8, -12.3, 10, 1.2], [684.2, -12.9, 7, .8]]) { stick([x, 0, z], [x, h - 1, z], .28, .16, '#4a3a2c', 8); for (let y = 1; y < h; y += .9) foliage(G, x, at(x, z, y), z, r * (1 - .45 * y / h), .8, ['#1e2c1c', '#26381f', '#1a2416'], .11); addObstacle(x, z, .35, 'wall'); }
    box(.75, .02, .55, 693.9, .065, -1.17, '#3d3c39');
    // the utility pole with its lamp by the long house's gate, and the cable along the west side
    stick([677.3, 0, 87.2], [677.3, 7.6, 87.2], .14, .1, '#54432f'); box(.5, .12, .22, 677.6, 7.45, 87.2, '#55595c'); addObstacle(677.3, 87.2, .17, 'wall');   // (30534069, 14787347 and 11465679 cross here; it stood 11 m too far north)
    for (const [a, b] of [[[687, 7.2, -14.3], [684.25, 8.3, -8.3]], [[684.25, 8.3, -8.3], [685.9, 5.1, 34.5]], [[685.9, 5.1, 34.5], [677.3, 7.4, 87.2]]]) { const n = Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / 6), P = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - .4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; for (let i = 0; i < n; i++) stick(P(i / n), P((i + 1) / n), .012, .012, '#1c1c1c', 4); }
    // the ivy-clad column in the meadow, the one evergreen mass of the belt (bearings from z 23, 39, 71 and 78 meet at 663.5,33)
    for (let k = 0; k < 9; k++) { const y = 1.2 + k; foliage(G, 663.5, at(663.5, 33, y), 33, 1.15 - .07 * k, .9, ['#1e2c1c', '#26381f', '#1a2416'], .11); }
    // the dark green goal frame against the thicket: thin, about 2 m high and 1.8 m wide. Its distance from the walk is the feet's dip below the eye on six panoramas (8 m from
    // 15724387), not the crossing of their bearings, whose positions disagree by 4 m: the crossing had it 2 m out on the verge
    { const A = [684.5, 31.2], B = [684.5, 29.4]; for (const [x, z] of [A, B]) { cyl(.035, .035, 2.05, x, 0, z, '#1d3a28', 8); addObstacle(x, z, .09, 'wall'); } stick([A[0], 2.03, A[1]], [B[0], 2.03, B[1]], .04, .04, '#1d3a28', 8); }
    // the bank at z 22-31: a topped dead trunk, 4.5 m (14428849, 46103817, 15724387, 18731874); on the big trunk the bark is peeled off a long patch with holes in it, and beside it lies an uprooted stump (14428849, 15724387)
    { stick([700.8, 0, 21.8], [700.6, 4.5, 21.8], .24, .19, '#4d3f30', 8); addObstacle(700.8, 21.8, .26, 'wall');
      stick([696.8, 0, 29.7], [696.8, 4.2, 29.7], .57, .48, '#54483a', 10); box(.08, 1.9, .34, 696.23, 1.45, 29.7, '#b79a72'); for (const [y, dz] of [[1.2, .04], [1.7, -.07], [2.1, .06]]) box(.09, .13, .09, 696.22, y, 29.7 + dz, '#2a2018'); addObstacle(696.8, 29.7, .57, 'wall');
      for (const [dx, y, dz, r] of [[0, .35, 0, .6], [-.45, .25, .3, .4], [.4, .2, -.25, .35]]) foliage(G, 696.6 + dx, at(696.6 + dx, 31.4 + dz, y), 31.4 + dz, r, .7, ['#3b2e1f', '#4a3a27', '#2c2318'], .13);
      for (const [dx, dy, dz] of [[-.9, .5, .3], [.2, .95, -.5], [.8, .4, .6], [-.3, .9, .5]]) stick([696.6, .35, 31.4], [696.6 + dx, dy, 31.4 + dz], .07, .02, '#3b2e1f', 5); addObstacle(696.6, 31.4, .7, 'wall'); }
    // bank side: the wooden poles with their green bins and concrete stubs, the lamp pole with its stay, the cable
    const bin = (x, z) => { cyl(.16, .19, .48, x, .55, z, '#4ea32c', 10); cyl(.2, .2, .06, x, 1.03, z, '#3c8224', 10); cyl(.035, .035, .6, x - .05, 0, z, '#3a3d40', 6); addObstacle(x, z, .2, 'wall'); }, stub = (x, z) => { box(.2, .7, .2, x, .35, z, '#8b8a83'); addObstacle(x, z, .15, 'wall'); };
    stick([696.0, 0, 5.8], [696.05, 8.2, 5.8], .14, .1, '#4a3526'); bin(696.3, 6.15); stub(695.8, 5.3); addObstacle(696, 5.8, .18, 'wall');
    bin(696.0, 33.1); stub(696.2, 33.4); bin(695.8, 40.7);
    stick([692.0, 0, 61.6], [692.0, 5.9, 61.6], .13, .1, '#54392a'); stick([692.2, 0, 60.4], [692.0, 5.5, 61.5], .09, .07, '#54392a'); stick([692.0, 5.6, 61.6], [691.3, 5.95, 61.5], .03, .03, '#4a4d50', 5); box(.6, .14, .26, 691.1, 5.9, 61.5, '#55595c'); stub(691.8, 60.3); stub(692.0, 62.2); addObstacle(692, 61.6, .18, 'wall');
    for (const [a, b] of [[[696.05, 8.0, 5.8], [692.0, 5.7, 61.6]], [[699.3, 7.5, -12.3], [696.05, 8.0, 5.8]]]) for (let i = 0; i < 6; i++) { const P = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 1.0 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; stick(P(i / 6), P((i + 1) / 6), .02, .02, '#1c1c1c', 4); }
    // z 80..180 (tools/part-walk.json: 8 December panoramas, headings solved with the positions): wooden lamp poles with concrete stubs - they were drawn as grey concrete ones
    { const post = (x, z, h = 7.6) => { stick([x, 0, z], [x, h, z], .14, .1, '#5a4330'); stub(x + .22, z); box(.5, .12, .22, x - .3, h - .15, z, '#55595c'); addObstacle(x, z, .17, 'wall'); };
      post(684.5, 119.5); bin(684.8, 119.7); post(669.8, 142.5); post(678.8, 148.4); box(.05, .34, .5, 678.6, .6, 148.9, '#c8701e'); post(673.9, 172.9);
      // z 180..282: the lamp poles, each crossed (two to five panoramas, tools/part-cross.py)
      post(656.9, 184.0); post(669.1, 213.7); post(666.6, 243.7); post(660.2, 250.1);
      // west of the walk: the plank fence on its brick plinth before the pavilion, with the steps (10227893, 17427549, 30191862); the leaning peeled plane (crossed); the sawn logs by the garden (23830013)
      { for (const [z0, z1] of [[226.2, 232.2], [234.8, 243.2]]) { box(.3, .9, z1 - z0, 646.5, .45, (z0 + z1) / 2, '#7a402c'); for (let z = z0 + .07; z < z1; z += .16) box(.05, 1.35, .1, 646.55, 1.56, z, '#46301f'); box(.07, .08, z1 - z0, 646.5, 1.9, (z0 + z1) / 2, '#3a271a'); for (let z = z0 + .3; z < z1; z += .5) addObstacle(646.5, z, .32, 'wall'); }
        for (let i = 0; i < 4; i++) box(.34, .18, 2.6, 647.5 - i * .33, .09 + i * .18, 233.5, '#8a6a55'); addObstacle(646.8, 233.5, 1.2, 'wall');
        const lp = [[651.8, 0, 243.1, .27], [652.5, 2.6, 243.0, .23], [653.4, 5.4, 242.7, .18], [654.2, 8.6, 242.2, .11], [654.7, 11.5, 242.0, .05]];
        for (let i = 1; i < lp.length; i++) stick(lp[i - 1], lp[i], lp[i - 1][3], lp[i][3], i % 2 ? '#a39a84' : '#948a72'); for (const [i, dx, dy, dz] of [[2, -1.6, 2.2, -1], [3, 1.5, 1.8, 1.2], [3, -1.1, 2.6, .9], [4, .9, 1.6, -1]]) stick(lp[i], [lp[i][0] + dx, lp[i][1] + dy, lp[i][2] + dz], lp[i][3] * .6, .015, '#8d836c'); addObstacle(651.8, 243.1, .3, 'wall');
        for (const [dx, dz, y, r, turn] of [[0, 0, 0, .25, .3], [.55, .2, 0, .22, 1.2], [-.5, .35, 0, .2, -.6], [.15, .65, 0, .24, 1.8], [.2, .1, .42, .2, .9], [-.3, -.4, 0, .21, 2.4]]) { const x = 657.6 + dx, z = 195.2 + dz, h = .9, c = Math.cos(turn) * h / 2, q = Math.sin(turn) * h / 2; stick([x - c, y + r, z - q], [x + c, y + r, z + q], r, r * .92, '#4a3a2b'); } addObstacle(657.6, 195.4, .8, 'wall'); }
      westSide({ G, D, at, paint, box, cyl, stick, foliage, addObstacle });
      // the sawn posts along the walk's water side, and the paved way down to the water (17427549; the one at z 218 is the map's footway)
      for (const [x, z] of [[670.0, 197.6], [664.8, 223.9], [663.9, 229.5], [664.6, 232.8], [664.7, 236.9]]) { cyl(.13, .14, .42, x, 0, z, '#4a3b2c', 9); cyl(.125, .125, .02, x, .42, z, '#b3976e', 9); addObstacle(x, z, .14, 'wall'); }
      for (const [P, w, c] of [[[[657.6, 255.0], [663, 256.0], [669, 257.2]], 2.3, '#6f675c']]) for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / .7); for (let k = 0; k < n; k++) { const x = a[0] + (b[0] - a[0]) * (k + .5) / n, z = a[1] + (b[1] - a[1]) * (k + .5) / n; box(L / n + .15, .03, w, x, .025, z, c, -Math.atan2(b[1] - a[1], b[0] - a[0])); } }
      // the ivy columns: by the house corner and in the garden (four and five panoramas), and the ivy up the foot of the poplars (six)
      for (const [x, z, h, r] of [[670.8, 107.2, 11, 1.7], [673.4, 122.1, 8, 1.3], [658.3, 151.8, 7, 1.8]]) { stick([x, 0, z], [x, h - 1, z], .3, .18, '#4a3a2c', 8); for (let y = .8; y < h; y += .9) foliage(G, x, at(x, z, y), z, r * (1 - .4 * y / h), .8, ['#1e2c1c', '#26381f', '#1a2416'], .12); addObstacle(x, z, .45, 'wall'); }
      // the valve chambers: two grey cabinet posts (four panoramas), concrete lids between them and the tube rails round them (lids and rails +-1.5 m)
      for (const [x, z] of [[666.6, 160.5], [665.5, 155.9]]) { cyl(.09, .1, 1.35, x, 0, z, '#8d9092', 8); box(.34, .42, .26, x, 1.55, z, '#85888a'); addObstacle(x, z, .2, 'wall'); }
      for (const [x, z, w, d] of [[664.3, 157.9, 1.6, 1.4], [662.8, 161.9, 1.7, 2.2], [667.0, 161.8, 1.8, 2.3]]) { box(w, .34, d, x, .17, z, '#8b8a83'); box(w - .35, .06, d - .35, x, .37, z, '#4d5254'); addObstacle(x, z, Math.min(w, d) / 2, 'wall'); }
      for (const [a, b] of [[[660.6, 157.0], [668.0, 156.8]], [[660.6, 157.0], [661.0, 164.0]], [[661.4, 164.2], [668.2, 163.9]]]) { stick([a[0], .85, a[1]], [b[0], .85, b[1]], .035, .035, '#777b7d', 6); for (const q of [a, b]) cyl(.035, .035, .85, q[0], 0, q[1], '#777b7d', 6); solid(a, b, .1); }
      // the meadow's wooden gate with its diagonal braces (two panoramas), and the sawn trunks lying beyond the fence (three)
      for (const z of [176.8, 180]) { box(.14, 1.5, .14, 658, .75, z, '#6b5944'); addObstacle(658, z, .12, 'wall'); }
      for (const y of [.55, 1.35]) stick([658, y, 176.8], [658, y, 180], .05, .05, '#6b5944', 5); for (const [a, b] of [[176.8, 178.4], [180, 178.4]]) stick([658, .2, a], [658, 1.35, b], .045, .045, '#6b5944', 5); stick([658, .2, 178.4], [658, 1.5, 178.4], .05, .05, '#6b5944', 5); solid([658, 176.8], [658, 180], .12);
      for (const [dx, dz, y] of [[0, 0, .3], [.7, .5, .28], [.3, .2, .72]]) { stick([653.9 + dx, y, 169.2 + dz], [655.4 + dx, y, 170.4 + dz], .3, .28, '#6a5846', 8); solid([653.9 + dx, 169.2 + dz], [655.4 + dx, 170.4 + dz], .3); } }
    // the white poplar of many stems at (676,161): each stem as outlined on 22018272 (x, height above the foot, z, radius)
    for (const q of [[[674.93,0.0,161.55,0.115],[675.01,1.26,161.5,0.099],[674.87,2.87,161.58,0.084],[674.58,4.58,161.73,0.066],[675.05,6.5,161.48,0.046],[675.28,9.05,161.36,0.024]],[[674.71,0.0,161.67,0.114],[674.27,1.95,161.9,0.088],[673.79,4.33,162.16,0.065],[673.73,7.45,162.19,0.039],[673.98,10.06,162.06,0.017]],[[674.63,0.0,161.71,0.114],[674.16,0.83,161.96,0.101],[673.27,3.65,162.44,0.081],[672.72,5.16,162.74,0.063],[671.63,7.11,163.32,0.034],[670.84,8.98,163.75,0.014]],[[676.16,0.0,160.89,0.096],[676.57,1.28,160.66,0.085],[677.03,2.77,160.42,0.076],[677.26,4.58,160.29,0.052],[677.93,7.52,159.93,0.022]],[[675.77,0.0,161.1,0.076],[676.01,1.39,160.97,0.062],[676.19,3.48,160.87,0.046],[676.39,6.69,160.76,0.021]]]) { for (let i = 1; i < q.length; i++) stick([q[i - 1][0], q[i - 1][1], q[i - 1][2]], [q[i][0], q[i][1], q[i][2]], q[i - 1][3], q[i][3], '#b2afa3', 6); for (let i = 2; i < q.length; i++) { const [x, h, z] = q[i - 1]; for (const [dx, dz] of [[.7, .4], [-.6, -.5], [.3, -.8]]) stick([x, h, z], [x + dx * (i % 2 ? 1 : -1), h + 1.2, z + dz], .022, .005, '#a9a69b', 4); }
      const [x, h, z] = q.at(-1); for (const [dx, dy, dz] of [[.9, 1.1, .3], [-.8, .9, -.4], [.2, 1.5, -.8]]) stick([x, h, z], [x + dx, h + dy, z + dz], q.at(-1)[3], .008, '#b9b6ae', 4); addObstacle(q[0][0], q[0][2], .2, 'wall'); }
    // the narrow path down to the water south of the thicket at the pole (11468749, 21448078)
    { const P = [[669.8, 176.2], [676, 176.8], [682, 178.6], [689, 179.4]]; for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / .7); for (let k = 0; k < n; k++) { const x = a[0] + (b[0] - a[0]) * (k + .5) / n, z = a[1] + (b[1] - a[1]) * (k + .5) / n; box(L / n + .15, .03, .9, x, .025, z, '#a89878'); } } }
    // the river signs on their frame, seen from behind (grey plates; the faces look to the water), and the small one beside it
    for (const [z, top] of [[40.8, 5.9], [41.8, 5.9]]) { cyl(.05, .05, 2.9, 697.7, 0, z, '#d8d8d2', 8); cyl(.045, .045, top - 2.9, 697.7, 2.9, z, '#26282a', 8); addObstacle(697.7, z, .1, 'wall'); }
    for (const y of [3.0, 3.9, 4.8, 5.85]) box(.06, .07, 1.1, 697.7, y, 41.3, '#26282a');
    for (const y of [3.45, 4.45, 5.4]) box(.05, .75, .7, 697.76, y, 41.75, '#8d9294');
    for (const y of [3.6, 5.2]) { const p = (dz, dy) => [697.72, at(697.7, 40.6, y + dy), 40.6 + dz]; G.push(shape([p(.25, -.32), p(.25, .32), p(-.5, 0)], '#868b8d')); }
    cyl(.05, .05, 2.4, 697.4, 0, 37.0, '#cfcfc8', 8); box(.05, .62, .42, 697.46, 2.05, 36.75, '#8d9294'); box(.05, .42, .38, 697.46, 1.9, 37.25, '#80868a'); addObstacle(697.4, 37, .1, 'wall');
    // the forked dead stump, fallen and leaning trunks, the rusty bollard
    stick([694.2, 0, 59.9], [694.2, 2.0, 59.9], .36, .28, '#4f4234', 8); stick([694.2, 1.8, 59.9], [694.15, 4.7, 59.15], .2, .13, '#5a4c3c'); stick([694.2, 1.8, 59.9], [694.2, 4.4, 60.55], .19, .14, '#5a4c3c'); addObstacle(694.2, 59.9, .4, 'wall');
    stick([696.5, .1, 49.2], [699.4, 2.1, 52.0], .2, .13, '#4f4438'); stick([696.0, .2, 54.0], [695.2, 1.7, 56.6], .14, .08, '#4f4438'); stick([693.0, .12, 72.6], [695.6, .2, 75.2], .09, .03, '#b9b3a6');
    cyl(.09, .11, .5, 689.6, 0, 78.0, '#4a2e22', 8); G.push(paint(new T.SphereGeometry(.16, 8, 6), '#4a2e22').translate(689.6, at(689.6, 78, .56), 78)); addObstacle(689.6, 78, .16, 'wall');
    // the white mesh gate before the long white house, and that house's windows and balcony (map outline; openings read on 30534069)
    for (let z = 70.4; z <= 74.6; z += .2) cyl(.015, .015, 1.7, 677 - (z - 70.4) * .6, .08, z, '#e2e3df', 4); for (const y of [.15, 1.0, 1.75]) G.push(beam([677, 70.4], [674.45, 74.65], at(676, 72, y), .05, .04, '#e2e3df')); solid([677, 70.4], [674.45, 74.65], .15);
    { const win = (x, y, w, hh) => box(w, hh, .06, x, y, 86.95, '#4b5058'); for (const x of [670.6, 668, 665.3, 662.4, 660, 656.3, 652.6, 648.8, 645, 641.2]) win(x, 4.6, .7, .85); for (const x of [669.4, 665]) win(x, 1.6, .5, .5); box(6.5, 1.5, .05, 655, .95, 86.96, '#b9bec0');
      for (const z of [89.4, 92.2, 95.6]) box(.06, 2.1, 1.1, 673.06, 4.45, z, '#3b424a'); box(1.2, .16, 12.4, 673.6, 3.25, 92.8, '#c9c6bd'); for (let z = 86.7; z <= 99; z += .3) cyl(.012, .012, .9, 674.15, 3.33, z, '#222426', 4); box(.05, .06, 12.4, 674.15, 4.25, 92.8, '#222426'); } }
  // the low clipped shrubs along the walk before the beer garden, and the one tall bare-topped bush among them (705.6,-86.6 az 270)
  for (const [x, z, r] of [[703.2, -84.4, .45], [703.1, -88.6, .5], [702.9, -90.4, .4], [703.3, -94.8, .45]]) { leaves(x, z, .3, r, .3, ['#6a5a2a', '#7c6428', '#4c4a26'], 0, .06); addObstacle(x, z, r * .8, 'wall'); }
  foliage(G, 703.1, at(703.1, -86.6, .75), -86.6, .5, .75, ['#4a3e30', '#5a4c3a', '#3c3228'], .1, true); leaves(703.1, -86.6, .4, .5, .4, ['#4c4a26', '#6a5a2a'], 0, .06); addObstacle(703.1, -86.6, .4, 'wall');
  // the two white cruisers on their stands behind the gate (699.9,-54.8 az 250; 702.8,-72.4 az 226)
  for (const [x, z, t] of [[683.8, -49.5, -.75], [685.6, -57.6, 1.35]]) { box(2.0, .8, 5.6, x, 1.75, z, '#e4e6e6', t); box(1.5, .6, 2.4, x, 2.45, z, '#d6dade', t); box(1.52, .22, 1.6, x, 2.6, z, '#3d4a58', t); box(.5, .3, 5.0, x, 1.25, z, '#c8cccc', t); for (const s of [-1.6, 1.6]) box(1.6, 1.1, .14, x + Math.sin(t) * s, .55, z + Math.cos(t) * s, '#3c4046', t); }
  const M = new T.Mesh(mergeGeometries(G), vc()); M.castShadow = M.receiveShadow = true; M.userData.cls = 'building'; standalone(M); scene.add(M);
  if (D.length) { const m = new T.Mesh(mergeGeometries(D), vc()); m.castShadow = m.receiveShadow = true; m.userData.dropsLeaves = 1; standalone(m); scene.add(m); }
}
function hekk(scene) {
  const board = (w, h, lines, bg, fg) => { const [c, g] = canvas(512, Math.round(512 * h / w)); g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const [t, y, size, col] of lines) { g.font = `700 ${size}px Barlow Condensed, sans-serif`; g.fillStyle = col || fg; g.fillText(t, 256, y * c.height, 490); } const m = new T.MeshStandardMaterial({ map: tex(c), roughness: .8 }); return new T.Mesh(new T.PlaneGeometry(w, h), m); };
  const add = (m, x, y, z, turn = 0) => { m.position.set(x, y, z); m.rotation.y = turn; standalone(m); m.castShadow = true; m.userData.cls = 'other'; scene.add(m); return m; };
  const mat = c => new T.MeshStandardMaterial({ color: c, roughness: .9 }), y0 = height(755, -555), red = '#b8261f';
  const F = [[747.4, -561.5], [757.4, -561.5], [758, -558.2], [757, -555.4], [755, -553.5], [747.4, -553.5]], slab = (grow, top, c) => { const s = new T.Shape(F.map(([x, z]) => new T.Vector2(x > 750 ? x + grow : x, -(z > -561 && z < -553 ? z : z > -554 ? z + grow : z)))); add(new T.Mesh(new T.ExtrudeGeometry(s, { depth: top, bevelEnabled: false }).rotateX(-Math.PI / 2), mat(c)), 0, y0 - .02, 0); };
  slab(0, .46, '#8c6a5c'); slab(.35, .3, '#b4b0a8'); slab(.7, .15, '#b4b0a8');
  for (const [x, z] of F) addObstacle(x, z, .5, 'wall'); for (let t = 0; t <= 1; t += .05) addObstacle(746.5 + 10.9 * t, -553.8, .4, 'wall');
  // the pergola in front: white posts, a red fascia lettered HEKKMESTER, rafters back to the kiosks (photos from 756,-551 and 761,-558)
  { const G = [], front = [[747.8, -553.8], [750.6, -553.6], [754.6, -553.9], [757.1, -556], [757.6, -559.5]];
    for (let i = 0; i < front.length; i++) { const [x, z] = front[i]; G.push(post(x, y0, y0 + 2.9, z, .13, '#e6e6e0'), beam([x, z], [Math.min(x, 755), -561.4], y0 + 2.9, .1, .08, '#e6e6e0')); if (i) G.push(beam(front[i - 1], front[i], y0 + 2.75, .34, .1, '#b03028')); }
    const M = new T.Mesh(mergeGeometries(G), vc()); M.castShadow = true; M.userData.cls = 'building'; standalone(M); scene.add(M);
    add(board(2.6, .3, [['HEKKMESTER', .55, 56]], '#b03028', '#f6f2ea'), 748.6, y0 + 2.92, -553.57); }
  const turn = Math.atan2(.5, 2.2);
  for (const [x, z] of [[754.2, -553.9], [756.4, -554.4]]) { add(new T.Mesh(new T.BoxGeometry(.14, 3.1, .14), mat('#d8d8d4')), x, y0 + 1.55, z); add(board(.24, 2.2, [['H', .1, 300, '#fff'], ['E', .26, 300, '#fff'], ['K', .42, 300, '#fff'], ['K', .58, 300, '#fff']], red), x, y0 + 1.5, z + .09, turn); addObstacle(x, z, .2, 'post'); }
  add(board(2.9, 1.05, [['HEKK', .2, 62, red], ['MESTER', .47, 62, red], ['AHOL A VENDÉGLÁTÁS TÖBB, MINT EGY HEKK', .84, 30, '#222']], '#f4f2ec'), 755.3, y0 + 3.15, -554.05, turn);
  add(board(1, .6, [['HEKK', .3, 190], ['MESTER', .7, 190]], '#f4f2ec', red), 755.3, y0 + 4.15, -554.07, turn);
  // the outside iron stair on the east wall up to the roof terrace, the folded red parasol under it (photos from 763,-566)
  const G = [], h0 = height(757.8, -563), iron = '#232326';
  for (let i = 0; i < 16; i++) { const z = -562.8 - i * .27, y = h0 + .2 + i * .19; G.push(post(757.6, y - .05, y, z, 1, iron).scale(1, 1, 1)); }
  const slope = (x, y1, y2, z1, z2, t, c) => { const L = Math.hypot(z2 - z1, y2 - y1); return paint(new T.BoxGeometry(t, t, L), c).rotateX(-Math.atan2(y2 - y1, z2 - z1)).translate(x, (y1 + y2) / 2, (z1 + z2) / 2); };
  for (const x of [757.15, 758.1]) G.push(slope(x, h0 + .15, h0 + 3.2, -562.8, -567, .09, iron), slope(x, h0 + 1.1, h0 + 4.15, -562.8, -567, .05, iron));
  for (let i = 0; i < 5; i++) { const z = -562.8 - i * 1.05, y = h0 + .15 + i * .76; G.push(post(758.1, y, y + .95, z, .05, iron)); }
  G.push(paint(new T.ConeGeometry(.55, 1.5, 8), red).rotateZ(1.2).translate(757.5, h0 + .45, -563.9));
  for (let z = -563; z >= -567; z -= .6) addObstacle(757.7, z, .55, 'wall');
  // the roof terrace: thin railing and red chairs (seen from 764,-589 and 763,-579)
  // the pillar of squared natural stone between the arched doors, under the stair's landing (photo 762,-563 towards north-north-west)
  for (let k = 0; k < 8; k++) { const y = y0 + k * .38, w = .82 - (k % 2) * .03, tone = ['#b79c72', '#a98f68', '#c2ab84', '#ad9772']; G.push(post(758.8, y, y + .365, -567.95 + (k % 2 ? .2 : -.2), w * .5, tone[k % 4]).translate(0, 0, 0), post(758.8, y, y + .365, -567.95 + (k % 2 ? -.2 : .2), w * .5, tone[(k + 2) % 4])); }
  const roof = y0 + 3.07, rim = [[756.7, -561.6], [756.6, -567.5], [758.6, -567.6], [758.8, -571.1], [757, -571.4], [757.4, -578.2], [750.4, -579.9]];
  for (let i = 1; i < rim.length; i++) { const a = rim[i - 1], b = rim[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); G.push(beam(a, b, roof + .95, .05, .05, iron), beam(a, b, roof + .5, .03, .03, iron)); for (let s = 0; s < L; s += .9) G.push(post(a[0] + (b[0] - a[0]) * s / L, roof, roof + .97, a[1] + (b[1] - a[1]) * s / L, .035, iron)); }
  for (const [x, z] of [[755.6, -564.5], [755.4, -566.2], [756.2, -573], [755.3, -574.4], [756.4, -575.8], [755.8, -577.3]]) { G.push(post(x, roof + .42, roof + .5, z, .45, '#b0231c'), post(x - .2, roof + .45, roof + 1, z, .07, '#b0231c')); for (const [dx, dz] of [[-.18, -.18], [.18, -.18], [-.18, .18], [.18, .18]]) G.push(post(x + dx, roof, roof + .45, z + dz, .04, '#8d1c16')); }
  // YU grill: the closed kiosk in the north half, a counter rail with two round boards and white flower boxes round the open half (photos from 763,-566 and 761,-558)
  const q = height(764.6, -567), wood = '#7a4a24';
  G.push(paint(new T.BoxGeometry(4.4, 2.65, 4.4), '#5e3c22').translate(768.6, q + 1.1, -569.2), paint(new T.BoxGeometry(.04, 1.35, 4.1), '#d9d9d4').translate(766.4, q + 1.72, -569.2));
  G.push(shape([[766.3, q + .42, -567], [765.5, q + .42, -563.5], [772.5, q + .42, -562.4], [773.3, q + .42, -567]], '#8a6a48'), beam([765.3, -566.8], [764.9, -563.6], q - .02, .17, .45, '#7d5f40'));
  for (const [a, b] of [[[765.8, -566.9], [765.5, -563.5]], [[765.5, -563.5], [772.5, -562.3]], [[772.5, -562.3], [773.4, -569]]]) { G.push(beam(a, b, q + 1, .12, .14, wood), beam(a, b, q + .55, .1, .06, wood)); const L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let s = 1; s < L; s += 2.4) G.push(post(a[0] + (b[0] - a[0]) * s / L, q + 1.12, q + 1.34, a[1] + (b[1] - a[1]) * s / L, .3, '#e8e8e2')); }
  for (const [dx, h] of [[0, .28], [-.32, .14]]) G.push(beam([765.55 + dx, -566.7], [765.25 + dx, -563.8], q, h, .34, '#8a6a48'));   // two steps up to the deck
  for (let z = -571; z <= -567.2; z += .7) for (let x = 766.5; x <= 770.9; x += .7) addObstacle(x, z, .5, 'wall');
  // the concrete landing over the water: deck, railings, open in the middle of the far end (photos from 761,-558 and 756,-551)
  const D = [[764.2, -562], [769.6, -562.6], [780.6, -558.6], [780, -552.6], [767.8, -551.7], [764.2, -551.6]], top = height(763.8, -557) + .04;
  G.push(shape(D.map(p => [p[0], top, p[1]]), '#b7b2a8'));
  for (let i = 0; i < D.length; i++) { const a = D[i], b = D[(i + 1) % D.length]; G.push(beam(a, b, top - .35, .34, .2, '#8f8a80')); }
  for (const [a, b] of [[[769.6, -562.6], [780.6, -558.6]], [[780.6, -558.6], [780.4, -556.5]], [[780.1, -554.6], [780, -552.6]], [[780, -552.6], [767.8, -551.7]]]) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 1.6)); G.push(beam(a, b, top + .95, .07, .07, '#4a4d50'), beam(a, b, top + .5, .05, .05, '#4a4d50')); for (let i = 0; i <= n; i++) G.push(post(a[0] + (b[0] - a[0]) * i / n, top, top + 1, a[1] + (b[1] - a[1]) * i / n, .07, '#4a4d50')); }
  for (const p of [[773, -561], [778, -559], [778, -553]]) G.push(post(p[0], WATER - 1, top - .2, p[1], .35, '#8f8a80'));
  { const at = (x, z) => [x, height(x, z) + .035, z], S = [[754.3, 761, -536, -534], [752.8, 759.6, -530, -530], [751.4, 758.5, -524.4, -524], [750.6, 758.4, -520.6, -520], [750, 757.5, -515.4, -515.4]]; // the playground's sand, west and east edge at each row
    for (let k = 1; k < S.length; k++) { const [a, b] = [S[k - 1], S[k]]; G.push(shape([at(a[0], a[2]), at(a[1], a[3]), at(b[1], b[3]), at(b[0], b[2])], '#b9a684')); } }
  // the railed way down to the water beside the landing, between it and the YU grill deck (photos from 763,-566)
  { const d0 = [764.6, -562.35], d1 = [768.8, -562.45], y1 = top - 1.3; for (const [dz, up] of [[0, .95], [.0, .5]]) { const L = Math.hypot(d1[0] - d0[0], 1.3); G.push(paint(new T.BoxGeometry(L, .06, .06), '#4a4d50').rotateZ(-Math.atan2(1.3, d1[0] - d0[0])).translate((d0[0] + d1[0]) / 2, (top + y1) / 2 + up, d0[1] + dz)); }
    for (let i = 0; i <= 3; i++) { const x = d0[0] + (d1[0] - d0[0]) * i / 3, y = top + (y1 - top) * i / 3; G.push(post(x, y, y + .98, d0[1], .06, '#4a4d50')); } }
  G.push(beam([765.8, -567.4], [765.5, -563.5], q + 2.28, .55, .12, '#8a7a5c')); // the reed fascia under the roof, over the front
  for (const [a, b] of [[[765.8, -567.4], [765.5, -563.5]], [[765.5, -563.5], [772.5, -562.3]]]) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (b[0] > 770) G.push(beam(a, b, q + 2.28, .55, .12, '#8a7a5c'));
    for (let s = .05; s < L; s += .09) { const x = a[0] + (b[0] - a[0]) * s / L, z = a[1] + (b[1] - a[1]) * s / L, d = .07 + .16 * ((s * 7.31) % 1); G.push(post(x, q + 2.28 - d, q + 2.3, z, .035, (s * 11.7) % 1 < .5 ? '#9a8a68' : '#75664a')); } }   // its ragged reed edge
  // closed to the rider: nothing to stand on beyond the bank
  for (let t = 0; t <= 1.001; t += .04) addObstacle(764.6 + .2 * t, -562 + 10.4 * t, .35, 'wall');
  const M = new T.Mesh(mergeGeometries(G), vc()); M.castShadow = M.receiveShadow = true; M.userData.cls = 'building'; standalone(M); scene.add(M);
  add(board(1.5, .62, [['YU grill', .5, 118]], '#4a2e1e', '#f2efe8'), 765.5, q + 2.55, -566.2, -1.66);
  add(board(.75, .75, [['YU grill', .5, 130]], '#141416', '#f2efe8'), 765.45, q + .72, -565.2, -1.7);   // one on the front rail
  for (const x of [766.9, 768.7, 770.5]) add(board(.62, .62, [['YU grill', .5, 130]], '#141416', '#f2efe8'), x, q + .72, -563.5 + (x - 765.5) * .157 + .1, -.155);   // three along the rail towards the landing
}
function river(scene, noise) {
  // the beach: pale sand from the foot of the grass bank into the water (photos 742,-339; 765,-598)
  // the bank as photographed (762,-618; 765,-598): trodden earth with leaves and tufts on the upper slope, warm sand below
  const sand = leafy(over(grain('#b89a70', ['#a2845c', '#c8ae84', '#8d7350', '#d6c098'], 2600, 11)), .3), soil = leafy(over(grain('#6d5a3e', ['#5a4a32', '#80694a', '#4a3c28', '#6b6b34', '#77702f', '#94764c'], 3600, 17, 3)), 1);
  for (const m of [sand, soil]) m.defines = { ...m.defines, SNOW_OPEN: '' }; // nobody treads the beach and the bank's slope: the snow lies there, it is not the road's grey slush (season.js)
  const at = d => z => shoreX(z) - d; for (const [z0, z1] of [[-800, 429], [454, 520]]) { ribbon(scene, z0, z1, 1, Array.from({ length: 14 }, (_, i) => at(11.5 - i * .5)) /* half-metre columns and a centimetre higher: the squeezed profile bends anywhere between 5 and 11.5 */, soil, .069, 3); if (z0 < -450 && z1 > -450) ribbon(scene, -478, -432, 1, [17, 15, 13, 11.5, 9, 7, 5].map(at), sand, .05, 3); /* the sand reaches far up the bank by the slipway (panorama from 743.4,-466.7) */ ribbon(scene, z0, z1, 1, [5, 4.5, 4, 3.5, 3, 2.5, 2, 1.5, 1, -.5, -2, -3.5, -5, -8].map(at), sand, .02, 3); } // not across the stream's mouth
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
// ---- houses: the outline from the map, everything else as read off the photos (tools/part-read.mjs)
const vc = () => new T.MeshStandardMaterial({ vertexColors: true, roughness: .92, side: T.DoubleSide });
function shape(P, colour) { // a planar polygon or quad fan from 3D points
  const g = new T.BufferGeometry(), v = []; for (let i = 2; i < P.length; i++) v.push(...P[0], ...P[i - 1], ...P[i]);
  g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); const c = new T.Color(colour), a = []; for (let i = 0; i < v.length / 3; i++) a.push(c.r, c.g, c.b); g.setAttribute('color', new T.Float32BufferAttribute(a, 3)); return g;
}
const post = (x, y0, y1, z, t, colour) => { const g = new T.BoxGeometry(t, y1 - y0, t).translate(x, (y0 + y1) / 2, z).toNonIndexed(), c = new T.Color(colour), a = []; g.deleteAttribute('uv'); for (let i = 0; i < g.attributes.position.count; i++) a.push(c.r, c.g, c.b); g.setAttribute('color', new T.Float32BufferAttribute(a, 3)); return g; };
const beam = (a, b, y, h, t, colour) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), g = post(0, y, y + h, 0, 1, colour).scale(t, 1, L); g.rotateY(Math.atan2(b[0] - a[0], b[1] - a[1])); return g.translate((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2); };
// the Lido house (340482628), read off the panoramas of 4 and 8 December from (747,-417), (746,-406), (746,-396) and (746,-386):
// a tall hall of arched windows along the east, two steep gables with turquoise boards north of it, a dark-roofed porch
// in front of the second gable and a low grey-roofed range to the west. Window edges by two panoramas; heights to about 0.5 m.
function lido(G) {
  const y0 = height(734, -403), TQ = '#2f8f8c', CR = '#ddd2a6', CR2 = '#e8dfba', RF = '#9a9ea1', DK = '#1b2326';
  const Q = (P, c) => G.push(shape(P.map(([x, y, z]) => [x, y0 + y, z]), c));
  const east = (x, za, zb, a, b, c) => Q([[x, a, za], [x, a, zb], [x, b, zb], [x, b, za]], c);      // a rectangle on a wall that looks east
  const south = (z, xa, xb, a, b, c) => Q([[xa, a, z], [xb, a, z], [xb, b, z], [xa, b, z]], c);
  // the hall: cream walls 5.4 m, a hipped metal roof, a scalloped valance under the eaves
  const X = 729.5, S = -393.3, N = -404.2, W = 722;
  east(X, S, N, -.3, 5.4, CR); south(S, W, X, -.3, 5.4, CR); east(W, S, N, -.3, 5.4, CR); south(N, W, X, -.3, 5.4, CR);
  const o = .45, rm = 725.7, e = 5.4, r = 6.9;
  Q([[X + o, e, S + o], [X + o, e, N], [rm, r, N], [rm, r, S - 3.2]], RF); Q([[W - o, e, S + o], [W - o, e, N], [rm, r, N], [rm, r, S - 3.2]], RF); Q([[W - o, e, S + o], [X + o, e, S + o], [rm, r, S - 3.2]], RF);
  east(X + o, S + o, N, 5.22, 5.42, CR2); for (let z = S + o - .14; z > N + .1; z -= .34) Q([[X + o, 5.22, z + .14], [X + o, 5.22, z - .14], [X + o, 4.98, z]], CR2);
  for (let z = S + o - .4; z > N; z -= 1.1) Q([[X + o - .05, 5.42, z + .08], [X + o - .05, 5.42, z - .08], [X + o - .05, 5.68, z]], CR2);
  east(X + .03, S, N, -.1, .45, '#b9ae88'); east(X + .04, S, N, 1.55, 1.75, CR2);
  // three great arched windows, south to north grey, blue and magenta curtains behind turquoise glazing bars
  for (const [za, zb, c] of [[-394.1, -396.9, '#6f8288'], [-397.5, -400.4, '#35337a'], [-400.95, -403.9, '#8c2f66']]) {
    const w = za - zb, m = (za + zb) / 2, arc = (hw, spring, top) => { const P = []; for (let i = 0; i <= 10; i++) { const u = 1 - i / 5; P.push([spring + (top - spring) * Math.sqrt(Math.max(0, 1 - u * u * u * u)), m + u * hw]); } return P; };
    const pane = (dx, hw, a, spring, top, col) => Q([[X + dx, a, m + hw], [X + dx, a, m - hw], ...arc(hw, spring, top).reverse().map(([y, z]) => [X + dx, y, z])], col);
    pane(.05, w / 2 + .14, 1.75, 4.15, 4.84, CR2); pane(.07, w / 2, 1.85, 4.1, 4.7, TQ); pane(.09, w / 2 - .11, 1.96, 4.05, 4.58, c);
    for (let k = 1; k < 4; k++) east(X + .1, za - w * k / 4 + .04, za - w * k / 4 - .04, 1.96, k === 2 ? 4.5 : 4.35, TQ);
    for (const y of [2.7, 3.35, 3.95]) east(X + .11, za - .08, zb + .08, y, y + (y > 3.9 ? .13 : .06), TQ);
  }
  for (const z of [-393.6, -397.2, -400.7, -404.05]) { east(X + .14, z + .11, z - .11, 3.55, 4.05, '#20282a'); east(X + .16, z + .07, z - .07, 3.62, 3.94, '#c9d3d0'); }  // lamps between the windows
  // the two steep gables, the roofs running back to the west, turquoise boards along the verges with pointed ends
  for (const [fx, za, zb, apex, oval] of [[730.9, -404.2, -409.3, 9.2, 1], [730.5, -409.3, -414.6, 9.35, 0]]) {
    const m = (za + zb) / 2, ye = 5.5, bk = 722.5, fr = fx + .4;
    Q([[fx, -.3, za], [fx, -.3, zb], [fx, ye, zb], [fx, apex - .12, m], [fx, ye, za]], CR);
    south(za, bk, fx, -.3, ye, CR); south(zb, bk, fx, -.3, ye, CR);
    for (const [z, s] of [[za, 1], [zb, -1]]) {
      const zo = z + s * .34, yo = ye - .42;
      Q([[fr, yo, zo], [fr, apex + .06, m], [bk, apex + .06, m], [bk, yo, zo]], RF);
      Q([[fr + .02, yo - .05, zo], [fr + .02, apex, m], [fr + .02, apex - .42, m], [fr + .02, yo - .05, zo - s * .34]], TQ);
      Q([[fr + .03, yo + .02, zo], [fr + .03, yo - .42, zo - s * .1], [fr + .03, yo - .02, zo - s * .36]], TQ);
    }
    Q([[fr + .03, apex - .05, m + .16], [fr + .03, apex + .45, m], [fr + .03, apex - .05, m - .16]], TQ);
    east(fx + .03, za - .1, zb + .1, 5.05, 5.17, CR2);
    if (oval) { const disc = (dx, rz, ry, c) => Q(Array.from({ length: 18 }, (_, i) => [fx + dx, 6.75 + ry * Math.sin(i * Math.PI / 9), m + rz * Math.cos(i * Math.PI / 9)]), c); disc(.05, .95, .72, '#dfe2de'); disc(.07, .84, .62, '#7593a0'); disc(.09, .34, .26, '#aebdc0'); }
    else for (const [y, hw] of [[7.15, .95], [6.7, 1.15]]) for (let k = 0; k < 9; k++) east(fx + .05, m + hw - k * hw / 4.4, m + hw - k * hw / 4.4 - hw / 6.5, y, y + .2 + (k % 3) * .06, '#6d6c62'); // the lettering, not legible on any picture
  }
  // under the first gable: the moulded hood, the turquoise box and two narrow dark windows
  Q([[730.9, 4.55, -404.4], [730.9, 4.55, -409.1], [731.5, 4.25, -409.1], [731.5, 4.25, -404.4]], '#c9c2a2'); east(731.5, -404.4, -409.1, 4.02, 4.26, CR2);
  east(730.95, -404.6, -408.9, 3.35, 4.02, '#4d6a6c'); for (let z = -404.75; z > -408.7; z -= .82) east(730.98, z, z - .55, 3.45, 3.9, '#2c4448');
  for (const z of [-405.3, -407.5]) { east(730.93, z + .07, z - .77, .75, 3.0, CR2); east(730.95, z, z - .7, .85, 2.9, DK); for (let k = 1; k < 3; k++) east(730.97, z - k * .233 + .015, z - k * .233 - .015, .85, 2.9, TQ); for (const y of [1.35, 1.85, 2.35]) east(730.98, z, z - .7, y, y + .04, TQ); }
  east(730.93, -408.7, -409.1, -.1, 5.3, CR2); east(731.0, -404.25, -404.37, -.1, 5.45, '#7d8486');   // pilaster and downpipe
  // the porch: a dark hipped roof with a skylight and a finial on turquoise posts, a turquoise front behind it
  const px0 = 730.6, px1 = 735.4, pz0 = -410.1, pz1 = -415.6, ax = 732.4, az = (pz0 + pz1) / 2, pe = 3.05, pa = 5.15;
  const C = [[px1 + .4, pe, pz0 + .4], [px1 + .4, pe, pz1 - .4], [px0, pe, pz1 - .4], [px0, pe, pz0 + .4]];
  for (let i = 0; i < 4; i++) { const a = C[i], b = C[(i + 1) % 4]; Q(i % 2 ? [a, b, [ax, pa, az]] : [a, b, [ax, pa, az]], i === 2 ? '#262b2d' : '#33383b'); G.push(beam([a[0], a[2]], [b[0], b[2]], y0 + pe - .2, .22, .08, TQ)); }
  Q([[734.55, 3.62, az + .9], [734.55, 3.62, az + .15], [733.95, 4.12, az + .15], [733.95, 4.12, az + .9]], '#aab8bd');
  G.push(post(ax, y0 + pa - .1, y0 + pa + .75, az, .09, DK));
  for (const [x, z] of [[px1, pz0], [px1, -412.85], [px1, pz1], [733, pz0], [733, pz1]]) { G.push(post(x, height(x, z) - .1, y0 + pe, z, .17, TQ)); addObstacle(x, z, .14, 'wall'); Q([[x, pe - .65, z + .06], [x, pe - .1, z + .55], [x, pe - .1, z - .43]], TQ); }
  east(730.65, -410.1, -415.5, -.3, 3.05, CR); for (const z of [-410.7, -412.3, -413.9]) { east(730.68, z, z - 1.15, .1, 2.6, TQ); east(730.7, z - .14, z - 1.01, .85, 2.4, DK); east(730.72, z - .55, z - .6, .85, 2.4, TQ); }
  // two old boats stood on end beside the way in, one fitted with shelves
  for (const [x, z, shelves] of [[739.9, -412.5, 0], [738.6, -413.9, 1]]) {
    const gy = height(x, z), side = [[-.34, 0], [-.42, .9], [-.36, 1.75], [-.2, 2.35], [0, 2.75], [.2, 2.35], [.36, 1.75], [.42, .85], [.34, 0]];
    for (const [dx, c] of [[.11, TQ], [-.11, '#256f6d']]) G.push(shape(side.map(([w, y]) => [x + dx, gy + y, z + w]), c));
    for (let i = 1; i < side.length; i++) { const [a, b] = [side[i - 1], side[i]]; G.push(shape([[x - .11, gy + a[1], z + a[0]], [x + .11, gy + a[1], z + a[0]], [x + .11, gy + b[1], z + b[0]], [x - .11, gy + b[1], z + b[0]]], TQ)); }
    if (shelves) for (let k = 0; k < 4; k++) G.push(post(x + .2, gy + .45 + k * .45, gy + .57 + k * .45, z, .1, '#d9d6cc').scale(1, 1, 1), shape([[x + .24, gy + .45 + k * .45, z - .3], [x + .24, gy + .45 + k * .45, z + .3], [x + .24, gy + .57 + k * .45, z + .3], [x + .24, gy + .57 + k * .45, z - .3]], '#d9d6cc'));
    addObstacle(x, z, .3, 'wall');
  }
  // the low range to the west: a grey hipped roof over a turquoise front towards the yard
  const a = 701.2, b = 722, n = -411, s = -400.9;
  south(n, a, b, -.3, 3.1, CR); south(s, a, b, -.3, 3.1, CR); east(a, s, n, -.3, 3.1, CR);
  for (let x = a + .5; x < b - 1.6; x += 2.1) { south(n - .03, x, x + 1.7, .1, 2.55, TQ); south(n - .05, x + .18, x + 1.52, .95, 2.35, '#54777d'); }
  const zm = (n + s) / 2; Q([[a - .4, 3.05, n - .7], [b, 3.05, n - .7], [b, 5.0, zm], [a + 4, 5.0, zm]], RF); Q([[a - .4, 3.05, s + .4], [b, 3.05, s + .4], [b, 5.0, zm], [a + 4, 5.0, zm]], RF); Q([[a - .4, 3.05, n - .7], [a - .4, 3.05, s + .4], [a + 4, 5.0, zm]], RF);
}
// the Csillag boathouse (333248211), its east front read off the panoramas of 8 December (742,-348 az 260; 743.5,-358 az 280; 742,-339 az 260):
// grey corrugated ground floor with blue double doors and one white, a band of dark windows, over it an open gallery with red panels and blue rails
// under a flat dark roof; at the south end a lower block with a blue outside stair. Positions along the front to about half a metre.
function boathouse(G) {
  const y0 = height(721, -352), BL = '#3f70ad', BL2 = '#2f5a92', RED = '#ad3a2c', GR = '#8b8e91', DK = '#23282b', GL = '#566a72';
  const Q = (P, c) => G.push(shape(P.map(([x, y, z]) => [x, y0 + y, z]), c));
  const east = (x, za, zb, a, b, c) => Q([[x, a, za], [x, a, zb], [x, b, zb], [x, b, za]], c);
  const south = (z, xa, xb, a, b, c) => Q([[xa, a, z], [xb, a, z], [xb, b, z], [xa, b, z]], c);
  const slab = (x0, x1, za, zb, y, t, c) => { east(x1, za, zb, y, y + t, c); east(x0, za, zb, y, y + t, c); south(za, x0, x1, y, y + t, c); south(zb, x0, x1, y, y + t, c); Q([[x0, y + t, za], [x1, y + t, za], [x1, y + t, zb], [x0, y + t, zb]], c); Q([[x0, y, za], [x1, y, za], [x1, y, zb], [x0, y, zb]], c); };
  // the front of the ground floor, proud of the map outline
  const X = 718.95, A = -345.4, B = -361.9;
  east(X, A, B, -.3, 4.3, GR); south(A, 712, X, -.3, 4.3, GR); south(B, 712, X, -.3, 4.3, GR);
  for (let z = A - .15; z > B; z -= .22) east(X + .012, z, z - .06, .05, 3.0, '#7b7f83');
  for (const [za, zb, c] of [[-346, -348.6, BL], [-348.75, -350.5, '#d9dbd6'], [-351.3, -354.3, BL], [-356.9, -359.8, BL]]) {
    east(X + .03, za + .08, zb - .08, 0, 2.95, BL2); east(X + .045, za, zb, .05, 2.85, c);
    if (c === BL) { east(X + .055, (za + zb) / 2 + .03, (za + zb) / 2 - .03, .05, 2.85, DK); for (const u of [.22, .62]) east(X + .06, za - (za - zb) * u, za - (za - zb) * (u + .12), 1.45, 2.0, '#e4e6e2'); for (const y of [.35, 2.55]) east(X + .057, za - .12, zb + .12, y, y + .06, BL2); }
  }
  east(X + .02, A, B, 3.0, 4.25, '#2b3236'); for (let z = A - .05; z > B; z -= .9) east(X + .03, z, z - .07, 3.0, 4.25, '#6f777c'); east(X + .035, A, B, 3.55, 3.62, '#6f777c');
  for (const z of [-355.5, -360.8]) { slab(X + .15, X + .65, z + .9, z - .9, .42, .07, '#a5783f'); for (const dz of [-.7, .7]) G.push(post(X + .4, y0, y0 + .42, z + dz, .1, DK)); }
  // the gallery: floor slab, red panels, blue rail and posts, the glazed wall set back, the flat roof
  const g0 = -344.4;
  slab(704, 719.25, g0, B, 4.3, .2, '#4d5258'); east(717.3, g0, B, 4.5, 7.75, GL); south(g0, 704, 717.3, 4.5, 7.75, GR); south(B, 704, 717.3, 4.5, 7.75, GR); east(704, g0, B, 4.5, 7.75, GR);
  for (let z = g0; z > B + .5; z -= 1.15) { east(719.1, z - .05, z - 1.1, 4.55, 5.35, RED); G.push(post(719.15, y0 + 4.5, y0 + 5.8, z, .07, BL)); }
  for (let z = g0; z > B; z -= .72) east(717.32, z, z - .08, 4.5, 7.3, '#cfd3d2'); east(717.33, g0, B, 6.45, 6.55, '#cfd3d2'); east(717.34, g0, B, 7.3, 7.75, '#3c4044');
  G.push(beam([719.15, g0], [719.15, B], y0 + 5.75, .09, .08, BL), beam([719.15, g0], [719.15, B], y0 + 5.45, .06, .06, BL));
  for (let z = g0; z >= B - .1; z -= 4.35) G.push(post(719.05, y0 + 4.4, y0 + 7.8, z, .12, '#3c4044'));
  slab(703.6, 719.7, g0 + .3, B - .3, 7.78, .28, '#2c2e31');
  // the lower block at the south end and the stair up to the gallery in front of it
  const S = -338.6, W = 715.2;
  east(W, S, A, -.3, 4.3, GR); south(S, 708, W, -.3, 4.3, GR); for (let z = S - .15; z > A; z -= .22) east(W + .012, z, z - .06, .05, 4.2, '#7b7f83');
  east(W, S, g0, 4.3, 6.35, RED); south(S, 708, W, 4.3, 6.35, RED); for (let z = S; z > g0; z -= .95) east(W + .02, z, z - .06, 4.3, 6.35, '#7c2a20');
  east(W - .01, S, g0, 6.35, 7.05, GL); south(S, 708, W - .01, 6.35, 7.05, GL); for (let z = S; z > g0; z -= .72) east(W + .01, z, z - .07, 6.35, 7.05, '#cfd3d2');
  slab(707.8, W + .45, S + .3, g0, 7.05, .22, '#2c2e31');
  const x0 = 716.3, x1 = 717.5, za = -339.8, zb = -344.6, top = 4.45;
  for (let i = 0; i < 22; i++) { const u = i / 22, z = za + (zb - za) * u; slab(x0, x1, z, z + (zb - za) / 22 * 1.25, top * (i + 1) / 22 - .05, .05, '#5c87bd'); }
  for (const x of [x0, x1]) { Q([[x, -.05, za], [x, .3, za], [x, top, zb], [x, top - .4, zb]], BL); Q([[x, 1.0, za], [x, 1.1, za], [x, top + 1.1, zb], [x, top + 1.0, zb]], BL); for (let i = 0; i <= 4; i++) G.push(post(x, y0 + top * i / 4, y0 + top * i / 4 + 1.05, za + (zb - za) * i / 4, .06, BL)); }
  slab(W, x1, zb, zb - 1.2, top - .12, .12, BL); G.push(post(x1, y0, y0 + top, zb - 1.1, .12, BL), post(x1, y0, y0 + top, -342.3, .1, BL));
  // the blue railing along the ground in front of the stair
  G.push(beam([719.3, -338.4], [719.3, -345.6], y0 + 1.05, .07, .06, BL), beam([719.3, -338.4], [719.3, -345.6], y0 + .55, .05, .05, BL)); for (let z = -338.4; z >= -345.6; z -= .3) G.push(post(719.3, y0, y0 + 1.05, z, .045, BL));
  for (let z = -338.6; z >= -361.8; z -= .5) addObstacle(719.1, z, .45, 'wall');
}
// the front of the old timber boathouse marked CSÓNAKHÁZ, seen from the yard (742,-339 and 742,-341): cream boarding above, brown below, a white panelled cabin beside it
function csonakhaz(G, signs) {
  const y0 = height(721, -322), Q = (P, c) => G.push(shape(P.map(([x, y, z]) => [x, y0 + y, z]), c));
  const east = (x, za, zb, a, b, c) => Q([[x, a, za], [x, a, zb], [x, b, zb], [x, b, za]], c);
  const X = 720.2, A = -316.5, B = -329.2;
  east(X, A, B, -.3, 2.9, '#4a2a22'); east(X + .02, A, B, 2.9, 3.15, '#2a1c17');
  Q([[X + .03, 3.15, A], [X + .03, 3.15, B], [X + .03, 4.9, B], [X + .03, 5.7, B + 3], [X + .03, 6.1, -322.8], [X + .03, 5.7, A - 3], [X + .03, 4.9, A]], '#d9d2bc');
  for (let z = A - 1.6; z > B; z -= 1.6) east(X + .045, z, z - .07, 3.15, 4.9, '#8f8874');
  for (const [za, zb] of [[A, -322.8], [-322.8, B]]) Q([[718, 6.25, za], [718, 6.25, zb], [X + .4, 4.95, zb], [X + .4, 4.95, za]], '#4b4844');
  for (let z = A - 1; z > B; z -= 2.1) { east(X + .03, z, z - 1.1, .3, 2.2, '#241a16'); }
  signs.push({ at: [[X + .1, y0 + 4.75, -320.6], [X + .1, y0 + 4.75, -325], [X + .1, y0 + 5.55, -325], [X + .1, y0 + 5.55, -320.6]], w: 4.4, h: .8, lines: ['CSÓNAKHÁZ'], bg: '#d9d2bc', fg: '#2a2320' });
  // the white cabin with its panels, and the obstacles
  east(721.6, -329.8, -334, 0, 2.15, '#e9ebe8'); Q([[719.6, 2.15, -329.8], [721.7, 2.15, -329.8], [721.7, 2.15, -334], [719.6, 2.15, -334]], '#c9ccca'); for (const z of [-329.8, -334]) Q([[719.6, 0, z], [721.6, 0, z], [721.6, 2.15, z], [719.6, 2.15, z]], '#e9ebe8');
  for (let z = -330; z > -334; z -= 1.35) { east(721.62, z, z - 1.15, .7, 1.75, '#4c5a62'); east(721.64, z - .55, z - .6, .7, 1.75, '#e9ebe8'); }
  for (let z = -316.5; z >= -334; z -= .5) addObstacle(z > -329.5 ? X : 721.4, z, .4, 'wall');
}
// behind the yards, within 60 m of the way (on pictures of 17 November, 4 and 8 December): the restaurant's lettered steel frame (crossed from 744.6,-376 and 743.4,-367)
// and its two floors with the red band behind it, the crowd barrier, a white booth, and the blue fence that goes on from the boathouse
function behind(G, signs) {
  const y0 = height(729, -372), Q = (P, c) => G.push(shape(P.map(([x, y, z]) => [x, y0 + y, z]), c)), east = (x, za, zb, a, b, c) => Q([[x, a, za], [x, a, zb], [x, b, zb], [x, b, za]], c);
  const DK = '#2b2e30', X = 730.4, A = -369.6, B = -374.8;
  for (const z of [A, B]) { G.push(post(X, y0, y0 + 4.7, z, .14, DK)); addObstacle(X, z, .15, 'wall'); }
  for (const y of [3.75, 4.62]) G.push(beam([X, A], [X, B], y0 + y, .09, .09, DK));
  signs.push({ at: [[X + .06, y0 + 3.86, A - .1], [X + .06, y0 + 3.86, B + .1], [X + .06, y0 + 4.6, B + .1], [X + .06, y0 + 4.6, A - .1]], w: 5, h: .74, lines: ['RAGAZZI di ROMAI'], bg: '#3a3d40', fg: '#e8e6e0' });
  for (let z = -368; z >= -377; z -= 2.25) for (const x of [722.2, 727]) { G.push(post(x, y0, y0 + 5.9, z, .16, DK)); addObstacle(x, z, .18, 'wall'); }
  for (const y of [2.9, 5.85]) { for (const x of [722.2, 727]) G.push(beam([x, -368], [x, -377], y0 + y, .18, .12, DK)); Q([[722.2, y + .12, -368], [727, y + .12, -368], [727, y + .12, -377], [722.2, y + .12, -377]], '#44474a'); }
  east(727.08, -368, -377, 3.05, 3.95, '#a5332b'); east(727.09, -368, -377, 3.95, 4.05, '#d8d4cc'); for (let z = -368; z >= -377; z -= .55) G.push(post(727.05, y0 + 4.05, y0 + 4.6, z, .03, DK));
  G.push(beam([727.05, -368], [727.05, -377], y0 + 4.6, .05, .05, DK)); east(722.2, -368, -377, 0, 2.9, '#3a3e42');
  for (let z = -366.5; z > -378.4; z -= .14) G.push(post(731.6, y0, y0 + 1.05, z, .025, '#b9bec2')); for (const y of [.12, 1.05]) G.push(beam([731.6, -366.5], [731.6, -378.4], y0 + y, .045, .045, '#b9bec2'));
  for (let z = -366.5; z >= -378.4; z -= .4) addObstacle(731.6, z, .25, 'wall');
  { const x0 = 728.3, x1 = 730.9, za = -379.2, zb = -383; east(x1, za, zb, 0, 2.4, '#e4e6e3'); for (const z of [za, zb]) Q([[x0, 0, z], [x1, 0, z], [x1, 2.4, z], [x0, 2.4, z]], '#dcdedb'); Q([[x0, 2.4, za], [x1, 2.4, za], [x1, 2.4, zb], [x0, 2.4, zb]], '#c4c7c5');
    for (let z = za - .3; z > zb + 1; z -= 1.3) east(x1 + .02, z, z - 1, .9, 1.9, '#59676e'); for (let z = za; z >= zb; z -= .5) addObstacle(x1 - .4, z, .5, 'wall'); }
  for (let z = -362.1; z > -368.4; z -= 1.05) { east(719.4, z, z - 1.0, 0, 2.0, '#2f62a0'); addObstacle(719.4, z - .5, .55, 'wall'); }
}
function houses(scene) {
  const G = [], signs = [];
  for (const H of PART.houses) {
    if (H.id === 340482628) { lido(G); continue; }
    if ([340892431, 340892432, 340892450, 340892435, 333248209, 333248206].includes(H.id)) continue;   // built from the panoramas (lane())
    if (H.id === 333248211) boathouse(G);
    if (H.id === 333248205) csonakhaz(G, signs);
    const n = H.p.length; let A = 0; for (let i = 0; i < n; i++) { const a = H.p[i], b = H.p[(i + 1) % n]; A += a[0] * b[1] - b[0] * a[1]; }
    const y0 = H.floor ? height(...H.floor) : Math.min(...H.p.map(q => height(q[0], q[1]))), top = y0 + H.h;
    // wall i: its left end as seen from outside, direction along it, outward normal
    const edge = i => { let a = H.p[i], b = H.p[(i + 1) % n]; const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, s = A > 0 ? 1 : -1, nx = uz * s, nz = -ux * s; if (ux * nz - uz * nx < 0) [a, b] = [b, a]; return { a, L, ux: nz, uz: -nx, nx, nz }; };
    const at = (e, s, y, o) => [e.a[0] + e.ux * s + e.nx * o, y0 + y, e.a[1] + e.uz * s + e.nz * o];
    // the long axis, for the roofs
    let best = 0, dx = 1, dz = 0; for (let i = 0; i < n; i++) { const a = H.p[i], b = H.p[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L > best) { best = L; dx = (b[0] - a[0]) / L; dz = (b[1] - a[1]) / L; } }
    const U = H.p.map(q => q[0] * dx + q[1] * dz), V = H.p.map(q => -q[0] * dz + q[1] * dx), u0 = Math.min(...U), u1 = Math.max(...U), v0 = Math.min(...V), v1 = Math.max(...V), P = (u, v, y) => [u * dx - v * dz, y, u * dz + v * dx], vm = (v0 + v1) / 2;
    if (H.roof === 'canvas' || H.roof === 'open') { // posts round the outline, a rail where the photos show one
      for (let i = 0; i < n; i++) { const a = H.p[i], b = H.p[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(L / 2.6));
        for (let k = 0; k < m; k++) { const x = a[0] + (b[0] - a[0]) * k / m, z = a[1] + (b[1] - a[1]) * k / m; G.push(post(x, height(x, z) - .1, top, z, .11, H.wall)); addObstacle(x, z, .12, 'wall'); }
        G.push(beam(a, b, top - .28, .28, .06, H.rc)); if (H.rail) G.push(beam(a, b, y0 + .95, .07, .06, H.rail), beam(a, b, y0 + .5, .05, .04, H.rail)); } }
    else {
      for (let i = 0; i < n; i++) { const a = H.p[i], b = H.p[(i + 1) % n]; G.push(shape([[a[0], y0 - .3, a[1]], [b[0], y0 - .3, b[1]], [b[0], top, b[1]], [a[0], top, a[1]]], H.wall)); }
    }
    const o = .35;
    if (H.roof === 'flat' || H.roof === 'open') { const tri = T.ShapeUtils.triangulateShape(H.p.map(q => new T.Vector2(q[0], q[1])), []); for (const t of tri) G.push(shape(t.map(i => [H.p[i][0], top + .02, H.p[i][1]]), H.rc));
      for (let i = 0; i < n; i++) G.push(beam(H.p[i], H.p[(i + 1) % n], top - .08, .16, .18, H.rc)); }
    else { const rise = H.top + y0, h = H.roof === 'hip' || H.roof === 'canvas' ? Math.min((u1 - u0) / 2 - .2, (v1 - v0) / 2) : 0, a = P(u0 - o, v0 - o, top), b = P(u1 + o, v0 - o, top), c = P(u1 + o, v1 + o, top), d = P(u0 - o, v1 + o, top), r0 = P(u0 - o + (h ? h + o : 0), vm, rise), r1 = P(u1 + o - (h ? h + o : 0), vm, rise);
      G.push(shape([a, b, r1, r0], H.rc), shape([c, d, r0, r1], H.rc), shape([d, a, r0], h ? H.rc : H.gable || H.wall), shape([b, c, r1], h ? H.rc : H.gable || H.wall));
      if (H.eave) for (const [p, q] of [[a, b], [b, c], [c, d], [d, a]]) G.push(beam([p[0], p[2]], [q[0], q[2]], top - .12, .24, .1, H.eave)); }
    (H.d || []).forEach(([i, s0, s1, a, b, colour], k) => { if (i >= n) return; const e = edge(i), c = Math.min(s1, e.L); if (c - s0 < .02) return; const off = .012 + k * .0009; G.push(shape([at(e, s0, a, off), at(e, c, a, off), at(e, c, b, off), at(e, s0, b, off)], colour)); });
    for (const [i, pts_, colour] of H.pf || []) { const e = edge(i); G.push(shape(pts_.map(([s, y]) => at(e, s, y, .09)), colour)); }
    for (const [i, y] of H.balcony || []) { const e = edge(i), q = s => { const p = at(e, s, 0, .55); return [p[0], p[2]]; }, L = e.L - .4; if (L < 1) continue;
      const slab = [at(e, .2, y - .12, 0), at(e, L, y - .12, 0), at(e, L, y - .12, 1.1), at(e, .2, y - .12, 1.1)]; G.push(shape(slab, '#c9c6bd'), shape([at(e, .2, y - .12, 1.1), at(e, L, y - .12, 1.1), at(e, L, y + .05, 1.1), at(e, .2, y + .05, 1.1)], '#c9c6bd'), shape([at(e, .2, y + .12, 1.08), at(e, L, y + .12, 1.08), at(e, L, y + .95, 1.08), at(e, .2, y + .95, 1.08)], '#8ea6ae'), shape([at(e, .2, y + .97, 1.1), at(e, L, y + .97, 1.1), at(e, L, y + 1.04, 1.1), at(e, .2, y + 1.04, 1.1)], '#55585a')); }
    for (const [i, s, y, w, h, lines, bg, fg] of H.sign || []) { const e = edge(i), off = H.roof === 'hip' && y >= H.h ? .42 : H.roof === 'canvas' ? .45 : .14; signs.push({ at: [at(e, s - w / 2, y, off), at(e, s + w / 2, y, off), at(e, s + w / 2, y + h, off), at(e, s - w / 2, y + h, off)], w, h, lines, bg, fg }); }
  }
  behind(G, signs);
  const M = new T.Mesh(mergeGeometries(G), vc()); M.castShadow = M.receiveShadow = true; M.userData.cls = 'building'; standalone(M); scene.add(M);
  boards(scene, signs);
}
const walk = (x, z) => Math.min(path(x, z), dirt(x, z));
const offWalk = (x, z, need) => { for (let i = 0; i < 12 && walk(x, z) < need; i++) { const gx = walk(x + .3, z) - walk(x - .3, z), gz = walk(x, z + .3) - walk(x, z - .3), l = Math.hypot(gx, gz) || 1; x += gx / l * .25; z += gz / l * .25; } return [x, z]; };
// ---- what was marked on the panoramas (tools/part-marks.txt -> src/part-things.json): benches, bins, poles, boards, fences and the rest
function paint(g, colour) { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); const c = new T.Color(colour), a = []; for (let i = 0; i < g.attributes.position.count; i++) a.push(c.r, c.g, c.b); g.setAttribute('color', new T.Float32BufferAttribute(a, 3)); return g; }
function things(scene) {
  const G = [], signs = [];
  // the lettered boards: [bottom, width, height, lines, ground, letters]
  const BOARDS = { Smotor: [2.6, 3, 1.55, ['KIRÁLY MOTORCSÓNAK', 'YACHT SZERVIZ', '◀  ◀  ◀'], '#2c3f86', '#f4f4f8'], Sesem: [.7, 2.4, 1.5, ['CSÓNAKHÁZ', 'Mulató', 'RENDEZVÉNYHÁZ'], '#eceae4', '#2d4a72'], Skalacs: [2.0, 1.8, .4, ['Kürtőskalács'], '#e8e4da', '#2a2420'],
    Spadel: [.75, 2, .55, ['Padel Garden'], '#1f5238', '#eef2ee'], Smuzli: [2.55, 4.6, .5, ['MŰHELY GRILL TERASZ'], '#b3221f', '#f7f2ec'], Smuzli2: null };
  const say = (M, w, h, y0, lines, bg, fg, z = .04, turn = 0) => { const R = new T.Matrix4().makeRotationY(turn); signs.push({ at: [[-w / 2, y0], [w / 2, y0], [w / 2, y0 + h], [-w / 2, y0 + h]].map(([X, Y]) => new T.Vector3(X, Y, z).applyMatrix4(R).applyMatrix4(M).toArray()), w, h, lines, bg, fg }); };
  for (const q of THINGS.things) {
    if (/^(t|p|v|c|bs)$/.test(q.k)) continue; // the plants are set by nature.js
    const [x, z] = offWalk(q.x, q.z, { b: 1.1, pl: 1.35, k: 1.4, st: 2.4, h: 1.7, dm: 2, sw: 1.6, bt: 2.3, pb: .8, mh: 1, r: 1.3, i: .7, wk: 1.3, ps: 1, hb: 1.1, pi: .5, fs: 0, pg: 0, pp: 0, dr: 0, cf: .7 }[q.k] ?? .45), y = x > 764.2 && x < 780 && z > -562.6 && z < -551.6 ? height(763.8, -557) + .04 /* on the landing's deck, not on the slope under it */ : height(x, z), a = -q.face * Math.PI / 180 + Math.PI, M = new T.Matrix4().makeRotationY(a).setPosition(x, y, z); // local +z looks back at the camera
    const add = (g, colour) => G.push(paint(g, colour).applyMatrix4(M)), box = (w, h, d, X, Y, Z, colour, tilt = 0) => add(new T.BoxGeometry(w, h, d).rotateZ(tilt).translate(X, Y, Z), colour), cyl = (r0, r1, h, X, Y, Z, colour, n = 8) => add(new T.CylinderGeometry(r1, r0, h, n).translate(X, Y + h / 2, Z), colour);
    let solid = 0;
    if (q.k[0] === 'S') { const b = BOARDS[q.k]; if (q.k.startsWith('Smuzli')) { cyl(.06, .06, 3.1, 0, 0, 0, '#e4e4e0'); addObstacle(x, z, .1, 'wall'); } if (!b) continue; const [y0, w, h, lines, bg, fg] = b, o = q.k === 'Smuzli' ? 1 : 0;
      if (!o && q.k !== 'Spadel') for (const X of [-w / 2, w / 2]) cyl(.04, .04, y0 + h, X, 0, -.03, '#8d9094');
      const e = q.k === 'Smuzli' ? THINGS.things.find(t => t.k === 'Smuzli2') : null, turn = e ? Math.atan2(e.x - x, e.z - z) - Math.PI / 2 : a, mid = e ? [(x + e.x) / 2, (z + e.z) / 2] : [x, z], N = new T.Matrix4().makeRotationY(turn).setPosition(mid[0], height(...mid), mid[1]);
      signs.push({ at: [[-w / 2, y0], [w / 2, y0], [w / 2, y0 + h], [-w / 2, y0 + h]].map(([X, Y]) => new T.Vector3(X, Y, .04).applyMatrix4(N).toArray()), w, h, lines, bg, fg }); continue; }
    switch (q.k) {
      case 'sc': { const n = Math.round(q.r * q.r * 9); for (let i = 0; i < n; i++) { const u = i * 2.39996, v = q.r * Math.sqrt((i + .5) / n), X = Math.cos(u) * v, Z = Math.sin(u) * v, H = q.h * (.55 + .45 * ((i * 7) % 11) / 10) * (1 - .35 * v / q.r), lx = .25 * Math.cos(u * 1.7), lz = .25 * Math.sin(u * 2.3);
          for (const [a, b, l] of [[0, 1, H], [.45, 1.9, H * .5], [.65, -1.6, H * .4]]) add(new T.CylinderGeometry(.006, a ? .012 : .025, l, 3).translate(0, l / 2, 0).rotateZ(a ? (b > 0 ? -.7 : .7) : -lx).rotateX(lz * (a ? b : 1)).translate(X + lx * H * a, H * a * .9, Z + lz * H * a), '#8a7d6a'); } solid = 0; break; }
      case 'st': { const r = Math.min(.6, (q.w || .5) * .42), h = q.h || 3.5; cyl(r * .8, r * 1.1, h, 0, 0, 0, '#6e6254', 9); cyl(r * .5, r * .8, .15, 0, h, 0, '#8a7c66', 9); solid = r; break; }
      case 'cf': box(.72, 1.95, .66, 0, .98, 0, '#c3211b'); box(.55, .8, .02, 0, .65, .34, '#3a2224'); say(M, .66, .34, 1.45, ['Coca-Cola'], '#c3211b', '#ffffff', .345); solid = .45; break;
      case 'wk': box(1.7, 2.1, 1.3, 0, 1.05, 0, '#e8e8e4'); box(1.85, .14, 1.45, 0, 2.17, 0, '#d2d2cc'); say(M, 1.4, .75, .35, ['BELGA', 'GOFRI'], '#2a62b8', '#f6d23a', .66); solid = .9; break;
      case 'pi': box(.55, 1.2, .55, 0, .6, 0, '#a7a294'); box(.42, 1.15, .32, 0, 1.78, 0, '#8b8e8c'); box(.44, .18, .34, 0, 1.29, 0, '#1c1e1c'); say(M, .5, .9, .15, ['HEKK', 'MESTER'], '#f2f0ea', '#b8261f', .29); solid = .35; break;
      case 'cm': cyl(.06, .06, 4.2, 0, 0, 0, '#b9bcbe'); box(.34, .42, .2, 0, 3.0, .1, '#dcddda'); cyl(.09, .09, .22, 0, 4.15, 0, '#e6e6e2'); box(.55, .03, .75, .25, 4.3, -.1, '#2a3344', -.5); say(M, .42, .55, 1.95, ['KAMERÁVAL', 'MEGFIGYELT', 'TERÜLET'], '#f4f4f0', '#1c1c1c', .08); solid = .15; break;
      case 'nb': cyl(.2, .26, .75, 0, 0, 0, '#17181a'); cyl(.28, .28, .07, 0, .75, 0, '#222326'); solid = .28; break;
      case 'ab': for (const X of [-.55, .55]) cyl(.04, .04, 2.1, X, 0, 0, '#3b2418', 5); box(1.2, 1.0, .08, 0, 1.55, 0, '#3b2418'); box(1.04, .84, .02, 0, 1.55, .05, '#c99a4a'); if (q.z < -530) { box(.96, .14, .006, 0, 1.87, .064, '#a8332a'); box(.4, .3, .006, -.25, 1.55, .064, '#d9c9a0'); for (let j = 0; j < 6; j++) box(.38 - (j % 3) * .05, .025, .006, .24, 1.7 - j * .065, .064, '#4a2c1c'); } solid = .55; break;
      case 'ps': for (const X of [-.55, .55]) cyl(.035, .035, 2.5, X, 0, -.03, '#2d3033', 6); box(1.25, 1.2, .04, 0, 2.05, 0, '#eef0ee'); add(new T.TorusGeometry(.24, .05, 6, 20).translate(0, 2.2, .03), '#c0272d'); say(M, 1.1, .28, 1.52, ['Római part', 'közpark'], '#eef0ee', '#2a3a5c', .03); solid = .6; break;
      case 'rs': cyl(.03, .03, 2.4, 0, 0, 0, '#9a9ea0', 6); add(new T.CylinderGeometry(.3, .3, .03, 18).rotateX(Math.PI / 2).translate(0, 2.4, 0), '#c9ccd0'); add(new T.TorusGeometry(.27, .035, 6, 20).translate(0, 2.4, .02), '#8a8d90'); solid = .1; break;
      case 'mc': box(.6, 1.95, .22, 0, 1.05, 0, '#f2f0ea'); box(.66, .1, .3, 0, .05, 0, '#3a3a3a'); say(M, .56, 1.85, .12, ['HEKK', 'saláták', 'limonádék', 'kávé'], '#f2f0ea', '#8c1c16', .12); say(M, .56, 1.85, .12, ['HEKK', 'MESTER'], '#f2f0ea', '#b8261f', .12, Math.PI); solid = .35; break;
      case 'pg': box(.12, 2.7, .12, 0, 1.35, 0, '#e4e4de'); solid = .12; break;
      case 'pp': box(.1, 2.8, .1, 0, 1.4, 0, '#2f8fc0'); solid = .1; break;
      case 'fl': cyl(.02, .02, 2.9, 0, 0, 0, '#c8c8c4', 5); box(.55, 2.0, .02, .3, 1.75, 0, '#18181a'); say(M, .5, 1.6, 1.0, ['RÓMAI', 'GELATO'], '#18181a', '#eceae4', .02); cyl(.25, .25, .06, 0, 0, 0, '#444', 10); solid = .2; break;
      case 'bk': box(.75, 1.55, .65, 0, .78, 0, '#3aa3d0'); box(.55, .7, .03, 0, .9, .33, '#1d2b33'); solid = .5; break;
      case 'vb': cyl(.09, .07, 4.6, 0, 0, 0, '#9a968c'); for (const t of [0, Math.PI]) say(M, .5, 2.4, .55, t ? ['Palacsinta', 'Hamburger', 'Lángos', 'Rántott sajt'] : ['Hekk', 'Lángos'], t ? '#c0272d' : '#f4f2ec', t ? '#ffffff' : '#b8261f', .11, t); solid = .15; break;
      case 'dr': cyl(.05, .05, 3.6, 0, 0, 0, '#d8d8d4'); for (const [y, c, t] of [[3.3, '#c3211b', 'Coca-Cola'], [2.55, '#123d2a', 'Dreher']]) { add(new T.CylinderGeometry(.34, .34, .1, 20).rotateX(Math.PI / 2).translate(.34, y, 0), c); say(M.clone().multiply(new T.Matrix4().makeTranslation(.34, 0, 0)), .56, .18, y - .09, [t], c, '#ffffff', .06); say(M.clone().multiply(new T.Matrix4().makeTranslation(.34, 0, 0)), .56, .18, y - .09, [t], c, '#ffffff', .06, Math.PI); } solid = .15; break;
      case 'hb': for (const X of [-.7, .7]) cyl(.04, .04, 1.4, X, 0, -.04, '#6a4a30', 6); box(1.7, .95, .05, 0, .95, 0, '#c0272d'); say(M, 1.6, .85, .53, ['HEKK', 'AHOL A VENDÉGLÁTÁS', 'TÖBB, MINT EGY HEKK'], '#c0272d', '#ffffff', .035); solid = .75; break;
      case 'fb': for (const s of [-1, 1]) add(new T.BoxGeometry(.7, 1.05, .04).rotateX(s * .2).translate(0, .52, -s * .11), '#e9e6df'); say(M, .62, .5, .42, ['8 PERC', 'FITNESS'], '#e9e6df', '#c0272d', .17); solid = .4; break;
      case 'fs': say(M, .5, .6, .35, ['A Római part', 'mindenkié'], '#f4f4f0', '#1c1c1c', .06); solid = 0; break;
      case 'bar': box(2.2, .35, .35, 0, .18, 0, '#aaa69c'); solid = .8; break;
      case 'ts': cyl(.03, .03, 2.2, 0, 0, -.05, '#4a3a2c', 5); box(.5, .65, .03, 0, 2.45, 0, '#eeeae2'); box(.14, .14, .02, 0, 2.62, .02, '#c0272d'); for (const X of [-.12, .02, .14]) box(.07, .24, .02, X, 2.33, .02, '#222'); solid = .1; break;
      case 'b': for (const X of [-.7, .7]) box(.12, .8, .45, X, .35, 0, '#b9b6ac'); for (const d of [.06, -.12]) box(1.8, .05, .15, 0, .48, d, '#2f6b3f'); box(1.8, .18, .05, 0, .8, -.22, '#2f6b3f'); solid = .5; break;
      case 'pb': for (const Y of [.1, .28]) box(1.2, .12, .8, 0, Y, 0, '#8a7a62'); solid = .5; break;
      case 'n': cyl(.04, .04, .9, 0, 0, -.2, '#4a4d4a'); cyl(.19, .22, .55, 0, .45, 0, '#4ea82e'); solid = .25; break;
      case 'u': box(.3, 8, .2, 0, 4, 0, '#8f8d87'); for (let h = .8; h < 7.4; h += .55) box(.12, .3, .22, 0, h, 0, '#55544f'); solid = .2; break;
      case 'l': cyl(.06, .045, 2.7, 0, 0, 0, '#1f2b23'); cyl(.11, .19, .34, 0, 2.7, 0, '#d9d5c4', 4); cyl(.24, .02, .18, 0, 3.04, 0, '#1f2b23', 4); solid = .12; break;
      case 'i': for (const X of [-.5, .5]) cyl(.035, .035, 1.9, X, 0, 0, '#d5d6d2'); box(1.1, .85, .05, 0, 1.5, 0, '#dcdcd6'); if (q.z < -530 && q.z > -640) say(M, 1.0, .22, 1.66, ['RÓMAI PART'], '#1d3f7a', '#ffffff', .032);
        // what the panoramas show on them, as blocks: the map with the river, a picture and columns of text (766.7,-590.5); the blue wavy bands and text (746.3,-448.2; 750.4,-418.9)
        if (q.z < -530 && q.z > -640) { box(.42, .5, .006, .26, 1.34, .029, '#8fb07a'); box(.07, .5, .007, .33, 1.34, .03, '#4d8fc4'); box(.42, .24, .006, -.27, 1.24, .029, '#9a7a5c'); for (let j = 0; j < 5; j++) box(.46 - (j % 3) * .06, .028, .006, -.26, 1.6 - j * .055, .029, '#55585c'); }
        else if (q.z < -400 && q.z > -460) { for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) box(.17, .085, .006, -.42 + i * .17, 1.3 - j * .14 + (i % 2) * .035, .029 + j * .001, ['#7fb6dc', '#3f7fc0', '#2a5c99'][j]); for (let j = 0; j < 4; j++) box(.8 - (j % 2) * .14, .025, .006, -.05, 1.83 - j * .06, .029, '#55585c'); }
        solid = .5;
        if (q.d < 5 && q.w === undefined && Math.abs(x - 767) > 30) signs.push({ at: [[-.5, 1.1], [.5, 1.1], [.5, 1.9], [-.5, 1.9]].map(([X, Y]) => new T.Vector3(X, Y, .04).applyMatrix4(M).toArray()), w: 1, h: .8, lines: [''], bg: '#c9d4d2', fg: '#333' }); break;
      case 'st': for (let i = 0; i < 3; i++) box(4 - i * .7, .18, 3 - i * .7, 0, .09 + i * .18, 0, i % 2 ? '#b4b1a9' : '#a29f97'); solid = 1.6; break;
      case 'x': cyl(.07, .07, .8, 0, 0, 0, '#8d2f28'); solid = .1; break;
      case 'k': if (x > 755 && z < -560) { for (const X of [-.8, .8]) for (const Z of [-.95, .95]) box(.11, 2.1, .11, X, 1.05, Z, '#6e3226'); box(2.0, .09, 2.3, 0, 2.15, 0, '#3f3b2b'); box(2.06, .07, 2.36, 0, 2.08, 0, '#4a2a1c'); box(.7, .07, 1.6, 0, .75, 0, '#6f5a40'); for (const X of [-.7, .7]) { box(.3, .06, 1.6, X * .92, .45, 0, '#6f5a40'); box(.05, .3, 1.6, X * 1.12, .82, 0, '#6e3226'); } solid = 1; break; }   // YU grill's three: flat dark mossy roofs (763,-579 az 80)
        for (const X of [-.9, .9]) for (const Z of [-.7, .7]) box(.12, 2.1, .12, X, 1.05, Z, '#6e3a26'); for (const s of [-1, 1]) add(new T.BoxGeometry(1.35, .07, 1.9).rotateZ(-s * .48).translate(s * .58, 2.38, 0), '#8c3232'); box(.7, .07, 1.4, 0, .75, 0, '#7a432c'); for (const X of [-.72, .72]) { box(.3, .06, 1.4, X * .92, .45, 0, '#7a432c'); box(.05, .3, 1.4, X * 1.12, .82, 0, '#7a432c'); } solid = 1; break;
      case 'pl': for (let c = 0; c < 2; c++) for (let i = 0; i < 13; i++) { const t = (i + c * .5) / 13 * Math.PI * 2, rr = .84 + .03 * Math.sin(i * 5 + c); add(new T.BoxGeometry(.24, .2, .4 + .03 * Math.sin(i * 3)).rotateY(-t).translate(Math.cos(t) * rr, .1 + c * .2, Math.sin(t) * rr), ['#8e8a82', '#7b776f', '#9a968c', '#827e75'][(i + c * 2) % 4]); } add(new T.CircleGeometry(.76, 14).rotateX(-Math.PI / 2).translate(0, .33, 0), '#4a3b2a'); solid = 1; break;
      case 'pk': box(.95, .5, .5, 0, .25, 0, '#7b4527'); solid = .45; break;
      case 'fp': cyl(.05, .035, 7, 0, 0, 0, '#dfe0dc', 6); solid = .1; break;
      case 'h': { const P = []; for (let i = 0; i <= 48; i++) { const t = i / 48 * Math.PI * 2; P.push(new T.Vector3(1.55 * Math.sin(t) ** 3, 1.35 + (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * .09, 0)); } add(new T.TubeGeometry(new T.CatmullRomCurve3(P, true), 90, .14, 6, true), '#4d2b22'); solid = .4; break; }
      case 'g': { cyl(.3, .34, .08, 0, 0, 0, '#999892'); cyl(.03, .03, .5, 0, .08, 0, '#c8c8c4'); cyl(.03, .3, .95, 0, .5, 0, '#d98a4a', 12); // about 2.5 m (measured on two photos from 8.8 m)
        for (let i = 0; i < 9; i++) cyl(.33 - i * .033, .25 - i * .029, .125, 0, 1.45 + i * .118, 0, i % 2 ? '#2e2624' : '#f1efe8', 12); solid = .35; break; }
      case 'dm': { M.setPosition(751.4, height(751.4, -513.5), -513.5); const g = new T.EdgesGeometry(new T.IcosahedronGeometry(1.8, 1)).attributes.position, v = i => new T.Vector3().fromBufferAttribute(g, i); for (let i = 0; i < g.count; i += 2) { const p = v(i), r = v(i + 1); if (p.y < -.3 || r.y < -.3) continue; const d = r.clone().sub(p); add(new T.CylinderGeometry(.018, .018, d.length(), 4).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize())).translate((p.x + r.x) / 2, (p.y + r.y) / 2 + .55, (p.z + r.z) / 2), '#e9ecec'); } solid = 1.7; break; }
      case 'sw': if (q.wood) for (const X of [-1.34, 1.34]) add(new T.CylinderGeometry(.24, .24, .05, 14).rotateZ(Math.PI / 2).translate(X, 2.45, 0), '#c2392b'); for (const X of [-1.3, 1.3]) for (const s of [-1, 1]) add(new T.BoxGeometry(.1, 2.6, .1).rotateX(s * .3).translate(X, 1.22, s * .38), q.wood ? '#5a3426' : '#a83a2c'); box(2.9, .12, .12, 0, 2.45, 0, q.wood ? '#6f7a80' : '#a83a2c'); for (const X of [-.5, .5]) box(.45, .05, .2, X, .55, 0, '#333'); solid = 1.3; break;
      case 'r': for (let i = -2; i < 3; i++) { for (const Z of [-.35, .35]) cyl(.03, .03, .7, i * .5, 0, Z, '#9a9ea0', 5); box(.05, .05, .75, i * .5, .7, 0, '#9a9ea0'); } solid = .8; break;
      case 'lg': add(new T.CylinderGeometry(.2, .24, 2.2, 8).rotateZ(Math.PI / 2).translate(0, .2, 0), '#6d5c48'); solid = .6; break;
      case 'bx': cyl(.06, .06, .5, 0, 0, 0, '#2a4f9c'); box(.4, .85, .28, 0, .92, 0, '#2a4f9c'); box(.48, .08, .34, 0, 1.38, 0, '#23427f'); solid = .25; break;
      case 'um': cyl(.04, .04, 1.1, 0, 0, 0, '#777'); cyl(.3, .03, 1.5, 0, 1.0, 0, '#1f5c40'); solid = .3; break;
      case 'py': for (const X of [-.4, .4]) for (const Z of [-.4, .4]) box(.09, 11, .09, X, 5.5, Z, '#83878a'); for (let h = 1; h < 11; h += 1.4) { box(.9, .06, .06, 0, h, .4, '#83878a'); box(.9, .06, .06, 0, h, -.4, '#83878a'); box(.06, .06, .9, .4, h, 0, '#83878a'); box(.06, .06, .9, -.4, h, 0, '#83878a'); } solid = .6; break;
      case 'mh': box(1.5, .45, 1.2, 0, .22, 0, '#96928a'); box(1.35, .06, 1.05, 0, .48, 0, '#5d666b'); solid = .9; break;
      case 'bt': for (const X of [-.8, .8]) add(new T.CylinderGeometry(.3, .3, .18, 10).rotateZ(Math.PI / 2).translate(X, .3, 0), '#222'); box(1.5, .1, 3.4, 0, .5, 0, '#555a5e'); box(1.8, .75, 3.3, 0, 1.0, .45, '#dfe2e2'); add(new T.CylinderGeometry(0, 1.27, 1.3, 4).rotateY(Math.PI / 4).rotateX(-Math.PI / 2).scale(1, .42, 1).translate(0, 1.0, -1.85), '#dfe2e2'); box(1.82, .12, 3.3, 0, 1.25, .45, '#39495e'); box(1.5, .08, 3.2, 0, 1.4, .4, '#c9ced2'); box(1.2, .42, .9, 0, 1.6, -.2, '#3d4a58'); box(1.25, .18, 1.3, 0, 1.52, 1.3, '#2b5f9e'); box(.42, .62, .5, 0, 1.45, 2.35, '#22508a'); box(.14, .8, .16, 0, .75, 2.4, '#33383c'); solid = 1.4; break;
    }
    if (solid) addObstacle(x, z, solid, 'wall');
  }
  // jetties on the lines of the map: a timber deck just over the water on floats
  for (const l of PART.piers.filter(l => !(l[0][0] === 728.3 && l[0][1] === -55.9))) for (let i = 1; i < l.length; i++) { const a = l[i - 1], b = l[i]; G.push(beam(a, b, WATER + .25, .2, 2, '#7a6a55'), beam(a, b, WATER - .1, .35, 1.6, '#4b5256')); }
  // slipways: concrete down the bank into the water, two rails where the boat carriages run
  for (const sl of [...PART.slips, { w: 9, p: [[701.5, -50], [722, -50]] }]) for (let i = 1; i < sl.p.length; i++) { const a = sl.p[i - 1], b = sl.p[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L, n = Math.ceil(L);
    const Q = (k, v, lift) => { const x = a[0] + (b[0] - a[0]) * k / n + nx * v, z = a[1] + (b[1] - a[1]) * k / n + nz * v; return [x, Math.max(height(x, z), drawn(x, z), WATER - .25) + lift, z]; };
    for (let k = 0; k < n; k++) { for (let m = 0, M = Math.ceil(sl.w); m < M; m++) { const u = -sl.w / 2 + sl.w * m / M, v = u + sl.w / M; G.push(shape([Q(k, u, .1), Q(k + 1, u, .1), Q(k + 1, v, .1), Q(k, v, .1)], ['#a5a196', '#a7a398', '#a39f94', '#a8a499', '#a6a297'][Math.abs((Math.floor(k / 2) * 7 + m * 3 + (k % 3) * (m % 2)) % 5)])); }
      if (sl.rails) for (const v of [-.6, .6]) G.push(shape([Q(k, v - .05, .13), Q(k + 1, v - .05, .13), Q(k + 1, v + .05, .13), Q(k, v + .05, .13)], '#5a504a')); } }
  // fences and walls along the marked lines: [height, post spacing, post size, post colour, rails [y, h], rail colour, bars spacing]
  const F = { S: [.95, 1.3, .55, '#8f877a', [[0, .5]], '#9a9284'], F: [1.7, 2.8, .45, '#9c9180', [[0, .5], [1.45, .05], [.6, .05]], '#1d211f', .14], P: [1.1, 1.8, .1, '#5a3a26', [[.3, .08], [.8, .08]], '#5a3a26', .13], R: [1.05, 1.6, .07, '#20201f', [[.98, .05], [.12, .04]], '#20201f', .13], X: [1.0, 1.4, .13, '#5a3524', [[.85, .1], [.2, .1], [.5, .08]], '#5a3524'],
    Qb: [1.0, 1.2, .08, '#2f5f9c', [[.25, .07], [.72, .07]], '#2f5f9c', .14, .08], Qn: [1.0, 1.2, .08, '#9a7a66', [[.25, .07], [.72, .07]], '#9a7a66', .14, .08], // blue and weathered pickets
    Qr: [1.0, 1.2, .08, '#9c3d2c', [[.25, .07], [.72, .07]], '#9c3d2c', .14, .08], Qg: [1.0, 1.2, .08, '#3d7a42', [[.25, .07], [.72, .07]], '#3d7a42', .14, .08], Qy: [1.0, 1.2, .08, '#d9bc3e', [[.25, .07], [.72, .07]], '#d9bc3e', .14, .08],
    O: [1.2, 1.6, .2, '#d8875c', [[.95, .13], [.25, .13]], '#d8875c'], W: [1.75, 3, .3, '#c57f5f', [[0, 1.7]], '#c98566'], Y: [1.36, 3, .3, '#c57f5f', [[0, 1.31]], '#c98566'], G: [1.6, 3, .12, '#27553f', [[1.5, .08], [0, .55]], '#27553f', .15], Gi: [1.7, 3, .1, '#3a332e', [[1.62, .06], [0, .55]], '#8d8b84', .14, .025], D: [1.85, 1.6, .1, '#241c16', [[0, 1.8]], '#34261c'], K: [2.6, 3, .12, '#2a2420', [[0, 2.6]], '#332a24'], B: [1.4, 2.6, .07, '#4c4a46', [[1.3, .015], [.9, .015], [.5, .015], [.15, .015]], '#6b6a66'], M: [1.8, 2.2, .07, '#e2e3df', [[1.72, .04], [1, .02], [.15, .04]], '#e2e3df', .2], H: [0, 0] };
  // (the map's fences only where no marked line runs beside them)
  const seen = (x, z) => THINGS.lines.some(l => l.p.some(q => Math.hypot(q[0] - x, q[1] - z) < 6));
  const mapped = PART.fences.flatMap(p => p.slice(1).flatMap((b, i) => { const a = p[i], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 8), at = k => [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]; return Array.from({ length: n }, (_, k) => ({ k: 'B', p: [at(k), at(k + 1)] })).filter(l => !l.p.some(q => seen(...q))); }));
  for (const l of [...THINGS.lines, ...mapped]) {
    const [h, step, t, pc, rails, rc, bars, bw] = F[l.k]; if (!h) continue;
    for (let i = 1; i < l.p.length; i++) { const a = l.p[i - 1], b = l.p[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .2 || L > 14) continue; const at = s => [a[0] + (b[0] - a[0]) * s / L, a[1] + (b[1] - a[1]) * s / L], g = s => height(...at(s));
      // cut where the line would cross a walk (a gate or an opening): the marks do not tell which
      if (l.k !== 'G') { let cut = false; for (let s = 0; s <= L; s += .4) if (walk(...at(s)) < .15) cut = true; if (cut) { if (L > 1.2) { const m = at(L / 2); l.p.splice(i, 0, m); i--; } continue; } }
      for (let s = 0; s <= L; s += Math.min(step, L)) { const [x, z] = at(s); G.push(post(x, g(s) - .05, g(s) + h, z, t, pc)); if (step > L) break; }
      for (let s = 0; s < L - .05; s += 1.5) { const e = Math.min(L, s + 1.5), y = Math.min(g(s), g(e)); for (const [ry, rh] of rails) G.push(beam(at(s), at(e), y + ry, rh, rh > .3 ? .22 : .045, rc)); }
      if (bars) for (let s = bars; s < L; s += bars) { const [x, z] = at(s); G.push(post(x, g(s) + .12, g(s) + h - .06, z, bw || .022, rc)); }
      for (let s = 0; s <= L; s += .45) addObstacle(...at(s), .18, 'wall'); }
  }
  const M = new T.Mesh(mergeGeometries(G), vc()); M.castShadow = M.receiveShadow = true; M.userData.cls = 'other'; standalone(M); scene.add(M);
  if (signs.length) boards(scene, signs);
}
// every board that was read, lettered on one sheet
export function boards(scene, signs) {
  const [c, g] = canvas(1024, Math.ceil(signs.length / 2) * 128), P = [], U = [], I = [];
  signs.forEach((q, k) => { const x = (k % 2) * 512, y = (k >> 1) * 128, W = 512, H = Math.min(128, W * q.h / q.w), w = H < 128 ? W : 128 * q.w / q.h;
    g.fillStyle = q.bg; g.fillRect(x, y, w, H); g.fillStyle = q.fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    q.lines.forEach((t, i) => { const size = H / q.lines.length * (i ? .5 : q.lines.length > 1 ? .9 : .74); g.font = `600 ${size}px Barlow Condensed`; g.fillText(t, x + w / 2, y + H * (i + .5) / q.lines.length, w * .94); });
    const e = P.length / 3; for (const p of q.at) P.push(...p); const a = x / c.width, b = (x + w) / c.width, t = 1 - y / c.height, d = 1 - (y + H) / c.height; U.push(a, d, b, d, b, t, a, t); I.push(e, e + 1, e + 2, e, e + 2, e + 3); });
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); geo.setIndex(I); geo.computeVertexNormals();
  const m = new T.Mesh(geo, new T.MeshStandardMaterial({ map: tex(c), roughness: .7, side: T.DoubleSide })); m.userData.cls = 'building'; standalone(m); scene.add(m);
}
// The Ujpest railway bridge and the stretch of bank that leads to it from where src/bank.js ends. Line: the map. Four piers and the trusses' look: photos (572,413; 663,221): bearings
// put piers 40, 132, 221 and 315 m out from the bank end; farther ones could not be sighted and are not built. Deck and truss heights are good to about 1.5 m.
function railBridge(scene) {
  const G = [], A = [575, 487], B = [1219, 753], L = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / L, uz = (B[1] - A[1]) / L, at = (s, v) => [A[0] + ux * s - uz * v, A[1] + uz * s + ux * v];
  const bar = (p, q, t, colour) => { const d = q.clone().sub(p); G.push(paint(new T.BoxGeometry(t, d.length(), t), colour).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize())).translate((p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2)); };
  const P = (s, v, y) => { const [x, z] = at(s, v); return new T.Vector3(x, y, z); }, END = 640, STEP = 10, GREEN = '#5d8470';
  for (const v of [-2.9, 2.9]) { bar(P(0, v, 6.1), P(END, v, 6.1), .7, GREEN); bar(P(STEP / 2, v, 14.6), P(END - STEP / 2, v, 14.6), .5, GREEN);
    for (let s = 0; s < END - 1; s += STEP) { bar(P(s, v, 6.1), P(s + STEP / 2, v, 14.6), .32, GREEN); bar(P(s + STEP / 2, v, 14.6), P(s + STEP, v, 6.1), .32, GREEN); } }
  bar(P(0, 0, 5.9), P(END, 0, 5.9), .5, '#3f5248'); for (const v of [-.76, .76]) bar(P(-8, v, 6.66), P(END, v, 6.66), .12, '#7c6f66');
  for (const s of [40, 132, 221, 315]) { const [x, z] = at(s, 0); G.push(paint(new T.BoxGeometry(3.4, 14, 10), '#a29d92').rotateY(Math.atan2(ux, uz) + Math.PI / 2 * 0).translate(x, -1.6, z)); }
  G.push(paint(new T.BoxGeometry(8, 10, 9), '#8d887c').rotateY(Math.atan2(ux, uz)).translate(at(-2, 0)[0], .8, at(-2, 0)[1]));
  const line = [[276, null], [306, 422], [397, 438], [447, 447], [495, 458], [520, 466], [553, 478], [575, 487]]; line[0][1] = (BANKS[2].nT(276)[0] + BANKS[2].sT(276)[0]) / 2;
  for (let i = 1; i < line.length; i++) { const a = line[i - 1], b = line[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, Q = (p, v, y) => [p[0] + nx * v, y ?? height(p[0] + nx * v, p[1] + nz * v) - .2, p[1] + nz * v];
    for (const [v0, v1, colour, y0, y1] of [[-11, -3.2, '#6d6a48', undefined, 6.5], [-3.2, 3.2, '#7b7469', 6.5, 6.5], [3.2, 11, '#6d6a48', 6.5, undefined]]) G.push(shape([Q(a, v0, y0), Q(b, v0, y0), Q(b, v1, y1), Q(a, v1, y1)], colour));
    for (const v of [-.76, .76]) bar(new T.Vector3(a[0] + nx * v, 6.66, a[1] + nz * v), new T.Vector3(b[0] + nx * v, 6.66, b[1] + nz * v), .12, '#7c6f66'); }
  const M = new T.Mesh(mergeGeometries(G.map(g => { g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g; })), vc()); M.castShadow = M.receiveShadow = true; M.userData.cls = 'building'; standalone(M); scene.add(M);
}
export function createPart(scene, noise) {
  river(scene, noise); ways(scene); stream(scene); hekk(scene); terraces(scene); lane(scene); houses(scene); things(scene); railBridge(scene);
}
