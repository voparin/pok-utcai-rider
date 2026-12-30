// Ways the map closes to cars but not to bicycles (barrier nodes with motor_vehicle=no, bicycle=yes): on the paving a car must not get past, a bicycle must.
// Every place is tried by searching all positions and headings within 11 m. PORT=5199 node tests/closed.mjs   (needs the dev server)
import './env.mjs';
import { chromium } from 'playwright-core';
// [name, a point on the paving on one side, a point on the other]
const PLACES = [['Váci Mihály tér, two troughs', [302.2, -30], [304.3, -54]], ['Tóga utca south, two stones', [92.6, 219], [90.2, 235]], ['Sulyok park south', [47, 136], [47.5, 123.5]], ['Sulyok park north', [55.8, 72], [55.2, 84]],
  ['Őrlő köz', [4, 97.2], [20.5, 98.8]], ['Tóga utca at the park', [99, 110], [80, 107.6]], ['Őrlő utca, the walk west', [-124, 215.5], [-138, 221.6]],
  ['Silvánus walk, west hoop', [225.7, -45.6], [232.7, -39]], ['Silvánus walk, east hoops', [269.7, -5], [276.5, 1.6]]];
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 640, height: 360 } });
await p.goto(`http://localhost:${process.env.PORT || 5199}/#debug`); await p.waitForFunction(() => document.body.classList.contains('ready'), null, { timeout: 90000 });
const R = await p.evaluate(async PLACES => {
  const g = await import('/src/geo.js'), { bike } = __ride, H = 24, S = .25, out = [];
  const paved = (x, z) => g.surface(x, z) !== 'grass' && g.surface(x, z) !== 'dirt';
  for (const [name, A, B] of PLACES) {
    const row = { name };
    for (const m of ['car', 'bike']) {
      __ride.setMode(m); const at = bike.M.at, ends = m === 'car' ? [2.15, -2.15] : [0], cx = (A[0] + B[0]) / 2, cz = (A[1] + B[1]) / 2, far = Math.hypot(A[0] - B[0], A[1] - B[1]) / 2 + 4;
      const memo = new Map(), free = (i, j, h) => { const k = i + ',' + j + ',' + h; if (memo.has(k)) return memo.get(k); const x = cx + i * S, z = cz + j * S, a = h / H * 2 * Math.PI; const ok = Math.hypot(x - cx, z - cz) < far && bike.fits(x, z, a, 0) && at.every(o => paved(x + Math.sin(a) * o, z + Math.cos(a) * o)) && (m !== 'car' || ends.every(o => !g.noCars(x + Math.sin(a) * o, z + Math.cos(a) * o))); memo.set(k, ok); return ok; };
      const Q = [], seen = new Set(), near = (i, j, q, r) => Math.hypot(cx + i * S - q[0], cz + j * S - q[1]) < r, push = (i, j, h) => { h = (h + H) % H; const k = i + ',' + j + ',' + h; if (!seen.has(k) && free(i, j, h)) { seen.add(k); Q.push([i, j, h]); } };
      const n = Math.ceil(far / S); for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) if (near(i, j, A, 1.5)) for (let h = 0; h < H; h++) push(i, j, h);
      const start = Q.length; let hit = null; // the car may slide sideways here, which a real one cannot: "closed" is therefore certain, "open" may be a tight squeeze
      for (let k = 0; k < Q.length && !hit; k++) { const [i, j, h] = Q[k]; if (near(i, j, B, 1.5)) hit = [cx + i * S, cz + j * S]; for (const [di, dj, dh] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) push(i + di, j + dj, h + dh); }
      row[m] = !start ? 'no start' : hit ? 'through' : 'closed';
    }
    row.stones = g.obstacles(...[(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]).filter(o => ['stone', 'wall', 'post'].includes(o.kind) && Math.hypot(o.x - (A[0] + B[0]) / 2, o.z - (A[1] + B[1]) / 2) < 9).map(o => [+o.x.toFixed(1), +o.z.toFixed(1), o.r, o.kind].join(' ')).slice(0, 12); out.push(row);
  }
  return out;
}, PLACES);
await b.close(); let bad = 0;
for (const r of R) { const ok = r.car === 'closed' && r.bike === 'through'; if (!ok) bad++; console.log(ok ? 'ok   ' : 'WRONG', r.name, '| car', r.car, '| bike', r.bike, ok ? '' : r.stones.join('; ')); }
console.log(`${bad} of ${R.length} closed ways wrong`); process.exit(bad ? 1 : 0);
