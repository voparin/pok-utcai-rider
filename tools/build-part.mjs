// Turns the sources of the Romai part strip (photos/part: raw OpenStreetMap data) and the readings below into src/part.json.
// Coordinates as everywhere: metres, x east, z south. Run: node tools/build-part.mjs
import fs from 'node:fs';
import { HOUSES, WAYS, SLIPS, FENCES } from './part-read.mjs';
const P = 'photos/part/', raw = JSON.parse(fs.readFileSync(P + 'osm-raw.json')), map = JSON.parse(fs.readFileSync('src/map.json'));
const LAT = 47.5686801, LON = 19.0554418, KX = 111320 * Math.cos(LAT * Math.PI / 180), KZ = 111180, r1 = v => Math.round(v * 10) / 10;
const xz = g => [r1((g.lon - LON) * KX), r1((LAT - g.lat) * KZ)], way = e => e.geometry.filter(Boolean).map(xz), E = raw.elements, W = E.filter(e => e.type === 'way');
function rdp(p, tol) { if (p.length < 3) return p; const [ax, az] = p[0], [bx, bz] = p.at(-1), L = Math.hypot(bx - ax, bz - az) || 1; let m = 0, k = 0;
  p.forEach(([x, z], i) => { const d = Math.abs((x - ax) * (bz - az) - (z - az) * (bx - ax)) / L; if (d > m) { m = d; k = i; } }); return m > tol ? [...rdp(p.slice(0, k + 1), tol).slice(0, -1), ...rdp(p.slice(k), tol)] : [p[0], p.at(-1)]; }
const byZ = (p, tol) => rdp([...p].sort((a, b) => a[1] - b[1]).filter((q, i, a) => !i || q[1] - a[i - 1][1] > .5), tol);
// the promenade: the chain of ways from the north end down to Nanasi koz and on along the cycle path to the railway bridge
const ids = [833311196, 672765746, 1387105136, 299269385], chain = (a, b) => { const d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]); if (!a) return b; const e = a.at(-1); return [...a, ...(d(e, b[0]) < d(e, b.at(-1)) ? b : [...b].reverse()).slice(1)]; };
const mapProm = rdp(ids.map(id => way(W.find(e => e.id === id))).reduce((a, w) => chain(a, a ? w : [...w].sort((p, q) => p[1] - q[1])), null), .8);
const seen = WAYS.filter(w => !w.side).flatMap(w => w.s.map(([z, a, b]) => [r1((a + b) / 2), z])).filter((q, i, a) => !i || q[1] > a[i - 1][1] + 1);
const prom = [...mapProm.filter(q => q[1] < seen[0][1] - 5), ...seen, ...mapProm.filter(q => q[1] > seen.at(-1)[1] + 8)];
// the Danube's west bank line: members of the water relation beside the strip
const shore = byZ(E.filter(e => e.type === 'relation').flatMap(e => e.members.flatMap(m => (m.geometry || []).filter(Boolean).map(xz))).filter(([x, z]) => z > -800 && z < 520 && x > 560 && x < 815), 1.2);
// roads of the map that src/map.json does not carry (it ends at x = 600)
const same = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1.5, have = p => map.roads.some(r => { const a = r.p.slice(0, 2), b = r.p.slice(-2); return same(a, p[0]) && same(b, p.at(-1)) || same(b, p[0]) && same(a, p.at(-1)); });
const WIDTH = { residential: 6.6, service: 4, footway: 2.2, path: 1.3, cycleway: 2.4, pedestrian: 6, steps: 2.2, living_street: 6 }, roads = [];
for (const e of W) { const t = e.tags || {}; if (!WIDTH[t.highway] || t.tunnel === 'yes' || t.area === 'yes' || t.indoor) continue; const p = way(e);
  if (ids.includes(e.id) || have(p) || !p.some(([x, z]) => x > 560 && x < 800 && z > -700 && z < 430)) continue; roads.push({ k: t.highway, w: +t.width || WIDTH[t.highway], n: t.name || '', surf: t.surface || '', p: p.flat() }); }
// ---- where one may go, and where no grass grows
const lin = P => z => { let i = 1; while (i < P.length - 1 && z > P[i][1]) i++; const a = P[i - 1], b = P[i]; return a[0] + (b[0] - a[0]) * Math.max(0, Math.min(1, (z - a[1]) / (b[1] - a[1] || 1))); };
const shoreX = lin(shore), promX = lin(prom.filter((q, i, a) => !i || q[1] > a[i - 1][1] + 3));
const band = (z0, z1, step, L, R) => { const l = [], r = []; for (let z = z0; z <= z1 + .1; z += step) { l.push([r1(L(z)), z]); r.push([r1(R(z)), z]); } return [...l, ...r.reverse()]; };
const rects = (p, h) => p.slice(1).map((b, i) => { const a = p[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, q = (e, t, s) => [r1(e[0] + ux * t - uz * s), r1(e[1] + uz * t + ux * s)];
  return [q(a, -h, -h), q(b, h, -h), q(b, h, h), q(a, -h, h)]; });
// streets that lead from the estate to the bank (map lines): the path under the railway, Nanasi koz, Nanasi ut north of the estate and Rozgonyi Piroska utca
const LINKS = [[5, [[444, 398.5], [500, 404], [544, 405], [562, 406], [573.1, 411]] /* the path on the north bank of the stream, as the photos lay it */], [5, [[456.8, 319.4], [520.1, 314.8], [545.1, 310], [567.9, 301.7], [609.1, 307.8], [620.9, 309.6], [644.7, 312.4]]], [6, [[487, -410], [503, -500], [511, -545], [519, -587]]], [5.5, [[519, -586.8], [600, -572], [680, -558], [741, -547], [752, -545]]]];
// (narrower at the south end: the stream channel begins just past the walk)
const allow = [band(-620, 395, 15, z => promX(z) - 9, z => Math.min(shoreX(z) - 8, promX(z) + 27)), ...rects(prom.filter(q => q[1] < 390), 7), ...rects(prom.filter((q, i) => q[1] >= 385), 4), ...LINKS.flatMap(([h, p]) => rects(p, p[0][0] === 444 ? 4 : h))];
// nothing may reach into the stream channel (from 10.5 m of its middle it is deeper than 2 cm): neither the edge of the walk nor the footbridge, which is scenery
for (const q of allow) for (const v of q) if (v[0] > 520 && v[0] < 600 && v[1] > 400) v[1] = Math.min(v[1], r1(409.7 + 14.8 * (v[0] - 458.5) / 125 - 10.8));
// (cut into short pieces that overlap by a metre: stamping one long outline cost seconds at every start)
const bare = []; for (let z = -800; z < 520; z += 20) bare.push(band(z - 1, z + 21, 22, v => shoreX(v) - 18, v => shoreX(v) + 60)); // the concrete lining of the stream channel (src/terrain.js STREAM): no grass through it
{ const S = [[458.5, 409.7], [583.5, 424.5], [649.6, 444.5]], zc = lin(S.map(([x, z]) => [z, x])), l = [], r = []; for (let x = 524; x <= 626; x += 6) { l.push([x, r1(zc(x) - 6.6)]); r.push([x, r1(zc(x) + 6.6)]); } bare.push([...l, ...r.reverse()]); }
// grass grows only where the photos show grass: not on the measured ways, the paved and sanded places, or the trodden ground round the kiosks
for (const w of WAYS) bare.push([...w.s.map(q => [r1(q[1] - .35), q[0]]), ...w.s.map(q => [r1(q[2] + .35), q[0]]).reverse()]);
bare.push([[764, -563], [781, -559.5], [781, -551.5], [764, -551]], [[746.8, -562], [759, -562], [759, -553], [746.8, -553]], [[754.3, -537], [761.5, -535], [760, -530], [759, -515], [749.8, -515], [750.6, -521], [752.6, -530]], [[739, -581], [764.5, -581], [764.5, -550], [739, -550]]);
bare.push([[746.5, -516], [756, -515], [757, -478], [752, -470], [746, -470]], [[730, -523], [747, -523], [745, -470], [741, -446], [725, -446], [725, -426], [741, -426], [741, -446], [730, -468]]);   // the gravel of the terraces and before the kiosks
// (the gravel path to the water at z 97)
bare.push([[682.4, 97.0], [690, 96.2], [694.6, 95.5], [694.6, 97.3], [690, 97.8], [682.6, 98.8]]);
// z 80..280 west of the walk: no grass comes through what src/west.js paves (the gable's yard, the two garden paths, the MOLO forecourt and its paths, the reddish path)
bare.push([[673.8, 91.6], [680.6, 92.8], [679.4, 100.4], [673.5, 98.6]], [[653, 114.5], [677.6, 115.6], [677.6, 117], [653, 115.9]], [[653, 106.3], [678.4, 108.3], [678.4, 109.5], [653, 107.5]], [[628, 245.6], [637, 244.8], [648.4, 250.4], [649.8, 253.6], [645.5, 255.2], [630, 255.6]], [[628.6, 243.7], [656.8, 243.2], [656.8, 244.9], [628.6, 245.1]], [[648.4, 250.2], [656.2, 245.6], [657.4, 247.6], [649.6, 252.2]], [[648, 203.7], [657.6, 205.7], [663.8, 209.2], [663.4, 210.6], [657.2, 207.1], [648, 205.1]]);
const clear = [band(-640, 460, 20, z => promX(z) - 22, z => shoreX(z) + 40)];
// the houses: map outlines (the closing point dropped, turning so that outside is to the right of each edge) with the readings of part-read.mjs
const houses = HOUSES.map(q => { const e = W.find(w => w.id === q.id); if (!e) throw new Error('no way ' + q.id); let p = way(e).slice(0, -1); if (q.move) p = p.map((v, i) => q.move[i] || v); return { ...q, p }; });
const solid = houses.filter(h => h.roof !== 'open').map(h => h.p);
for (const q of [mapProm.filter(q => q[1] < seen[0][1] + 5), mapProm.filter(q => q[1] > seen.at(-1)[1] - 8)]) if (q.length > 1) roads.push({ k: 'cycleway', w: 2.4, n: '', surf: '', p: q.flat() });
// A map path that runs along the measured promenade is the same path, 2-3 m off: drawn twice it showed as a strip of asphalt beside the gravel. Cut out those stretches; crossings stay.
{ const mid = lin(seen), z0 = seen[0][1], z1 = seen.at(-1)[1], out = [];
  for (const r of roads) { if (!['footway', 'path', 'cycleway'].includes(r.k)) { out.push(r); continue; } const p = []; for (let i = 0; i < r.p.length; i += 2) p.push([r.p[i], r.p[i + 1]]); let run = [], cut = false; const runs = [];
    const end = () => { if (run.length > 1) runs.push(run); run = []; };
    for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L), along = Math.abs(b[1] - a[1]) > .85 * L;
      for (let k = i === 1 ? 0 : 1; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, z = a[1] + (b[1] - a[1]) * k / n; if (along && z > z0 && z < z1 && Math.abs(x - mid(z)) < 6) { cut = true; end(); } else run.push([r1(x), r1(z)]); } }
    end(); if (!cut) out.push(r); else for (const q of runs) { const s = rdp(q, .4); if (Math.hypot(s.at(-1)[0] - s[0][0], s.at(-1)[1] - s[0][1]) > 4) out.push({ ...r, p: s.flat() }); } }
  roads.length = 0; roads.push(...out); }
// the paved field under each measured way lies inside its ribbon piece by piece (one mean width showed asphalt beside the gravel wherever the way is narrower than the mean)
// from the end of the measured ways to the footbridge: the map's line, brought over to where the walk ends
roads.push({ k: 'cycleway', w: 2.2, n: '', surf: '', p: [633.5, 385, 627.6, 391.5, 621.9, 401.1, 616.2, 409, 610, 412.8, 594, 412, 573.1, 411] });
for (const w of WAYS.filter(w => !w.side)) for (let i = 1; i < w.s.length; i++) { const [a, b] = [w.s[i - 1], w.s[i]]; roads.push({ k: 'footway', w: r1(Math.min(a[2] - a[1], b[2] - b[1]) - .7), n: '', surf: '', p: [r1((a[1] + a[2]) / 2), a[0], r1((b[1] + b[2]) / 2), b[0]] }); }
const piers = W.filter(w => w.tags?.man_made === 'pier').map(w => way(w));
const byId = id => way(W.find(w => w.id === id)), slips = SLIPS.map(([id, w, rails]) => ({ w, rails, p: byId(id) })), fences = FENCES.map(byId);
const out = { prom, shore, roads, allow, bare, clear, houses, solid, ways: WAYS, piers, slips, fences };
// two footprints of the map that the panoramas do not bear out (727.6,-227 .. 709,-186 show an open paved lane and a terrace deck there)
for (const h of out.houses) if ([340892430, 1051016886].includes(h.id)) out.solid = out.solid.filter(q => JSON.stringify(q) !== JSON.stringify(h.p));
out.houses = out.houses.filter(h => ![340892430, 1051016886].includes(h.id));
fs.writeFileSync('src/part.json', JSON.stringify(out));
console.log('promenade', prom.length, 'points', prom[0], prom.at(-1), '| shore', shore.length, '| roads', roads.length);
