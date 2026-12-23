// Things that cannot be true anywhere: greenery over a pavement or road, cars on lawn, things inside walls or each other. Prints the count per rule and the worst spots; exits 1 when a rule is above its limit.
import { chromium } from 'playwright-core'; import fs from 'fs';
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 500, height: 320 } });
await p.goto('http://localhost:5199/#debug'); await p.waitForFunction(() => document.body.classList.contains('ready'), null, { timeout: 40000 });
const R = await p.evaluate(async () => {
  const g = await import('/src/geo.js'), IN = (x, z) => x > -500 && x < 460 && z > -420 && z < 310, out = {}, add = (k, x, z) => (out[k] ||= []).push([Math.round(x), Math.round(z)]), P = g.placed.filter(q => IN(q[1], q[2])), n = {};
  const grid = g.map.areas.filter(a => a.grid || a.k === 'plaza').map(a => g.pts(a.p)), paved = (x, z) => g.road(x, z) < .15 || g.parking(x, z) < .15 || grid.some(q => g.polySD(q, x, z) < .15);
  for (const [k, x, z, r, L, W] of P) { n[k] = (n[k] || 0) + 1;
    if (k === 'bush') { if (g.path(x, z) < r - .25) add('bokor a jardan', x, z); if (g.road(x, z) < r - .25) add('bokor az uton', x, z); if (g.bld(x, z) < .3) add('bokor a falban', x, z); }
    if (k === 'tree') { if (g.path(x, z) < 0) add('fa a jardan', x, z); if (g.road(x, z) < 0) add('fa az uton', x, z); if (g.bld(x, z) < .5) add('fa a falban', x, z); }
    if (k === 'car') { let off = 0, walk = 0, wall = 0; for (const a of [-.45, -.15, .15, .45]) for (const c of [-.42, .42]) { const X = x + Math.sin(r) * L * a + Math.cos(r) * W * c, Z = z + Math.cos(r) * L * a - Math.sin(r) * W * c; off += !paved(X, Z); walk += g.path(X, Z) < -.2 && !paved(X, Z); wall += g.bld(X, Z) < .1; } if (off > 1) add('auto a fuvon', x, z); if (walk > 1) add('auto a jardan', x, z); if (wall) add('auto a falban', x, z); } }
  const cars = P.filter(q => q[0] === 'car'), bush = P.filter(q => q[0] === 'bush'); for (const c of cars) { if (bush.some(q => Math.abs(q[1] - c[1]) < 4 && [-1.4, 0, 1.4].some(o => Math.hypot(q[1] - c[1] - Math.sin(c[3]) * o, q[2] - c[2] - Math.cos(c[3]) * o) < q[3] * .75 + .8))) add('auto a bokorban', c[1], c[2]); if (cars.some(d => d !== c && Math.hypot(d[1] - c[1], d[2] - c[2]) < 2)) add('auto autoban', c[1], c[2]); }
  return { n, out };
});
await b.close(); let bad = 0; if (!(R.n.bush > 100 && R.n.car > 100)) { console.log('nothing was checked: restart the dev server'); process.exit(2); } console.log(JSON.stringify(R.n)); const LIMIT = 0; for (const [k, v] of Object.entries(R.out).sort((a, b) => b[1].length - a[1].length)) { console.log(k.padEnd(18), String(v.length).padStart(5), ' pl.', v.slice(0, 4).map(q => q.join(',')).join('  ')); if (v.length > LIMIT) bad++; }
fs.mkdirSync('tests/out', { recursive: true }); fs.writeFileSync('tests/out/physical.json', JSON.stringify(R)); process.exit(bad ? 1 : 0);
