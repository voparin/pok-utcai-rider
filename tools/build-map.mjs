// Turns raw OpenStreetMap data (data/osm-raw.json) into the compact src/map.json.
// Coordinates: metres from the estate's centre node, x = east, z = south.
// Delete data/osm-raw.json to download a fresh copy.
import fs from 'node:fs';
const RAW = 'data/osm-raw.json';
const QUERY = `[out:json][timeout:120][bbox:47.5610,19.0440,47.5730,19.0640];
(way["building"];relation["building"];way["highway"];way["railway"];way["landuse"];way["leisure"];way["natural"];way["amenity"];way["barrier"];
node["natural"="tree"];node["highway"];node["amenity"];node["shop"];node["entrance"];node["place"];node["railway"];);out body geom;`;
if (!fs.existsSync(RAW)) {
  const r = await fetch('https://overpass-api.de/api/interpreter', { method: 'POST', body: new URLSearchParams({ data: QUERY }), headers: { 'User-Agent': 'curl-map-fetch/1.0' } });
  if (!r.ok) throw new Error('Overpass answered ' + r.status);
  fs.writeFileSync(RAW, await r.text());
}
const els = JSON.parse(fs.readFileSync(RAW, 'utf8')).elements;
const LAT = 47.5686801, LON = 19.0554418;
const KX = 111320 * Math.cos(LAT * Math.PI / 180), KZ = 111180;
const r1 = v => Math.round(v * 10) / 10;
const P = g => [r1((g.lon - LON) * KX), r1(-(g.lat - LAT) * KZ)];
const X0 = -680, X1 = 600, Z0 = -660, Z1 = 620;
const inside = ([x, z]) => x > X0 && x < X1 && z > Z0 && z < Z1;
const area = p => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a / 2; };
const flat = p => p.flat();
const out = { b: [], roads: [], areas: [], trees: [], rows: [], lamps: [], benches: [], bins: [], shops: [], rail: [], stops: [], cross: [], doors: [], fences: [], platforms: [] };
const WIDTH = { primary: 3.6, primary_link: 4, secondary: 7, tertiary: 7.5, residential: 6.6, living_street: 6, service: 4, footway: 2.2, path: 1.3, cycleway: 2.4, pedestrian: 4, steps: 2.2, track: 2.5 };
for (const e of [...els]) if (e.type === 'relation' && e.tags?.building) { // join outer rings into plain ways
  let parts = (e.members || []).filter(m => m.role !== 'inner' && m.geometry).map(m => m.geometry.filter(Boolean)); const same = (a, b) => a.lat === b.lat && a.lon === b.lon;
  while (parts.length) { let g = parts.shift(), k; while (!same(g[0], g.at(-1)) && (k = parts.findIndex(q => same(q[0], g.at(-1)) || same(q.at(-1), g.at(-1)))) >= 0) { const q = parts.splice(k, 1)[0]; g = g.concat((same(q[0], g.at(-1)) ? q : q.reverse()).slice(1)); } els.push({ type: 'way', id: e.id, tags: e.tags, geometry: g }); }
}
for (const e of els) {
  const t = e.tags || {};
  if (e.type === 'node') {
    const p = P(e); if (!inside(p)) continue;
    if (t.natural === 'tree') out.trees.push(p);
    if (t.highway === 'street_lamp') out.lamps.push(p);
    if (t.highway === 'crossing') out.cross.push(p);
    if (t.highway === 'bus_stop') out.stops.push({ p, n: t.name || '' });
    if (t.amenity === 'bench') out.benches.push(p);
    if (t.amenity === 'waste_basket') out.bins.push(p);
    if (t.entrance && t.entrance !== 'garage') out.doors.push(p);
    const kind = t.shop || t.amenity;
    if (t.name && kind && !['charging_station', 'vending_machine', 'bench', 'parking', 'bicycle_parking', 'recycling'].includes(kind)) out.shops.push({ p, n: t.name, k: kind });
    continue;
  }
  if (!e.geometry) continue;
  let p = e.geometry.filter(Boolean).map(P);
  if (!p.some(inside)) continue;
  const closed = p.length > 3 && p[0][0] === p.at(-1)[0] && p[0][1] === p.at(-1)[1];
  if (t.building && closed) {
    p.pop(); if (area(p) < 0) p.reverse();
    const a = area(p); if (a < 6 || t.building === 'ruins') continue;
    const l = parseInt(t['building:levels']) || 0;
    out.b.push({ p: flat(p), l, k: t.building, r: t['roof:shape'] || '', rl: +t['roof:levels'] || 0, n: t['addr:housenumber'] || '', s: t['addr:street'] || '', nm: t.name || '', a: Math.round(a), c: t['building:material'] === 'concrete' ? 1 : 0 });
  } else if (t.highway && WIDTH[t.highway] && t.tunnel !== 'yes') {
    if (t.area === 'yes' && closed) { p.pop(); out.areas.push({ p: flat(p), k: 'plaza' }); continue; }
    let w = WIDTH[t.highway];
    if (t.highway === 'primary') w = 3.4 * (+t.lanes || 2);
    if (t.highway === 'service' && t.service === 'parking_aisle') w = 5.5;
    if (t.oneway === 'yes' && t.highway === 'tertiary') w = 5;
    out.roads.push({ p: flat(p), k: t.highway, w: r1(w), n: t.name || '', o: t.oneway === 'yes' ? 1 : 0 });
  } else if (t.railway === 'light_rail' || t.railway === 'rail') out.rail.push({ p: flat(p), k: t.railway, id: e.id });
  else if (t.railway === 'platform') { if (closed) p.pop(); out.platforms.push({ p: flat(p), c: closed ? 1 : 0 }); }
  else if (t.natural === 'tree_row') out.rows.push(flat(p));
  else if (closed) {
    p.pop();
    const k = t.amenity === 'parking' ? 'parking' : t.leisure === 'pitch' ? 'pitch' : t.leisure === 'playground' ? 'play' : t.leisure === 'park' ? 'park' : t.landuse === 'forest' || t.natural === 'scrub' ? 'wood' : '';
    if (k) out.areas.push({ p: flat(p), k, sp: t.sport || '' });
  } else if (t.barrier === 'fence' && p.length > 1) out.fences.push(flat(p));
}
fs.writeFileSync('src/map.json', JSON.stringify(out));
console.log(Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v.length])), fs.statSync('src/map.json').size);
const st = {}; for (const b of out.b) if (b.a > 150) { const k = `${b.k}/${b.l}/${b.r}/${b.rl}/${b.c}`; st[k] = (st[k] || 0) + 1; } console.log(st);
