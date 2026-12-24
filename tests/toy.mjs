// Throwing the toy: it lands and stays on the ground, never goes through it or a wall, and the animal gets to it.
// First a real throw on the keyboard and on the phone, then the same physics from 400 places all over the estate. PORT=5245 node tests/toy.mjs
import './env.mjs';
import { chromium } from 'playwright-core';
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), url = `http://localhost:${process.env.PORT || 5199}/#debug`, errs = []; let bad = 0;
const open = async o => { const p = await b.newPage(o); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text().slice(0, 300))); await p.goto(url); await p.waitForFunction(() => document.body.classList.contains('ready'), null, { timeout: 90000 }); await p.click('#start'); await p.waitForFunction(() => __ride.state() === 'ride', null, { timeout: 20000 }); return p; };
const p = await open({ viewport: { width: 1000, height: 640 }, locale: 'hu-HU' });
for (const mode of ['dog', 'cat']) {
  await p.evaluate(m => { __ride.setMode(m); __ride.go(-200, -293); }, mode); await p.waitForTimeout(800); await p.keyboard.press('f');
  const R = await p.evaluate(async () => { const { toy, bike } = __ride, { height } = await import('/src/terrain.js'), seen = new Set(); let under = 0, near = 9, far = 0, rest = false, lowest = 9;
    for (let i = 0; i < 900 && (toy.state || !i); i++) { await new Promise(requestAnimationFrame); if (!toy.state) break; const s = toy.at, h = s.y - height(s.x, s.z); seen.add(toy.state); if (toy.state !== 'carried') { if (h < .045) under++; if (toy.state === 'thrown') { far = Math.max(far, Math.hypot(s.x - bike.x, s.z - bike.z)); lowest = Math.min(lowest, h); } } near = Math.min(near, Math.hypot(bike.pets.at.x - s.x, bike.pets.at.z - s.z)); if (s.rest && h < .06) rest = true; }
    return { states: [...seen], under, rest, lowest: +lowest.toFixed(3), far: +far.toFixed(1), petToToy: +near.toFixed(2), done: !toy.state }; });
  const ok = !R.under && R.done && R.far > 2 && R.petToToy < .5 && R.states.includes(mode === 'dog' ? 'carried' : 'played'); if (!ok) bad++;
  console.log(`${mode} (F): ${ok ? 'ok' : 'WRONG'} ${JSON.stringify(R)}`);
}
const E = await p.evaluate(async () => {
  const { toy, bike, go } = __ride, g = await import('/src/geo.js'), { height } = await import('/src/terrain.js'), hand = new __ride.T.Vector3(); let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const out = { throws: 0, under: 0, inWall: 0, restless: 0, lost: 0, worst: [] };
  for (const mode of ['dog', 'cat']) { __ride.setMode(mode, true); for (let i = 0; i < 200; i++) {
    go(-450 + rnd() * 880, -440 + rnd() * 640); bike.a = rnd() * 6.28; bike.pets.at.far = 1; bike.pets.update(bike, .033, 0, hand); if (!toy.toss(bike)) continue; out.throws++;
    const r = mode === 'dog' ? .05 : .055; let under = 0, wall = 0, got = false, rested = false, still = 0;
    for (let k = 0; k < 900 && toy.state; k++) { toy.update(bike, .033); bike.pets.update(bike, .033, k * .033, hand); if (!toy.state) break; const s = toy.at; if (toy.state === 'carried' || toy.state === 'played') got = true; if (toy.state !== 'carried') { if (s.y < height(s.x, s.z) + r - .005) under++; if (g.bld(s.x, s.z) < r + .2) wall++; } if (s.rest) rested = true; }
    // the same throw with no animal about: the toy by itself must come to rest
    toy.end(); toy.toss(bike); bike.pets.at.x = 1e4; for (let k = 0; k < 400; k++) { bike.pets.at.x = 1e4; toy.update(bike, .033); if (toy.state && toy.at.rest) { rested = true; break; } } if (!rested) out.restless++; toy.end();
    if (under) out.under++; if (wall) out.inWall++; if (!got) { out.lost++; if (out.worst.length < 5) out.worst.push([Math.round(bike.x), Math.round(bike.z), mode]); }
  } }
  return out;
});
if (E.under || E.inWall || E.restless || E.lost > E.throws * .03) bad++;
console.log(`estate: ${E.throws} throws; through the ground ${E.under}, into a wall ${E.inWall}, never stops ${E.restless}, animal did not get to it ${E.lost} ${JSON.stringify(E.worst)}`);
const q = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'en-GB' }), shown = () => q.evaluate(() => { const e = document.querySelector('#bthrow'); return !e.hidden && e.getBoundingClientRect().width > 40 ? e.textContent : null; });
await q.evaluate(() => __ride.setMode('bike')); const onBike = await shown(); await q.evaluate(() => { __ride.setMode('cat'); __ride.go(-200, -293); }); await q.waitForTimeout(400); const onCat = await shown(); await q.tap('#bthrow'); await q.waitForTimeout(200); const flying = await q.evaluate(() => __ride.toy.state);
if (onBike || onCat !== 'Throw yarn' || flying !== 'thrown') bad++;
console.log(`phone: button on the bike ${JSON.stringify(onBike)}, with the cat ${JSON.stringify(onCat)}, after a tap the toy is ${JSON.stringify(flying)}`);
console.log('errors', JSON.stringify([...new Set(errs)])); await b.close(); console.log(bad || errs.length ? 'FAIL' : 'OK'); process.exit(bad || errs.length ? 1 : 0);
