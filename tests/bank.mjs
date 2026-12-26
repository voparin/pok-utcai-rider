// The estate and the Danube bank are one piece: from the middle of the estate one can walk and drive to the promenade along every street between Nanasi ut and the bank, and walk
// down to the water's edge. A flood over a 0.5 m grid with the game's own houses, obstacles and limits. PORT=52xx node tests/bank.mjs
import './env.mjs'; import { chromium } from 'playwright-core';
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage();
await p.goto(`http://localhost:${process.env.PORT || 5199}/#debug`); await p.waitForFunction(() => document.body.classList.contains('ready'), null, { timeout: 90000 });
const out = await p.evaluate(async () => {
  const { bld, obstacles, allowed } = await import('/src/geo.js'), PART = (await import('/src/part.json?import')).default, S = .5, X0 = 430, Z0 = -640, W = 760, H = 2140, res = [];
  const shoreX = z => { const P = PART.shore; let i = 1; while (i < P.length - 1 && z > P[i][1]) i++; const [a, b] = [P[i - 1], P[i]]; return a[0] + (b[0] - a[0]) * Math.max(0, Math.min(1, (z - a[1]) / (b[1] - a[1]))); };
  // [name, points down the street]: each leg is flooded inside a corridor so that a way round by another street does not hide a closed one
  const STREETS = [['Rozgonyi Piroska utca', [[519, -585], [659, -562], [741, -547], [752, -545]]], ['Nanasi ut north end', [[488, -412], [496, -459], [513, -554], [519, -585]]], ['Monostori ut', [[489, -418], [600, -412]]], ['Kadosa utca', [[470, -221], [596, -208], [711, -195.5], [722, -195]]], ['Aelia Sabina koz', [[460, -42], [696, -21]]], ['Marcus Aurelius koz', [[463, 210], [566, 211], [660, 214.5]]], ['Nanasi koz', [[457, 319], [520, 315], [568, 302], [645, 312]]], ['path along the stream', [[444, 398.5], [500, 404], [573, 411]]]];
  const free = (x, z, r) => allowed(x, z) && bld(x, z) > r + .33 && !obstacles(x, z).some(o => Math.hypot(o.x - x, o.z - z) < o.r + r) /* as src/bike.js does it */;
  const flood = (r, from, inside) => { const seen = new Uint8Array(W * H), q = [], id = (x, z) => Math.round((x - X0) / S) + W * Math.round((z - Z0) / S), at = k => [X0 + (k % W) * S, Z0 + Math.floor(k / W) * S];
    for (let dx = -3; dx <= 3; dx += .5) for (let dz = -3; dz <= 3; dz += .5) if (free(from[0] + dx, from[1] + dz, r)) { const k = id(from[0] + dx, from[1] + dz); if (!seen[k]) { seen[k] = 1; q.push(k); } }
    for (let i = 0; i < q.length; i++) { const k = q[i], c = k % W; for (const [n, ok] of [[k - 1, c > 0], [k + 1, c < W - 1], [k - W, k >= W], [k + W, k < W * (H - 1)]]) if (ok && !seen[n]) { const [x, z] = at(n); if (inside(x, z) && free(x, z, r)) { seen[n] = 1; q.push(n); } } }
    return (x, z, d) => { for (let a = -d; a <= d; a += .5) for (let e = -d; e <= d; e += .5) if (seen[id(x + a, z + e)]) return true; return false; }; };
  const near = (P, w) => (x, z) => P.slice(1).some((b, i) => { const a = P[i], u = b[0] - a[0], v = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v))); return Math.hypot(x - a[0] - u * t, z - a[1] - v * t) < w; });
  for (const [n, P] of STREETS) for (const [who, r] of n.startsWith('path') ? [['walk', .27]] : [['walk', .27], ['car', .85]]) { const f = flood(r, P[0], near(P, 6)); let stop = null; for (let i = 1; i < P.length && !stop; i++) for (let t = .1; t <= 1.001; t += .1) { const x = P[i - 1][0] + (P[i][0] - P[i - 1][0]) * t, z = P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t; if (!f(x, z, 4)) { stop = [Math.round(x), Math.round(z)]; break; } } res.push([!stop, `${n}, ${who}: ${stop ? 'closed at ' + stop : 'open'}`]); }
  const f = flood(.27, [470, -221], () => true), shut = []; let n = 0; for (let z = -600; z <= 340; z += 20) { n++; if (!f(shoreX(z) - 5, z, 3)) shut.push(z); }
  res.push([!shut.length, `down to the water from Kadosa utca on foot: ${n - shut.length} of ${n} places along the bank${shut.length ? ', shut at z ' + shut.join(' ') : ''}`]); return res;
});
await b.close(); let bad = 0; for (const [ok, t] of out) { if (!ok) bad++; console.log(ok ? 'ok   ' : 'WRONG', t); } console.log(bad ? `FAILED ${bad}` : 'OK'); process.exit(bad ? 1 : 0);
