// Objects Mapillary recognised in the street photos (benches, lamps, bins, hydrants, signs...) with their positions.
// Needs MAPILLARY_TOKEN in .env. Writes photos/features.json
import fs from 'fs';
const token = fs.readFileSync('.env', 'utf8').match(/^MAPILLARY_TOKEN=(.+)$/m)[1].trim(), KX = 75108, KZ = 111180;
const W = 19.0478, E = 19.0622, S = 47.5650, N = 47.5735, nx = 6, nz = 5, all = new Map(); let failed = 0;
const cells = []; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) cells.push([W + (E - W) * i / nx, S + (N - S) * j / nz, W + (E - W) * (i + 1) / nx, S + (N - S) * (j + 1) / nz]);
const get = async (b, tries = 3) => {
  for (let t = 0; t < tries; t++) {
    const r = await fetch(`https://graph.mapillary.com/map_features?fields=id,object_value,object_type,geometry,aligned_direction,first_seen_at,last_seen_at&limit=2000&bbox=${b.map(v => v.toFixed(6)).join()}`, { headers: { Authorization: `OAuth ${token}` }, signal: AbortSignal.timeout(20000) }).catch(e => ({ ok: false, status: e.name }));
    if (r.ok) { const d = (await r.json()).data || []; if (d.length >= 2000) console.log('tele cella, lehet tobb is', b); return d; }
    if (t === tries - 1) { failed++; console.log('cella hiba', r.status, r.text ? (await r.text()).slice(0, 200) : ''); }
  } return [];
};
await Promise.all(Array.from({ length: 5 }, async () => { while (cells.length) for (const m of await get(cells.shift())) all.set(m.id, m); }));
const list = [...all.values()].map(m => ({ id: m.id, v: m.object_value, x: +((m.geometry.coordinates[0] - 19.0554418) * KX).toFixed(1), z: +((47.5686801 - m.geometry.coordinates[1]) * KZ).toFixed(1), a: m.aligned_direction, seen: String(m.last_seen_at).slice(0, 10) }));
fs.mkdirSync('photos', { recursive: true }); fs.writeFileSync('photos/features.json', JSON.stringify(list));
const n = {}; for (const m of list) n[m.v] = (n[m.v] || 0) + 1; console.log({ osszes: list.length, hibasCella: failed }); console.log(Object.entries(n).sort((a, b) => b[1] - a[1]).map(e => e.join(' ')).join('\n'));
