// Lists Mapillary street photos of the estate and downloads an even selection for reference.
// Needs MAPILLARY_TOKEN in .env. Usage: node tools/fetch-mapillary.mjs [max photos, default 250]
import fs from 'fs';
const token = (process.env.MAPILLARY_TOKEN || (fs.existsSync('.env') ? fs.readFileSync('.env', 'utf8').match(/^MAPILLARY_TOKEN=(.+)$/m)?.[1] : '') || '').trim().replace(/^["']|["']$/g, '');
if (!token) { console.error('Nincs MAPILLARY_TOKEN a .env fájlban.'); process.exit(1); }
const max = +process.argv[2] || 250, out = 'photos/mapillary', W = 19.0478, E = 19.0622, S = 47.5650, N = 47.5735, nx = 8, nz = 6;
const KX = 75108, KZ = 111180, fields = 'id,captured_at,computed_geometry,geometry,computed_compass_angle,compass_angle,is_pano,creator,thumb_1024_url,thumb_2048_url';
fs.mkdirSync(out, { recursive: true });
const pool = async (list, n, fn) => { const q = [...list]; await Promise.all(Array.from({ length: n }, async () => { while (q.length) await fn(q.shift()); })); };
const cells = []; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) cells.push([W + (E - W) * i / nx, S + (N - S) * j / nz, W + (E - W) * (i + 1) / nx, S + (N - S) * (j + 1) / nz]);
const all = new Map(); let failed = 0;
await pool(cells, 4, async b => {
  const r = await fetch(`https://graph.mapillary.com/images?fields=${fields}&limit=2000&bbox=${b.map(v => v.toFixed(6)).join()}`, { headers: { Authorization: `OAuth ${token}` }, signal: AbortSignal.timeout(45000) }).catch(e => ({ ok: false, status: e.name }));
  if (!r.ok) { failed++; console.error('cella hiba', r.status); return; }
  for (const m of (await r.json()).data || []) all.set(m.id, m);
});
// newest first; one picture per 14 m square and 90 degree viewing sector
const seen = new Set(), pick = [], list = [...all.values()].sort((a, b) => b.captured_at - a.captured_at);
for (const m of list) { const [lon, lat] = (m.computed_geometry || m.geometry).coordinates, x = (lon - 19.0554418) * KX, z = (47.5686801 - lat) * KZ, a = m.computed_compass_angle ?? m.compass_angle ?? 0, k = [Math.floor(x / 14), Math.floor(z / 14), m.is_pano ? 'p' : Math.floor(a / 90)].join(); if (seen.has(k)) continue; seen.add(k); pick.push({ id: m.id, x: +x.toFixed(1), z: +z.toFixed(1), a: Math.round(a), pano: !!m.is_pano, date: new Date(m.captured_at).toISOString().slice(0, 10), by: m.creator?.username, url: m.is_pano ? m.thumb_2048_url : m.thumb_1024_url }); }
const step = Math.max(1, pick.length / max), order = pick.sort((a, b) => Math.floor(a.x / 60) - Math.floor(b.x / 60) || a.z - b.z), chosen = order.filter((_, i) => Math.floor(i / step) !== Math.floor((i - 1) / step));
let ok = 0; await pool(chosen, 6, async m => { const f = `${out}/${m.id}.jpg`; if (fs.existsSync(f)) { ok++; return; } const r = await fetch(m.url, { signal: AbortSignal.timeout(30000) }).catch(() => null); if (r?.ok) { fs.writeFileSync(f, Buffer.from(await r.arrayBuffer())); ok++; } });
fs.writeFileSync(`${out}/index.json`, JSON.stringify(order.map(({ url, ...m }) => m)));
console.log({ osszes: all.size, kulonbozo: pick.length, letoltve: ok, hibasCella: failed, panorama: pick.filter(m => m.pano).length });
