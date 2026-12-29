// Game beside photo, same place and direction: PORT=52xx [SEASON=winter] node tools/part-sheet.mjs tests/out/name z0 z1 step az [az ...]   the walk every `step` metres
//   or: node tools/part-sheet.mjs tests/out/name x,z,az ...    Pictures name0.jpg, name1.jpg .. (six rows each: game | photo of the nearest panorama, November-December first).
import { chromium } from 'playwright-core'; import fs from 'fs'; import { execFileSync } from 'child_process';
const out = process.argv[2], rest = process.argv.slice(3), part = JSON.parse(fs.readFileSync(new URL('../src/part.json', import.meta.url))).prom;
const walkX = z => { let i = 1; while (i < part.length - 1 && !(Math.min(part[i - 1][1], part[i][1]) <= z && Math.max(part[i - 1][1], part[i][1]) >= z)) i++; const a = part[i - 1], c = part[i]; return a[0] + (c[0] - a[0]) * (z - a[1]) / (c[1] - a[1] || 1); };
let at = [];
if (rest[0].includes(',')) at = rest.map(q => q.split(',').map(Number));
else { const [z0, z1, step, ...az] = rest.map(Number); for (const a of az) for (let z = z0; z <= z1; z += step) at.push([+walkX(z).toFixed(1), z, a]); }
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 800, height: 600 } });
const season = { spring: 1, summer: 2, autumn: 3, winter: 4 }[process.env.SEASON || 'autumn'];
await p.addInitScript(s => localStorage.setItem('pok-season', s), String(season));
await p.goto(`http://localhost:${process.env.PORT || 5199}/#debug`); await p.waitForFunction(() => document.body.classList.contains('ready'), null, { timeout: 90000 });
await p.addStyleTag({ content: 'body>*:not(#view):not(canvas){visibility:hidden!important}' }); await p.evaluate(() => { __ride.set('ride'); __ride.bike.cam = 'fp'; __ride.setMode('walk'); });
fs.mkdirSync(out + '.d', { recursive: true }); const shots = [];
for (const [k, [x, z, az]] of at.entries()) {
  await p.evaluate(async ([x, z, az]) => { const { height } = await import('/src/terrain.js'), R = __ride, c = R.camera; R.near(x, z); R.bike.place(x, z, Math.PI - az * Math.PI / 180); await new Promise(r => setTimeout(r, 350));
    // the photo's eye: 1.8 m over the walk, level, 90 degrees across
    if (R.shot) cancelAnimationFrame(R.shot); const draw = () => { c.position.set(x, height(x, z) + 1.8, z); c.fov = 2 * Math.atan(.75) * 180 / Math.PI; c.updateProjectionMatrix(); c.lookAt(x + Math.sin(az * Math.PI / 180) * 10, height(x, z) + 1.8, z - Math.cos(az * Math.PI / 180) * 10); R.renderer.render(R.scene, c); }; draw(); R.dataURL = (draw(), R.renderer.domElement.toDataURL('image/jpeg', .85)); }, [x, z, az]);
  const f = `${out}.d/${k}.jpg`; fs.writeFileSync(f, Buffer.from((await p.evaluate(() => __ride.dataURL)).split(',')[1], 'base64')); shots.push([f, x, z, az]);
}
await b.close();
fs.writeFileSync(out + '.d/shots.json', JSON.stringify(shots));
execFileSync(process.env.PY || `${process.env.HOME}/.cache/pok-utcai-venv/bin/python`, [new URL('part-sheet.py', import.meta.url).pathname, out], { stdio: 'inherit', env: { ...process.env, PARTDIR: '/photos/part/' } });
