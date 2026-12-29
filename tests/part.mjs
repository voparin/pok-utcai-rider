// The Romai part (docs/naplo.md 61): one rides from the estate to the bank and along it, from the railway bridge to Rozgonyi Piroska utca, without getting stuck; nobody gets into the
// river; the heights of src/terrain.js agree between JavaScript and the shader; the frame time on the bank is reported. PORT=52xx node tests/part.mjs
import './env.mjs';
import { chromium } from 'playwright-core';
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(`http://localhost:${process.env.PORT || 5199}/#debug`); await p.waitForFunction(() => document.body.classList.contains('ready'), null, { timeout: 90000 }); await p.click('#start'); await p.waitForFunction(() => __ride.state() === 'ride', null, { timeout: 30000 });
let bad = 0; const say = (ok, s) => { console.log((ok ? 'ok    ' : 'FAIL  ') + s); if (!ok) bad++; };
const P = await p.evaluate(async () => (await import('/src/part.json')).default.prom);
const along = P.filter(q => q[1] >= -630), north = along.filter(q => q[1] <= -540), south = along.filter(q => q[1] >= -560);
const ROUTES = {
  'estate (Nanasi ut) - Rozgonyi Piroska utca - the bank': [[490, -430], [503, -500], [511, -545], [519, -586], [600, -572], [680, -558], [741, -547], [752, -545]],
  'bank, Rozgonyi Piroska utca - railway bridge': south,
  'bank, railway bridge - Rozgonyi Piroska utca': [...south].reverse(),
  'bank, Rozgonyi Piroska utca - north end': [...north].reverse(),
  'estate - Nanasi koz - the bank': [[457, 319], [520, 315], [545, 310], [568, 302], [609, 308], [621, 310], [646, 312]],
  'estate - path under the railway - the bank': [[446, 398], [500, 404], [544, 405], [562, 406], [573, 411]],
};
for (const [name, W] of Object.entries(ROUTES)) {
  const r = await p.evaluate(async W => {
    const { bike } = __ride, { obstacles } = await import('/src/geo.js'); __ride.setMode('bike'); bike.dmg && Object.assign(bike, { dmg: null });
    const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), Q = [W[0]]; for (let i = 1; i < W.length; i++) { const L = d(W[i - 1], W[i]), n = Math.ceil(L / 4); for (let k = 1; k <= n; k++) Q.push([W[i - 1][0] + (W[i][0] - W[i - 1][0]) * k / n, W[i - 1][1] + (W[i][1] - W[i - 1][1]) * k / n]); }
    bike.place(Q[0][0], Q[0][1], Math.atan2(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]));
    let j = 1, best = 1e9, since = 0, t = 0, detours = 0, side = 0; const stuck = [];
    while (j < Q.length && t < 900) {
      const g = Q[j]; if (d([bike.x, bike.z], g) < 2.5) { j++; best = 1e9; since = 0; side = 0; continue; }
      // a rider steers round what stands ahead: look 3.5 m on and lean the heading away
      let a = Math.atan2(g[0] - bike.x, g[1] - bike.z) + side; bike.a = a; if (bike.v > 4) bike.v = 4;
      bike.update(1 / 30, { go: 1, turn: 0, brake: false, sprint: false, movers: [] }); t += 1 / 30; since += 1 / 30;
      const e = d([bike.x, bike.z], g); if (e < best - .2) { best = e; since = 0; }
      if (since > 1.2 && !side) { side = .9; detours++; since = 0; } else if (since > 1.2 && side > 0) { side = -.9; since = 0; } else if (since > 1.2) { stuck.push([Math.round(bike.x), Math.round(bike.z)]); bike.place(g[0], g[1], a); j++; best = 1e9; since = 0; side = 0; }
      if (side && since === 0 && e < best + .01) side *= .5;
    }
    return { m: Math.round(Q.slice(1).reduce((s, q, i) => s + d(Q[i], q), 0)), s: Math.round(t), stuck, detours, done: j >= Q.length, end: [Math.round(bike.x), Math.round(bike.z)] };
  }, W);
  say(r.done && !r.stuck.length, `${name}: ${r.m} m in ${r.s} s of riding, ${r.detours} times round something, stuck ${r.stuck.length}${r.stuck.length ? ' at ' + JSON.stringify(r.stuck) : ''}`);
}
// into the river: straight east from the bank, on foot and by bike, every 40 m
const river = await p.evaluate(async () => {
  const { bike } = __ride, { shoreDist } = await import('/src/terrain.js'), PART = (await import('/src/part.json')).default; let min = 1e9, n = 0; const wet = [];
  for (const mode of ['walk', 'bike', 'moto', 'car']) { __ride.setMode(mode);
    for (let z = -620; z <= 390; z += 40) { const P = PART.prom; let x = P[0][0]; for (let i = 1; i < P.length; i++) if (P[i - 1][1] <= z && P[i][1] >= z) x = P[i - 1][0] + (P[i][0] - P[i - 1][0]) * (z - P[i - 1][1]) / (P[i][1] - P[i - 1][1] || 1);
      bike.place(x, z, Math.PI / 2); for (let i = 0; i < 360; i++) { bike.a = Math.PI / 2; bike.update(1 / 30, { go: 1, turn: 0, brake: false, sprint: true, movers: [] }); const s = shoreDist(bike.x, bike.z); if (s < min) min = s; if (s < 1) wet.push([mode, Math.round(bike.x), z]); } n++; } }
  __ride.setMode('bike'); return { min: +min.toFixed(1), n, wet: wet.slice(0, 5) };
});
say(!river.wet.length, `${river.n} runs straight at the river: the nearest anyone came to the water line is ${river.min} m${river.wet.length ? ' ' + JSON.stringify(river.wet) : ''}`);
// the same ground in both languages
// flat strips laid on the ground (the ways, the beach) must not sink into it: between their vertices they are straight, the ground is not
const sunk = await p.evaluate(async () => { const { drawn } = await import('/src/ground.js'), { height } = await import('/src/terrain.js'); let n = 0, all = 0, worst = 0, at = null; const by = {};
  __ride.scene.traverse(o => { if (!o.isMesh || o.userData.cls !== 'ground' || !o.geometry.index) return; const P = o.geometry.attributes.position, I = o.geometry.index; if (I.count > 3e5) return;
    for (let i = 0; i < I.count; i += 3) { const v = [0, 1, 2].map(k => { const j = I.getX(i + k), x = P.getX(j), z = P.getZ(j); return [x, Math.round((P.getY(j) - drawn(x, z) + height(x, z)) * 1e3) / 1e3, z, height(x, z) + P.getY(j)]; }); if (v.some(q => q[0] < 560 || q[1] > .1 || q[1] <= 0)) continue;
      for (const w of [[1 / 3, 1 / 3, 1 / 3], [.5, .5, 0], [0, .5, .5], [.5, 0, .5]]) { const [x, z, y] = [0, 2, 3].map(k => v.reduce((a, q, m) => a + q[k] * w[m], 0)), d = drawn(x, z) - y; all++; if (d > 0) { n++; const k = v[0][1].toFixed(3); by[k] = Math.max(by[k] || 0, d); if (d > worst) { worst = d; at = [Math.round(x), Math.round(z)]; } } } } });
  return { n, all, worst, at, by }; });
say(!sunk.n, `strips on the ground of the strip: ${sunk.n} of ${sunk.all} points under the ground, worst ${(sunk.worst * 100).toFixed(1)} cm ${sunk.at || ""} ${JSON.stringify(sunk.by)}`);
// no grass blade on a way or a paved place of the strip (the blades' own test of src/ground.js, in JavaScript)
const blades = await p.evaluate(async () => { const G = await import('/src/geo.js'), PART = (await import('/src/part.json')).default; let n = 0, all = 0, at = null;
  const blade = (x, z) => Math.min(G.road(x, z), G.path(x, z), G.dirt(x, z), G.parking(x, z), G.pitch(x, z), G.play(x, z)) >= .12 && G.bld(x, z) > .05;
  for (const w of PART.ways) for (let i = 1; i < w.s.length; i++) { const [a, c] = [w.s[i - 1], w.s[i]]; for (let z = a[0]; z < c[0]; z += .5) { const t = (z - a[0]) / (c[0] - a[0]), l = a[1] + (c[1] - a[1]) * t, r = a[2] + (c[2] - a[2]) * t; for (let x = l + .1; x < r - .1; x += .4) { all++; if (blade(x, z)) { n++; at ??= [Math.round(x), Math.round(z)]; } } } }
  return { n, all, at }; });
say(!blades.n, `grass blades on the strip's paving: ${blades.n} of ${blades.all} points ${blades.at || ''}`);
// the stream channel: ride at it from the north bank, 24 places, straight and aslant; nobody may get down into it, and from where one stops one must be able to leave
// the walk is level: at its middle and 1.5 m to either side the ground stands at the promenade's level (the slipway, z -485 .. -425, falls from the walk's edge on purpose)
const level = await p.evaluate(async () => { const { height, PART_LEVEL } = await import('/src/terrain.js'), P = (await (await fetch('/src/part.json?import')).text(), (await import('/src/part.json?import')).default).prom; let n = 0, bad = 0, worst = 0, at = '';
  for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (b[1] < a[1]) continue; for (let t = 0; t < L; t += 2) { const x = a[0] + (b[0] - a[0]) * t / L, z = a[1] + (b[1] - a[1]) * t / L; if (z < -420 || z > 405) continue;   // the range where src/terrain.js levels it (SQ)
    for (const d of [-1.5, 0, 1.5]) { const e = Math.abs(height(x + d, z) - PART_LEVEL); n++; if (e > .15) bad++; if (e > worst) { worst = e; at = `${Math.round(x)},${Math.round(z)}`; } } } }
  return { n, bad, worst: +worst.toFixed(2), at }; });
say(!level.bad, `the walk is level: ${level.bad} of ${level.n} points more than 15 cm off, worst ${level.worst} m at ${level.at}`);
const stream = await p.evaluate(async () => { const { height, STREAM, streamZ } = await import('/src/terrain.js'), bike = __ride.bike; let deep = 0, stuck = 0, runs = 0;
  for (let x = 540; x <= 586; x += 2) for (const yaw of [180, 150]) { bike.place(x, 405, Math.PI - yaw * Math.PI / 180); const inp = { go: 1, turn: 0, brake: false, sprint: true, movers: [] }; for (let k = 0; k < 300; k++) bike.update(1 / 30, inp, () => {});
    runs++; const d = height(x, 405) - height(bike.x, bike.z); deep = Math.max(deep, d); }
  return { runs, deep }; });
say(stream.deep < .3, `${stream.runs} runs at the stream: the deepest anyone got below the bank is ${stream.deep.toFixed(2)} m`);
// the walk's shaped trunks and thickets say how they were placed: crossed (two bearings) or one picture, and then with the stretch they may stand on (no distance set by hand);
// and the west side is closed: from every 4 m of the walk, z -10..84, a tree or a thicket stands within 30 m in the western quarter (the photographs never look far there)
{ const fs = await import('node:fs'), J = f => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url))), S = J('src/part-shrubs.json').filter(q => q.z >= -30 && q.z < 90), T = J('src/part-shapes.json').filter(q => q.z >= -30 && q.z < 90);
  const mute = S.filter(q => !(q.e === 'crossed' && q.obs.length > 1 || (q.e === 'one photo' || q.e === 'stretch') && q.stretch)).length + T.filter(q => !q.obs).length;
  say(!mute, `walk z -30..90: ${T.length} shaped trunks (${T.filter(q => q.obs?.length > 1).length} crossed) and ${S.length} thicket clumps (${S.filter(q => q.e === 'crossed').length} crossed, ${S.filter(q => q.e === 'stretch').length} of a stretch), ${mute} that do not say how they were placed`);
  const P = J('src/part.json').prom, all = [...J('src/part-things.json').things.filter(t => ['t', 'tl', 'v'].includes(t.k)), ...S], open = [];
  // south of Aelia Sabina koz's mouth (z -24..-14 is the street, open on the photographs) the ivy columns close it; north of the mouth the yard's wall does
  for (let z = -10; z <= 84; z += 4) { let i = 1; while (i < P.length - 1 && !(P[i - 1][1] <= z && P[i][1] >= z)) i++; const x = P[i - 1][0] + (P[i][0] - P[i - 1][0]) * (z - P[i - 1][1]) / (P[i][1] - P[i - 1][1] || 1);
    if (!all.some(t => x - t.x > 2 && x - t.x < 30 && Math.abs(t.z - z) <= x - t.x)) open.push(z); }
  for (const [z, x] of [[-30, 697], [-26, 697]]) if (!J('src/part-things.json').lines.some(l => l.k === 'Y' && l.p.some(q => x - q[0] > 2 && x - q[0] < 15))) open.push(z);
  for (const z of [-12, -8]) if (!all.some(t => 697 - t.x > 2 && 697 - t.x < 30 && Math.abs(t.z - z) <= 6)) open.push(z);
  say(!open.length, `the west side of the walk z -30..-24 and -12..84: ${open.length} places open to the west ${open.join(' ')}`);
  // on to z 404: a tree, a thicket, a house or a fence within 30 m to the west, except where a photograph really looks out far
  const OPEN = [[148, 200, 'the meadow to the closed tree line 70 m off: 21448078, 11815254 az 270'], [401, 404, 'the stream path leads off west: 17274532, 11-17 az 270']];
  const more = [...all, ...J('src/part-west.json').trees], houses = J('src/part.json').houses.flatMap(h => h.p.map((a, i) => [a, h.p[(i + 1) % h.p.length]])), far = [];
  const W = J('src/part-west.json').screens, seg = L => L.slice(1).map((b, i) => [L[i], b]), screens = [...houses, ...seg(W.wall), ...seg(W.fence), ...seg(W.cypress)];
  for (let z = 88; z <= 404; z += 4) { let i = 1; while (i < P.length - 1 && !(P[i - 1][1] <= z && P[i][1] >= z)) i++; const x = P[i - 1][0] + (P[i][0] - P[i - 1][0]) * (z - P[i - 1][1]) / (P[i][1] - P[i - 1][1] || 1);
    if (more.some(t => x - t.x > 2 && x - t.x < 30 && Math.abs(t.z - z) <= x - t.x) || z >= W.hedge.z[0] && z <= W.hedge.z[1] || screens.some(([a, b]) => { const u = (z - a[1]) / (b[1] - a[1] || 1e9), X = a[0] + (b[0] - a[0]) * u; return u >= 0 && u <= 1 && x - X > 2 && x - X < 30; })) continue;
    if (!OPEN.some(([a, b]) => z >= a && z <= b)) far.push(z); }
  say(!far.length, `the west side z 88..404: ${far.length} places open to the west that no photograph shows open ${far.join(' ')}; open as photographed: ${OPEN.map(q => `z ${q[0]}..${q[1]} (${q[2]})`).join('; ')}`); }
// the mouth of Aelia Sabina koz was once built twice (the street's file and the bank's): two wooden poles and the sign post south, the tap and one pole north, nothing more
const twice = await p.evaluate(async () => { const { map } = await import('/src/geo.js'), PART = (await import('/src/part.json?import')).default; const own = v => PART.houses.some(h => h.p.some(q => Math.hypot(q[0] - v[0], q[1] - v[1]) < .8)); const L = map.b.filter(b => b.poly.filter(own).length > b.poly.length / 2); return [L.length, L.filter(b => b.H !== 3).length]; });
say(!twice[1], `houses of the map that the part draws itself: ${twice[0]}, drawn a second time by src/buildings.js ${twice[1]}`);
// every path down to the water read on the photographs is open: nothing solid and no thicket on it (the path at z 97 stood closed by the brush read along the walk)
const shut = await p.evaluate(async () => { const { obstacles } = await import('/src/geo.js'), W = (await import('/src/part-west.json?import')).default.shorepaths, S = (await import('/src/part-shrubs.json?import')).default, out = []; let n = 0;
  for (const [i, q] of W.entries()) for (let k = 1; k < q.p.length; k++) { const [a, b] = [q.p[k - 1], q.p[k]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let t = 0; t < L; t += .5) { const x = a[0] + (b[0] - a[0]) * t / L, z = a[1] + (b[1] - a[1]) * t / L; n++;
    const o = obstacles(x, z).find(o => Math.hypot(o.x - x, o.z - z) < o.r + .1), s = S.find(s => Math.hypot(s.x - x, s.z - z) < Math.min(s.w, 2) * .42); if (o || s) out.push(`path ${i} at ${x.toFixed(1)},${z.toFixed(1)}: ${o ? o.kind || 'thing' : 'thicket'}`); } }
  return [n, out]; });
say(!shut[1].length, `paths down to the water: ${shut[0]} points every half metre, closed at ${shut[1].length}; ${shut[1].slice(0, 8).join('; ')}`);
// nor does a street's file build a house the part draws: the yellow block at Marcus Aurelius koz stood twice, walls through walls
const both = await p.evaluate(async () => { const { all } = await import('/src/streets/index.js'), PART = (await import('/src/part.json?import')).default, inside = (P, x, z) => P.reduce((c, a, i) => { const b = P[(i + 1) % P.length]; return (a[1] > z) !== (b[1] > z) && x < a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) ? !c : c; }, false);
  const F = all('footprints').map(f => { const n = f.length / 2; return [f.filter((_, i) => !(i % 2)).reduce((a, b) => a + b) / n, f.filter((_, i) => i % 2).reduce((a, b) => a + b) / n]; }); return [F.length, F.filter(([x, z]) => PART.houses.some(h => inside(h.p, x, z))).map(q => q.map(Math.round).join(','))]; });
say(!both[1].length, `houses of the street files: ${both[0]}, standing where the part draws one ${both[1].length} ${both[1].join(' ')}`);
const mouth = await p.evaluate(async () => { const { obstacles } = await import('/src/geo.js'); return obstacles(686, -18).filter(o => o.x > 683 && o.x < 689.5 && o.z > -23 && o.z < -13.4 && o.r < .19 && (o.kind === 'post' || o.r > .075 && o.r < .175)).map(o => `${o.x.toFixed(1)},${o.z.toFixed(1)}`); });
say(new Set(mouth).size === 5, `posts at the mouth of Aelia Sabina koz: ${new Set(mouth).size} (5 stand there) ${[...new Set(mouth)].join(' ')}`);
// no bush between the walk and the water without a source: every bush there stands on a shrub read on a photograph (src/part-shrubs.json), on a sighting with evidence, on a hedge line or
// on a street file's own plant (once 26 unverified sightings stood there as round yellow bushes)
const loose = await p.evaluate(async () => { const { placed } = await import('/src/geo.js'), J = async f => (await import(`/src/${f}?import`)).default, PT = await J('part-things.json'), SH = await J('part-shrubs.json'), P = (await J('part.json'));
  const at = (T, z) => { const Q = T.filter((q, i) => !i || q[1] > T[i - 1][1]); let i = 1; while (i < Q.length - 1 && z > Q[i][1]) i++; const [a, b] = [Q[i - 1], Q[i]]; return a[0] + (b[0] - a[0]) * Math.max(0, Math.min(1, (z - a[1]) / (b[1] - a[1] || 1))); };
  const src = [...SH.map(q => [q.x, q.z, 1.2]), ...PT.things.filter(t => ['bs', 'bw', 'c', 'tc', 'tp'].includes(t.k) && t.e !== 'none').map(t => [t.x, t.z, 3.5] /* plant() nudges a bush off the walk */)];
  for (const l of PT.lines) if (l.k === 'H') for (let i = 1; i < l.p.length; i++) { const [a, b] = [l.p[i - 1], l.p[i]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])); for (let s = 0; s <= n; s++) src.push([a[0] + (b[0] - a[0]) * s / n, a[1] + (b[1] - a[1]) * s / n, 2.5]); }
  const strip = placed.filter(([k, x, z]) => k === 'bush' && z > -750 && z < 411 && x > at(P.prom, z) && x < at(P.shore, z) + 2), bad = strip.filter(([, x, z]) => !src.some(s => Math.hypot(s[0] - x, s[1] - z) < s[2]));
  return { n: strip.length, bad: bad.map(q => `${q[1].toFixed(0)},${q[2].toFixed(0)}`) }; });
say(!loose.bad.length, `bushes between the walk and the water: ${loose.n}, without a source ${loose.bad.length} ${loose.bad.slice(0, 12).join(' ')}`);
// every thing on the bank has its evidence record (tools/part-evidence.py) and none stands in the water. Houses, piers, fences and lines have no records yet.
// a tree of the walk stands where bearings from two places cross: none on a single sighting, none left over from the old marks
{ const fs = await import('node:fs'), J = f => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url))), S = J('tools/part-trunks.json').concat([{ x: 768.2, z: -594.4 }], J('tools/part-stems.json') /* stems read on one panorama with the distance from the foot's depression */, J('src/part-shapes.json') /* bent and forked trunks */, [[725.8, -319.7], [719.2, -330.4]].map(([x, z]) => ({ x, z })));
  const T = J('src/part-things.json').things.filter(t => ['t', 'st'].includes(t.k) && t.z >= -640 && t.z < -330), lone = T.filter(t => !S.some(s => Math.hypot(s.x - t.x, s.z - t.z) < .5));
  say(!lone.length, `${T.length} trees of the walk (z -640..-330): ${lone.length} not at a crossed trunk`); }
{ const fs = await import('node:fs'), root = new URL('..', import.meta.url), J = f => JSON.parse(fs.readFileSync(new URL(f, root))), R = J('tools/part-evidence.json'), T = J('src/part-things.json').things, S = J('src/part.json').shore;
  const sx = z => { let i = 1; while (i < S.length - 1 && z > S[i][1]) i++; const a = S[i - 1], b = S[i]; return a[0] + (b[0] - a[0]) * Math.max(0, Math.min(1, (z - a[1]) / (b[1] - a[1] || 1))); };
  const bare = T.filter(t => !R.some(r => r.k === t.k && r.x === t.x && r.z === t.z)), wet = T.filter(t => sx(t.z) - t.x < 1), n = {}; for (const r of R) n[r.how] = (n[r.how] || 0) + 1;
  say(!bare.length && !wet.length, `${T.length} things on the bank: ${bare.length} without an evidence record, ${wet.length} in the water; records ${JSON.stringify(n)} ('none': one photo from over 12 m, still to be looked for in others)`); }
const gap = await p.evaluate(async () => {
  const { T } = __ride, H = await import('/src/terrain.js'), W = 200, pts = []; for (let z = -660; z <= 600; z += 9) for (let x = -600; x <= 830; x += 7) pts.push(x, z);
  const n = pts.length / 2, rows = Math.ceil(n / W), d = new Float32Array(W * rows * 4); for (let i = 0; i < n; i++) { d[i * 4] = pts[i * 2]; d[i * 4 + 1] = pts[i * 2 + 1]; }
  const tx = new T.DataTexture(d, W, rows, T.RGBAFormat, T.FloatType); tx.needsUpdate = true;
  const R = new T.WebGLRenderer(), rt = new T.WebGLRenderTarget(W, rows, { type: T.FloatType }), scene = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  scene.add(new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ defines: { NO_TERRAIN: '' }, uniforms: { tx: { value: tx } }, vertexShader: 'void main(){gl_Position=vec4(position,1.);}', fragmentShader: 'precision highp float; uniform sampler2D tx;\n' + H.GLSL_H + '\nvoid main(){vec2 q=texelFetch(tx,ivec2(gl_FragCoord.xy),0).xy; gl_FragColor=vec4(terrainH(q),0.,0.,1.);}' })));
  const out = new Float32Array(W * rows * 4); R.setRenderTarget(rt); R.render(scene, cam); R.readRenderTargetPixels(rt, 0, 0, W, rows, out);
  let old = 0, strip = 0; for (let i = 0; i < n; i++) { const e = Math.abs(out[i * 4] - H.height(pts[i * 2], pts[i * 2 + 1])); if (pts[i * 2] > 505) strip = Math.max(strip, e); else old = Math.max(old, e); } R.dispose(); return { n, old: +old.toFixed(3), strip: +strip.toFixed(3) };
});
say(gap.strip < .03 && gap.old < .03, `heights, JavaScript against the shader, ${gap.n} points: at most ${gap.old} m in the estate, ${gap.strip} m on the strip`);
const frames = [];
for (const [x, z, yaw] of [[-200, -293, 90], [100, 0, 0], [752, -520, 180], [744, -400, 180], [727, -255, 190], [700, -40, 195], [660, 230, 195], [745, -430, 0]]) {
  await p.evaluate(([x, z, yaw]) => __ride.bike.place(x, z, Math.PI - yaw * Math.PI / 180), [x, z, yaw]); await p.waitForTimeout(2500);
  const i = await p.evaluate(() => __ride.info()); frames.push(`${x},${z}: ${i.ms} ms, ${i.calls} calls, ${(i.triangles / 1e6).toFixed(2)} M tri, pr ${i.pr}`);
}
console.log('frames (estate first two):\n  ' + frames.join('\n  '));
say(!errs.length, 'page errors: ' + errs.length + ' ' + errs.slice(0, 3).join(' | '));
await b.close(); console.log(bad ? `FAIL: ${bad}` : 'OK: the Romai part can be ridden'); process.exit(bad ? 1 : 0);
