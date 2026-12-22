// Lists every Mapillary photo of the estate (no pictures), resumable. Needs MAPILLARY_TOKEN in .env. Writes photos/pool.json
import fs from 'fs';
const token = fs.readFileSync('.env', 'utf8').match(/^MAPILLARY_TOKEN=(.+)$/m)[1].trim(), KX = 75108, KZ = 111180, end = Date.now() + (+process.argv[2] || 50) * 1000;
const W = 19.0478, E = 19.0622, S = 47.5650, N = 47.5735, nx = 14, nz = 11, C = 'photos/pool-cells.json';
let st = fs.existsSync(C) ? JSON.parse(fs.readFileSync(C)) : null;
if (!st) { st = { todo: [], done: {} }; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) st.todo.push([W + (E - W) * i / nx, S + (N - S) * j / nz, W + (E - W) * (i + 1) / nx, S + (N - S) * (j + 1) / nz]); }
const quarter = b => { const x = (b[0] + b[2]) / 2, z = (b[1] + b[3]) / 2; return [[b[0], b[1], x, z], [x, b[1], b[2], z], [b[0], z, x, b[3]], [x, z, b[2], b[3]]]; }, stat = {}, T = [], busy = new Set();
await Promise.all(Array.from({ length: 10 }, async () => {
  while (st.todo.length && Date.now() < end) {
    const b = st.todo.shift(), t = Date.now(); busy.add(b);
    const r = await fetch(`https://graph.mapillary.com/images?fields=id,captured_at,computed_geometry,geometry,computed_compass_angle,compass_angle,is_pano,creator,sequence&limit=2000&bbox=${b.map(v => v.toFixed(6)).join()}`, { headers: { Authorization: `OAuth ${token}` }, signal: AbortSignal.timeout(20000) }).then(async r => r.ok ? { d: (await r.json()).data || [] } : { e: r.status }).catch(e => ({ e: e.name }));
    T.push(Date.now() - t); busy.delete(b); const k = r.e || 'ok'; stat[k] = (stat[k] || 0) + 1;
    if (r.e) { if (r.e === 429) await new Promise(f => setTimeout(f, 3000)); if (b[2] - b[0] > 2e-4) st.todo.push(...quarter(b)); else st.todo.push(b); } else if (r.d.length >= 2000) st.todo.push(...quarter(b));
    else for (const m of r.d) { const c = (m.computed_geometry || m.geometry).coordinates; st.done[m.id] = { id: m.id, x: +((c[0] - 19.0554418) * KX).toFixed(1), z: +((47.5686801 - c[1]) * KZ).toFixed(1), a: Math.round(m.computed_compass_angle ?? m.compass_angle ?? 0), pano: !!m.is_pano, date: new Date(m.captured_at).toISOString().slice(0, 10), by: m.creator?.username, seq: m.sequence }; }
  }
}));
st.todo.push(...busy); fs.writeFileSync(C, JSON.stringify(st)); fs.writeFileSync('photos/pool.json', JSON.stringify(Object.values(st.done)));
T.sort((a, b) => a - b); console.log({ photos: Object.keys(st.done).length, cellsLeft: st.todo.length, stat, medianMs: T[T.length >> 1] });
