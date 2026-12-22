// Downloads the 3D point clouds Mapillary computed from the estate's photos, all years. Resumable. Usage: node tools/fetch-sfm.mjs [seconds]
import fs from 'fs';
const token = fs.readFileSync('.env', 'utf8').match(/^MAPILLARY_TOKEN=(.+)$/m)[1].trim(), end = Date.now() + (+process.argv[2] || 50) * 1000, O = 'photos/sfm', I = O + '/index.json';
const st = fs.existsSync(I) ? JSON.parse(fs.readFileSync(I)) : { img: {}, clusters: {} }, seqs = {};
for (const m of JSON.parse(fs.readFileSync('photos/pool.json'))) if (m.x > -560 && m.x < 520 && m.z > -460 && m.z < 370) (seqs[m.seq] ??= []).push(m);
// a long sequence is split into several clouds, so ask about every 25th photo
const q = Object.values(seqs).flatMap(s => s.sort((a, b) => a.id < b.id ? -1 : 1).filter((_, i) => i % 25 === 0)).filter(m => !(m.id in st.img)).sort((a, b) => b.pano - a.pano || (a.date < b.date ? 1 : -1));
const total = q.length, stat = {}, n = k => stat[k] = (stat[k] || 0) + 1;
await Promise.all(Array.from({ length: 12 }, async () => {
  while (q.length && Date.now() < end) {
    const m = q.shift();
    try {
      const r = await fetch(`https://graph.mapillary.com/${m.id}?fields=sfm_cluster`, { headers: { Authorization: `OAuth ${token}` }, signal: AbortSignal.timeout(15000) });
      if (!r.ok) { n('api ' + r.status); if (r.status === 429) await new Promise(f => setTimeout(f, 5000)); continue; }
      const c = (await r.json()).sfm_cluster; if (!c?.url) { st.img[m.id] = null; n('no cloud'); continue; }
      if (!st.clusters[c.id]) { st.clusters[c.id] = { date: m.date, pano: m.pano }; const f = await fetch(c.url, { signal: AbortSignal.timeout(25000) }); if (!f.ok) { delete st.clusters[c.id]; n('file ' + f.status); continue; } fs.writeFileSync(`${O}/${c.id}.z`, Buffer.from(await f.arrayBuffer())); n('new cloud'); }
      st.img[m.id] = c.id;
    } catch (e) { n(e.name); }
  }
}));
fs.writeFileSync(I, JSON.stringify(st)); console.log({ asked: total - q.length, left: q.length, clouds: Object.keys(st.clusters).length, stat });
