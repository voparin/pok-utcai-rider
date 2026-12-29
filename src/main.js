import '@fontsource/barlow/500.css'; import '@fontsource/barlow/600.css'; import '@fontsource/barlow-condensed/600.css';
import * as T from 'three';
import { height, looseBounds } from './terrain.js';
import { buildFields, snap, mobile, bld, obstacles, DRIVE, surface } from './geo.js';
import { noiseTex } from './textures.js';
import { loadPhotos } from './photos.js';
import { createSky, ROUND, SEASONS } from './sky.js';
import { createGround, createGrass, uSea } from './ground.js';
import { createBuildings, uNight, signGlow } from './buildings.js';
import { createNature, createFluff, wind } from './nature.js';
import { snow, noSnow, createClimbers } from './season.js';
import { createProps } from './props.js';
import { createPart } from './part.js';
import { splitLong } from './chunks.js';
import { createTraffic } from './traffic.js';
import { createBike } from './bike.js';
import { createCrash } from './crash.js';
import { createTracks } from './tracks.js';
import { createMirrors } from './mirrors.js';
import { createToy } from './toy.js';
import { createAudio } from './audio.js';
import { createUI } from './ui.js';
import { MODES, ORDER } from './modes.js';
import { createJobs, t, getLang, setLang, setWords } from './game.js';
const $ = s => document.querySelector(s), body = document.body;
async function boot() {
  await Promise.all(['500 20px Barlow', '600 20px Barlow', '600 20px "Barlow Condensed"'].map(f => document.fonts.load(f, 'aőű'))).catch(() => { });
  const tick = async p => { $('#bar i').style.width = p + '%'; await new Promise(r => setTimeout(r, 16)); };
  const renderer = new T.WebGLRenderer({ canvas: $('#view'), antialias: true, powerPreference: 'high-performance' }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap; renderer.toneMapping = T.ACESFilmicToneMapping;
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(72, 1, .06, 1600); let pr = Math.min(devicePixelRatio || 1, mobile ? 1.5 : 1.75);
  const size = () => { renderer.setPixelRatio(pr); renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }; addEventListener('resize', size); size();
  await tick(4); await loadPhotos(); await tick(12); buildFields(); await tick(30); const noise = noiseTex(); await tick(38); const cls = k => { for (const o of scene.children) o.userData.cls ??= k; }, sky = createSky(scene, renderer, mobile); cls('sky'); createGround(scene, noise); cls('ground'); createPart(scene, noise); cls('other'); await tick(48); const grass = createGrass(scene); cls('grass'); createBuildings(scene, noise); cls('building'); await tick(68); const lampsAt = createProps(scene); cls('other'); await tick(76); const traffic = createTraffic(scene); cls('car'); await tick(84); const trees = createNature(scene), fluff = createFluff(scene); cls('veg'); const climbers = createClimbers(scene); const brush = splitLong(scene, mobile); looseBounds(scene); await tick(92);
  const audio = createAudio(); audio.prepare(); const mirrors = createMirrors(renderer, scene); let edgeT = 0, bumped = 0;
  const riders = scene.children.length, bike = createBike(scene, camera, (k, s, nx, nz, at) => { if (k !== 'edge') crash.hit(k, s, nx, nz, at); if (k === 'edge') { if (performance.now() - edgeT > 5000) ui.toast(t('edge')); edgeT = performance.now(); } else if (performance.now() - bumped > 250) { bumped = performance.now(); audio.thud(s); shake = Math.min(.05, s * .01); } });
  const crash = createCrash(scene, bike); const tracks = createTracks(scene);
  const toy = createToy(scene, bike.pets, k => audio.bell(k)), toss = () => { if (state === 'ride') toy.toss(bike); };
  let shake = 0, state = 'intro', timeI = 0, clock = 0, fly = 0, idle = 0;
  // open sky above the eyes: no eave, arcade or upper floor reaching out over where we are put down
  const roofs = scene.children.filter(o => o.userData.cls === 'building'), zenith = new T.Raycaster(new T.Vector3(), new T.Vector3(0, 1, 0), 0, 5); zenith.camera = camera; const sky1 = (x, z) => { zenith.ray.origin.set(x, height(x, z) + 1.2, z); return !zenith.intersectObjects(roofs, true).length; };
  const go = (x, z) => { const M = bike.M, p = M.drive ? snap(x, z, r => DRIVE.has(r.k)) : snap(x, z); let a = Math.atan2(p.dx, p.dz); const open = q => { let n = 0; for (let d = 2; d < 40; d += 2) { const X = p.x + Math.sin(q) * d, Z = p.z + Math.cos(q) * d; if (bld(X, Z) < 1 || obstacles(X, Z).some(o => Math.hypot(o.x - X, o.z - Z) < o.r + .8)) break; n++; } return n; }; if (open(a + Math.PI) > open(a)) a += Math.PI; // step along the road until nothing is parked or planted on top of us
    let bx = p.x, bz = p.z; for (let k = 0; k < 60; k++) { const s = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 1.2, x1 = p.x + p.dx * s, z1 = p.z + p.dz * s; if ((M.drive ? bike.fits(x1, z1, a) && surface(x1, z1) === 'road' : bld(x1, z1) > 1.2 && obstacles(x1, z1).every(o => Math.hypot(o.x - x1, o.z - z1) > o.r + 1.1)) && sky1(x1 - Math.sin(a) * M.back, z1 - Math.cos(a) * M.back)) { bx = x1; bz = z1; break; } } toy.end(); crash.repair(); bike.place(bx, bz, a); };
  const ui = createUI({ jump(x, z) { go(x, z); resume(); } }); ui.text(); const jobs = createJobs(scene, bike, ui, audio); jobs.show();
  let seaI = 1; try { const q = +localStorage.getItem('pok-season'); if (q >= 1 && q <= 4) seaI = q - 1; } catch { }
  const setTime = i => { timeI = i; sky.set(i, seaI === 3); const n = sky.t.night; uNight.value = n; lampsAt(n); signGlow(.04 + n * .5); bike.setNight(n); for (const b of document.querySelectorAll('.btime b')) b.textContent = t(sky.t.id); };
  const setSeason = i => { seaI = i; trees.season(i); climbers(i); scene.traverse(o => { if (o.userData.dropsLeaves) o.visible = i !== 3; }); snow[0] = +(i === 3); uSea.value.set(...[[.9, 1.22, .72, 0], [1, 1, 1, 0], [1.05, .95, .85, 1], [1, 1, 1, 0]][i]); for (const b of document.querySelectorAll('.bseason b')) b.textContent = t(SEASONS[i]); setTime(timeI); try { localStorage.setItem('pok-season', i + 1); } catch { } }, nextTime = () => setTime(ROUND[(ROUND.indexOf(timeI) + 1) % 4]), nextSeason = () => setSeason((seaI + 1) % 4); setSeason(seaI); go(-424, 12);
  const setMode = (m, quiet) => { // keep the place if the new vehicle fits there, otherwise move to the nearest free spot
    const x = bike.x, z = bike.z, a = bike.a; toy.end(); crash.repair(); bike.setMode(m); setWords(m); const winter = m === 'sled' && seaI !== 3; if (winter) setSeason(3); // a sled needs snow if (state === 'intro') go(-424, 12); else if (!bike.fits(x, z, a, .05) || (bike.M.drive && surface(x, z) !== 'road')) { go(x, z); if (Math.hypot(bike.x - x, bike.z - z) > 3 && !quiet) ui.toast(t('toroad')); }
    if (winter) ui.toast(t('needsnow')); jobs.show(); runOn = false; $('#run').setAttribute('aria-pressed', false); $('#run').classList.remove('on'); body.classList.remove('learned'); bike.dist = 0; for (const e of document.querySelectorAll('.petonly')) e.hidden = m !== 'dog' && m !== 'cat'; try { localStorage.setItem('pok-mode', m); } catch { } labels(); };
  let runOn = false; for (const w of document.querySelectorAll('.modes')) for (const m of ORDER) { const b = document.createElement('button'); b.dataset.t = m; b.dataset.mode = m; b.onclick = () => { setMode(m); if (state === 'pause') resume(); }; w.append(b); }
  const start = { x: bike.x, z: bike.z, a: bike.a };
  const set = s => { state = s; if (s !== 'ride') $('#toast').classList.remove('on'); body.dataset.state = s; };
  const resume = () => { if (state === 'intro' || state === 'fly') return; set('ride'); audio.start(); audio.pause(false); };
  const pause = () => { if (state !== 'ride') return; set('pause'); $('#resume').focus({ preventScroll: true }); audio.pause(true); }, openMap = () => { if (state === 'map') return resume(); if (state !== 'ride' && state !== 'pause') return; set('map'); ui.big(bike, jobs.goal()); };
  const begin = () => { if (state !== 'intro') return; audio.start(); set('fly'); fly = 0; }; const labels = () => { ui.text(); document.querySelectorAll('.modes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === bike.mode)); $('#sound b').textContent = t(audio.muted ? 'off' : 'on'); for (const b of document.querySelectorAll('.btime b')) b.textContent = t(sky.t.id); for (const b of document.querySelectorAll('.bseason b')) b.textContent = t(SEASONS[seaI]); }; { let m = 'bike'; try { m = localStorage.getItem('pok-mode') || m; } catch { } setMode(MODES[m] ? m : 'bike', true); }
  $('#start').onclick = begin; $('#resume').onclick = resume; $('#bmap').onclick = $('#mini').onclick = openMap; $('#pmap').onclick = openMap; $('#bpause').onclick = pause; $('#mclose').onclick = resume; for (const b of document.querySelectorAll('.btime')) b.onclick = nextTime; for (const b of document.querySelectorAll('.bseason')) b.onclick = nextSeason; $('#sound').onclick = () => { audio.mute(!audio.muted); labels(); };
  for (const b of document.querySelectorAll('.lang')) b.onclick = () => { setLang(getLang() === 'hu' ? 'en' : 'hu'); ui.text(); jobs.show(); labels(); };
  // input
  const K = {}, inp = { go: 0, turn: 0, brake: false, sprint: false, movers: [] }, touch = { go: 0, turn: 0, brake: false };
  addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey) return; if (state === 'intro' && (e.code === 'Enter' || e.code === 'KeyW' || e.code === 'ArrowUp')) { e.preventDefault(); begin(); } if (e.code.startsWith('Arrow') || (e.code === 'Space' && state === 'ride')) e.preventDefault(); if (e.repeat) return; K[e.code] = true; if (/^Digit[1-9]$/.test(e.code) && state !== 'fly' && state !== 'map') setMode(ORDER[e.code[5] - 1]); if (e.code === 'KeyM') openMap(); if (e.code === 'Escape' || e.code === 'KeyP') state === 'ride' ? pause() : resume(); if (e.code === 'KeyT' && state === 'ride') { nextTime(); ui.toast(t(sky.t.id)); } if (e.code === 'KeyB' && state === 'ride') { nextSeason(); ui.toast(t(SEASONS[seaI])); } if ((e.code === 'Space' || e.code === 'KeyE') && state === 'ride') ring(); if (e.code === 'KeyF') toss(); if (e.code === 'KeyC' && state === 'ride') ui.toast(t(bike.view() ? 'viewout' : 'viewin')); if (e.code === 'KeyG' && state === 'ride') ui.toast(t(crash.toggle() ? 'crashon' : 'crashoff')); });
  addEventListener('keyup', e => K[e.code] = false); addEventListener('blur', () => { for (const k in K) K[k] = false; }); document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  let ringT = 0; const ring = () => { audio.bell(bike.mode); ringT = 1; }; $('#bbell').onclick = ring; $('#bthrow').onclick = toss;
  let drag = null; const view = $('#view');
  const fingers = new Map(); let pinch = 0; const spread = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  view.addEventListener('pointerdown', e => { fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (fingers.size === 2) { pinch = spread(); drag = null; return; } drag = { x: e.clientX, y: e.clientY, id: e.pointerId, l: bike.look, p: bike.pitch }; view.setPointerCapture(e.pointerId); });
  // outside (key C) the drag goes all the way round the vehicle, two fingers or the wheel pull the camera in and out
  const zoom = k => { bike.zoom = Math.max(.45, Math.min(2.6, bike.zoom * k)); idle = 0; bike.peek = null; };
  view.addEventListener('pointermove', e => { if (fingers.has(e.pointerId)) fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (state !== 'ride') return; if (fingers.size === 2 && pinch) { if (bike.outside) { const d = spread(); zoom(pinch / d); pinch = d; } return; } if (!drag || e.pointerId !== drag.id) return; const l = drag.l + (e.clientX - drag.x) * .005; bike.look = bike.outside ? l : Math.max(-2.6, Math.min(2.6, l)); bike.pitch = Math.max(-.6, Math.min(1.1, drag.p + (e.clientY - drag.y) * .004)); idle = 0; bike.peek = null; });
  const up = e => { fingers.delete(e.pointerId); if (fingers.size < 2) pinch = 0; if (!drag || drag.id === e.pointerId) drag = null; }; view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
  view.addEventListener('wheel', e => { if (state !== 'ride' || !bike.outside) return; e.preventDefault(); zoom(Math.exp(e.deltaY * .0012)); }, { passive: false });
  const stick = $('#stick'), nub = $('#stick i'); let sid = null; const mv = e => { const r = stick.getBoundingClientRect(), x = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / (r.width * .4))); touch.turn = x * Math.abs(x) ** .4; nub.style.transform = `translateX(${x * r.width * .32}px)`; }; stick.onpointerdown = e => { sid = e.pointerId; stick.setPointerCapture(sid); mv(e); }; stick.onpointermove = e => e.pointerId === sid && mv(e); stick.onpointerup = stick.onpointercancel = () => { sid = null; touch.turn = 0; nub.style.transform = ''; };
  const hold = (id, on, off) => { const b = $(id); b.onpointerdown = e => { b.setPointerCapture(e.pointerId); on(); b.classList.add('on'); }; b.onpointerup = b.onpointercancel = () => { off(); b.classList.remove('on'); }; }; $('#run').onclick = () => { runOn = !runOn; $('#run').setAttribute('aria-pressed', runOn); $('#run').classList.toggle('on', runOn); }; hold('#go', () => touch.go = 1, () => touch.go = 0); hold('#stop', () => touch.brake = true, () => touch.brake = false);
  const pads = () => { const p = navigator.getGamepads?.().find?.(Boolean); return p ? { turn: Math.abs(p.axes[0]) > .12 ? p.axes[0] : 0, go: p.buttons[7]?.value || +!!p.buttons[0]?.pressed, brake: p.buttons[6]?.value > .2 || p.buttons[1]?.pressed, sprint: p.buttons[5]?.pressed } : { turn: 0, go: 0 }; };
  const P0 = new T.Vector3(), P1 = new T.Vector3(), Q0 = new T.Quaternion(), look = new T.Vector3(), M = new T.Matrix4(), dir = new T.Vector3(), up3 = new T.Vector3(0, 1, 0);
  const orbit = a => { P0.set(-60 + Math.sin(a) * 330, 105 + Math.sin(a * 1.7) * 12, -60 + Math.cos(a) * 300); look.set(-60, 5 + height(-60, -60), -60); };
  const step = dt => {
    clock += dt; wind.value = clock;
    if (state === 'ride') {
      const g = pads(); inp.turn = (K.KeyD || K.ArrowRight ? 1 : 0) - (K.KeyA || K.ArrowLeft ? 1 : 0) || touch.turn || g.turn; inp.go = K.KeyW || K.ArrowUp ? 1 : touch.go || g.go; inp.brake = !!(K.KeyS || K.ArrowDown || touch.brake || g.brake); inp.sprint = !!(K.ShiftLeft || K.ShiftRight || g.sprint || runOn);
      inp.movers = []; for (const c of traffic.cars) if (Math.hypot(c.x - bike.x, c.z - bike.z) < 9) for (const o of [-1.3, 0, 1.3]) inp.movers.push({ x: c.x + Math.sin(c.a) * o, z: c.z + Math.cos(c.a) * o, r: .9, kind: 'car' }); for (const { L } of traffic.crowd) for (const m of L) if (Math.abs(m.x - bike.x) < 4 && Math.abs(m.z - bike.z) < 4) inp.movers.push({ x: m.x, z: m.z, r: .25, kind: 'person' });
      bike.update(dt, inp); tracks.update(bike); crash.update(dt); toy.update(bike, dt); if (bike.outside) { const k = (K.Period ? 1 : 0) - (K.Comma ? 1 : 0); if (k) { bike.look += k * dt * 1.8; idle = 0; bike.peek = null; } bike.look = Math.atan2(Math.sin(bike.look), Math.cos(bike.look)); }
      if (!drag && !bike.peek) { idle += dt; if (idle > .5 && Math.abs(bike.v) > 1.5) { const r = bike.outside ? 1.6 : 2.2; bike.look *= 1 - Math.min(1, dt * r); bike.pitch *= 1 - Math.min(1, dt * r); } } jobs.update(clock); ringT = Math.max(0, ringT - dt * 3); bike.bell.rotation.y = Math.sin(ringT * 30) * ringT * .1; if (bike.dist > 60) body.classList.add('learned');
      const near = traffic.cars.reduce((m, c) => Math.max(m, c.v > .5 ? 1 - Math.hypot(c.x - bike.x, c.z - bike.z) / 45 : 0), 0), tr = traffic.hev.trains.reduce((m, q) => Math.max(m, ...q.cars.map(c => c.visible ? 1 - Math.hypot(c.position.x - bike.x, c.position.z - bike.z) / 150 : 0)), 0); audio.update(dt, bike, { car: near, train: tr }, sky.t.night);
    }
    if (state !== 'pause' && state !== 'map') traffic.update(dt, clock, bike);
    if (state === 'intro') { orbit(clock * .05 + 3.6); camera.position.copy(P0); camera.lookAt(look); }
    else if (state === 'fly') {
      if (!fly) { P1.copy(camera.position); Q0.copy(camera.quaternion); } fly = Math.min(1, fly + dt / 4.2); const e = fly < .5 ? 4 * fly ** 3 : 1 - (-2 * fly + 2) ** 3 / 2; bike.pose(dt, clock); const T1 = camera.position.clone(), QT = camera.quaternion.clone(); camera.position.lerpVectors(P1, T1, e); camera.position.y = P1.y + (T1.y - P1.y) * (1 - (1 - e) ** 1.0) + Math.sin(e * Math.PI) * 14; camera.quaternion.slerpQuaternions(Q0, QT, e ** 1.3); if (fly >= 1) set('ride');
    } else { bike.pose(dt, clock); if (shake > .001) { camera.position.y += (Math.random() - .5) * shake; shake *= .85; } }
    camera.getWorldDirection(dir); bike.pets.hide(state !== 'intro' && !(state === 'fly' && fly < .8)); bike.show(state !== 'intro' && !(state === 'fly' && fly < .8)); sky.update(state === 'intro' ? look : camera.position, dt); trees(camera.position, dir); brush(camera.position); grass(camera.position, clock); fluff(camera.position, clock, renderer.domElement.height, seaI ? 0 : [1, .85, .3, .95][timeI]);
    if (state === 'ride' || state === 'fly') ui.frame(clock * 1000, bike, jobs.goal(), bike.look);
  };
  await tick(96); step(.016);
  // Warm up behind the loading screen: every vehicle, every shader (screen, shadow and mirror passes) and every buffer is drawn once, so nothing is left to build during play
  for (const m of ORDER) bike.build(m); for (const o of scene.children.slice(riders)) noSnow(o); bike.setNight(sky.t.night); { const hidden = [], culled = []; scene.traverse(o => { if (!o.visible) { hidden.push(o); o.visible = true; } if (o.frustumCulled) { culled.push(o); o.frustumCulled = false; } }); renderer.render(scene, camera); mirrors.draw(); for (const o of hidden) o.visible = false; for (const o of culled) o.frustumCulled = true; }
  renderer.render(scene, camera); await tick(100); body.classList.add('ready'); set('intro');
  let lt = performance.now(), slow = 0, frames = 0; renderer.setAnimationLoop(now => {
    const raw = Math.min(.25, (now - lt) / 1000); lt = now; let dt = Math.min(.1, raw); const n = Math.max(1, Math.ceil(dt / .034)); for (let i = 0; i < n - 1; i++) if (state === 'ride') { inp.movers.length = 0; bike.update(dt / n, inp); } step(dt / n * (state === 'ride' ? 1 : n)); mirrors.update(bike); renderer.render(scene, camera);
    if (++frames > 60) { slow = slow * .96 + raw * .04; if (frames % 90 === 0 && slow > 1 / 38 && pr > .75) { pr = Math.max(.75, pr - .25); size(); slow = 1 / 60; } } });
  if (import.meta.env.DEV || location.hash === '#debug') window.__ride = { T, mirrors, crash, tracks, toy, toss, near: (x, z) => { trees({ x, z }, null); brush({ x, z }); traffic.near({ x, z }); }, bike, go, setTime, setSeason, setMode, renderer, scene, camera, state: () => state, traffic, start, jobs, inp, K, set, info: () => ({ ...renderer.info.render, pr, ms: Math.round(slow * 1e4) / 10 }) };
}
boot().catch(e => { console.error(e); $('#sub').textContent = 'WebGL 2: ' + e.message; });
