// What a frame costs at ten places, on a desktop and on an emulated phone (this computer draws both: compare two versions with it, it does not tell how a real phone runs). node tests/load.mjs [port] [port to compare]
import { chromium, devices } from 'playwright-core';
const S = [[704, -82, 180], [692, 6, 180], [682, 92, 180], [671, 162, 180], [660, 230, 195], [651, 272, 180], [645, 332, 180], [560, -30, 90], [326, -30, 180], [100, 0, 0]], ports = process.argv.length > 2 ? process.argv.slice(2) : [process.env.PORT || 5199];
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
for (const mob of [0, 1]) for (const port of ports) { const c = await b.newContext(mob ? { ...devices['iPhone 14'] } : { viewport: { width: 1280, height: 720 } }), p = await c.newPage(), t = Date.now(), o = []; await p.goto(`http://localhost:${port}/#debug`); await p.waitForFunction(() => document.body.classList.contains('ready'), null, { timeout: 60000 }); const load = ((Date.now() - t) / 1000).toFixed(1);
  await p.evaluate(() => { __ride.set('ride'); __ride.bike.setMode('walk'); }); for (const [x, z, y] of S) { await p.evaluate(([x, z, y]) => __ride.bike.place(x, z, Math.PI - y * Math.PI / 180), [x, z, y]); await p.waitForTimeout(1200); const i = await p.evaluate(() => __ride.info()); o.push(`${x},${z} ${(i.triangles / 1e6).toFixed(1)}M ${i.calls} ${(+i.ms).toFixed(1)}ms`); }
  console.log(mob ? 'phone  ' : 'desktop', port, 'load', load + ' s |', o.join(' | ')); await c.close(); }
await b.close();
