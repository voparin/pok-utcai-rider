// Where two mapped ways meet, their pavements must join in the game: no strip of lawn, no fence or wall across. PORT=52xx node tests/joins.mjs [all]
// For every meeting of ways, the paved spot 6 m out along each arm (searched within 3.5 m, as measured lines differ from the map) must be reachable from the others on paving.
// Exit 1 above the number in tools/joins.json, which may only fall. A kerb drawn across a joint is not measured by this rule.
import { chromium } from 'playwright-core'; import fs from 'fs';
const M = JSON.parse(fs.readFileSync('src/map.json')), KIND = new Set(['primary', 'secondary', 'tertiary', 'residential', 'living_street', 'unclassified', 'service', 'footway', 'cycleway', 'pedestrian']), at = new Map();
M.roads.forEach((r, i) => { if (!KIND.has(r.k)) return; const P = []; for (let k = 0; k < r.p.length; k += 2) P.push([r.p[k], r.p[k + 1]]);
  P.forEach((q, k) => { const key = Math.round(q[0]) + ',' + Math.round(q[1]), arms = [];
    for (const d of [-1, 1]) { let left = 6, a = q, j = k + d; while (P[j]) { const l = Math.hypot(P[j][0] - a[0], P[j][1] - a[1]); if (l >= left) { arms.push([a[0] + (P[j][0] - a[0]) * left / l, a[1] + (P[j][1] - a[1]) * left / l]); break; } left -= l; a = P[j]; j += d; } }
    const n = at.get(key) || { q, ways: new Set(), arms: [] }; n.ways.add(i); n.arms.push(...arms); at.set(key, n); }); });
const nodes = [...at.values()].filter(n => n.ways.size > 1 && n.arms.length > 1 && n.q[0] > -500 && n.q[0] < 460 && n.q[1] > -420 && n.q[1] < 310);
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 500, height: 320 } });
await p.goto(`http://localhost:${process.env.PORT || 5199}/#debug`); await p.waitForFunction(() => document.body.classList.contains('ready'), null, { timeout: 40000 });
const R = await p.evaluate(async nodes => {
  const g = await import('/src/geo.js'), S = .25, H = 14, plaza = g.map.areas.filter(a => a.k === 'plaza').map(a => g.pts(a.p));
  const paved = (x, z) => g.road(x, z) < .05 || g.path(x, z) < .05 || g.parking(x, z) < .1 || plaza.some(q => g.polySD(q, x, z) < .1), free = (x, z) => g.obstacles(x, z).every(o => Math.hypot(o.x - x, o.z - z) > o.r + .25);
  return nodes.map(n => { const [cx, cz] = n.q, ok = new Map(), is = (i, j) => { const k = i * 1000 + j; if (!ok.has(k)) { const x = cx + i * S, z = cz + j * S; ok.set(k, Math.abs(i) * S <= H && Math.abs(j) * S <= H && paved(x, z) && free(x, z)); } return ok.get(k); };
    const spot = ([x, z]) => { for (let r = 0; r <= 14; r++) for (let a = 0; a < (r ? 16 : 1); a++) { const i = Math.round((x + Math.cos(a * Math.PI / 8) * r * S - cx) / S), j = Math.round((z + Math.sin(a * Math.PI / 8) * r * S - cz) / S); if (is(i, j) && (g.road(cx + i * S, cz + j * S) < .05 || g.path(cx + i * S, cz + j * S) < .05)) return [i, j]; } }; // the way's own surface, not a parking bay beside it
    const spots = n.arms.map(spot).filter(Boolean); if (spots.length < 2) return { bare: n.arms.length - spots.length, broken: 0 };
    const seen = new Set([spots[0][0] * 1000 + spots[0][1]]), Q = [spots[0]]; for (let h = 0; h < Q.length; h++) for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const i = Q[h][0] + a, j = Q[h][1] + c, k = i * 1000 + j; if (!seen.has(k) && is(i, j)) { seen.add(k); Q.push([i, j]); } }
    return { bare: n.arms.length - spots.length, broken: spots.some(([i, j]) => !seen.has(i * 1000 + j)) ? 1 : 0, off: spots.filter(([i, j]) => !seen.has(i * 1000 + j)).map(([i, j]) => [+(cx + i * S).toFixed(1), +(cz + j * S).toFixed(1)]), from: [cx + spots[0][0] * S, cz + spots[0][1] * S] }; });
}, nodes);
await b.close();
const bad = nodes.filter((n, i) => R[i].broken), cap = fs.existsSync('tools/joins.json') ? JSON.parse(fs.readFileSync('tools/joins.json')).broken : null;
console.log(`joins: ${bad.length} of ${nodes.length} meetings of ways are not joined by paving (${R.reduce((s, r) => s + r.bare, 0)} arms have no paving 6 m out and were left out)`);
const list = bad.map(n => { const r = R[nodes.indexOf(n)]; return `${n.q.map(Math.round)} ways ${[...n.ways]}  cut off ${r.off.join(' ')} from ${r.from}`; }); fs.mkdirSync('tests/out', { recursive: true }); fs.writeFileSync('tests/out/joins.txt', list.join('\n') + '\n'); console.log((process.argv[2] === 'all' ? list : list.slice(0, 8)).join('\n'));
if (cap !== null && bad.length > cap) { console.log('FAIL: was', cap); process.exit(1); }
