// The four seasons: the game loads in each, switching during play raises no error, no tree moves or goes, a switch takes under LIMIT ms, and the frame time is measured per season.
// PORT=5249 node tests/seasons.mjs
import './env.mjs';
import { chromium } from 'playwright-core';
const LIMIT = 300, url = `http://localhost:${process.env.PORT || 5199}/#debug`, NAMES = ['spring', 'summer', 'autumn', 'winter'];
const SPOTS = [[26, 214, 97], [-75, -40, 90], [85, -145, 0], [-160, -90, 180]];   // Lőpormalom service lane, Vízimalom sétány, Arató Emil tér, the ten-storey blocks
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-gpu-shader-disk-cache'] });
const bad = [], PHONE = { viewport: { width: 844, height: 390 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true };
for (const [device, ctx] of [['desktop', { viewport: { width: 1280, height: 720 } }], ['phone', PHONE]]) {
  const open = async s => { const c = await b.newContext(ctx), p = await c.newPage(); await p.addInitScript(s => localStorage.setItem('pok-season', s + 1), s);
    p.on('pageerror', e => bad.push(`${device} ${NAMES[s]}: ${e.message}`)); p.on('console', m => m.type() === 'error' && bad.push(`${device} ${NAMES[s]}: ${m.text().slice(0, 600)}`));
    await p.goto(url); await p.waitForFunction(() => document.body.classList.contains('ready'), null, { timeout: 90000 }); await p.evaluate(() => { __ride.set('ride'); __ride.bike.setMode('walk'); }); await p.waitForTimeout(800); return p; };
  // every trunk drawn (near and far copies together), and whether all of them are visible
  const census = p => p.evaluate(() => { __ride.near(-75, -40); let trunks = 0, hidden = 0, bushes = 0; for (const m of __ride.scene.children) { const k = m.userData.tree; if (k === 'trunk') { trunks += m.count; if (!m.visible) hidden += m.count; } if (k === 'bush') bushes += m.count; } return { trunks, hidden, bushes }; });
  if (device === 'desktop') { const seen = []; for (let s = 0; s < 4; s++) { const p = await open(s); seen.push(await census(p)); await p.context().close(); }
    console.log('loaded in each season, trunks / hidden / bushes:', seen.map((c, i) => `${NAMES[i]} ${c.trunks}/${c.hidden}/${c.bushes}`).join(', '));
    if (seen.some(c => c.hidden || c.trunks !== seen[1].trunks || c.bushes !== seen[1].bushes)) bad.push('the census differs between seasons: ' + JSON.stringify(seen)); }
  const p = await open(1), before = await census(p);
  // a switch: from the call until the first frame of the new season has been drawn by the GPU; twice round, the first time counts too
  const times = [];
  for (const s of [2, 3, 0, 1, 3, 1, 2, 1]) { await p.evaluate(([x, z, y]) => __ride.bike.place(x, z, Math.PI - y * Math.PI / 180), SPOTS[0]); await p.waitForTimeout(400);
    const [ms, prog] = await p.evaluate(s => { const R = __ride.renderer, gl = R.getContext(), px = new Uint8Array(4), n = R.info.programs.length, t = performance.now(); __ride.setSeason(s); R.render(__ride.scene, __ride.camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return [performance.now() - t, R.info.programs.length - n]; }, s);
    times.push([NAMES[s], Math.round(ms), prog]); await p.waitForTimeout(300); const c = await census(p); if (c.trunks !== before.trunks || c.bushes !== before.bushes || c.hidden) bad.push(`${device} ${NAMES[s]}: trees changed ${JSON.stringify([before, c])}`); }
  console.log(`${device}: switch ms (new shaders)`, times.map(t => `${t[0]} ${t[1]} (${t[2]})`).join(', '));
  if (times.some(t => t[1] > LIMIT)) bad.push(`${device}: a switch over ${LIMIT} ms`); if (times.some(t => t[2])) bad.push(`${device}: a switch compiled shaders`);
  // frame time: the same four views, drawn 60 times each with the animation loop stopped, best of three
  const frame = [];
  for (let s = 0; s < 4; s++) { await p.evaluate(s => __ride.setSeason(s), s); const at = [];
    for (const [x, z, y] of SPOTS) { await p.evaluate(([x, z, y]) => __ride.bike.place(x, z, Math.PI - y * Math.PI / 180), [x, z, y]); await p.waitForTimeout(500);
      at.push(await p.evaluate(async () => { const R = __ride.renderer, gl = R.getContext(), px = new Uint8Array(4); let best = 1e9; for (let k = 0; k < 3; k++) { await new Promise(r => requestAnimationFrame(r)); const t = performance.now(); for (let i = 0; i < 60; i++) R.render(__ride.scene, __ride.camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); best = Math.min(best, (performance.now() - t) / 60); } return best; })); }
    frame.push(at); }
  console.log(`${device}: frame ms (mean of 4 views)`, frame.map((a, s) => `${NAMES[s]} ${(a.reduce((x, y) => x + y) / 4).toFixed(2)} [${a.map(v => v.toFixed(1)).join(' ')}]`).join(', '));
  await p.context().close();
}
await b.close(); console.log(bad.length ? 'FAIL:\n' + bad.join('\n') : 'OK'); process.exit(bad.length ? 1 : 0);
