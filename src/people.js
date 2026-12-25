// The walkers: one low-poly body carrying every haircut, bag and garment; each instance shows its own and poses hips, knees, ankles, shoulders and elbows in the vertex shader.
// Invented passers-by only, nobody real. One draw call (and one in the shadow pass) for all of them.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from './geo.js';
import { uSeason } from './season.js';

// bones: 0 chest, 1/2 thigh and shin left, 3/4 right, 5/6 upper arm and forearm left, 7/8 right, 9/10 feet, 11 head, 12 carried bag, 13 hips, 14 skirt and coat hem (hang from the hips, pushed by the thighs)
const [SKIN, TOP, SLEEVE, THIGH, SHIN, HIPS, SHOE, HAIR, BAG, HAT, EYE, LIP] = Array.from({ length: 12 }, (_, i) => i);
const [SHORT, LONG, TAIL, BUN, CAP, SKIRT, PACK, SATCHEL, SHOPPER, COAT, BEANIE, SCARF, SHORTS] = Array.from({ length: 13 }, (_, i) => i + 1); // optional pieces; wear bit = 1 << (id - 1)

const finish = (g, bone, slot, opt) => { g.deleteAttribute('uv'); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([bone, slot, opt], i * 3); g.setAttribute('tag', new T.BufferAttribute(a, 3)); return g; };
const grid = (cols, rows, at) => { const P = [], I = [], W = cols + 1; for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) P.push(...at(i % cols / cols * Math.PI * 2, j)); for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = j * W + i; I.push(a, a + 1, a + W, a + 1, a + W + 1, a + W); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
  const N = g.attributes.normal; for (let j = 0; j <= rows; j++) { const a = j * W, b = a + cols, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; for (const k of [a, b]) N.setXYZ(k, x / l, y / l, z / l); } return g; }; // no crease along the seam
// a tube through rings [y, rx, rz, z?] from the bottom up; a ring of radius 0 closes an end
const loft = (rings, bone, slot, { x = 0, opt = 0, n = 7 } = {}) => finish(grid(n, rings.length - 1, (a, j) => { const [y, rx, rz, z = 0] = rings[j]; return [x + Math.sin(a) * rx, y, z + Math.cos(a) * rz]; }), bone, slot, opt);
const slab = (w, h, d, x, y, z, bone, slot, opt = 0, rx = 0) => finish(new T.BoxGeometry(w, h, d).rotateX(rx).translate(x, y, z), bone, slot, opt);

// the skull as [y, rx, rz, z]; hair, hats and hoods lie on it
const SKULL = [[1.515, 0, 0, .028], [1.525, .034, .046, .026], [1.555, .062, .074, .012], [1.60, .078, .092, .002], [1.655, .082, .096, 0], [1.705, .076, .09, -.005], [1.74, .055, .066, -.007], [1.757, 0, 0, -.008]];
const skull = y => { if (y >= 1.757) return [0, 0, -.008]; let i = 1; while (i < SKULL.length - 1 && SKULL[i][0] < y) i++; const a = SKULL[i - 1], b = SKULL[i], t = Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0]))); return [1, 2, 3].map(k => a[k] + (b[k] - a[k]) * t); };
// a shell over the skull from a hairline (given by how far round from the face) to the crown
const shell = (line, thick, opt, slot, hang = 0) => finish(grid(12, 4, (a, j) => { const front = (Math.cos(a) + 1) / 2, lo = line(front), y = [lo, (lo + 1.705) / 2, 1.705, 1.74, 1.757 + thick][j]; // rings at the skull's own, or scalp shows through
  const [rx, rz, z] = skull(Math.max(1.63, y)), k = j === 4 ? 0 : 1, fall = Math.max(0, 1.62 - y) * hang; return [Math.sin(a) * (rx + thick + fall * .3) * k, y, z + Math.cos(a) * (rz + thick) * k - fall * .12]; }), 11, slot, opt);

function body() {
  const G = [], add = (...g) => G.push(...g);
  // chest, neck, hips
  add(loft([[.965, 0, 0], [.975, .132, .096], [1.08, .128, .09], [1.22, .148, .108, .006], [1.33, .172, .112, .004], [1.42, .194, .088, -.006], [1.462, .145, .07, -.008], [1.495, .06, .05, -.006], [1.5, 0, 0]], 0, TOP, { n: 10 }));
  add(loft([[1.47, .05, .05], [1.56, .044, .046, .008]], 11, SKIN));
  add(loft([[.83, 0, 0], [.86, .085, .07], [.91, .145, .1, -.008], [.99, .13, .092], [1.0, 0, 0]], 13, HIPS, { n: 10 }));
  // head and face
  add(loft(SKULL, 11, SKIN, { n: 12 }));
  add(finish(new T.ConeGeometry(.016, .045, 5).rotateX(.35).translate(0, 1.615, .098), 11, SKIN, 0));
  for (const s of [-1, 1]) add(slab(.02, .009, .006, s * .03, 1.643, .092, 11, EYE), slab(.03, .006, .006, s * .031, 1.66, .091, 11, HAIR), loft([[1.595, 0, 0], [1.605, .012, .015], [1.64, .013, .019], [1.652, 0, 0]], 11, SKIN, { x: s * .082, n: 4 }));
  add(slab(.032, .008, .006, 0, 1.573, .086, 11, LIP));
  // haircuts and hats
  add(shell(f => f > .8 ? 1.705 : f > .45 ? 1.66 : 1.575, .008, SHORT, HAIR));
  add(shell(f => f > .8 ? 1.70 : f > .55 ? 1.60 : 1.44, .016, LONG, HAIR, 1));
  add(loft([[1.38, 0, 0, -.13], [1.43, .022, .02, -.135], [1.55, .038, .034, -.14], [1.66, .03, .03, -.11], [1.69, 0, 0, -.09]], 11, HAIR, { opt: TAIL, n: 8 }));
  add(loft([[1.63, 0, 0, -.105], [1.65, .042, .034, -.11], [1.70, .045, .038, -.108], [1.725, 0, 0, -.1]], 11, HAIR, { opt: BUN }));
  add(shell(f => f > .5 ? 1.692 : 1.65, .014, CAP, HAT), slab(.11, .01, .075, 0, 1.697, .115, 11, HAT, CAP, .08));
  add(shell(f => f > .7 ? 1.684 : f > .4 ? 1.63 : 1.59, .022, BEANIE, HAT));
  add(loft([[1.455, .07, .068], [1.475, .083, .082, .004], [1.525, .068, .07, .004], [1.535, .048, .048]], 0, HAT, { opt: SCARF, n: 10 }), slab(.055, .2, .022, .035, 1.37, .112, 0, HAT, SCARF, -.08));
  // arms and hands
  for (const [s, up, low] of [[-1, 5, 6], [1, 7, 8]]) {
    add(loft([[1.10, 0, 0], [1.13, .037, .038], [1.28, .043, .046], [1.37, .047, .054], [1.415, .034, .046], [1.44, 0, 0]], up, TOP, { x: s * .199 }));
    add(loft([[.865, 0, 0], [.872, .027, .027], [.98, .032, .033], [1.09, .039, .04], [1.14, .035, .036], [1.165, 0, 0]], low, SLEEVE, { x: s * .208 }));
    add(loft([[.765, 0, 0], [.785, .013, .022, .006], [.83, .019, .037, .006], [.875, .022, .024], [.885, 0, 0]], low, SKIN, { x: s * .21, n: 6 }), slab(.014, .045, .016, s * .195, .835, .036, low, SKIN, 0, -.3));
  }
  // legs and shoes
  for (const [s, th, sh, ft] of [[-1, 1, 2, 9], [1, 3, 4, 10]]) {
    add(loft([[.465, 0, 0], [.49, .048, .05], [.60, .056, .058], [.76, .072, .074], [.90, .076, .08], [.96, 0, 0]], th, THIGH, { x: s * .082 }));
    add(loft([[.07, 0, 0], [.085, .037, .04], [.17, .037, .04], [.36, .054, .058, -.012], [.48, .048, .05], [.52, .042, .046], [.54, 0, 0]], sh, SHIN, { x: s * .085 }));
    add(loft([[0, 0, 0, .04], [.004, .05, .122, .045], [.04, .052, .125, .045], [.065, .046, .095, .025], [.095, .041, .056, -.008], [.115, 0, 0]], ft, SHOE, { x: s * .086, n: 8 }));
  }
  // skirt, long coat, bags
  add(loft([[.56, 0, 0], [.565, .19, .156], [.74, .187, .144], [.90, .178, .128], [1.0, .142, .102]], 14, HIPS, { opt: SKIRT, n: 10 }));
  add(loft([[.66, 0, 0], [.665, .198, .156], [.82, .194, .145], [.93, .184, .134], [1.02, .15, .11], [1.08, .133, .097]], 14, TOP, { opt: COAT, n: 10 }));
  add(loft([[1.07, 0, 0, -.15], [1.085, .1, .055, -.155], [1.2, .125, .075, -.168], [1.36, .11, .062, -.155], [1.41, 0, 0, -.135]], 0, BAG, { opt: PACK, n: 10 }));
  for (const s of [-1, 1]) add(slab(.026, .29, .012, s * .095, 1.31, .108, 0, BAG, PACK, -.04), slab(.032, .014, .2, s * .095, 1.462, .005, 0, BAG, PACK));
  add(loft([[.86, 0, 0, -.06], [.875, .04, .1, -.06], [1.02, .045, .11, -.06], [1.07, .03, .095, -.06], [1.08, 0, 0, -.06]], 0, BAG, { x: .235, opt: SATCHEL, n: 10 }));
  add(slab(.012, .4, .028, .225, 1.26, -.075, 0, BAG, SATCHEL, -.05), slab(.09, .012, .03, .175, 1.465, -.03, 0, BAG, SATCHEL, .1));
  add(loft([[.43, 0, 0], [.44, .062, .12], [.60, .058, .135], [.69, .03, .12], [.695, 0, 0]], 12, BAG, { x: -.245, opt: SHOPPER, n: 10 }));
  for (const z of [-.055, .055]) add(slab(.008, .16, .01, -.228, .745, z * .55, 12, BAG, SHOPPER, z > 0 ? -.3 : .3));
  return mergeGeometries(G);
}

const HEAD = `attribute vec3 tag; attribute vec4 gait, ca, cb; attribute float wear; uniform float uSeason; varying vec3 vC;
float has(float id){ return step(.5, mod(floor(wear/exp2(id-1.)), 2.)); }
vec3 unpack(float c){ return vec3(floor(c/65536.), mod(floor(c/256.), 256.), mod(c, 256.))/255.; }
// turn about a sideways axis through (y, z) = piv; w is 1 for points and 0 for directions. A positive angle carries what hangs below the pivot backwards.
vec3 turn(vec3 p, vec2 piv, float k, float w){ vec2 q=p.yz-piv*w; float c=cos(k), s=sin(k); p.yz=piv*w+vec2(q.x*c-q.y*s, q.x*s+q.y*c); return p; }
void legAngles(float ph, out float hip, out float knee){ float c=max(0., cos(ph)); hip=gait.y*.4*sin(ph); knee=.03+gait.y*(.05+.95*c*c); }
vec3 pose(vec3 p, float w){
  float b=tag.x, side=(b==3.||b==4.||b==7.||b==8.||b==10.)?1.:0., ph=gait.x+side*3.14159265;
  if(b==12.) ph=gait.x;
  float hip, knee; legAngles(ph, hip, knee);
  if((b>=1.&&b<=4.)||b==9.||b==10.){
    if(b>=9.) p=turn(p, vec2(.09, 0.), (hip-knee)*.75, w);
    if(b==2.||b==4.||b>=9.) p=turn(p, vec2(.5, 0.), knee, w);
    p=turn(p, vec2(.92, 0.), -hip, w);
  }
  float loaded = max(has(9.)*(1.-side), has(8.)*side), swing=-gait.y*.34*sin(ph)*(1.-.7*loaded), bend=.16+gait.y*.3*max(0., -sin(ph))*(1.-loaded);
  if(b>=5.&&b<=8.){ if(b==6.||b==8.) p=turn(p, vec2(1.13, 0.), -bend, w); p=turn(p, vec2(1.40, 0.), -swing, w); }
  if(b==14.){ // the cloth goes where the thigh under it goes, the more the lower
    float hl, kl, hr, kr; legAngles(gait.x, hl, kl); legAngles(gait.x+3.14159265, hr, kr);
    float low=clamp((.99-position.y)/.16, 0., 1.), r=smoothstep(-.045, .045, position.x);
    p=mix(p, mix(turn(p, vec2(.92, 0.), -hl, w), turn(p, vec2(.92, 0.), -hr, w), r), low); }
  if(b==12.){ vec3 h=turn(turn(vec3(-.213, .83, 0.), vec2(1.13, 0.), -bend, 1.), vec2(1.40, 0.), -swing, 1.); p+=(h-vec3(-.213, .83, 0.))*w; }
  if(b==11.){ p=(p-vec3(0., 1.5, 0.)*w)*(w>0.?gait.w:1.)+vec3(0., 1.5, 0.)*w; p=turn(p, vec2(1.5, -.01), -gait.z*.75, w); }
  if(b==0.||(b>=5.&&b<=8.)||b==11.||b==12.) p=turn(p, vec2(.98, 0.), gait.z, w);
  // the standing leg carries the hips: sink by what the straighter leg falls short of its full length
  float h1, k1, h2, k2; legAngles(gait.x, h1, k1); legAngles(gait.x+3.14159265, h2, k2);
  p.y+=(max(.42*cos(h1)+.41*cos(h1-k1), .42*cos(h2)+.41*cos(h2-k2))-.83)*w;
  return p;
}
bool worn(){ float o=tag.z, winter=step(2.5, uSeason);
  if(o<.5) return true; if(has(o)<.5) return false;
  if(o==11.||o==12.) return winter>.5;
  if(o==10.) return uSeason>1.5;
  if(o==5.||o==4.) return winter<.5||has(11.)<.5;
  return true; }
vec3 garment(){ float s=tag.y, summer=step(abs(uSeason-1.), .5); vec3 skin=unpack(cb.x), coat=unpack(summer>.5?ca.x:ca.y), leg=unpack(ca.z), tights=vec3(.13, .12, .13);
  if(s==0.) return skin; if(s==1.) return coat; if(s==2.) return summer>.5?skin:coat;
  if(s==3.) return has(6.)>.5?(summer>.5?skin:tights):leg;
  if(s==4.) return has(6.)>.5?(summer>.5?skin:tights):(summer*has(13.)>.5?skin:leg);
  if(s==5.) return leg; if(s==6.) return unpack(cb.y); if(s==7.) return unpack(ca.w); if(s==8.) return unpack(cb.z); if(s==9.) return unpack(cb.w);
  if(s==10.) return vec3(.11, .09, .08); return skin*vec3(.82, .6, .6); }
`;

const PALETTE = {
  shirt: ['#e4e2dc', '#9ea2a5', '#2f3d57', '#262729', '#8f4038', '#6d7256', '#c4b496', '#86a0b8', '#b88a8c', '#3f6260', '#f0efea', '#55585e'],
  coat: ['#26303f', '#1f2023', '#4a4c50', '#4f5540', '#5b4636', '#a2906f', '#5e2c31', '#46607c', '#2f4a42', '#6e7378', '#7a3b34', '#b0a795'],
  leg: ['#2f4668', '#41618a', '#26282d', '#54565a', '#8a7d62', '#4b3b30', '#1d2433', '#7589a3'],
  hair: ['#1c1715', '#2e2019', '#4a2f1d', '#6b4626', '#9a7640', '#7c3d20', '#3a2a22'], grey: ['#8d8a86', '#b4b1ac', '#d3d0ca', '#6f6a66'],
  skin: ['#e3b292', '#d9a583', '#ca9170', '#e8bda0', '#b07c5c'],
  shoe: ['#1e1c1b', '#34261c', '#d8d5cd', '#55585c', '#6b4b33', '#232a3a'],
  bag: ['#232325', '#5a3d28', '#2c3a55', '#4d5a3c', '#8a342e', '#a8875c'], shopper: ['#e8e6df', '#3f7a52', '#d9b23c', '#b5453a', '#3b5f8c', '#b79a72'],
  hat: ['#2a2b2e', '#66686d', '#2c3a55', '#6a2a30', '#b08a34', '#4d5a3c', '#cfc8b8'],
};

// who one walker is: build, age, clothes. Thrown with its own dice so that the routes stay as they were.
export function walker(q) {
  const pick = a => a[(q() * a.length) | 0], hex = c => parseInt(c.slice(1), 16), v = q(), age = v < .12 ? 'child' : v < .32 ? 'old' : 'adult', woman = q() < .5, bits = [];
  const on = (id, p = 1) => q() < p && bits.push(id), h = q();
  if (age === 'child') { if (woman) { on(SHORT); on(h < .5 ? TAIL : CAP, .8); } else { on(SHORT); on(CAP, .35); } }
  else if (woman) { if (age === 'old') { on(SHORT); on(BUN, .4); } else if (h < .34) on(LONG); else { on(SHORT); if (h < .56) on(TAIL); else if (h < .7) on(BUN); } }
  else if (h > (age === 'old' ? .4 : .14)) { on(SHORT); on(CAP, age === 'old' ? .65 : .18); } else on(CAP, age === 'old' ? .5 : .2);
  if (woman && age !== 'child') on(SKIRT, age === 'old' ? .65 : .3);
  const b = q();
  if (age === 'child') on(PACK, .6); else if (age === 'old') on(SHOPPER, .6); else if (woman) { if (b < .45) on(SATCHEL); else if (b < .65) on(SHOPPER); else if (b < .75) on(PACK); } else { if (b < .28) on(PACK); else if (b < .4) on(SHOPPER); }
  if (!bits.includes(SKIRT)) on(SHORTS, age === 'old' ? .1 : age === 'child' ? .6 : woman ? .25 : .4);
  on(BEANIE, .72); on(SCARF, .6); on(COAT, age === 'child' ? .2 : woman ? .6 : .35);
  return {
    age, woman,
    height: age === 'child' ? .68 + q() * .08 : age === 'old' ? .95 : woman ? .96 : 1.025,
    width: age === 'child' ? 1.02 : (woman ? .9 : .97) + q() * q() * (age === 'old' ? .28 : .24),
    head: age === 'child' ? 1.22 : 1, stoop: age === 'old' ? .14 + q() * .16 : q() * .035, pace: age === 'old' ? .68 : 1,
    wear: bits.reduce((m, id) => m | 1 << id - 1, 0),
    a: [PALETTE.shirt, PALETTE.coat, PALETTE.leg, age === 'old' ? PALETTE.grey : PALETTE.hair].map(p => hex(pick(p))),
    b: [PALETTE.skin, PALETTE.shoe, bits.includes(SHOPPER) ? PALETTE.shopper : PALETTE.bag, PALETTE.hat].map(p => hex(pick(p))),
  };
}

// an InstancedMesh for the given walkers; mesh.userData.gait holds (step phase, swing, stoop, head size) per walker
export function createPeople(list) {
  const g = body(), n = list.length, inst = (name, size, f) => { const a = new T.InstancedBufferAttribute(new Float32Array(n * size), size); list.forEach((w, i) => a.array.set(f(w, i), i * size)); g.setAttribute(name, a); return a; };
  const q = rng(5), gait = inst('gait', 4, w => [q() * 6.28, 1, w.stoop, w.head]); gait.setUsage(T.DynamicDrawUsage);
  inst('wear', 1, w => [w.wear]); inst('ca', 4, w => w.a); inst('cb', 4, w => w.b);
  const patch = s => { s.uniforms.uSeason = uSeason; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + HEAD)
    .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal=pose(objectNormal, 0.);')
    .replace('#include <begin_vertex>', 'vec3 puffed=position+normal*.014*step(2.5, uSeason)*(tag.y==1.||tag.y==2.?1.:0.); vec3 transformed=worn()?pose(puffed, 1.):vec3(0.); vC=pow(garment(), vec3(2.2));'); };
  const mat = new T.MeshStandardMaterial({ roughness: .86 }); mat.defines = { ...mat.defines, NO_SNOW: '' };
  mat.onBeforeCompile = s => { patch(s); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vC;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb=vC;'); };
  const im = new T.InstancedMesh(g, mat, n); im.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }); im.customDepthMaterial.onBeforeCompile = patch; // the shadows walk too, and cast no hidden hat
  im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; im.userData.gait = gait;
  return im;
}
