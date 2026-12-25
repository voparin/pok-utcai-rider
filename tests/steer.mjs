// The steering turns the way we go: holding right (D), the car's wheel turns clockwise and the handlebars of the bike, scooter and motorbike point the front wheel to the right,
// and the vehicle itself goes right (docs/visszajelzesek.md: the car's wheel turned the wrong way). PORT=5199 node tests/steer.mjs
import './env.mjs';
import { chromium } from 'playwright-core';
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 800, height: 500 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(`http://localhost:${process.env.PORT || 5199}/#debug`); await p.waitForFunction(() => document.body.classList.contains('ready'), null, { timeout: 90000 }); await p.click('#start'); await p.waitForFunction(() => __ride.state() === 'ride', null, { timeout: 30000 });
let bad = 0;
for (const mode of ['bike', 'scooter', 'moto', 'car']) {
  await p.evaluate(m => { __ride.setMode(m); __ride.go(-200, -293); }, mode); await p.waitForTimeout(500);
  const rest = await p.evaluate(() => { const { T, bike, camera } = __ride, r = bike.rides[bike.mode], rig = bike.rig, helm = r.g.getObjectByName('helm'), part = helm || r.bars, cam = camera.getWorldPosition(new T.Vector3());
    const q = camera.getWorldQuaternion(new T.Quaternion()), right = new T.Vector3(1, 0, 0).applyQuaternion(q), up = new T.Vector3(0, 1, 0).applyQuaternion(q), fwd = new T.Vector3(0, 0, -1).applyQuaternion(q); fwd.y = 0; fwd.normalize();
    const P = helm ? helm.getWorldPosition(new T.Vector3()).addScaledVector(up, .18) : (part.getObjectByName('wheel-f') || part).getWorldPosition(new T.Vector3()).addScaledVector(fwd, .3);
    const R = rig.worldToLocal(cam.clone().add(right)).sub(rig.worldToLocal(cam.clone())); window.__st = { L: part.worldToLocal(P.clone()), P0: rig.worldToLocal(P.clone()), R, a: bike.a }; return { has: !!part }; });
  if (!rest.has) { console.log(mode, 'no steering part'); bad++; continue; }
  await p.evaluate(() => { __ride.K.KeyW = true; __ride.K.KeyD = true; }); await p.waitForTimeout(700);
  const R = await p.evaluate(() => { const { T, bike } = __ride, r = bike.rides[bike.mode], part = r.g.getObjectByName('helm') || r.bars, s = window.__st, P = bike.rig.worldToLocal(part.localToWorld(s.L.clone())); __ride.K.KeyW = false; __ride.K.KeyD = false;
    const turn = Math.atan2(Math.sin(bike.a - s.a), Math.cos(bike.a - s.a)); return { steer: +bike.steer.toFixed(3), side: +P.sub(s.P0).dot(s.R).toFixed(3), turn: +turn.toFixed(3) }; });
  const ok = R.steer > 0 && R.side > .01 && R.turn < 0; if (!ok) bad++;
  console.log(`${mode}: steer ${R.steer}, steering part moved ${R.side} m to the right, heading ${R.turn} rad ${ok ? 'ok' : 'WRONG'}`);
  await p.waitForTimeout(300);
}
console.log('errors', errs); await b.close(); console.log(bad ? `FAIL: ${bad}` : 'OK: every steering turns the way we go'); process.exit(bad ? 1 : 0);
