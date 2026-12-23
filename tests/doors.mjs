// Every stair entrance and street door must be reachable on foot from a street, along something paved. Counts the doors that are not; the list goes to tests/out/doors.json.
import { chromium } from 'playwright-core'; import fs from 'fs';
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 500, height: 320 } });
await p.goto(`http://localhost:${process.env.PORT||5199}/#debug`); await p.waitForFunction(() => document.body.classList.contains('ready'), null, { timeout: 40000 });
const R = await p.evaluate(async () => {
  const g = await import('/src/geo.js'), { doors } = await import('/src/buildings.js'), S = .25, FOOT = .3;
  // .3 m: a kerb or gutter strip between two pavings is not a gap
  const plaza = g.map.areas.filter(a => a.k === 'plaza').map(a => g.pts(a.p)), hard = (x, z) => g.road(x, z) < .3 || g.path(x, z) < .3 || g.parking(x, z) < .1 || plaza.some(q => g.polySD(q, x, z) < .1);
  const free = (x, z) => g.bld(x, z) > FOOT && g.obstacles(x, z).every(o => Math.hypot(o.x - x, o.z - z) > o.r + FOOT);
  // walk from the spot in front of the door; done at the kerb of a street (a row of parked cars may stand along it)
  const walk = (x0, z0, paved) => { const key = (i, j) => i + ',' + j, seen = new Set([key(0, 0)]), Q = [[0, 0]]; for (let h = 0; h < Q.length && h < 40000; h++) { const [i, j] = Q[h], x = x0 + i * S, z = z0 + j * S; if (g.road(x, z) < .5) return true; for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const I = i + a, J = j + c, k = key(I, J); if (seen.has(k) || Math.hypot(I, J) * S > 60) continue; seen.add(k); const X = x0 + I * S, Z = z0 + J * S; if (free(X, Z) && (!paved || hard(X, Z))) Q.push([I, J]); } } return false; };
  const out = [], n = { doors: 0, blocked: 0, unpaved: 0 }; for (const d of doors) { if (!(d.x > -500 && d.x < 460 && d.z > -420 && d.z < 310)) continue; n.doors++; let at = null; for (const v of d.steps ? [4.2, 4.6, 5] : [.9, 1.3, 1.7]) for (const u of [0, .4, -.4]) { const x = d.x + d.nx * v + d.nz * u, z = d.z + d.nz * v - d.nx * u; if (!at && free(x, z)) at = [x, z]; }
    const open = at && walk(...at, false), way = open && walk(...at, true); if (!open) n.blocked++; else if (!way) n.unpaved++; if (!way) out.push([open ? 'burkolt ut nelkul' : 'elzarva', d.id, d.e, Math.round(d.x), Math.round(d.z)]); }
  return { n, out };
});
await b.close(); console.log(JSON.stringify(R.n)); const by = {}; for (const [k, id, , x, z] of R.out) (by[k] ||= []).push(`${id}@${x},${z}`); for (const k in by) console.log(k, by[k].length, by[k].join(' '));
fs.mkdirSync('tests/out', { recursive: true }); fs.writeFileSync('tests/out/doors.json', JSON.stringify(R)); const MOST = 122; if (R.out.length > MOST) console.log('elerhetetlen bejarat', R.out.length, 'a legutobbi', MOST, 'helyett'); process.exit(R.out.length > MOST || R.n.doors < 200 ? 1 : 0); // may only go down
