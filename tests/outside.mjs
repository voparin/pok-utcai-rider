// Key C: the camera goes outside, behind and above the vehicle, so the vehicle (bent, in crash mode) is in the picture; C again puts it
// back in the rider's head. The head is drawn only outside. PORT=5199 node tests/outside.mjs     (needs the dev server; SHOTS=name saves pictures)
import './env.mjs';
import { chromium } from 'playwright-core';
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1280, height: 720 }, locale: 'hu-HU' }); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(`http://localhost:${process.env.PORT || 5199}/#debug`); await p.waitForFunction(() => document.body.classList.contains('ready'), null, { timeout: 90000 }); await p.click('#start'); await p.waitForFunction(() => __ride.state() === 'ride', null, { timeout: 30000 });
let bad = 0; const check = (ok, what) => { if (!ok) bad++; console.log(`${ok ? 'ok   ' : 'WRONG'} ${what}`); };
await p.keyboard.press('g');
for (const m of ['car', 'moto', 'bike', 'scooter', 'walk']) {
  await p.evaluate(m => { __ride.setMode(m); __ride.go(-200, -293); }, m); await p.waitForTimeout(600);
  const inside = await p.evaluate(() => { const { camera, bike } = __ride; return Math.hypot(camera.position.x - bike.x, camera.position.z - bike.z); });
  await p.keyboard.press('c'); const toast = await p.textContent('#toast'); await p.waitForTimeout(900);
  const out = await p.evaluate(() => { const { camera, bike, T } = __ride; const r = bike.rides[bike.mode].g, box = new T.Box3().setFromObject(r), c = box.getCenter(new T.Vector3()).project(camera); let head = false; r.traverse(o => { if (o.name === 'head' && o.material.colorWrite !== false) head = true; }); return { d: Math.hypot(camera.position.x - bike.x, camera.position.z - bike.z), sx: c.x, sy: c.y, sz: c.z, head }; });
  check(toast === 'Külső nézet' && out.d > inside + 1.5 && Math.abs(out.sx) < .5 && Math.abs(out.sy) < .8 && out.sz < 1 && out.head, `${m}: C goes outside (${inside.toFixed(1)} → ${out.d.toFixed(1)} m, vehicle on screen at ${out.sx.toFixed(2)},${out.sy.toFixed(2)}, head ${out.head})`);
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}-${m}.jpg` });
  await p.keyboard.press('c'); await p.waitForTimeout(300);
  const back = await p.evaluate(() => { const { camera, bike } = __ride; let head = false; bike.rides[bike.mode].g.traverse(o => { if (o.name === 'head' && o.material.colorWrite !== false) head = true; }); return { d: Math.hypot(camera.position.x - bike.x, camera.position.z - bike.z), head }; });
  check(back.d < inside + .3 && !back.head, `${m}: C again is back inside (${back.d.toFixed(1)} m), head hidden`);
}
// crash mode on, outside: the car's own shell is what bends, and none of the cabin shows through it
await p.evaluate(() => { __ride.setMode('car'); __ride.go(-200, -293); }); await p.waitForTimeout(500); await p.keyboard.press('c');
for (let i = 0; i < 3; i++) await p.evaluate(async () => { const { bike, K } = __ride; bike.v = 12; K.KeyW = true; for (let j = 0; j < 200; j++) { await new Promise(requestAnimationFrame); if (j > 10 && Math.abs(bike.v) < .5) break; } K.KeyW = false; bike.v = 0; });
const sh = await p.evaluate(() => { const g = __ride.bike.rides.car.g; let bent = 0, shown = 0; for (const o of g.children) { if (o.name === 'shell') o.traverse(m => { if (m.userData.whole) bent++; }); else if (!/^wing/.test(o.name) && o.name !== 'cracks' && o.visible) shown++; } return { t: __ride.bike.dmg?.total || 0, bent, shown, cracks: g.getObjectByName('cracks').visible && g.getObjectByName('cracks-out').visible }; });
check(sh.t > .2 && sh.bent > 0 && sh.shown === 0 && sh.cracks, `car outside, crash: damage ${sh.t.toFixed(2)}, shell parts bent ${sh.bent}, cabin parts shown ${sh.shown}, cracks on the outer windscreen ${sh.cracks}`);
if (process.env.SHOTS) { await p.evaluate(() => { __ride.bike.place(-200, -293, __ride.bike.a); __ride.bike.look = 2.6; }); await p.waitForTimeout(1500); await p.screenshot({ path: `${process.env.SHOTS}-crash.jpg` }); await p.evaluate(() => { __ride.bike.look = 0; }); }
await p.keyboard.press('c'); const cab = await p.evaluate(() => __ride.bike.rides.car.g.children.filter(o => o.name !== 'shell' && o.name !== 'cracks' && !/^wing/.test(o.name) && o.visible).length);
check(cab > 0 && await p.evaluate(() => { const g = __ride.bike.rides.car.g; return !g.getObjectByName('shell').visible && !g.getObjectByName('cracks-out').visible; }), `back inside: cabin shown again (${cab}), shell and outer cracks hidden`);
check(!errs.length, `no page errors ${errs.join('; ')}`);
await b.close(); console.log(bad ? `FAILED ${bad}` : 'OK'); process.exit(bad ? 1 : 0);
