// Outside view (key C) as an orbit: drag goes all the way round the vehicle, the wheel pulls in and out, , and . turn it, driving off
// brings it back behind; in crash mode a blow swings it once to the struck side. PORT=5199 node tests/orbit.mjs   (SHOTS=name saves pictures)
import './env.mjs';
import { chromium } from 'playwright-core';
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1280, height: 720 }, locale: 'hu-HU' }); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(`http://localhost:${process.env.PORT || 5199}/#debug`); await p.waitForFunction(() => document.body.classList.contains('ready'), null, { timeout: 90000 }); await p.click('#start'); await p.waitForFunction(() => __ride.state() === 'ride', null, { timeout: 30000 });
let bad = 0; const check = (ok, what) => { if (!ok) bad++; console.log(`${ok ? 'ok   ' : 'WRONG'} ${what}`); };
const SH = process.env.SHOTS, shot = async n => SH && p.screenshot({ path: `${SH}-${n}.jpg` });
// where the camera stands, as seen from the car: bearing (0 = straight behind, pi = in front), distance, and whether the car is in the picture
const cam = () => p.evaluate(() => { const { camera, bike, T } = __ride, dx = camera.position.x - bike.x, dz = camera.position.z - bike.z, back = Math.atan2(-Math.sin(bike.a), -Math.cos(bike.a)), q = Math.atan2(dx, dz) - back, c = new T.Vector3(bike.x, camera.position.y - 1, bike.z).project(camera); return { bear: Math.atan2(Math.sin(q), Math.cos(q)), d: Math.hypot(dx, dz), y: camera.position.y, on: Math.abs(c.x) < .6 }; });
await p.evaluate(() => { __ride.setMode('car'); __ride.go(-200, -293); }); await p.waitForTimeout(500); await p.keyboard.press('c'); await p.waitForTimeout(800);
const c0 = await cam(); check(Math.abs(c0.bear) < .3 && c0.on, `C: behind the car (bearing ${c0.bear.toFixed(2)}, ${c0.d.toFixed(1)} m)`);
// drag the mouse far to the right: past the side to the front, which inside the cabin is capped at 2.6 rad
await p.mouse.move(400, 360); await p.mouse.down(); for (let i = 1; i <= 20; i++) await p.mouse.move(400 + i * 33, 360); await p.mouse.up(); await p.waitForTimeout(400);
const c1 = await cam(); check(Math.abs(c1.bear) > 2.7 && c1.on, `drag: round to the front (bearing ${c1.bear.toFixed(2)})`); await shot('front');
await p.mouse.move(640, 360); for (let i = 0; i < 5; i++) { await p.mouse.wheel(0, 300); await p.waitForTimeout(60); } await p.waitForTimeout(1200);
const c2 = await cam(); check(c2.d > c1.d * 1.5, `wheel out: ${c1.d.toFixed(1)} → ${c2.d.toFixed(1)} m`); await shot('far');
for (let i = 0; i < 8; i++) { await p.mouse.wheel(0, -300); await p.waitForTimeout(60); } await p.waitForTimeout(1200);
const c3 = await cam(); check(c3.d < c1.d, `wheel in: ${c3.d.toFixed(1)} m`);
await p.keyboard.down('Period'); await p.waitForTimeout(700); await p.keyboard.up('Period'); const c4 = await cam(); check(Math.abs(Math.atan2(Math.sin(c4.bear - c3.bear), Math.cos(c4.bear - c3.bear))) > .6, `. turns it (${c3.bear.toFixed(2)} → ${c4.bear.toFixed(2)})`);
// standing still it stays where it was put; driving off it comes back behind
await p.waitForTimeout(1500); const c5 = await cam(); check(Math.abs(c5.bear - c4.bear) < .1, `standing: stays (${c5.bear.toFixed(2)})`);
await p.evaluate(async () => { const { K } = __ride; K.KeyW = true; for (let i = 0; i < 200; i++) await new Promise(requestAnimationFrame); K.KeyW = false; });
const c6 = await cam(); check(Math.abs(c6.bear) < .35, `driving off: back behind (bearing ${c6.bear.toFixed(2)})`);
// crash mode: ram a wall nose first; the camera swings to the front corner
await p.keyboard.press('g'); await p.evaluate(() => { __ride.bike.zoom = 1; __ride.go(-200, -293); }); await p.waitForTimeout(500);
const hit = await p.evaluate(async () => { const { bike, K } = __ride; bike.v = 11; K.KeyW = true; let n = 0; for (let j = 0; j < 240; j++) { await new Promise(requestAnimationFrame); if (bike.dmg?.blows) { n = bike.dmg.blows; break; } } K.KeyW = false; bike.v = 0; return { n, peek: !!bike.peek }; });
await p.waitForTimeout(2200); const c7 = await cam(); check(hit.n > 0 && hit.peek && Math.abs(c7.bear) > 1.4 && c7.on, `crash: blow ${hit.n}, camera swung to the struck side (bearing ${c7.bear.toFixed(2)})`); await shot('crash');
await p.keyboard.press('c'); check(await p.evaluate(() => !__ride.bike.outside && __ride.bike.zoom === 1), 'C again: inside');
check(!errs.length, `no page errors ${errs.join('; ')}`);
await b.close(); console.log(bad ? `FAILED ${bad}` : 'OK'); process.exit(bad ? 1 : 0);
