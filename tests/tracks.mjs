// Tracks in the snow: in winter every wheeled vehicle leaves a strip per wheel behind it, on grass and on the road alike; in the
// other seasons none, and leaving winter wipes them. PORT=5199 node tests/tracks.mjs     (needs the dev server; SHOTS=name saves pictures)
import './env.mjs';
import { chromium } from 'playwright-core';
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1280, height: 720 }, locale: 'hu-HU' }); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(`http://localhost:${process.env.PORT || 5199}/#debug`); await p.waitForFunction(() => document.body.classList.contains('ready'), null, { timeout: 90000 }); await p.click('#start'); await p.waitForFunction(() => __ride.state() === 'ride', null, { timeout: 30000 });
let bad = 0; const check = (ok, what) => { if (!ok) bad++; console.log(`${ok ? 'ok   ' : 'WRONG'} ${what}`); };
// drive a curve for two seconds from a spot on the given surface
const drive = (m, x, z) => p.evaluate(async ([m, x, z]) => { const { bike, K, tracks } = __ride; __ride.setMode(m); __ride.go(x, z); await new Promise(r => setTimeout(r, 300)); const n0 = tracks.count; K.KeyW = true; K.KeyD = true; for (let i = 0; i < 120; i++) await new Promise(requestAnimationFrame); K.KeyW = K.KeyD = false; return { n: tracks.count - n0, surf: bike.surf, dist: bike.dist }; }, [m, x, z]);
await p.evaluate(() => __ride.setSeason(1)); const summer = await drive('car', -200, -293); check(summer.n === 0, `summer, car: no tracks (${summer.n})`);
await p.evaluate(() => __ride.setSeason(3));
const want = { car: 4, moto: 2, bike: 2, scooter: 2, pram: 4 };
for (const m of Object.keys(want)) { const r = await drive(m, -200, -293); check(r.n >= want[m] * 3, `winter, ${m} on ${r.surf}: ${r.n} strips`); }
const walk = await drive('walk', -200, -293); check(walk.n === 0, `winter, on foot: no wheel tracks (${walk.n})`);
// on grass: find a lawn spot near the start
const lawn = await p.evaluate(async () => { const g = await import('/src/geo.js'); for (let r = 4; r < 300; r += 3) for (let q = 0; q < 6.28; q += .3) { const x = -200 + Math.cos(q) * r, z = -293 + Math.sin(q) * r; if (g.bld(x, z) > 3.5 && [[0, 0], [6, 0], [-6, 0], [0, 6], [0, -6], [4, 4], [-4, -4]].every(([a, c]) => g.surface(x + a, z + c) === 'grass')) return [x, z]; } });
const g1 = await drive('car', ...lawn); check(g1.n >= 12, `winter, car on grass at ${lawn.map(v => v.toFixed(0))}: ${g1.n} strips`);
if (process.env.SHOTS) { await p.keyboard.press('c'); await p.evaluate(async () => { __ride.bike.look = 2.4; }); await p.waitForTimeout(1500); await p.screenshot({ path: `${process.env.SHOTS}-grass.jpg` }); await p.keyboard.press('c'); }
await p.evaluate(() => __ride.setSeason(0)); check(await p.evaluate(() => __ride.tracks.count === 0 && !__ride.tracks.mesh.visible) || await p.evaluate(async () => { await new Promise(requestAnimationFrame); await new Promise(requestAnimationFrame); return __ride.tracks.count === 0; }), 'spring: the tracks are gone');
check(!errs.length, `no page errors ${errs.join('; ')}`);
await b.close(); console.log(bad ? `FAILED ${bad}` : 'OK'); process.exit(bad ? 1 : 0);
