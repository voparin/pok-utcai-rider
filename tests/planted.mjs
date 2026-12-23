// What tools/crowns.py needs from the game: every plant as it stands, the ground height at the photo places, and the spots where a trunk may stand.
// node tests/planted.mjs  (needs photos/train.json, written by: python tools/crowns.py photos) ; writes photos/planted.json
import { chromium } from 'playwright-core'; import fs from 'fs';
const at = [...JSON.parse(fs.readFileSync('photos/ref.json')).map(q => [q[1], q[2]]), ...JSON.parse(fs.readFileSync('photos/train.json')).map(q => [q[1], q[2]])];
const b = await chromium.launch({ channel: 'chrome', headless: true }), p = await b.newPage(); await p.goto(`http://localhost:${process.env.PORT||5199}/#debug`); await p.waitForFunction(() => document.body.classList.contains('ready'), null, { timeout: 40000 });
const r = await p.evaluate(async at => {
  const { planted } = await import('/src/nature.js'), { height } = await import('/src/terrain.js'), { road, path, bld, parking, track, play, pitch } = await import('/src/geo.js'), { CLEAR } = await import('/src/plants.js'), { onSteps } = await import('/src/buildings.js'), free = [];
  for (let x = -490; x < 450; x += 1.5) for (let z = -410; z < 310; z += 1.5) if (road(x, z) > .5 && path(x, z) > .35 && bld(x, z) > 1.8 && parking(x, z) > .4 && track(x, z) > 2.2 && play(x, z) > .5 && pitch(x, z) > 1 && !onSteps(x, z, .4) && !CLEAR.some(q => Math.hypot(x - q[0], z - q[1]) < q[2])) free.push([x, z, +height(x, z).toFixed(2)]);
  return { t: planted, h: at.map(([x, z]) => height(x, z)), free };
}, at); fs.writeFileSync('photos/planted.json', JSON.stringify(r)); console.log(r.t.length, 'plants', r.free.length, 'free spots'); await b.close();
