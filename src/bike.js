import * as T from 'three';
import { road, path, bld, surface, obstacles, BOUNDS, noCars } from './geo.js';
import { height, slope, standalone } from './terrain.js';
import { MODES } from './modes.js';
import { buildRide } from './rides.js';
import { createPets } from './pets.js';
import { canvas, tex } from './textures.js';
import { snow } from './season.js';
import { drawn } from './ground.js';
// how hard the snow holds a sled: untouched on grass and earth it glides, trodden walks less, the slush of the road much less; without snow it grates
const MU = { grass: .045, dirt: .045, path: .08, road: .16 }, BARE = .55, G = 9.81;
export function createBike(scene, camera, onHit0) {
  // a blow that bent the vehicle, seen from outside: the camera swings once to the struck side, at an angle, to show the damage
  const onHit = (kind, s, nx, nz, at) => { const n0 = b.dmg?.blows || 0; onHit0(kind, s, nx, nz, at); if (!b.outside || (b.dmg?.blows || 0) <= n0 || nx === undefined) return;
    const side = Math.atan2(nx, nz) + Math.PI, turn = Math.atan2(Math.sin(side - b.a), Math.cos(side - b.a)); b.peek = { look: turn + Math.PI + (turn > 0 ? -.9 : .9), t: 3.5 }; };
  const rig = new T.Group(), body = new T.Group(); scene.add(rig); rig.add(body); // the body is hidden on the intro screen, the headlamp never: a light coming or going rebuilds every shader
  const spot = new T.SpotLight('#ffe9c4', 0, 45, .5, .7, 1.4); spot.position.set(0, .75, -.3); spot.target.position.set(0, -.2, -12); rig.add(spot, spot.target);
  // the speed shown on every instrument
  const [sc, sg] = canvas(128, 80), st = tex(sc); let shown = -1, chase = null, hill = 0, carry = false, M = MODES.bike; const rides = {}, bags = { get visible() { return carry; }, set visible(v) { carry = v; for (const k in rides) rides[k].bag.visible = v; } };
  const ride = m => { if (!rides[m]) { const q = rides[m] = buildRide(m, st); q.g.visible = false; body.add(q.g); standalone(q.g); q.bag.visible = carry; q.g.traverse(o => { if (o.name.startsWith('mirror-')) q.mirrors = true; }); } return rides[m]; }; ride('bike').g.visible = true; standalone(rig); // every vehicle is built hidden: the warm-up builds them all and only setMode shows one
  const pets = createPets(scene, rig), hand = new T.Vector3();
  const b = { pets, x: 0, z: 0, dmg: null, a: 0, v: 0, steer: 0, lean: 0, y: 0, ph: 0, stand: 0, surf: 'road', rig, body, rides, build: ride, get hasMirrors() { return !!rides[b.mode].mirrors; }, bars: rides.bike.bars, bag: bags, bell: rides.bike.bell, mode: 'bike', M, turn: 0, kick: 0, heel: 0, backing: false, rpm: 0, spin: 0, night: 0, look: 0, pitch: 0, dist: 0, pedal: 0, brake: 0, rough: 0,
    place(x, z, a) { Object.assign(b, { x, z, a, v: 0, steer: 0, lean: 0, look: 0, pitch: 0, turn: 0, kick: 0, heel: 0, backing: false, brake: false }); },
    setMode(m) {
      ride(m); for (const k in rides) rides[k].g.visible = k === m; b.mode = m; M = b.M = MODES[m]; Object.assign(b, { v: 0, steer: 0, lean: 0, stand: 0, pedal: 0, ph: 0, rpm: 0, turn: 0, kick: 0, heel: 0, backing: false, brake: false }); spot.position.set(0, m === 'car' ? .7 : .75, m === 'car' ? -2.3 : m === 'moto' ? -.6 : -.3); spot.target.position.set(0, -.2, M.drive ? -20 : -12); spot.distance = M.drive ? 70 : 45; pets.set(M.pet); b.setNight(b.night); inside();
    },
    // room for this vehicle here, without touching a wall or anything parked
    fits(x, z, a, pad = .15) { return M.at.every(o => { const X = x + Math.sin(a) * o, Z = z + Math.cos(a) * o; return bld(X, Z) > M.r + .33 + pad && obstacles(X, Z).every(q => Math.hypot(q.x - X, q.z - Z) > q.r + M.r + pad); }); },
    setNight(n) { b.night = n; spot.intensity = n > .9 && body.visible && !b.dmg?.lamp ? M.lamp : 0; for (const k in rides) rides[k].night(k === b.mode && b.dmg?.lamp ? 0 : n); },
    update(dt, inp) {
      b.surf = surface(b.x, b.z); const D = b.dmg; if (M.sled) glide(dt, inp); else {
      const sprint = inp.sprint && inp.go > 0, max = (sprint ? M.run : M.max) * M.grip[b.surf] * (D ? 1 - .45 * Math.max(0, D.total - .2) / .8 : 1);
      b.pedal += (inp.go - b.pedal) * Math.min(1, dt * 6); b.brake = inp.brake; b.stand += ((sprint && b.mode === 'bike' ? 1 : 0) - b.stand) * Math.min(1, dt * 5);
      if (inp.go > 0 && b.v < max) b.v = Math.min(Math.max(b.v, max), b.v + inp.go * (sprint && M.runAcc || M.acc) * dt * (1.15 - Math.max(0, b.v) / max * .8)); else b.v -= Math.sign(b.v) * Math.min(Math.abs(b.v), (M.drag + b.v * b.v * (M.engine ? .003 : .008) + (b.v > max ? M.engine ? 5 : 2.6 : 0)) * dt);
      if (Math.abs(b.v) > .4) b.v -= 9.81 * slope(b.x, b.z, b.a) * dt * M.hill; // downhill helps, uphill costs
      if (inp.brake) { if (b.v > .1) b.v = Math.max(0, b.v - M.brk * dt); else b.v = Math.max(-M.rev, b.v - (M.yaw ? 5 : 2) * dt); } else if (b.v < 0 && !inp.go) b.v = Math.min(0, b.v + 3 * dt);
      const sp = Math.abs(b.v), ease = Math.min(1, dt * (inp.turn ? 4.5 : 6.5));
      if (M.yaw) { b.steer += (inp.turn * .3 - b.steer) * Math.min(1, dt * 10); b.a -= b.steer / .3 * M.yaw / (1 + sp * .12) * dt; b.lean = 0; } // on foot you can turn on the spot
      else { const ms = M.st / (1 + sp * sp * M.stv); b.steer += (inp.turn * ms - b.steer) * ease; b.a -= b.v * Math.tan(b.steer) / M.base * dt; b.lean += (Math.atan(b.v * b.v * Math.tan(b.steer) / M.base / 9.81) * .7 * M.lean - b.lean) * Math.min(1, dt * 6); }
      if (D) b.a -= D.pull * b.v * .022 * dt; // a bent wheel drags to one side
      }
      const fx = Math.sin(b.a), fz = Math.cos(b.a), ox = b.x, oz = b.z; b.x += fx * b.v * dt; b.z += fz * b.v * dt;
      // buildings: slide along the wall using the distance field's gradient; every circle of the body is tested
      if (b.mode === 'car') for (const at of [2.15, -2.15]) if (noCars(b.x + fx * at, b.z + fz * at) && !noCars(ox + fx * at, oz + fz * at)) { const q = Math.sign(b.v || 1); onHit('post', Math.abs(b.v), -fx * q, -fz * q, at); b.x = ox; b.z = oz; b.v = 0; break; }
      const near = [...obstacles(b.x, b.z), ...inp.movers];
      for (const at of M.at) {
        const w = M.r + .33, X = b.x + fx * at, Z = b.z + fz * at, d = bld(X, Z); if (d < w) { const e = .4, gx = bld(X + e, Z) - bld(X - e, Z), gz = bld(X, Z + e) - bld(X, Z - e), l = Math.hypot(gx, gz); if (l > .05) hit(gx / l, gz / l, w - d, 'wall', at); else { b.x = ox; b.z = oz; b.v = 0; } }
        for (const o of near) { const dx = b.x + fx * at - o.x, dz = b.z + fz * at - o.z, l = Math.hypot(dx, dz), m = o.r + M.r; if (l < m && l > .001) hit(dx / l, dz / l, m - l, o.kind, at); }
      }
      const cx = Math.max(BOUNDS.x0, Math.min(BOUNDS.x1, b.x)), cz = Math.max(BOUNDS.z0, Math.min(BOUNDS.z1, b.z)); if (cx !== b.x || cz !== b.z) { b.x = cx; b.z = cz; b.v *= .9; onHit('edge', 0); }
      const sp = Math.abs(b.v);
      b.dist += Math.abs(b.v) * dt; b.spin += b.v * dt / .34; if (M.step) b.ph += b.v * dt * Math.PI / (M.step * (1 + sp * .16)); else if (inp.go > 0 && !M.sled) b.ph += dt * (3 + b.v * .75); if (M.engine) { const G = b.mode === 'car' ? 6.4 : 5.2, q = sp / G, gear = Math.min(4, Math.floor(Math.sqrt(q * 1.4))), lo = gear * gear / 1.4, hi = (gear + 1) ** 2 / 1.4, want = sp < .5 ? .14 + b.pedal * .2 : .24 + .6 * (q - lo) / (hi - lo) + b.pedal * .1; b.rpm += (want - b.rpm) * Math.min(1, dt * 7); } b.rough = M.sled ? (snow[0] ? .3 : 1.6) * Math.min(1, sp / (snow[0] ? 5 : .4)) : ({ road: .15, path: .3, dirt: 1, grass: 1.5 })[b.surf] * Math.min(1, sp / 5); if (D) b.rough += D.wobble * 1.3 * Math.min(1, sp / 4);
      const kmh = Math.round(sp * 3.6); if (kmh !== shown) { shown = kmh; sg.fillStyle = '#b9c4a4'; sg.fillRect(0, 0, 128, 80); sg.fillStyle = '#1c2318'; sg.font = '600 62px Barlow Condensed'; sg.textAlign = 'center'; sg.fillText(kmh, 50, 62); sg.font = '500 20px Barlow'; sg.fillText('km/h', 102, 62); st.needsUpdate = true; }
    },
    // key C: a camera outside, behind and above, so the vehicle and what a crash did to it can be seen; a wall behind pulls it in and up
    outside: false, zoom: 1, peek: null, view(v = !b.outside) { b.outside = v; chase = null; b.peek = null; b.look = b.pitch = 0; b.zoom = 1; body.traverse(o => { if (o.name === 'head') o.material = v ? o.userData.shown : o.userData.hidden; if (o.name === 'shell') o.visible = v; }); inside(); return v; },
    show(v) { if (body.visible !== v) { body.visible = v; b.setNight(b.night); } },
    pose(dt, t) {
      const foot = !!M.step, sled = !!M.sled, k = foot ? Math.min(1, Math.abs(b.v) / 1.5) : 0, j = b.rough * (foot ? 0 : b.mode === 'car' ? .0025 : .006), sway = foot ? 0 : b.mode === 'bike' ? Math.sin(b.ph) * b.pedal * (.012 + b.stand * .05) : 0, bob = foot ? (Math.abs(Math.sin(b.ph)) - .5) * .045 * k * (1 + Math.max(0, b.v - 2) * .35) : b.mode === 'bike' ? Math.abs(Math.cos(b.ph)) * b.pedal * (.008 + b.stand * .035) : 0, jy = (Math.sin(t * 43) + Math.sin(t * 61.7)) * j + (M.engine ? Math.sin(t * 90) * .0004 : 0);
      // a sled lies on its two runners: its tilt is that of the ground under their ends and under each side, not of the slope 3 m around
      const sx = Math.sin(b.a), sz = Math.cos(b.a), front = sled ? drawn(b.x + sx * .5, b.z + sz * .5) : 0, rear = sled ? drawn(b.x - sx * .5, b.z - sz * .5) : 0, mid = sled ? drawn(b.x, b.z) : height(b.x, b.z), gy = sled ? Math.max(mid, (front + rear) / 2) : mid;
      const roll = sled ? Math.atan((drawn(b.x - sz * .2, b.z + sx * .2) - drawn(b.x + sz * .2, b.z - sx * .2)) / .4) : b.mode === 'car' ? b.steer * Math.min(1, b.v * b.v / 60) * .35 : -b.lean;
      hill += (Math.atan(sled ? front - rear : slope(b.x, b.z, b.a)) - hill) * Math.min(1, dt * (sled ? 14 : 8)); rig.position.set(b.x, gy + jy, b.z); rig.rotation.set(0, b.a + Math.PI, 0); rig.rotateX(hill); rig.rotateZ(roll - sway * .8); rides[b.mode].pose(b, t); b.dmg?.pose(); if (M.pet && rides[b.mode].hand) { rig.updateMatrixWorld(true); pets.update(b, dt, t, rides[b.mode].hand.getWorldPosition(hand)); }
      const h = M.eye + b.stand * .2 + bob + jy * (b.mode === 'car' ? 1 : .6), back = M.back - b.stand * .06 + b.heel * .07, off = M.side - (-b.lean * .5 + sway * .3) + (foot ? Math.cos(b.ph) * .014 * k : 0); camera.position.set(b.x - Math.sin(b.a) * back - Math.cos(b.a) * off, gy + h - Math.sin(hill) * back, b.z - Math.cos(b.a) * back + Math.sin(b.a) * off);
      camera.rotation.set(0, 0, 0); camera.rotateY(b.a + Math.PI + b.look - (foot ? 0 : b.steer * .35)); camera.rotateX((foot ? -.06 : b.mode === 'car' ? -.05 : b.mode === 'scooter' ? -.24 : sled ? -.36 : -.17) + hill * Math.cos(b.look) + b.pitch - b.stand * .1); camera.rotateZ(-b.lean * .5);
      if (b.outside) { // orbit: drag (look, pitch) turns it round the vehicle and up or down, zoom pulls it in or out
        const car = b.mode === 'car', foot = !!M.step, out = car ? 6.2 : foot || sled ? 3 : 3.6, far = out * b.zoom, at = gy + (car ? .9 : sled ? .6 : 1);
        if (!chase) chase = { a: b.a, d: far }; chase.a += Math.atan2(Math.sin(b.a - chase.a), Math.cos(b.a - chase.a)) * Math.min(1, dt * 3.5);
        if (b.peek) { const q = b.peek.look - b.look; b.look += Math.atan2(Math.sin(q), Math.cos(q)) * Math.min(1, dt * 2.5); if ((b.peek.t -= dt) <= 0) b.peek = null; }
        const ya = chase.a + b.look, el = Math.max(.08, Math.min(1.35, Math.atan2(car ? 2.4 : sled ? 1.4 : 1.9, out) + b.pitch * .8)), ce = Math.cos(el), near = car ? 3.4 : 1.7;
        let d = far; for (let s = .5; s <= far * ce; s += .25) if (bld(b.x - Math.sin(ya) * s, b.z - Math.cos(ya) * s) < .35 || s > M.r + 1 && obstacles(b.x - Math.sin(ya) * s, b.z - Math.cos(ya) * s).some(o => o.r > .6 && Math.hypot(o.x - b.x + Math.sin(ya) * s, o.z - b.z + Math.cos(ya) * s) < o.r + .3)) { d = Math.max(Math.min(far, near), (s - .3) / ce); break; } chase.d = d < chase.d ? d : chase.d + (d - chase.d) * Math.min(1, dt * 2);
        const cx = b.x - Math.sin(ya) * chase.d * ce, cz = b.z - Math.cos(ya) * chase.d * ce; camera.position.set(cx, Math.max(height(cx, cz) + .4, at + chase.d * Math.sin(el) + Math.max(0, far - chase.d) * .9), cz); camera.lookAt(b.x, at, b.z); }
      const f = (camera.aspect < 1 ? 86 : 72) + Math.min(14, Math.max(0, b.v - 5) * (M.engine ? .9 : 1.6)); if (Math.abs(camera.fov - f) > .05) { camera.fov += (f - camera.fov) * Math.min(1, dt * 3); camera.updateProjectionMatrix(); }
    } };
  // The sled: gravity along the ground, the snow holding it, the air. W kicks (the legs can always push it on, only slower uphill,
  // so nobody gets stuck), S digs the heels in, A/D drags a foot: wide at speed, round on the spot when nearly still.
  function glide(dt, inp) {
    const s = slope(b.x, b.z, b.a), pull = -G * s / Math.hypot(1, s), mu = snow[0] ? MU[b.surf] : BARE, hold = mu * G, sprint = inp.sprint && inp.go > 0;
    b.backing = inp.brake && (b.backing || !b.brake && Math.abs(b.v) < .1); b.brake = inp.brake; const braking = inp.brake && !b.backing;
    let v = b.v + pull * dt; v -= Math.sign(v) * Math.min(Math.abs(v), (hold + .005 * v * v + (braking ? M.brk : 0) + .3 * Math.abs(b.turn) * Math.min(1, Math.abs(v))) * dt);
    if (braking && Math.abs(v) < .06) v = 0; // the heels hold it on the slope
    const top = (sprint ? M.hard : M.kick) * Math.max(.4, 1 - Math.max(0, s) * 2) * (snow[0] ? 1 : .2), push = !inp.brake && inp.go > 0 && v < top + .15;
    if (push && v < top) v = Math.min(top, v + inp.go * (1.6 + Math.max(0, -pull) + hold) * dt);
    if (b.backing) v = Math.max(-M.rev, Math.min(b.v, 0) - 1.2 * dt); // pressed while standing: the feet shove it back
    b.v = Math.max(-M.max, Math.min(M.max, v)); const sp = Math.abs(b.v);
    b.turn += (inp.turn - b.turn) * Math.min(1, dt * 7); b.kick += ((push ? 1 : 0) - b.kick) * Math.min(1, dt * 8); b.heel += ((braking ? 1 : 0) - b.heel) * Math.min(1, dt * 9); b.pedal = push ? inp.go : 0; if (push) b.ph += dt * (sprint ? 7.5 : 5);
    b.a -= b.turn * 1.5 / (1 + sp * .22) * (snow[0] ? 1 : .5) * dt; b.steer = b.turn * .2; b.lean = b.turn * .12 * Math.min(1, .25 + sp / 5);
  }
  function hit(nx, nz, pen, kind, at) { b.x += nx * pen; b.z += nz * pen; const into = -(Math.sin(b.a) * nx + Math.cos(b.a) * nz) * Math.sign(b.v || 1); if (into > 0) { const s = Math.abs(b.v) * into; if (s > .8) onHit(kind, s, nx, nz, at); b.v *= 1 - Math.min(1, into * (into > .6 ? 1 : .35)); const tx = -nz, tz = nx, sg = Math.sign(Math.sin(b.a) * tx + Math.cos(b.a) * tz) || 1; if (into < .85) { const ta = Math.atan2(tx * sg, tz * sg); b.a += Math.atan2(Math.sin(ta - b.a), Math.cos(ta - b.a)) * .12; } } }
  // the car's cabin pokes through its shell from outside: there only the shell, the wing mirrors (a torn one stays torn) and the cracks, on the shell's own windscreen, are drawn
  function inside() { const g = rides.car?.g; if (!g) return; const out = b.outside && b.mode === 'car'; const o2 = g.getObjectByName('cracks-out'); if (o2) o2.visible = out; for (const o of g.children) { if (o.name === 'shell' || o.name === 'cracks' || /^wing/.test(o.name)) continue; if (out && !('was' in o.userData)) { o.userData.was = o.visible; o.visible = false; } else if (!out && 'was' in o.userData) { o.visible = o.userData.was; delete o.userData.was; } } }
  return b;
}
