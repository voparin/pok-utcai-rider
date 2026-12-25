import { map, pts, streets, DRIVE, BOUNDS, SIZE_X } from './geo.js';
import { t, PLACES, getLang } from './game.js';
const $ = s => document.querySelector(s);
export function paintMap(size, pad = 0) { // plan view shared by the minimap and the big map
  const c = document.createElement('canvas'), k = size / 1280; c.width = size * SIZE_X / 1280; c.height = size; const g = c.getContext('2d'); g.fillStyle = '#39473a'; g.fillRect(0, 0, c.width, size); g.setTransform(k, 0, 0, k, 680 * k, 660 * k); g.lineCap = g.lineJoin = 'round';
  const poly = f => { g.beginPath(); for (let i = 0; i < f.length; i += 2) i ? g.lineTo(f[i], f[i + 1]) : g.moveTo(f[0], f[1]); };
  for (const a of map.areas) { g.fillStyle = { wood: '#2f3f31', park: '#40543f', parking: '#6d7270', pitch: '#7a5c48', play: '#8a7658', plaza: '#8d9089' }[a.k]; poly(a.p); g.fill(); }
  for (const w of map.roads) if (!DRIVE.has(w.k)) { g.strokeStyle = '#7f8a7d'; g.lineWidth = 1.6; poly(w.p); g.stroke(); }
  for (const w of map.roads) if (DRIVE.has(w.k)) { g.strokeStyle = '#d6d3c8'; g.lineWidth = w.w; poly(w.p); g.stroke(); }
  g.strokeStyle = '#7fae8d'; g.lineWidth = 2; for (const w of map.rail) if (w.k === 'light_rail') { poly(w.p); g.stroke(); }
  for (const b of map.b) { g.fillStyle = b.l >= 10 ? '#c9553f' : b.c ? '#b98f62' : '#8b857a'; poly(b.p); g.fill(); } return c;
}
export function createUI(actions) {
  const mini = paintMap(1536), mc = $('#mini'), mg = mc.getContext('2d'), big = $('#bigmap'), bg = big.getContext('2d'); let last = 0, tt, kmh = -1, lastN = '';
  const D = Math.min(2, devicePixelRatio || 1); mc.width = mc.height = 132 * D; const V = { x0: -600, z0: -620, w: 1420, h: 1060 }; big.width = 2009; big.height = 1500;
  const bm = paintMap(2560);
  big.onclick = e => { const r = big.getBoundingClientRect(); actions.jump(V.x0 + (e.clientX - r.left) / r.width * V.w, V.z0 + (e.clientY - r.top) / r.height * V.h); };
  const ui = {
    text() { document.documentElement.lang = getLang(); document.querySelectorAll('[data-t]').forEach(e => e.textContent = t(e.dataset.t)); document.querySelectorAll('[data-a]').forEach(e => e.setAttribute('aria-label', t(e.dataset.a))); const P = $('#places'); document.querySelectorAll('.modes').forEach(m => m.setAttribute('aria-label', t('how'))); P.replaceChildren(...PLACES.map(p => { const b = document.createElement('button'); b.textContent = p.n[getLang() === 'hu' ? 0 : 1]; b.onclick = () => actions.jump(p.x, p.z); return b; })); lastN = ''; },
    job(s, i, n) { $('#job p').textContent = s; $('#job span').textContent = `${i}/${n}`; }, toast(s) { const e = $('#toast'); e.textContent = s; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 2600); },
    big(b, goal) { const k = 2560 / 1280, s = big.width / V.w; bg.drawImage(bm, (V.x0 + 680) * k, (V.z0 + 660) * k, V.w * k, V.h * k, 0, 0, big.width, big.height); const X = x => (x - V.x0) * s, Z = z => (z - V.z0) * s; bg.textAlign = 'center'; bg.lineJoin = 'round';
      const seen = {}; bg.font = '600 27px Barlow, sans-serif'; for (const w of map.roads) { if (!w.n || !DRIVE.has(w.k)) continue; const p = pts(w.p); for (let i = 1; i < p.length; i++) { const L = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (L > (seen[w.n]?.L || 42)) seen[w.n] = { L, x: (p[i][0] + p[i - 1][0]) / 2, z: (p[i][1] + p[i - 1][1]) / 2, a: Math.atan2(p[i][1] - p[i - 1][1], p[i][0] - p[i - 1][0]) }; } }
      for (const n in seen) { const q = seen[n]; let a = q.a; if (a > Math.PI / 2) a -= Math.PI; if (a < -Math.PI / 2) a += Math.PI; if (q.x < V.x0 + 30 || q.x > V.x0 + V.w - 30 || q.z < V.z0 + 20 || q.z > V.z0 + V.h - 20) continue; bg.save(); bg.translate(X(q.x), Z(q.z)); bg.rotate(a); bg.strokeStyle = '#d6d3c8'; bg.lineWidth = 7; bg.strokeText(n, 0, 9); bg.fillStyle = '#20251f'; bg.fillText(n, 0, 9); bg.restore(); }
      if (goal) { bg.fillStyle = '#ff9d2e'; bg.strokeStyle = '#20251f'; bg.lineWidth = 4; bg.beginPath(); bg.arc(X(goal.x), Z(goal.z), 13, 0, 7); bg.fill(); bg.stroke(); } bg.save(); bg.translate(X(b.x), Z(b.z)); bg.rotate(Math.PI - b.a); bg.fillStyle = '#fff'; bg.strokeStyle = '#20251f'; bg.lineWidth = 4; bg.beginPath(); bg.moveTo(0, -22); bg.lineTo(14, 16); bg.lineTo(0, 8); bg.lineTo(-14, 16); bg.closePath(); bg.fill(); bg.stroke(); bg.restore(); },
    frame(now, b, goal, look) {
      const s = mc.width, z = 1.15 * D, k = 1536 / 1280, a = b.a + look; mg.setTransform(1, 0, 0, 1, 0, 0); mg.clearRect(0, 0, s, s); mg.save(); mg.beginPath(); mg.arc(s / 2, s / 2, s / 2, 0, 7); mg.clip(); mg.fillStyle = '#39473a'; mg.fillRect(0, 0, s, s); mg.translate(s / 2, s / 2); mg.rotate(a - Math.PI); mg.scale(z / k, z / k); mg.drawImage(mini, -(b.x + 680) * k, -(b.z + 660) * k); mg.restore();
      if (goal) { let dx = (goal.x - b.x) * z, dz = (goal.z - b.z) * z, r = a - Math.PI, x = dx * Math.cos(r) - dz * Math.sin(r), y = dx * Math.sin(r) + dz * Math.cos(r); const l = Math.hypot(x, y), m = s / 2 - 8 * D; if (l > m) { x *= m / l; y *= m / l; } mg.fillStyle = '#ff9d2e'; mg.beginPath(); mg.arc(s / 2 + x, s / 2 + y, 5.5 * D, 0, 7); mg.fill(); }
      mg.fillStyle = '#fff'; mg.strokeStyle = '#1d231d'; mg.lineWidth = 1.5 * D; mg.save(); mg.translate(s / 2, s / 2); mg.rotate(look); mg.beginPath(); mg.moveTo(0, -9 * D); mg.lineTo(6 * D, 7 * D); mg.lineTo(0, 3.5 * D); mg.lineTo(-6 * D, 7 * D); mg.closePath(); mg.fill(); mg.stroke(); mg.restore();
      const v = Math.round(Math.abs(b.v) * 3.6); if (v !== kmh) $('#speed b').textContent = kmh = v;
      if (now - last > 350) { last = now; const n = streets(b.x, b.z), a1 = n[0]?.[0] || 'Pók utcai lakótelep', b1 = n[1] ? `${t('corner')} ${n[1][0]}` : ''; if (a1 + b1 !== lastN) { lastN = a1 + b1; $('#street b').textContent = a1; $('#street span').textContent = b1; } $('#job em').textContent = goal ? Math.round(Math.hypot(goal.x - b.x, goal.z - b.z)) + ' m' : ''; }
    } };
  return ui;
}
