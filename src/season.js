// The look of the four seasons. A switch only writes uniform values and instance colours: no material is touched after the warm-up, so no shader is built during play.
import * as T from 'three';
import { photo } from './photos.js';
import './terrain.js';   // its vertex patch writes vLift, the height above the ground
export const snow = new Float32Array(2);   // [amount, unused]; a typed array is handed to every material by reference, so one write reaches them all
export const uSeason = { value: 1 };   // 0 spring … 3 winter: what the walkers wear (people.js)
export const uLitter = { value: null };    // where leaves fall: the crowns of the broadleaved trees and the shrubs (nature.js)
for (const k of ['standard', 'physical']) T.ShaderLib[k].uniforms.uSnow = { value: snow };
// Snow lies on whatever looks up: roofs, car tops, the upper side of boughs and shrubs. Surfaces within 20 cm of the ground (paint, patches, kerbs) are trodden to the same grey slush as the road under them.
const C = T.ShaderChunk;
C.lights_physical_pars_fragment = 'uniform vec2 uSnow;\n' + C.lights_physical_pars_fragment;
C.lights_physical_fragment = `#ifndef NO_SNOW
if(uSnow.x>0.){ float up=dot(normal,normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz)); float low=1.-step(.2,vLift);
#ifdef SNOW_OPEN
low=0.;
#endif
#ifdef SNOW_BOUGH
float k=uSnow.x*smoothstep(.22,.6,up)*mix(.93,.55,low);
#else
float k=uSnow.x*smoothstep(.45,.82,up)*mix(.93,.55,low);
#endif
 diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.66,.69,.74),vec3(.3,.31,.33),low),k); roughnessFactor=mix(roughnessFactor,.8,k); metalnessFactor*=1.-k; }
#endif
` + C.lights_physical_fragment;
// what moves or is worn stays free of snow: the rider, the vehicle, the animals, the people
export const noSnow = o => o.traverse(m => { if (m.material) for (const q of [].concat(m.material)) q.defines = { ...q.defines, NO_SNOW: '' }; });
// Leaf skins that are not instanced plants: the wall climbers (vadszőlő: red in autumn, thinned to brown stems in winter) and the clipped hedges (userData.hedge)
export function createClimbers(scene) {
  const all = new Map();
  scene.traverse(o => { const m = o.material; if (!m || m.map !== photo.leaf_ivy || all.has(m)) return; const u = { uTint: { value: new T.Color() }, uGrey: { value: 0 }, uThin: { value: 0 } }; all.set(m, { u, color: m.color.clone(), emissive: m.emissive.clone() });
    m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uTint; uniform float uGrey,uThin;').replace('#include <map_fragment>', '#include <map_fragment>\nif(fract(sin(dot(floor(vMapUv*9.),vec2(12.9898,78.233)))*43758.5453)<uThin) discard; diffuseColor.rgb=mix(diffuseColor.rgb,uTint*dot(sampledDiffuseColor.rgb,vec3(.3,.6,.1))*7.,uGrey);'); };
    m.customProgramCacheKey = () => 'climber'; });
  return i => { uSeason.value = i; for (const [m, { u, color, emissive }] of all) { const own = i === 1, h = m.userData.hedge; u.uGrey.value = own ? 0 : h && i > 1 ? .8 : 1; u.uThin.value = (h ? [.2, 0, 0, .3] : [.35, 0, .1, .72])[i]; if (!own) u.uTint.value.setRGB(...[[.24, .42, .06], [0, 0, 0], h ? [.34, .26, .03] : [.42, .05, .02], [.13, .085, .05]][i]); m.color.copy(color); m.emissive.copy(emissive); if (i > 1) m.emissive.setRGB(0, 0, 0); } };
}
