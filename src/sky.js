// Sky dome, sun, fog and the three times of day.
import * as T from 'three';
import { height } from './terrain.js';
import { photo } from './photos.js';
export const TIMES = [
  { id: 'day', img: 'sky_day', off: -.0402, gain: 2.3, az: 232, el: 47.7, sun: '#ffefd6', int: 4.3, hemi: .5, top: '#2f6fc0', hor: '#c2cfd8', cloud: '#ffffff', fog: '#bdd2e2', exp: .8, night: 0 },
  { id: 'dusk', img: 'sky_dusk', off: -.281, gain: 1.7, az: 283, el: 11, sun: '#ffb066', int: 5, hemi: 1.1, top: '#46699f', hor: '#f6c795', cloud: '#ffd9b8', fog: '#e2bd9c', exp: .86, night: .35 },
  { id: 'night', az: 150, el: 38, sun: '#8fa8dd', int: 1.1, hemi: 1.5, top: '#070d1f', hor: '#26304c', cloud: '#2b3350', fog: '#1b2339', exp: 1.35, night: 1 },
  { id: 'morning', img: 'sky_dusk', off: .241, gain: 1.75, az: 95, el: 17, sun: '#ffd9a8', int: 4.4, hemi: .9, top: '#5b86bd', hor: '#e6dccb', cloud: '#fff0dc', fog: '#d8d6cc', exp: .84, night: .05 },
];
export const ROUND = [3, 0, 1, 2], SEASONS = ['spring', 'summer', 'autumn', 'winter'];   // order of the button
// winter: a low sun behind thin grey cloud
const COLD = { day: { img: 0, gain: 0, el: 19, sun: '#fff0da', int: 2.3, hemi: 1.5, top: '#8ea3b8', hor: '#cdd4d8', cloud: '#e3e7e9' }, morning: { img: 0, gain: 0, el: 8, sun: '#ffd8b0', int: 2, hemi: 1.4, top: '#8a9db6', hor: '#ded5cd', cloud: '#e9e2dc' }, dusk: { el: 7, int: 3.4 }, night: {} };
export function createSky(scene, renderer, mobile) {
  const uni = { uTop: { value: new T.Color() }, uHor: { value: new T.Color() }, uCloud: { value: new T.Color() }, uSun: { value: new T.Vector3() }, uSunC: { value: new T.Color() }, uTime: { value: 0 }, uNight: { value: 0 }, uImg: { value: null }, uOff: { value: 0 }, uGain: { value: 0 } };
  const mat = new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false, uniforms: uni,
    vertexShader: 'varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
    fragmentShader: `varying vec3 d; uniform vec3 uTop,uHor,uCloud,uSun,uSunC; uniform float uTime,uNight,uOff,uGain; uniform sampler2D uImg;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+17.;a*=.5;}return s;}
void main(){ vec3 v=normalize(d); float y=max(v.y,0.);
 vec3 c=mix(uHor,uTop,pow(smoothstep(0.,.75,y),.55)); float s=max(dot(v,uSun),0.);
 c+=uSunC*(pow(s,900.)*mix(9.,2.,uNight)+pow(s,12.)*.16*(1.-uNight*.8));
 if(uGain>0.){ vec2 q=vec2(atan(v.x,-v.z)/6.2831853+uOff,asin(clamp(v.y,0.,1.))/1.5707963); vec3 ph=texture2D(uImg,vec2(fract(q.x),clamp(q.y,.002,.998))).rgb*uGain; ph=mix(vec3(dot(ph,vec3(.25,.65,.1))),ph,1.25); c=mix(uHor,ph,smoothstep(-.02,.2,v.y)); c+=uSunC*pow(s,2500.)*12.; }
 else if(v.y>.01){ vec2 q=v.xz/(v.y+.13)*1.05+vec2(uTime*.004,0.); float f=fbm(q), g=fbm(q+uSun.xz*.22); float m=smoothstep(.5,.74,f)*smoothstep(.0,.16,v.y);
  vec3 cc=uCloud*mix(.72,1.12,clamp(.5+(f-g)*3.5,0.,1.)); c=mix(c,cc,m*.88);
  c+=uNight*(1.-m)*step(.9965,h(floor(v.xz/(v.y+.4)*260.)))*.7; }
 // Buda hills, only to the west
 float az=atan(v.x,-v.z); float hill=(.035+.03*n(vec2(az*4.,1.))+.012*n(vec2(az*17.,5.)))*smoothstep(-.1,-.7,az)*smoothstep(-3.1,-2.3,az);
 vec3 hc=mix(uHor,uHor*vec3(.66,.74,.8),smoothstep(0.,.03,v.y)); c=mix(hc,c,smoothstep(hill-.002,hill+.002,v.y)); if(v.y<0.)c=uHor;
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}` });
  const dome = new T.Mesh(new T.SphereGeometry(900, 48, 32), mat); dome.frustumCulled = false; dome.renderOrder = -10; scene.add(dome);
  const sun = new T.DirectionalLight('#fff', 1); sun.castShadow = true; const R = mobile ? 55 : 85; Object.assign(sun.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 420 });
  sun.shadow.mapSize.setScalar(mobile ? 2048 : 4096); sun.shadow.bias = -.0004; sun.shadow.normalBias = .06; scene.add(sun, sun.target);
  const hemi = new T.HemisphereLight('#fff', '#6b6a4c', .5); scene.add(hemi); scene.fog = new T.Fog('#fff', 90, 900);
  const pm = new T.PMREMGenerator(renderer), envScene = new T.Scene(); envScene.add(new T.Mesh(dome.geometry, mat)); let env;
  const dir = new T.Vector3(), sky = { uni, sun, t: TIMES[0], dir,
    set(i, winter) {
      const t = sky.t = { ...TIMES[i], ...(winter ? COLD[TIMES[i].id] : {}) }, a = t.az * Math.PI / 180, e = t.el * Math.PI / 180; dir.set(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e));
      uni.uTop.value.set(t.top); uni.uHor.value.set(t.hor); uni.uCloud.value.set(t.cloud); uni.uSun.value.copy(dir); uni.uSunC.value.set(t.sun); uni.uNight.value = t.night === 1 ? 1 : 0; uni.uImg.value = photo[t.img || 'sky_day']; uni.uOff.value = t.off || 0; uni.uGain.value = t.gain || 0;
      sun.color.set(t.sun); sun.intensity = t.int; hemi.color.set(t.hor); hemi.intensity = t.hemi; scene.fog.color.set(t.hor); renderer.toneMappingExposure = t.exp;
      env?.dispose(); env = pm.fromScene(envScene, 0, 1, 2000); scene.environment = env.texture; scene.environmentIntensity = t.night === 1 ? 1.6 : t.night > .1 ? .95 : winter ? .8 : .62;
    },
    update(cam, dt) { uni.uTime.value += dt; const s = R * 2 / sun.shadow.mapSize.x * 8, x = Math.round(cam.x / s) * s, z = Math.round(cam.z / s) * s; const y = height(x, z); sun.target.position.set(x, y, z); sun.position.set(x, y, z).addScaledVector(dir, 200); } };
  return sky;
}
