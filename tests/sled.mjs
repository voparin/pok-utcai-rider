// The sled (in the pram's place): winter comes with it, gravity runs it down the two built hills, the legs move it and take it up them,
// the heels stop it, it steers the way of the key, barely moves without snow and leaves two runner strips.
// PORT=5199 node tests/sled.mjs     (needs the dev server; SHOTS=name saves pictures)
import './env.mjs';
import { chromium } from 'playwright-core';
const url = `http://localhost:${process.env.PORT || 5199}/#debug`;
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, locale: 'hu-HU' }), p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
let bad = 0; const check = (ok, what) => { if (!ok) bad++; console.log(`${ok ? 'ok   ' : 'WRONG'} ${what}`); };
const open = async again => { await (again ? p.reload() : p.goto(url)); await p.waitForFunction(() => document.body.classList.contains('ready'), null, { timeout: 90000 }); await p.click('#start'); await p.waitForFunction(() => __ride.state() === 'ride', null, { timeout: 30000 }); };
// a stored mode of the old pram must not break the start
await ctx.addInitScript(() => { if (!sessionStorage.getItem('seen')) { sessionStorage.setItem('seen', 1); localStorage.setItem('pok-mode', 'pram'); localStorage.setItem('pok-season', '2'); } });
await open();
check(await p.evaluate(() => __ride.bike.mode === 'bike') && !errs.length, 'stored mode "pram": starts on the bicycle, no errors');
const order = await p.evaluate(async () => (await import('/src/modes.js')).ORDER);
check(order[1] === 'sled' && !order.includes('pram') && await p.evaluate(() => [...document.querySelectorAll('#intro .modes button')][1].textContent) === 'Szánkóval', `second mode and second button: ${order[1]}`);
await p.keyboard.press('2'); await p.waitForTimeout(400);
const w = await p.evaluate(() => ({ m: __ride.bike.mode, s: document.querySelector('.bseason b').textContent, toast: document.querySelector('#toast').textContent }));
check(w.m === 'sled' && w.s === 'Tél' && /tél/.test(w.toast), `key 2 in summer: ${w.m}, season ${w.s}, "${w.toast}"`);
// everything below steps the physics itself, 60 times a second, with the keys given
await p.evaluate(async () => {
  const { bike, jobs } = __ride, { height, slope } = await import('/src/terrain.js'), G = await import('/src/geo.js');
  const step = (keys, sec, each) => { const I = { go: 0, turn: 0, brake: false, sprint: false, movers: [], ...keys }; for (let i = 0; i < sec * 60; i++) { bike.update(1 / 60, I); if (each && each(i / 60)) return i / 60; } return sec; };
  const summit = (x, z) => { let m = [x, z, -1e9]; for (let X = x - 10; X <= x + 10; X += .5) for (let Z = z - 10; Z <= z + 10; Z += .5) { const h = height(X, Z); if (h > m[2]) m = [X, Z, h]; } return m; };
  const clear = (x, z, r) => G.bld(x, z) > r + 1 && G.obstacles(x, z).every(o => Math.hypot(o.x - x, o.z - z) > o.r + r);
  // a level, open stretch of lawn
  const flat = () => { for (let r = 5; r < 400; r += 4) for (let q = 0; q < 6.28; q += .2) { const x = -200 + Math.cos(q) * r, z = -250 + Math.sin(q) * r; for (let a = 0; a < 6.28; a += .5) { let ok = true; for (let d = -4; d <= 45 && ok; d++) { const X = x + Math.sin(a) * d, Z = z + Math.cos(a) * d; ok = G.surface(X, Z) === 'grass' && Math.abs(slope(X, Z, a)) < .015 && clear(X, Z, 1); } if (ok) return [x, z, a]; } } };
  window.T_ = { step, summit, flat: flat(), height, slope, clear };
});
for (const [name, hx, hz, need] of [['big hill', -150, -85, 4], ['small hill', 6, -98, 2.5]]) {
  const r = await p.evaluate(([hx, hz]) => {
    const { bike } = __ride, { step, summit, height, slope } = T_, [sx, sz, sh] = summit(hx, hz), out = { top: sh, runs: [], climbs: [], grade: 0 };
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, x = sx + Math.sin(a) * 2, z = sz + Math.cos(a) * 2; for (let d = 1; d < 15; d += .5) out.grade = Math.max(out.grade, -slope(sx + Math.sin(a) * d, sz + Math.cos(a) * d, a));
      // down: no key at all
      bike.place(x, z, a); let v = 0; step({}, 30, () => { v = Math.max(v, bike.v); }); out.runs.push({ a, v, drop: height(x, z) - height(bike.x, bike.z), dist: Math.hypot(bike.x - x, bike.z - z), x, z });
      // up: from 16 m out, kicking at the summit
      const fx = sx + Math.sin(a) * 16, fz = sz + Math.cos(a) * 16; let open = true; for (let d = 2; d <= 16; d += .5) open &&= T_.clear(sx + Math.sin(a) * d, sz + Math.cos(a) * d, .5); if (!open) continue; bike.place(fx, fz, a + Math.PI); let min = 9, up = false; const t = step({ go: 1 }, 40, () => { const dx = sx - bike.x, dz = sz - bike.z, d = Math.hypot(dx, dz); if (d < 9) min = Math.min(min, bike.v); if (d < 1.5) return up = true; const q = Math.atan2(dx, dz) - bike.a; if (Math.abs(Math.atan2(Math.sin(q), Math.cos(q))) > .05) bike.a += Math.atan2(Math.sin(q), Math.cos(q)) * .1; }); out.climbs.push({ i, up, t, min, at: [bike.x, bike.z].map(Math.round), rise: sh - height(fx, fz) });
    }
    return out;
  }, [hx, hz]);
  const best = r.runs.reduce((m, q) => q.v > m.v ? q : m), ups = r.climbs.filter(c => c.up), slow = Math.min(...ups.map(c => c.min));
  check(best.v > need, `${name} (${Math.max(...r.climbs.map(c => c.rise)).toFixed(1)} m, steepest ${(r.grade * 100).toFixed(0)} %): without a key it gains ${best.v.toFixed(1)} m/s (${(best.v * 3.6).toFixed(0)} km/h), glides ${best.dist.toFixed(0)} m; ${r.runs.filter(q => q.v > 1.5).length} of 16 directions run`);
  check(r.climbs.length >= 4 && ups.length === r.climbs.length, `${name}: W takes it up from ${ups.length} of ${r.climbs.length} sides, slowest ${slow.toFixed(1)} m/s, ${Math.max(...ups.map(c => c.t)).toFixed(0)} s at most for 16 m`);
  await p.evaluate(([a, q]) => { window[a] = q; }, [name === 'big hill' ? 'BIG' : 'SMALL', best]);
}
const f = await p.evaluate(() => {
  const { bike } = __ride, { step, flat: [x, z, a] } = T_, o = {};
  bike.place(x, z, a); step({ go: 1 }, 8); o.kick = bike.v; step({ go: 1, sprint: true }, 4); o.hard = bike.v;
  o.rest = step({}, 60, () => bike.v === 0); o.stopped = bike.v;
  bike.place(x, z, a); bike.v = 5; const x0 = bike.x, z0 = bike.z; step({}, 60, () => bike.v === 0); o.glide = Math.hypot(bike.x - x0, bike.z - z0);
  bike.place(x, z, a); bike.v = 5; o.brake = step({ brake: true }, 10, () => bike.v === 0); step({ brake: true }, 1); o.held = bike.v;
  bike.place(x, z, a); bike.v = 0; step({ brake: true }, 2); o.back = bike.v;
  bike.place(x, z, a); step({ turn: 1 }, 1); o.spot = bike.a - a; o.moved = Math.hypot(bike.x - x, bike.z - z);
  for (const [k, turn] of [['r', 1], ['l', -1]]) { bike.place(x, z, a); bike.v = 6; step({ turn }, 1); o[k] = bike.a - a; o['R' + k] = 6 / Math.abs(bike.a - a); }
  return o;
});
check(f.kick > 1.4 && f.kick < 2.2 && f.hard > 2.4 && f.hard < 3.2, `flat: W ${f.kick.toFixed(2)} m/s, with Shift ${f.hard.toFixed(2)} m/s`);
check(f.stopped === 0 && f.rest < 20, `flat: keys off, at rest after ${f.rest.toFixed(1)} s; from 5 m/s it glides ${f.glide.toFixed(0)} m`);
check(f.glide > 15 && f.glide < 40, 'the glide on snow is long');
check(f.brake < 1.6 && f.held === 0, `S stops it from 5 m/s in ${f.brake.toFixed(1)} s`);
check(f.back < -.1 && f.back >= -.5, `S pressed standing still shuffles back (${f.back.toFixed(2)} m/s)`);
check(f.spot < -.8 && f.moved < .1, `D standing still turns it on the spot (${(-f.spot).toFixed(2)} rad in 1 s)`);
check(f.r < -.2 && f.l > .2 && f.Rr > 5, `at 6 m/s: D turns right, A left, radius about ${f.Rr.toFixed(0)} m`);
// real keys: W kicks, the legs move, tracks: two strips
const t = await p.evaluate(async () => { const { bike, K, tracks } = __ride, [x, z, a] = T_.flat; bike.place(x, z, a); await new Promise(r => setTimeout(r, 200)); tracks.clear(); K.KeyW = true; let kick = 0; const n0 = tracks.count; for (let i = 0; i < 150; i++) { await new Promise(requestAnimationFrame); kick = Math.max(kick, bike.kick); } K.KeyW = false; const n = tracks.count - n0, d = Math.hypot(bike.x - x, bike.z - z); const c = tracks.mesh.geometry.attributes.position.array, side = [...Array(n).keys()].map(i => { const X = c[i * 12] - x, Z = c[i * 12 + 2] - z; return (X * Math.cos(a) - Z * Math.sin(a)).toFixed(1); }); return { n, d, kick, sides: [...new Set(side)] }; });
check(t.d > 1.5 && t.kick > .8 && t.n >= 2 * Math.floor(t.d / .3) && t.sides.length === 2 && Math.abs(t.sides[0] - t.sides[1]) > .3, `W on the keyboard: ${t.d.toFixed(1)} m, ${t.n} strips in two lines at ${t.sides.join(' and ')} m`);
// outside and back
await p.keyboard.press('c'); await p.waitForTimeout(700); const out = await p.evaluate(() => { const { camera, bike } = __ride; let head = false; bike.rides.sled.g.traverse(o => { if (o.name === 'head' && o.material.colorWrite !== false) head = true; }); return { d: Math.hypot(camera.position.x - bike.x, camera.position.z - bike.z), head }; });
await p.keyboard.press('c'); await p.waitForTimeout(300); const inn = await p.evaluate(() => { const { camera, bike } = __ride; return Math.hypot(camera.position.x - bike.x, camera.position.z - bike.z); });
check(out.d > 1.8 && out.head && inn < .5, `C: outside at ${out.d.toFixed(1)} m with the head shown, again: inside (${inn.toFixed(2)} m)`);
// spring on the sled: it grates
await p.keyboard.press('b'); await p.waitForTimeout(400);
const bare = await p.evaluate(() => { const { bike } = __ride, { step, flat: [x, z, a] } = T_; bike.place(x, z, a); step({ go: 1 }, 5); const o = { v: bike.v, d: Math.hypot(bike.x - x, bike.z - z) }; bike.place(BIG.x, BIG.z, BIG.a); step({}, 10); o.hill = Math.hypot(bike.x - BIG.x, bike.z - BIG.z); o.mode = bike.mode; return o; });
check(bare.mode === 'sled' && bare.v < .5 && bare.v > .1 && bare.hill < .1, `without snow: W only ${bare.v.toFixed(2)} m/s, on the hill it stays (${bare.hill.toFixed(2)} m)`);
// stored sled: the start brings winter
await p.evaluate(() => { localStorage.setItem('pok-mode', 'sled'); localStorage.setItem('pok-season', '2'); }); await open(true);
check(await p.evaluate(() => __ride.bike.mode === 'sled' && document.querySelector('.bseason b').textContent === 'Tél'), 'stored mode "sled" in summer: starts in winter');
check(!errs.length, `no page errors ${errs.join('; ')}`);
await b.close(); console.log(bad ? `FAILED ${bad}` : 'OK'); process.exit(bad ? 1 : 0);
