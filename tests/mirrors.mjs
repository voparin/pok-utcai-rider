// Every mirror of every vehicle shows the real scene behind it, flipped as a mirror does, and follows us as we move.
// PORT=5245 node tests/mirrors.mjs   (needs the dev server)
import './env.mjs';
import { chromium } from 'playwright-core';
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text().slice(0, 300)));
await p.goto(`http://localhost:${process.env.PORT || 5199}/#debug`); await p.waitForFunction(() => document.body.classList.contains('ready'), null, { timeout: 90000 }); await p.click('#start'); await p.waitForFunction(() => __ride.state() === 'ride', null, { timeout: 20000 });
let bad = 0, mirrors = 0;
for (const mode of ['walk', 'pram', 'bike', 'scooter', 'moto', 'car', 'dog', 'cat', 'gecko']) {
  await p.evaluate(m => { __ride.setMode(m); __ride.go(-200, -293); }, mode); await p.waitForTimeout(400);
  const R = await p.evaluate(async () => {
    const { T, bike, scene, renderer, mirrors: M } = __ride, rearView = M.target, { height } = await import('/src/terrain.js');
    const list = []; bike.rides[bike.mode].g.traverse(o => { if (o.name.startsWith('mirror-')) list.push(o); });
    // anything that calls itself a mirror by its looks but not by name would be a painted one
    if (!list.length) return { n: 0 };
    const W = rearView.width, H = rearView.height, read = () => { M.update(bike, true); const a = new Uint16Array(W * H * 4); renderer.readRenderTargetPixels(rearView, 0, 0, W, H, a); return a; }, F = x => T.DataUtils.fromHalfFloat(x);
    const windowOf = m => { const uv = m.geometry.attributes.uv; let u0 = 9, u1 = -9, v0 = 9, v1 = -9; for (let i = 0; i < uv.count; i++) { u0 = Math.min(u0, uv.getX(i)); u1 = Math.max(u1, uv.getX(i)); v0 = Math.min(v0, uv.getY(i)); v1 = Math.max(v1, uv.getY(i)); } return [u0, u1, v0, v1]; };
    const flipped = m => { const pos = m.geometry.attributes.position, uv = m.geometry.attributes.uv; let lo = 0, hi = 0; for (let i = 0; i < pos.count; i++) { if (pos.getX(i) < pos.getX(lo)) lo = i; if (pos.getX(i) > pos.getX(hi)) hi = i; } return uv.getX(lo) > uv.getX(hi); };
    // how much of a window two pictures differ in, and how much of it is pure red
    const each = (w, f) => { let n = 0, k = 0; for (let y = Math.floor(w[2] * H); y < Math.ceil(w[3] * H) && y < H; y++) for (let x = Math.floor(w[0] * W); x < Math.ceil(w[1] * W) && x < W; x++) { n++; if (f((y * W + x) * 4)) k++; } return k / n; };
    const lum = (a, i) => F(a[i]) + F(a[i + 1]) + F(a[i + 2]), diff = (a, c, w) => each(w, i => Math.abs(lum(a, i) - lum(c, i)) > .03), red = (a, w) => each(w, i => F(a[i]) > .5 && F(a[i + 1]) < .08 && F(a[i + 2]) < .08);
    const A = read(), x = bike.x, z = bike.z, a = bike.a;
    bike.x += Math.sin(a) * 9; bike.z += Math.cos(a) * 9; bike.pose(.016, 1); const B = read(); bike.x = x; bike.z = z; bike.pose(.016, 1);
    // a red board behind us, on our left: it has to be in the left mirror (and the middle one), never in the right
    const bx = x - Math.sin(a) * 6 + Math.cos(a) * 3, bz = z - Math.cos(a) * 6 - Math.sin(a) * 3, board = new T.Mesh(new T.BoxGeometry(1.6, 2.2, 1.6), new T.MeshBasicMaterial({ color: '#ff0000', fog: false })); board.position.set(bx, height(bx, bz) + 1.1, bz); scene.add(board); const C = read(); scene.remove(board);
    return { n: list.length, cost: (() => { const gl = renderer.getContext(), one = new Uint16Array(4), sync = () => renderer.readRenderTargetPixels(rearView, 0, 0, 1, 1, one); sync(); let t = performance.now(); for (let i = 0; i < 40; i++) sync(); const base = performance.now() - t; t = performance.now(); for (let i = 0; i < 40; i++) { M.update(bike, true); sync(); } return (performance.now() - t - base) / 40; })(),
      list: list.map(m => { const w = windowOf(m); return { side: m.name.slice(7), fromScene: m.material.map === rearView.texture, flipped: flipped(m), changes: +diff(A, B, w).toFixed(2), red: +red(C, w).toFixed(3) }; }) };
  });
  if (!R.n) { console.log(`${mode}: no mirror`); continue; }
  mirrors += R.n; const wrong = R.list.filter(m => !m.fromScene || !m.flipped || m.changes < .2 || (m.side === 'right' ? m.red > 0 : m.red < .005)); bad += wrong.length;
  console.log(`${mode}: ${R.n} mirrors, rear view ${R.cost.toFixed(1)} ms a pass, every 2nd frame (${(R.cost / 2).toFixed(1)} ms a frame) ${JSON.stringify(R.list)}`);
}
console.log('errors', JSON.stringify([...new Set(errs)])); await b.close();
console.log(bad || errs.length || !mirrors ? `FAIL: ${bad} of ${mirrors} mirrors wrong` : `OK: ${mirrors} mirrors show the scene`); process.exit(bad || errs.length || !mirrors ? 1 : 0);
