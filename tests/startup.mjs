// The start must not freeze: from the moment the game becomes visible, no frame may take longer than LIMIT ms — on the intro screen, during the fly-in after "Set off" and in the first seconds of riding, in every mode saved from last time.
// PORT=5245 node tests/startup.mjs     (URL=<page> measures a build instead; PROFILE=1 prints where the long frames go)
import './env.mjs';
import { chromium } from 'playwright-core';
const LIMIT = 100, MODES = (process.env.MODES || 'bike,car,dog,cat,moto').split(','), url = process.env.URL || `http://localhost:${process.env.PORT || 5199}/#debug`;
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-gpu-shader-disk-cache'] });
let bad = 0;
for (const mode of MODES) {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.addInitScript(mode => {
    localStorage.setItem('pok-mode', mode);
    const F = window.__frames = []; let last, ready = 0;
    const loop = now => { const vis = document.body?.classList.contains('ready'); if (vis && !ready) ready = now; if (last !== undefined && vis) F.push([Math.round(now - ready), Math.round(now - last), document.body.dataset.state]); last = now; requestAnimationFrame(loop); }; requestAnimationFrame(loop);
    // long tasks and the frame that made the game visible, which a frame-to-frame time would miss
    const L = window.__long = []; new PerformanceObserver(l => { for (const e of l.getEntries()) L.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ type: 'longtask', buffered: true });
  }, mode);
  const t0 = Date.now(); await p.goto(url); await p.waitForFunction(() => document.body.classList.contains('ready'), null, { timeout: 90000 }); const load = Date.now() - t0;
  let cdp; if (process.env.PROFILE) { cdp = await p.context().newCDPSession(p); await cdp.send('Profiler.enable'); await cdp.send('Profiler.start'); }
  await p.waitForTimeout(3000); await p.click('#start'); await p.waitForTimeout(7000);
  const F = await p.evaluate(() => window.__frames), worst = s => Math.max(0, ...F.filter(f => f[2] === s).map(f => f[1])), max = Math.max(...F.map(f => f[1])), over = F.filter(f => f[1] > LIMIT);
  if (over.length) bad++;
  console.log(`${mode}: loading ${load} ms; longest frame after visible ${max} ms (intro ${worst('intro')}, fly ${worst('fly')}, ride ${worst('ride')}); over ${LIMIT} ms: ${over.length} ${JSON.stringify(over.slice(0, 6))}`);
  if (cdp) { const { profile } = await cdp.send('Profiler.stop'), self = new Map(), N = new Map(profile.nodes.map(n => [n.id, n])); profile.samples.forEach((id, i) => { const c = N.get(id).callFrame, k = `${c.functionName || '(anon)'} ${c.url.split('/').pop().split('?')[0]}:${c.lineNumber + 1}`; self.set(k, (self.get(k) || 0) + (profile.timeDeltas[i] || 0) / 1000); }); console.log([...self].sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, v]) => `  ${Math.round(v)} ms ${k}`).join('\n')); }
  await p.close();
}
await b.close(); console.log(bad ? `FAIL: ${bad} of ${MODES.length} starts freeze` : 'OK: no start frame over ' + LIMIT + ' ms'); process.exit(bad ? 1 : 0);
