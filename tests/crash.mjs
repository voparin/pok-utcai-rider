// The hidden crash mode (key G). Every vehicle is driven into a wall and a tree: it must bend where it was struck, shed pieces that
// come to rest on the ground, pull and slow with the damage, and be whole again after a mode change, a jump or G off. With the mode
// off, and on foot with it on, nothing may change at all. PORT=5245 node tests/crash.mjs     (needs the dev server; SHOTS=name saves pictures)
import './env.mjs';
import { chromium } from 'playwright-core';
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1280, height: 720 }, locale: 'hu-HU' }); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text().slice(0, 300)));
await p.goto(`http://localhost:${process.env.PORT || 5199}/#debug`); await p.waitForFunction(() => document.body.classList.contains('ready'), null, { timeout: 90000 }); await p.click('#start'); await p.waitForFunction(() => __ride.state() === 'ride', null, { timeout: 20000 });
let bad = 0; const check = (ok, what) => { if (!ok) bad++; console.log(`${ok ? 'ok   ' : 'WRONG'} ${what}`); };
await p.evaluate(async () => {
  const g = await import('/src/geo.js'), { bike } = __ride;
  // the whole vehicle as numbers: every vertex and every part's place, so any change at all shows
  window.__shape = () => { const r = bike.rides[bike.mode]; let n = 0, sum = 0, hidden = 0; const all = []; r.g.traverse(o => { if (o === r.bag || o.name === 'cracks') return; let flesh = false; for (let q = o; q && q !== r.g; q = q.parent) if (q.userData.flesh) flesh = true; if (flesh) return; if (/^wing/.test(o.name) && !o.visible) hidden++; if (o.isMesh && !o.isSkinnedMesh) { const a = o.geometry.attributes.position.array; n += a.length / 3; for (let i = 0; i < a.length; i++) sum += a[i] * (1 + (i % 7)); all.push(o.geometry.id); } if (/^(wheel|cargo)/.test(o.name)) sum += o.position.x + o.position.y * 2 + o.position.z * 3; }); return { n, sum: +sum.toFixed(2), hidden, ids: all.join() }; };
  // a wall with three metres of clear road before it, and a tree; place the vehicle in front, facing it
  const find = (test) => { for (let r = 0; r < 260; r += 4) for (let q = 0; q < 6.28; q += .35) { const x = -200 + Math.cos(q) * r, z = -250 + Math.sin(q) * r; for (let a = 0; a < 6.28; a += .26) { const s = test(x, z, a); if (s) return s; } } };
  window.__target = (kind) => { const M = bike.M, lead = (M.at[0] || 0) + M.r, sx = a => Math.sin(a), cz = a => Math.cos(a); return find((x, z, a) => { if (!bike.fits(x, z, a, .1)) return; for (let d = 0; d < lead + 3; d += .2) { const X = x + sx(a) * d, Z = z + cz(a) * d; if (M.drive && g.noCars(X, Z)) return; const t = g.obstacles(X, Z).find(o => Math.hypot(o.x - X, o.z - Z) < o.r + .05); if (kind === 'wall') { if (t) return; if (g.bld(X, Z) < .2) { const e = .4, gx = g.bld(X + e, Z) - g.bld(X - e, Z), gz = g.bld(X, Z + e) - g.bld(X, Z - e), head = -(sx(a) * gx + cz(a) * gz) / (Math.hypot(gx, gz) || 1); return d > lead + 1.2 && head > .93 ? { x, z, a } : null; } } else { if (g.bld(X, Z) < M.r + .6) return; if (t) return t.kind !== 'car' && t.kind !== 'wall' && t.r < .7 && d > lead + 1.2 ? { x, z, a, kind: t.kind } : null; } } }); };
  // drive at it with the throttle open, from just in front, at the given speed
  window.__ram = async (t, v) => { bike.place(t.x, t.z, t.a); bike.v = v; const x = bike.x, z = bike.z; __ride.K.KeyW = true; for (let i = 0; i < 120; i++) { await new Promise(requestAnimationFrame); if (i > 5 && Math.abs(bike.v) < .7) break; } __ride.K.KeyW = false; for (let i = 0; i < 20; i++) await new Promise(requestAnimationFrame); return Math.hypot(bike.x - x, bike.z - z); };
});
const speed = { bike: 9, scooter: 6.5, moto: 14, car: 14 }, VEHICLES = Object.keys(speed);
const shape = () => p.evaluate(() => __shape()), dmg = () => p.evaluate(() => { const { bike, crash } = __ride, d = bike.dmg; return { d: d && { total: +d.total.toFixed(2), pull: +d.pull.toFixed(2), blows: d.blows, lamp: d.lamp, glass: +d.glass.toFixed(2), off: d.off }, n: crash.count }; });
const setMode = async m => { await p.evaluate(m => { __ride.setMode(m); __ride.go(-200, -293); }, m); await p.waitForTimeout(400); };
const ram = async (kind, v) => p.evaluate(async ([kind, v]) => { const t = __target(kind); if (!t) return null; await __ram(t, v); return t; }, [kind, v]);

// 1. mode off: a crash changes nothing
for (const m of VEHICLES) { await setMode(m); const a = await shape(), t = await ram('wall', speed[m]), c = await shape(), q = await dmg(); check(t && a.sum === c.sum && a.ids === c.ids && !q.d && !q.n.glass && !q.n.solid, `${m}, mode off: rams a wall, untouched`); }
// the key is hidden: nothing on screen names it, only a toast when pressed
await p.keyboard.press('g'); const toast = await p.textContent('#toast'); check(await p.evaluate(() => __ride.crash.on) && toast === 'Zúzós mód: be', `G turns it on, toast "${toast}"`);
// 2. mode on: wall and tree, piling up
for (const m of VEHICLES) {
  await setMode(m); const a = await shape(); const t = await ram('wall', speed[m] * .6); if (!t) { check(false, `${m}: no wall found`); continue; }
  const c = await shape(), q1 = await dmg(); if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}-${m}-1.jpg` });
  await p.waitForTimeout(500); const t2 = await ram('wall', speed[m]), e = await shape(), q2 = await dmg(); if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}-${m}-2.jpg` });
  check(a.sum !== c.sum && q1.d?.blows >= 1, `${m}: wall at ${(speed[m] * .6).toFixed(1)} m/s bends it (total ${q1.d?.total}, vertices ${a.n} → ${c.n}), pieces ${q1.n.glass} glass + ${q1.n.solid} other`);
  check(t2 && e.sum !== c.sum && q2.d?.total > q1.d?.total && q2.d.blows > q1.d.blows, `${m}: a second, faster blow adds to it (total ${q2.d?.total}, pull ${q2.d?.pull}, lamp ${q2.d?.lamp ? 'broken' : 'whole'}, glass ${q2.d?.glass}, off: ${q2.d?.off.join() || 'nothing'})`);
  await p.waitForTimeout(2500);
  const fall = await p.evaluate(async () => { const { height } = await import('/src/terrain.js'), { scene } = __ride, T = __ride.T, m = new T.Matrix4(), v = new T.Vector3(); let n = 0, low = 0, high = 0; scene.traverse(o => { if (o.name !== 'debris' || !o.visible) return; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m); if (!m.determinant()) continue; v.setFromMatrixPosition(m); const h = v.y - height(v.x, v.z); n++; if (h < -.02) low++; if (h > .15) high++; } }); return { n, low, high }; });
  check(fall.n > 0 && !fall.low && fall.high <= fall.n * .03, `${m}: ${fall.n} loose pieces; under the ground ${fall.low}, still up after 2.5 s ${fall.high}`);
  // it can still be driven: back off, then forward
  const drive = await p.evaluate(async () => { const { bike, K } = __ride, move = async (k, n) => { const x = bike.x, z = bike.z; K[k] = true; let top = 0; for (let i = 0; i < n; i++) { await new Promise(requestAnimationFrame); top = Math.max(top, Math.abs(bike.v)); } K[k] = false; return { d: Math.hypot(bike.x - x, bike.z - z), top }; }; const back = await move('KeyS', 90); bike.v = 0; return { back: +back.d.toFixed(2) }; });
  check(drive.back > .5, `${m}: wrecked, it still backs away (${drive.back} m)`);
  await setMode('walk'); await setMode(m); const f = await shape(), q3 = await dmg(); check(f.sum === a.sum && f.ids === a.ids && !f.hidden && !q3.d, `${m}: whole again after a mode change`);
}
await setMode('car'); await p.waitForTimeout(500); { const t = await ram('tree', 12), q = await dmg(); check(t && q.d?.blows >= 1, `car into ${t?.kind || 'no obstacle found'}: ${JSON.stringify(q.d)}`); }
// a jump from the map repairs it too
await p.evaluate(() => __ride.go(-424, 12)); check(!(await dmg()).d, 'whole again after a jump');
// top speed and pull of a wreck
{ const R = await p.evaluate(async () => { const { bike } = __ride, run = () => { const inp = { go: 1, turn: 0, brake: false, sprint: false, movers: [] }, t = __target('wall'); let top = 0, turn = 0; for (let i = 0; i < 40; i++) { bike.place(t.x, t.z, t.a); bike.v = 30; bike.update(.001, inp); top = bike.v; } bike.place(t.x, t.z, t.a); bike.v = 6; bike.update(.05, { ...inp, go: 0 }); turn = bike.a - t.a; bike.v = 0; return { turn }; }; const top = () => { const inp = { go: 1, turn: 0, brake: false, sprint: false, movers: [] }, t = __target('wall'); let v = 0; for (let i = 0; i < 600; i++) { bike.place(t.x, t.z, t.a); bike.v = v; bike.update(.05, inp); v = bike.v; } return v; }; const whole = { top: top(), ...run() }; bike.dmg = { total: 1, pull: .8, twist: 0, wobble: 0, off: [], pose() { } }; const wreck = { top: top(), ...run() }; __ride.crash.repair(); return { whole, wreck }; });
  check(R.wreck.top < R.whole.top * .8 && R.wreck.top > R.whole.top * .4 && Math.abs(R.wreck.turn) > .002 && !R.whole.turn, `wreck: top speed ${(R.whole.top * 3.6).toFixed(0)} → ${(R.wreck.top * 3.6).toFixed(0)} km/h, pulls ${(R.wreck.turn / .05).toFixed(3)} rad/s at 6 m/s`); }
// 3. on foot nothing changes, even with the mode on
for (const m of ['walk', 'pram', 'dog', 'cat', 'gecko']) { await setMode(m); const a = await shape(), before = (await dmg()).n, t = await ram('wall', 4), c = await shape(), q = await dmg(); check(t && a.ids === c.ids && a.n === c.n && !q.d && q.n.glass <= before.glass && q.n.solid <= before.solid, `${m} (mode on): walks into a wall, nothing happens`); }
// 4. the cap on pieces
{ const n = await p.evaluate(async () => { const { bike, crash } = __ride; __ride.setMode('car'); __ride.go(-200, -293); for (let i = 0; i < 30; i++) { crash.update(1); crash.hit('wall', 15, -Math.sin(bike.a), -Math.cos(bike.a), 1.3); } return crash.count; }); check(n.glass <= n.caps[0] && n.solid <= n.caps[1] && n.parts <= n.caps[2], `30 hard blows: ${n.glass}/${n.caps[0]} glass, ${n.solid}/${n.caps[1]} other, ${n.parts}/${n.caps[2]} whole parts`); }
// G off: whole and clean
await p.keyboard.press('g'); { const q = await dmg(), s = await p.evaluate(() => ({ on: __ride.crash.on, toast: document.querySelector('#toast').textContent, s: __shape() })); check(!s.on && s.toast === 'Zúzós mód: ki' && !q.d && !s.s.hidden && !q.n.glass && !q.n.solid && !q.n.parts, `G off: toast "${s.toast}", vehicle whole, road clean`); }
console.log('errors', JSON.stringify([...new Set(errs)])); await b.close(); console.log(bad || errs.length ? `FAIL: ${bad} checks wrong` : 'OK'); process.exit(bad || errs.length ? 1 : 0);
