// Text (Hungarian / English), places and deliveries.
import { height } from './terrain.js';
import * as T from 'three';
import { DRIVE, map, pts, snap, bld, path, road } from './geo.js';
let lang = /^hu/i.test(navigator.language) ? 'hu' : 'en'; try { lang = localStorage.getItem('pok-lang') || lang; } catch { }
export const getLang = () => lang, setLang = l => { lang = l; try { localStorage.setItem('pok-lang', l); } catch { } };
const S = {
  title: ['Pók utcai lakótelep', 'Pók utcai lakótelep'], sub: ['Járd be a Római szélét a panelek között. Mivel mész?', 'Explore a Budapest housing estate. How will you get around?'], start: ['Indulás', 'Set off'], loading: ['Panelek a helyükre…', 'Setting the panels…'],
  pedal: ['Tekerés', 'Pedal'], steer: ['Kormány', 'Steer'], brake: ['Fék', 'Brake'], stand: ['Kiállás a nyeregből', 'Stand on the pedals'], bell: ['Csengő', 'Bell'], toy: ['Játék', 'Toy'], look: ['Húzd: körülnézés', 'Drag to look around'],
  walk: ['Gyalog', 'On foot'], pram: ['Babakocsival', 'With a pram'], bike: ['Biciklivel', 'By bike'], scooter: ['Rollerrel', 'By scooter'], moto: ['Motorral', 'By motorbike'], car: ['Autóval', 'By car'], dog: ['Kutyával', 'With a dog'], cat: ['Macskával', 'With a cat'], gecko: ['Gekkóval', 'With a gecko'], season: ['Évszak', 'Season'], morning: ['Reggel', 'Morning'], spring: ['Tavasz', 'Spring'], summer: ['Nyár', 'Summer'], autumn: ['Ősz', 'Autumn'], winter: ['Tél', 'Winter'], how: ['Mivel mész?', 'Travel mode'], change: ['Közlekedési mód', 'Travel mode'], fast: ['Gyorsan', 'Fast'], toroad: ['Áttettünk a legközelebbi szabad helyre.', 'Moved you to the nearest free spot.'],
  map: ['Térkép', 'Map'], pause: ['Szünet', 'Paused'], resume: ['Folytatás', 'Continue'], places: ['Ugrás ide', 'Jump to'], time: ['Napszak', 'Time of day'], sound: ['Hang', 'Sound'], lang: ['English', 'Magyar'], mapHint: ['Kattints bárhová, és onnan folytatod.', 'Click anywhere to continue from there.'],
  day: ['Délután', 'Afternoon'], dusk: ['Naplemente', 'Sunset'], night: ['Este', 'Night'], on: ['be', 'on'], off: ['ki', 'off'], corner: ['sarok:', 'near'], edge: ['Itt véget ér a lakótelep.', 'This is where the estate ends.'], close: ['Bezárás', 'Close'],
  pick: ['Vedd fel a csomagot a Római téri pékségnél', 'Pick up the order at the bakery on Római tér'], done: ['Kiszállítva', 'Delivered'], all: ['Mindenki jóllakott. A lakótelep hálás.', 'Everyone is fed. The estate is grateful.'], credit: ['Térkép: © OpenStreetMap közreműködői (ODbL) · Utcai tárgyak: Mapillary közreműködői (CC BY-SA) · Lombkorona: Meta/WRI (CC BY) · Magasság: AWS Terrain Tiles', 'Map: © OpenStreetMap contributors (ODbL) · Street objects: Mapillary contributors (CC BY-SA) · Tree canopy: Meta/WRI (CC BY) · Heights: AWS Terrain Tiles'],
};
// Words for the same controls in each mode: go, slow down, faster, bell key
const ON_FOOT = { pedal: ['Előre', 'Walk'], steer: ['Fordulás', 'Turn'], brake: ['Hátra', 'Back'] }, GAS = { pedal: ['Gáz', 'Go'], stand: ['Gyorsabban', 'Faster'] };
const VERBS = { walk: { ...ON_FOOT, stand: ['Futás', 'Run'], bell: ['Fütty', 'Whistle'] }, dog: { ...ON_FOOT, stand: ['Futás', 'Run'], bell: ['Ugatás', 'Bark'], toy: ['Labdadobás', 'Throw ball'] }, cat: { ...ON_FOOT, stand: ['Futás', 'Run'], bell: ['Nyávogás', 'Meow'], toy: ['Gombolyag', 'Throw yarn'] }, gecko: { ...ON_FOOT, stand: ['Futás', 'Run'], bell: ['Csipogás', 'Chirp'] }, pram: { ...ON_FOOT, stand: ['Sietve', 'Hurry'], bell: ['Csörgő', 'Rattle'] }, scooter: GAS, moto: { ...GAS, bell: ['Duda', 'Horn'] }, car: { ...GAS, bell: ['Duda', 'Horn'] } };
let mode = 'bike'; export const setWords = m => { mode = m; };
export const t = k => (VERBS[mode]?.[k] || S[k])?.[lang === 'hu' ? 0 : 1] ?? k;
export const PLACES = [
  { n: ['Római tér, pékség', 'Római tér bakery'], x: -424, z: 12 }, { n: ['Tízemeletesek', 'The ten-storey blocks'], x: -160, z: -90 }, { n: ['Vízimalom sétány', 'Vízimalom sétány'], x: -75, z: -40 }, { n: ['Arató Emil tér', 'Arató Emil tér'], x: 85, z: -145 },
  { n: ['Kadosa utca', 'Kadosa utca'], x: -200, z: -293 }, { n: ['Silvanus sétány', 'Silvanus sétány'], x: 300, z: 60 }, { n: ['Váci Mihály tér', 'Váci Mihály tér'], x: 395, z: 30 }, { n: ['Aquincum, HÉV', 'Aquincum station'], x: -452, z: 170 }, { n: ['Vízimolnár utca', 'Vízimolnár utca'], x: -205, z: 60 }, { n: ['Pók utca', 'Pók utca'], x: 60, z: 352 }, { n: ['Lőpormalom utca, szervizút', 'Lőpormalom utca, service lane'], x: 26, z: 214 },
];
const JOBS = [
  [-215, -170, ['Két kifli, egy kakaó. A lift megint nem jár.', 'Two kifli and a cocoa. The lift is out again.']], [250, -170, ['Fél kiló fehér kenyér Erzsi néninek. Csöngess hosszan.', 'Half a loaf for Aunt Erzsi. Ring for a long time.']], [-330, -270, ['Pogácsa a házibulira. Tegnap kezdődött.', 'Pogácsa for the house party. It began yesterday.']],
  [330, 90, ['Négy túrós batyu. „Mind az enyém.”', 'Four curd pastries. “All of them are mine.”']], [-60, 30, ['Rétes a kártyázó nyugdíjasoknak. Mákos legyen.', 'Strudel for the pensioners’ card table. Poppy seed, please.']], [-30, -260, ['Zsömle a felújító brigádnak. Már az ötödik emeletnél tartanak.', 'Rolls for the renovation crew. They are up to the fifth floor.']],
  [150, 0, ['Lekváros bukta. A kutya nem kaphat belőle.', 'Jam buns. The dog must not have any.']], [390, -190, ['Az utolsó csomag. A borravaló egy befőtt.', 'Last order. The tip is a jar of preserves.']],
];
export function createJobs(scene, bike, hud, audio) {
  const doors = map.b.filter(b => b.door && b.c).map(b => b.door), targets = JOBS.map(([x, z, s]) => { const d = doors.reduce((m, q) => Math.hypot(q.x - x, q.z - z) < Math.hypot(m.x - x, m.z - z) ? q : m), p = snap(d.x, d.z); return { x: p.d < 14 ? p.x : d.x, z: p.d < 14 ? p.z : d.z, s }; }), home = snap(-424.8, -.4);
  const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { tm: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u; uniform float tm; void main(){ float a=pow(1.-u.y,2.2)*(.42+.12*sin(u.y*40.-tm*4.)); gl_FragColor=vec4(1.,.62,.16,a);\n#include <colorspace_fragment>\n}' });
  const beam = new T.Mesh(new T.CylinderGeometry(1.3, 1.3, 16, 32, 1, true).translate(0, 8, 0), mat); scene.add(beam); let i = 0, carry = false;
  const onRoad = q => q.road ??= (p => ({ x: p.x, z: p.z }))(snap(q.x, q.z, r => DRIVE.has(r.k))); // cars and motorbikes stop at the nearest street
  const goal = () => { if (i >= JOBS.length) return null; const q = carry ? targets[i] : home; return bike.M.drive ? onRoad(q) : q; };
  const show = () => { const g = goal(); beam.visible = !!g; if (g) beam.position.set(g.x, height(g.x, g.z), g.z); bike.bag.visible = carry; hud.job(g ? (carry ? targets[i].s[lang === 'hu' ? 0 : 1] : t('pick')) : t('all'), Math.min(i + (g ? 1 : 0), JOBS.length), JOBS.length); };
  return { goal, show, update(tm) { mat.uniforms.tm.value = tm; const g = goal(); if (g && Math.hypot(g.x - bike.x, g.z - bike.z) < bike.M.reach) { if (carry) { carry = false; i++; hud.toast(`${t('done')} (${i}/${JOBS.length})`); audio.chime(true); } else { carry = true; audio.chime(false); } show(); } } };
}
