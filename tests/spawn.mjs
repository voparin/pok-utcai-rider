// Wherever a ride begins, the picture is the estate: the camera is not inside anything, and of our own things only the chosen vehicle is drawn, over no more of the view than that vehicle needs.
// Every mode saved from last time × the start after "Set off" and every "Jump to" place. No mode is switched inside the page: that would hide what a start leaves behind.
// PORT=5245 node tests/spawn.mjs     (needs the dev server; SHOTS=name saves tests/out/<name>-<mode>.jpg)
import './env.mjs';
import { chromium } from 'playwright-core';
// largest share of the view our own model may take within 1 m: the car's cabin is the widest thing, the others have bars, hands and a basket or a sled
const OWN = { walk: .12, sled: .3, bike: .3, scooter: .3, moto: .3, car: .65, dog: .12, cat: .12, gecko: .15 };
const MODES = (process.env.MODES || Object.keys(OWN).join()).split(','), url = `http://localhost:${process.env.PORT || 5199}/#debug`;
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
let total = 0, checks = 0; const errs = [], kinds = {};
for (const mode of MODES) {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(m => localStorage.setItem('pok-mode', m), mode); await p.goto(url); await p.waitForFunction(() => document.body.classList.contains('ready'), null, { timeout: 90000 });
  await p.click('#start'); await p.waitForFunction(() => __ride.state() === 'ride', null, { timeout: 30000 }); await p.waitForTimeout(500);
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}-${mode}.jpg`, quality: 60 });
  const places = await p.evaluate(async () => [null, ...(await import('/src/game.js')).PLACES]), bad = []; let worst = 0;
  for (const q of places) {
    if (q) { await p.evaluate(q => __ride.go(q.x, q.z), q); await p.waitForTimeout(350); }
    const r = await p.evaluate(async () => {
      const { T, bike, scene, camera, renderer } = __ride, { bld } = await import('/src/geo.js'), shown = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; }, under = (o, top) => { for (; o; o = o.parent) if (o === top) return true; return false; };
      scene.updateMatrixWorld(true); camera.updateMatrixWorld(true);
      const extra = Object.keys(bike.rides).filter(k => k !== bike.mode && shown(bike.rides[k].g));
      // our own: the vehicle with its rider, the pet and its lead
      const mine = o => under(o, bike.rig) || Object.values(bike.pets.all).some(q => under(o, q.g)) || o.material.color?.getHexString() === '7a1f1a';
      // the view cut off at 1 m, every drawn thing painted by what it is: ours red, anything else green with its class. Much faster than rays through the whole estate.
      const KINDS = ['other', 'ground', 'building', 'car', 'veg'], paint = new Map(), flat = (m, g) => { const k = m.uuid + g; if (!paint.has(k)) { const q = new T.MeshBasicMaterial({ side: T.DoubleSide, fog: false, toneMapped: false, alphaMap: m.alphaMap, alphaTest: m.alphaTest, map: m.alphaTest ? m.map : null }); q.defines = { ...m.defines }; /* NO_TERRAIN: whether the shader lifts it with the ground */ q.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'gl_FragColor = vec4(diffuse, 1.);'); }; q.customProgramCacheKey = () => 'flat'; q.color.setRGB(g ? 0 : 1, g / 10, 0, T.LinearSRGBColorSpace); paint.set(k, q); } return paint.get(k); };
      const swapped = [], hidden = [];
      // only what is really drawn: not the sky, not the grass blades, not the head that is there for its shadow alone, not what one sees through
      scene.traverse(o => { if (!o.visible || !(o.isMesh || o.isPoints || o.isLine || o.isSprite)) return; const m = [o.material].flat()[0]; if (!o.isMesh || m.colorWrite === false || ['sky', 'grass'].includes(o.userData.cls) || (m.transparent && m.opacity < .5) || m.blending === T.AdditiveBlending) { hidden.push(o); return; } const g = mine(o) ? 0 : Math.max(0, KINDS.indexOf(o.userData.cls)) + 1; swapped.push([o, o.material]); o.material = flat(m, g); });
      for (const o of hidden) o.visible = false;
      const W = 160, H = 90, rt = new T.WebGLRenderTarget(W, H), px = new Uint8Array(W * H * 4), was = { far: camera.far, bg: scene.background, col: renderer.getClearColor(new T.Color()), a: renderer.getClearAlpha(), sh: renderer.shadowMap.autoUpdate };
      camera.far = 1; camera.updateProjectionMatrix(); scene.background = null; renderer.setClearColor(0, 1); renderer.shadowMap.autoUpdate = false;
      renderer.setRenderTarget(rt); renderer.render(scene, camera); renderer.readRenderTargetPixels(rt, 0, 0, W, H, px); renderer.setRenderTarget(null); rt.dispose();
      camera.far = was.far; camera.updateProjectionMatrix(); scene.background = was.bg; renderer.setClearColor(was.col, was.a); renderer.shadowMap.autoUpdate = was.sh;
      for (const [o, m] of swapped) o.material = m; for (const o of hidden) o.visible = true;
      let own = 0, other = 0; const what = {}, n = W * H;
      for (let i = 0; i < n * 4; i += 4) { if (px[i] > 128) own++; else if (px[i + 1] > 10) { other++; const k = KINDS[Math.round(px[i + 1] / 25.5) - 1]; what[k] = (what[k] || 0) + 1; } }
      // a roof or anything else close overhead, our own vehicle apart
      const R = new T.Raycaster(camera.position, new T.Vector3(0, 1, 0), 0, 4); R.camera = camera;
      const roofs = scene.children.filter(o => ['building', 'car'].includes(o.userData.cls)), up = R.intersectObjects(roofs, true).find(h => shown(h.object));
      return { extra, own: own / n, other: other / n, what, roof: up ? +up.distance.toFixed(1) : 0, wall: +bld(camera.position.x, camera.position.z).toFixed(2), at: [+bike.x.toFixed(1), +bike.z.toFixed(1)] };
    });
    checks++; worst = Math.max(worst, r.own);
    const f = [r.extra.length && `also drawn: ${r.extra.join(' ')}`, r.own > OWN[mode] && `own model covers ${(r.own * 100).toFixed(0)} %`, (r.other > .1 || r.other > .005 && Object.keys(r.what).some(k => k !== 'veg')) /* a leaf at the edge of the view is a tree beside the path; more is standing in it */ && `inside or against ${Object.keys(r.what).join(' ')} (${(r.other * 100).toFixed(0)} % of the view under 1 m)`, r.roof && `roof ${r.roof} m overhead`, r.wall < .2 && `in a building (${r.wall} m)`].filter(Boolean);
    if (f.length) { bad.push(`  ${q ? q.n[1] : 'start'} [${r.at}]: ${f.join('; ')}`); for (const x of f) { const k = x.split(/[:({ ]/)[0]; kinds[k] = (kinds[k] || 0) + 1; } }
  }
  total += bad.length; console.log(`${mode}: ${places.length - bad.length}/${places.length} clear, own model at most ${(worst * 100).toFixed(0)} % (limit ${OWN[mode] * 100} %)`); if (bad.length) console.log(bad.join('\n'));
  await p.close();
}
await b.close(); console.log('errors', JSON.stringify([...new Set(errs)]));
console.log(total || errs.length ? `FAIL: ${total} of ${checks} starts blocked ${JSON.stringify(kinds)}` : `OK: ${checks} starts clear`); process.exit(total || errs.length ? 1 : 0);
