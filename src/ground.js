import { height } from './terrain.js';
// One plane; the shader decides asphalt, paving, dirt or grass from the distance fields.
import { trackMap, trackArea } from './track.js';
import * as T from 'three';
import { photo } from './photos.js';
import { uLitter } from './season.js';
import TREES from './trees.json';
import { HILLS, MOUNDS, shoreX } from './terrain.js';
import PART from './part.json';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { A, B, N, NX, SIZE, SIZE_X, OX, OZ, map, pts, road, path, parking, DRIVE, rng, mobile, polySD } from './geo.js'; import { all } from './streets/index.js';
const field = d => { const t = new T.DataTexture(d, NX, N); t.magFilter = T.LinearFilter; t.minFilter = T.LinearFilter; t.needsUpdate = true; return t; };
export const uFields = { fA: { value: null }, fB: { value: null } };
export const GLSL_FIELDS = `uniform sampler2D fA,fB; vec4 fld(sampler2D t,vec2 w){vec2 u=(w-vec2(${OX}.,${OZ}.))/vec2(${SIZE_X}.,${SIZE}.); if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return vec4(4.); return (texture2D(t,u)*2.-1.)*4.;}`;
// How deep in tree shade every spot is: under the crowns the estate has bare, leaf-strewn earth instead of lawn
let shadeT; function shadeMap() {
  if (shadeT) return shadeT;
  const c = document.createElement('canvas'); c.width = 1440; c.height = 1210; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 1440, 1210); g.globalCompositeOperation = 'lighter';
  for (const [x, z, h, r] of TREES) { const R = h < 0 ? 1.5 : r * 1.35 + 1.4, q = g.createRadialGradient(x + 560, z + 780, 0, x + 560, z + 780, R); q.addColorStop(0, h < 0 ? '#500' : '#900'); q.addColorStop(1, '#000'); g.fillStyle = q; g.fillRect(x + 560 - R, z + 780 - R, 2 * R, 2 * R); }
  g.fillStyle = '#0f0'; for (const a of map.areas) if (a.grid) { g.beginPath(); for (let i = 0; i < a.p.length; i += 2) g.lineTo(a.p[i] + 560, a.p[i + 1] + 780); g.fill(); if (a.gut) { g.closePath(); g.strokeStyle = '#0f0'; g.lineWidth = 1.6; g.stroke(); } } // green: grass pavers
  for (const a of map.areas) if (a.strips) { g.fillStyle = a.strips === 1 ? '#008' : '#00f'; g.beginPath(); for (let i = 0; i < a.p.length; i += 2) g.lineTo(a.p[i] + 560, a.p[i + 1] + 780); g.fill(); } // blue: concrete wheel tracks, half for walls facing east or west
  g.globalCompositeOperation = 'multiply'; g.fillStyle = '#ff0'; for (const a of map.areas) if (a.walk) { g.beginPath(); for (let i = 0; i < a.p.length; i += 2) g.lineTo(a.p[i] + 560, a.p[i + 1] + 780); g.fill(); }
  const t = new T.CanvasTexture(c); t.flipY = false; t.colorSpace = T.NoColorSpace; return shadeT = t;
}
export const uSea = { value: new T.Vector4(1, 1, 1, 0) };   // tint of the grass, fallen leaves
export const LEAVES = `// fallen leaves: one lozenge to a cell of 11 cm, the share of filled cells follows the crown above; far off, their average colour
vec3 leafC(float h, float bank){ if(bank>.5) return h<.4?vec3(.2,.105,.035):h<.75?vec3(.29,.155,.042):h<.9?vec3(.13,.07,.028):vec3(.38,.23,.06); return h<.35?vec3(.55,.33,.03):h<.65?vec3(.45,.16,.015):h<.82?vec3(.3,.05,.015):vec3(.22,.13,.035); }
vec4 leaves(vec2 p, float dens, float far){ float best=0.; vec3 c=vec3(0.);
 for(int k=0;k<2;k++){ vec2 q=(k==0?p:vec2(p.x*.8-p.y*.6,p.x*.6+p.y*.8)+3.7)/.11, i=floor(q); float h=fract(sin(dot(i,vec2(12.9898,78.233)))*43758.5453), g=fract(h*57.31); if(g>dens) continue; vec2 f=fract(q)-.5-(vec2(fract(h*13.7),fract(h*91.3))-.5)*.3; float a=h*6.283; f=mat2(cos(a),-sin(a),sin(a),cos(a))*f; float lob=length(f)*2.0/(.56+.44*abs(cos(2.5*atan(f.y,f.x)+.4))), m=1.-smoothstep(.85,1.1,p.x>512.?lob:length(f*vec2(2.2,3.4))); if(m>best){ best=m; c=leafC(fract(h*7.77), step(512.,p.x))*(.75+.5*g); } }
 return mix(vec4(c,best),vec4(p.x>512.?vec3(.2,.11,.035):vec3(.38,.19,.025),dens*.55),far); }`;
// The height of the ground as it is drawn: the flat triangle of the mesh under (x, z). Between the vertices, metres apart, it can lie
// well above or below height(), which buries or floats anything that has to sit exactly on the snow (the sled).
let gridX, gridZ;
// On the Danube bank the columns of the mesh lean with the water line, so that the foot and the top of the bank stay along mesh lines: column r stands at x = r + lean(r) * (shoreX(z) - 735).
const LEAN = [[505, 0], [650, 1], [760, 1], [1000, 0]], lean = r => { if (r <= 505 || r >= 1000) return 0; let i = 1; while (r > LEAN[i][0]) i++; const [a, b] = [LEAN[i - 1], LEAN[i]]; return a[1] + (b[1] - a[1]) * (r - a[0]) / (b[0] - a[0]); };
const unlean = (x, sh) => { if (x <= 505 || x >= 1000) return x; let i = 1; while (i < 3 && x > LEAN[i][0] + LEAN[i][1] * sh) i++; const [a, b] = [LEAN[i - 1], LEAN[i]], A = a[0] + a[1] * sh, B = b[0] + b[1] * sh; return a[0] + (b[0] - a[0]) * (x - A) / (B - A); };
const cell = (L, v) => { let a = 0, b = L.length - 1; while (b - a > 1) { const m = a + b >> 1; if (L[m] > v) b = m; else a = m; } return a; };
export function drawn(x, z) {
  const j = cell(gridZ, z), z0 = gridZ[j], z1 = gridZ[j + 1], v = (z - z0) / (z1 - z0), s0 = shoreX(z0) - 735, s1 = shoreX(z1) - 735, r = unlean(x, s0 + (s1 - s0) * v), i = cell(gridX, r), x0 = gridX[i], x1 = gridX[i + 1], u = (r - x0) / (x1 - x0);
  const h = (q, zz, sh) => height(q + lean(q) * sh, zz), a = h(x0, z0, s0), c = h(x1, z1, s1);
  if (v >= u) { const b = h(x0, z1, s1); return a + (b - a) * v + (c - b) * u; } const b = h(x1, z0, s0); return a + (b - a) * u + (c - b) * v;
}
export function createGround(scene, noise) {
  uFields.fA.value = field(A); uFields.fB.value = field(B);
  const mat = new T.MeshStandardMaterial({ roughness: 1, metalness: 0 }); mat.defines = { ...mat.defines, NO_SNOW: '' };   // its own snow, by surface
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, uFields, { tL: uLitter, tK: { value: trackMap() }, kA: { value: trackArea }, uSea, nz: { value: noise }, tG: { value: photo.grass }, tGn: { value: photo.grass_n }, tS: { value: photo.ground }, tA: { value: photo.asphalt }, tAn: { value: photo.asphalt_n }, tP: { value: photo.paving }, tC: { value: shadeMap() } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 wp;').replace('#include <beginnormal_vertex>', 'vec2 gp=(modelMatrix*vec4(position,1.)).xz; float g0=terrainH(gp); vec3 objectNormal=normalize(vec3(g0-terrainH(gp+vec2(1.,0.)),1.,g0-terrainH(gp+vec2(0.,1.))));').replace('#include <begin_vertex>', '#include <begin_vertex>\nwp=(modelMatrix*vec4(position,1.)).xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 wp; uniform vec4 uSea, kA; uniform sampler2D tK,tL; ${LEAVES}\nuniform sampler2D nz,tG,tGn,tS,tA,tAn,tP,tC; float gR; float gB; float gK; vec2 rot(vec2 p){return vec2(p.x*.8-p.y*.6,p.x*.6+p.y*.8);} ${GLSL_FIELDS}`)
      .replace('#include <map_fragment>', `
vec4 a=fld(fA,wp), b=fld(fB,wp); vec4 n1=texture2D(nz,wp*.55), n2=texture2D(nz,wp*.071), n3=texture2D(nz,wp*.0113);
float aa=max(fwidth(wp.x),fwidth(wp.y))*.7+.012; float far=smoothstep(30.,140.,vViewPosition.z);
#define IN(d) (1.-smoothstep(-aa,aa,d))
// grass, worn near paths, with drifts of poplar fluff
float wear=smoothstep(.9,.0,min(a.y,min(a.x,a.z)))*.55+smoothstep(.62,.8,n2.b)*.5;
vec3 g1=texture2D(tG,wp/1.9).rgb, g2=texture2D(tG,rot(wp)/5.3).rgb; vec3 grass=mix(g1,g2,clamp(.25+.5*far+(n2.g-.5),0.,1.)); grass*=mix(vec3(.62,.7,.62),vec3(1.12,1.02,.9),n2.g*.6+n3.b*.5); grass=mix(grass,grass*vec3(1.75,1.25,.95),smoothstep(.3,.68,n3.b*.6+n2.g*.4)*.75);
grass*=uSea.rgb;
vec3 soil=texture2D(tS,wp/2.4).rgb*vec3(.72,.62,.75); vec3 col=mix(grass,soil,clamp(wear*(.25+n1.g*1.1),0.,.9));
vec2 cu0=(wp-vec2(-560.,-780.))/vec2(1440.,1210.); float cn=cu0.x<0.||cu0.y<0.||cu0.x>1.||cu0.y>1.?0.:texture2D(tC,cu0).r;
float bare=smoothstep(.04,.34,cn*1.35+(n2.g-.5)*.4+(n1.r-.5)*.25)*step(.02,cn); vec3 litter=mix(soil*vec3(1.1,1.02,.9),vec3(.44,.29,.13),smoothstep(.46,.62,texture2D(nz,wp*1.7).g*.75+texture2D(nz,rot(wp)*.61).r*.25)*(.45+.55*n2.b)); col=mix(col,litter,bare*.92);
float wd=IN(b.w); col=mix(col,mix(vec3(.10,.085,.045),vec3(.06,.085,.025),n2.g)*(.6+.8*n1.r),wd*.7);
float fl=smoothstep(.6,.8,n2.g*.55+n3.b*.6)*(.35+.65*n1.r)*step(uSea.w,.05)*(1.-uSnow.x); col=mix(col,vec3(.62,.6,.54),fl*.32*(1.-wd));
gR=1.; gB=1.;
// dirt tracks, playgrounds, pitches
vec3 ph=texture2D(tA,rot(wp)/1.7).rgb/.198; vec3 dirtc=vec3(.27,.215,.145)*mix(vec3(1.),ph,.6)*(.8+.4*n2.g); float dk=IN(a.z+(n1.g-.5)*.7); vec2 qx=dFdx(wp),qy=dFdy(wp); float ax_=dFdx(a.z),ay_=dFdy(a.z); vec2 gw=vec2(ax_*qy.y-ay_*qx.y,ay_*qx.x-ax_*qy.x)*sign(qx.x*qy.y-qx.y*qy.x); float side=(dot(gw,vec2(.75,.66))>0.?1.:-1.)*(1.4+a.z);
if(wp.x>-263.&&wp.x<-192.&&wp.y>-95.&&wp.y<-17.){ float tw=IN(a.z); float cu=sin(wp.x*.11+wp.y*.17)*.75; vec3 tr=mix(vec3(.055,.065,.08),vec3(.33,.235,.13),smoothstep(-.05,.05,side+cu))*mix(vec3(1.),ph,.5); tr=mix(vec3(.4,.39,.36),tr,smoothstep(0.,-.1,a.z)); col=mix(col,tr,tw); } else // the two-tone rubber running path
col=mix(col,dirtc,dk*.9);
vec3 rub=mix(vec3(.4,.32,.21),vec3(.25,.2,.12),smoothstep(.35,.75,n3.g*.6+n2.g*.4))*mix(vec3(1.),ph,.7); col=mix(col,rub,IN(b.z)*.92);
vec3 pt=vec3(.17,.175,.17)*ph; pt=mix(pt,vec3(.62),smoothstep(.09,.05,abs(b.y+.6))*.6); col=mix(col,pt,IN(b.y));
// paving: poured asphalt walks and concrete slabs. Square stones: light warm grey, measured sunlit on photos of the clock square (183,171,160); the texture alone came out lilac
float beh=max(step(abs(wp.x+398.+.26*(wp.y-8.)),8.),step(abs(wp.x+440.),62.)*step(abs(wp.y+30.),48.)); beh=max(beh,step(distance(wp,vec2(-400.2,-82.2)),11.)); float fc=step(abs(wp.x-3.5),19.6)*step(abs(wp.y+171.2),24.8); beh=max(beh,fc); vec2 bq=vec2(wp.x*.966+wp.y*.259,wp.y*.966-wp.x*.259)/1.6;
vec3 pav=mix(vec3(.235,.21,.18)*mix(texture2D(tA,wp/2.1).rgb/.198,vec3(1.),far*.5)*(.85+.3*n3.b),texture2D(tP,bq).rgb*(.8+.35*n2.g)*vec3(1.17,1.17,.98),beh); pav=mix(pav,pav*vec3(.6,.55,.45),smoothstep(.55,.8,n2.g*.6+n1.g*.4)*.5);
{ /* Római sétány: small grey interlocking blocks, 22 x 11 cm with zigzag long sides laid along the walk (360-degree photos seen from above); the square keeps its own stones */ float prom=step(abs(wp.x+398.+.26*(wp.y-8.)),8.)*(1.-step(wp.x,-401.)*step(-80.,wp.y)*step(wp.y,20.)); vec2 q=vec2(wp.x+.26*(wp.y-8.),wp.y-.26*wp.x)*.968; float x=q.x/.115+abs(fract(q.y/.11)-.5)*.34, y=q.y/.22+.5*mod(floor(x),2.); vec2 e=vec2((.5-abs(fract(x)-.5))*.115,(.5-abs(fract(y)-.5))*.22); float j=max(1.-smoothstep(.003,.003+aa,e.x),1.-smoothstep(.003,.003+aa,e.y))*(1.-far)*clamp(1.6-aa*40.,.25,1.);
vec3 bk=vec3(.285,.255,.218)*mix(vec3(1.),texture2D(tA,wp/2.1).rgb/.198,.45)*(.9+.2*fract(sin(dot(floor(vec2(x,y)),vec2(12.9,78.2)))*437.5))*(.88+.24*n2.g); pav=mix(pav,bk*(1.-.45*j),prom); }
float pk=IN(a.y); { float gp=smoothstep(.35,.6,texture2D(tC,cu0).g); vec2 q=vec2(wp.x*.992+wp.y*.124,wp.y*.992-wp.x*.124)/.37; /* 37 cm slabs with three slots of 23 x 6 cm and one across between two slabs, measured on a photo laid flat (Vízimolnár köz, 204,130) */ vec2 f=abs(fract(q)-.5); float hole=max((1.-smoothstep(.2,.29,abs(fract(q.x*3.)-.5)))*(1.-smoothstep(.27,.34,f.y)),(1.-smoothstep(.22,.3,f.x))*smoothstep(.42,.46,f.y))*(1.-far*.35); hole=mix(hole,.33,smoothstep(.25,1.,length(fwidth(q))*1.6)); pav=mix(pav,mix(vec3(.345,.33,.305)*ph*(.94+.12*fract(sin(dot(floor(q),vec2(12.9,78.2)))*437.5)),mix(soil*.75,grass*.8,n2.b*.8),hole),gp); } col=mix(col,vec3(.36,.35,.33)*ph,IN(a.y-.12)); col=mix(col,pav,pk); gR=mix(gR,.88,pk);
// asphalt with patches, cracks and fluff blown to the kerb
float rd=min(a.x,b.x), rk=IN(rd)*(1.-fc*pk); vec3 a1=texture2D(tA,wp/2.6).rgb, a2=texture2D(tA,rot(wp)/7.1).rgb; vec3 as=mix(a1,a2,.35+.3*far)*mix(.62,.98,n3.b*.6+n2.g*.4)*vec3(1.13,1.02,.87); float patchk=smoothstep(.615,.625,texture2D(nz,wp*.021+.37).b); /* the round dark patches were invented: real repairs are listed per street */
float crack=1.-texture2D(nz,wp*.083).a; as*=1.-crack*.26*(1.-far); as*=1.-.18*smoothstep(.35,.1,abs(abs(a.x+1.9)-.7))*n2.g;
float gut=smoothstep(-.75,-.05,rd)*smoothstep(.38,.62,n2.g*.6+n1.g*.45); as=mix(as,vec3(.6,.58,.52),gut*.3); as=mix(as,vec3(.09,.08,.065),smoothstep(-.35,0.,rd)*.35);
{ float sb=texture2D(tC,cu0).b, on=smoothstep(.2,.35,sb)*IN(b.x)*smoothstep(-.1,.1,a.x); if(on>0.){ vec2 q=vec2(wp.x*.992+wp.y*.124,wp.y*.992-wp.x*.124); if(sb>.75) q=q.yx; float t=abs(fract(q.y/1.3)-.5)*1.3; vec2 h=abs(fract(vec2(q.x/.4,q.y/.2))-.5); float hole=(1.-smoothstep(.3,.4,h.x))*(1.-smoothstep(.2,.32,h.y))*(1.-far*.6), jt=smoothstep(.485,.497,abs(fract(q.x/2.)-.5));
vec3 slab=vec3(.36,.335,.29)*ph*(.75+.45*n2.g)*(1.-.45*jt), fill=mix(vec3(.27,.25,.21)*ph,mix(soil,grass,smoothstep(.35,.6,n2.b)),max(hole,smoothstep(.5,.66,n1.g*.5+n2.b*.5))); as=mix(as,mix(slab,fill,smoothstep(.33-aa,.33+aa,t)),on); } }
col=mix(col,as,rk); { vec2 ku=(wp-kA.xy)/kA.zw; if(ku.x>0.&&ku.y>0.&&ku.x<1.&&ku.y<1.){ vec4 kt=texture2D(tK,ku); col=mix(col,kt.rgb*(.8+.4*n1.r),kt.a); } } gR=mix(gR,.82,rk); gK=max(max(pk,rk),max(dk,IN(b.y)));
float lit=cu0.x<0.||cu0.y<0.||cu0.x>1.||cu0.y>1.?0.:texture2D(tL,cu0).r;
if(uSea.w>0.&&lit>.02){ float dens=clamp(lit*(.55+.9*n2.g)*(wp.x>512.?1.35:1.),0.,.95); dens*=mix(1.,mix(.12,1.,smoothstep(-1.3,-.1,rd)),rk); dens*=1.-.45*pk*(1.-smoothstep(.45,.8,n1.g)); vec4 lv=leaves(wp,dens,smoothstep(14.,45.,vViewPosition.z)); col=mix(col,lv.rgb*.85,lv.a*uSea.w); }
if(uSnow.x>0.){ // snow: untouched on grass and earth, trodden grey on the walks, slush with wet ruts on the carriageway, banked at the kerb
 vec3 white=vec3(.66,.69,.74)*(.9+.16*n2.g+.08*n1.r); float walk=max(pk,dk); vec3 sn=mix(white,col*1.2,smoothstep(.55,.95,wear+n1.g*.25)*.3);
 vec3 trod=mix(col,vec3(.36,.375,.4),.5+.45*smoothstep(.35,.7,n2.g*.6+n1.g*.45)); sn=mix(sn,trod,walk);
 float rut=smoothstep(.3,.08,abs(abs(a.x+1.9)-.7)); vec3 slush=mix(col,vec3(.27,.285,.31),.3+.5*smoothstep(.35,.7,n2.g*.55+n3.b*.5)); slush=mix(slush,col*.55,rut*.75); slush=mix(slush,white*.85,smoothstep(-.6,-.1,rd)*smoothstep(.3,.6,n1.g+n2.g*.4)); sn=mix(sn,slush,rk);
 col=mix(col,sn,uSnow.x); gR=mix(gR,mix(.85,.4,rk*(.4+.6*rut)),uSnow.x); }
gB=mix(.42,1.,smoothstep(-.1,2.6,a.w)); col*=gB; diffuseColor.rgb=col;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gR;')
      .replace('#include <normal_fragment_maps>', `{ vec2 q=mix(texture2D(tGn,wp/1.9).rg*2.-1.,(texture2D(tAn,wp/2.6).rg*2.-1.)*.9,gK); normal=normalize(normal+(viewMatrix*vec4(q.x,0.,q.y,0.)).xyz*(1.-far*.7)*(1.-.7*uSnow.x)); }`);
  };
  // the mounds with a measured foot: mesh lines every 2 m over their whole extent, or the flat triangles cut off tops and fill hollows (up to 1 m)
  const ext = { x: [], z: [] }; { const B = MOUNDS.map(() => [1e9, -1e9, 1e9, -1e9]), H = q => (x, z) => q.e.every(([X, Z, nx, nz]) => (x - X) * nx + (z - Z) * nz > 0); MOUNDS.forEach((q, n) => { const f = H(q), b = B[n]; for (let x = -680; x < 600; x += 2) for (let z = -660; z < 620; z += 2) if (f(x, z)) { b[0] = Math.min(b[0], x); b[1] = Math.max(b[1], x); b[2] = Math.min(b[2], z); b[3] = Math.max(b[3], z); } for (let v = b[0] - 2; v <= b[1] + 2; v += 2) ext.x.push(v); for (let v = b[2] - 2; v <= b[3] + 2; v += 2) ext.z.push(v); }); }
  const line = (a, b) => { const o = [a - 1900]; for (let v = a; v <= b; v += 10) o.push(v); o.push(b + 1900); return o; }, fine = (L, k) => [...new Set([...L, ...ext[k], ...HILLS.flatMap(q => { const o = [], n = Math.ceil(q.r / 2.5); for (let i = -n; i <= n; i++) o.push(Math.round((q[k] + i * 2.5) * 10) / 10); return o; }), ...(k === 'x' ? Array.from({ length: 111 }, (_, i) => -72 + i * 2.5).concat([505, 711, 715, 720, 722, 723, 726, 732, 733, 747, 760, 1000], Array.from({ length: 21 }, (_, i) => 650 + i * 5), Array.from({ length: 36 }, (_, i) => 520 + i * 4), Array.from({ length: 61 }, (_, i) => 690 + i)) /* the Danube bank, the stream */ : Array.from({ length: 53 }, (_, i) => 180 + i).concat(Array.from({ length: 24 }, (_, i) => -800 + i * 10), PART.shore.map(q => q[1]), Array.from({ length: 29 }, (_, i) => -496 + i * 3) /* the slipway's slope */, Array.from({ length: 165 }, (_, i) => -440 + i * 2.5), Array.from({ length: 181 }, (_, i) => -130 + i * 1.25) /* the crest beside the levelled walk runs across the columns (src/terrain.js SQ) */, Array.from({ length: 33 }, (_, i) => 403 + i * 1.25), Array.from({ length: 12 }, (_, i) => 445 + i * 2.5)))])].sort((a, b) => a - b), X = fine(line(-700, 700), 'x'), Z = fine(line(-560, 560), 'z'), P = [], Nn = [], I = [];
  Z.forEach((z, j) => X.forEach((x, i) => { P.push(x + lean(x) * (shoreX(z) - 735), 0, z); Nn.push(0, 1, 0); if (i && j) { const e = j * X.length + i, u = e - X.length; I.push(u - 1, e - 1, e, u - 1, e, u); } }));
  gridX = X; gridZ = Z;
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Nn, 3)); g.setIndex(I); const m = new T.Mesh(g, mat); m.receiveShadow = true; scene.add(m);
  kerbsAndPaint(scene);
}
function kerbsAndPaint(scene) {
  const flush = all('nokerb').map(pts); // nokerb: polygons in which the photos show no raised kerb
  const kp = [], kn = [], ki = [], mp = [], mi = [];
  const quad = (P, I, a, b, c, d) => { const k = P.length / 3; P.push(...a, ...b, ...c, ...d); I.push(k, k + 1, k + 2, k, k + 2, k + 3); };
  const strip = (x, z, dx, dz, l, w) => { const nx = -dz * w / 2, nz = dx * w / 2, y = .012; quad(mp, mi, [x + nx, y, z + nz], [x + dx * l + nx, y, z + dz * l + nz], [x + dx * l - nx, y, z + dz * l - nz], [x - nx, y, z - nz]); };
  for (const r of map.roads) if (DRIVE.has(r.k)) {
    const p = pts(r.p), hw = r.w / 2;
    for (let i = 1; i < p.length; i++) {
      const [ax, az] = p[i - 1], [bx, bz] = p[i], L = Math.hypot(bx - ax, bz - az); if (L < .2) continue; const dx = (bx - ax) / L, dz = (bz - az) / L;
      for (const s of [-1, 1]) {
        const nx = -dz * s, nz = dx * s, n = Math.ceil(L / 1.2);
        for (let k = 0; k < n; k++) {
          const t0 = k / n * L, t1 = (k + 1) / n * L, mx = ax + dx * (t0 + t1) / 2 + nx * hw, mz = az + dz * (t0 + t1) / 2 + nz * hw;
          if (flush.some(p => polySD(p, mx, mz) < 0) || road(mx + nx * .1, mz + nz * .1) < -.05 || path(mx, mz) < .15 || parking(mx, mz) < .4) continue;
          const o = (t, w, y) => [ax + dx * t + nx * (hw + w), y, az + dz * t + nz * (hw + w)], b = kp.length / 3, h = .07;
          const a0 = o(t0 - .02, 0, 0), a1 = o(t1 + .02, 0, 0), b0 = o(t0 - .02, .015, h), b1 = o(t1 + .02, .02, h), c0 = o(t0 - .02, .12, h), c1 = o(t1 + .02, .12, h), d0 = o(t0 - .02, .13, 0), d1 = o(t1 + .02, .13, 0);
          for (const [q, m] of [[[a0, a1, b1, b0], [-nx, .2, -nz]], [[b0, b1, c1, c0], [0, 1, 0]], [[c0, c1, d1, d0], [nx, .2, nz]]]) { const e = kp.length / 3; q.forEach(v => { kp.push(...v); kn.push(...m); }); ki.push(...(s < 0 ? [e, e + 1, e + 2, e, e + 2, e + 3] : [e, e + 2, e + 1, e, e + 3, e + 2])); }
        }
      }
      if (['primary', 'secondary', 'tertiary'].includes(r.k) && !r.o && r.w > 6) for (let t = 1; t < L - 3; t += 6) strip(ax + dx * t, az + dz * t, dx, dz, 3, .13);
      if (r.k === 'primary') { const lanes = Math.round(r.w / 3.4); for (let q = 1; q < lanes; q++) { const o = -hw + q * 3.4; for (let t = 1; t < L - 3; t += 9) strip(ax + dx * t - dz * o, az + dz * t + dx * o, dx, dz, 3, .13); } }
    }
  }
  for (const [x, z] of map.cross) { // zebra stripes run along the road
    let best; for (const r of map.roads) if (DRIVE.has(r.k)) { const p = pts(r.p); for (let i = 1; i < p.length; i++) { const [ax, az] = p[i - 1], dx = p[i][0] - ax, dz = p[i][1] - az, L = Math.hypot(dx, dz) || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L / L)), d = Math.hypot(x - ax - t * dx, z - az - t * dz); if (d < 1.5 && (!best || d < best.d)) best = { d, dx: dx / L, dz: dz / L, w: r.w }; } }
    if (best) for (let o = -best.w / 2 + .5; o < best.w / 2; o += 1) strip(x - best.dz * o - best.dx * 1.6, z + best.dx * o - best.dz * 1.6, best.dx, best.dz, 3.2, .5);
  }
  const mk = (P, I, M, n) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); if (n) g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); else g.setAttribute('normal', new T.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(I); const m = new T.Mesh(g, M); m.receiveShadow = true; scene.add(m); return m; };
  mk(kp, ki, new T.MeshStandardMaterial({ color: '#7f7b72', roughness: 1, side: T.DoubleSide }), kn);
  mk(mp, mi, new T.MeshStandardMaterial({ color: '#cfccc2', roughness: .8, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, transparent: true, opacity: .82, depthWrite: false }));
}
// Grass blades that wrap around the camera.
export function createGrass(scene) {
  const n = mobile ? 6000 : 42000, R = mobile ? 13 : 22, r = rng(5), blade = [];
  for (let i = 0; i < 4; i++) { const g = new T.PlaneGeometry(.022, .2, 1, 2).translate(0, .1, 0); const p = g.attributes.position; for (let k = 0; k < p.count; k++) { const y = p.getY(k) / .2; p.setX(k, p.getX(k) * (1 - y * .85)); p.setZ(k, y * y * .07); } g.rotateY(i * 1.7).translate(Math.cos(i * 2.1) * .07, 0, Math.sin(i * 2.1) * .07); blade.push(g); }
  const base = mergeGeometries(blade), g = new T.InstancedBufferGeometry(); g.index = base.index; g.attributes.position = base.attributes.position; const nm = base.attributes.position.array.map((_, i) => i % 3 === 1 ? 1 : 0); g.setAttribute('normal', new T.BufferAttribute(nm, 3));
  const o = new Float32Array(n * 4); for (let i = 0; i < n; i++) o.set([r() * R * 2, r() * R * 2, .3 + r() * r() * .75, r() * 6.28], i * 4); g.setAttribute('off', new T.InstancedBufferAttribute(o, 4)); g.instanceCount = n;
  const mat = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .9 }), u = { cam: { value: new T.Vector3() }, tm: { value: 0 } }; mat.defines = { ...mat.defines, NO_SNOW: '' };
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, uFields, u, { uSea, tC: { value: shadeMap() } });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 off; uniform vec3 cam; uniform float tm; uniform sampler2D tC; varying float vh; varying float vr; uniform vec2 uSnow; ${GLSL_FIELDS}`)
      .replace('#include <begin_vertex>', `vec2 q=cam.xz+mod(off.xy-cam.xz,${(R * 2).toFixed(1)})-${R}.; vec4 a=fld(fA,q),b=fld(fB,q); float ok=step(.12,min(min(a.x,a.y),min(a.z,min(b.x,min(b.y,b.z)))))*step(.05,a.w); ok*=step(texture2D(tC,(q-vec2(-560.,-780.))/vec2(1440.,1210.)).r*2.6,.25+fract(off.w*7.3));
ok*=1.-uSnow.x*step(fract(off.w*13.7),.88);
float d=distance(q,cam.xz); ok*=1.-smoothstep(${(R * .7).toFixed(1)},${R}.,d); float cs=cos(off.w),sn=sin(off.w); vh=position.y/.2; vr=fract(off.w*7.);
vec3 transformed=vec3(position.x*cs-position.z*sn,position.y*off.z,position.x*sn+position.z*cs)*ok; transformed.xz+=vh*vh*.05*vec2(sin(tm*1.7+q.x*.6),cos(tm*1.3+q.y*.5))*ok; transformed+=vec3(q.x,0.,q.y);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vh; varying float vr; uniform vec4 uSea;').replace('#include <map_fragment>', 'diffuseColor.rgb=mix(vec3(.05,.075,.016),mix(vec3(.17,.22,.05),vec3(.3,.29,.12),vr*vr),vh)*uSea.rgb; diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.2,.16,.08),vec3(.62,.62,.6),vh*vh),uSnow.x);')
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);');
  };
  const m = new T.Mesh(g, mat); m.frustumCulled = false; m.receiveShadow = true; scene.add(m);
  return (c, t) => { u.cam.value.copy(c); u.tm.value = t; };
}
