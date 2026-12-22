import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { road, path, bld, surface, obstacles, BOUNDS } from './geo.js';
import { height, slope, standalone } from './terrain.js';
import { box, tint } from './buildings.js';
import { MODES } from './modes.js';
import { buildRide } from './rides.js';
import { canvas, tex } from './textures.js';
const V = (x, y, z) => new T.Vector3(x, y, z);
const tube = (P, r, s = 24) => new T.TubeGeometry(new T.CatmullRomCurve3(P), s, r, 10);
const seg = (a, b, r0, r1 = r0) => { const d = b.clone().sub(a), l = d.length(), g = new T.CylinderGeometry(r1, r0, l, 12).translate(0, l / 2, 0); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); return g.translate(a.x, a.y, a.z); };
const ball = (p, r) => new T.SphereGeometry(r, 12, 10).translate(p.x, p.y, p.z);
export function createBike(scene, camera, onHit) {
  const rig = new T.Group(), own = new T.Group(), bars = new T.Group(); scene.add(rig); rig.add(own); own.add(bars);
  const std = (c, r, m = 0) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m }), chrome = std('#c9cdd0', .22, .95), black = std('#17181a', .75), red = new T.MeshPhysicalMaterial({ color: '#a51d1a', roughness: .35, clearcoat: 1, clearcoatRoughness: .1 }), skin = std('#d39e7e', .6), glove = std('#3b2f28', .85), sleeve = std('#33506e', .95), wire = std('#8d9296', .4, .8);
  const add = (g, m, p = bars) => { const M = new T.Mesh(Array.isArray(g) ? mergeGeometries(g) : g, m); M.castShadow = true; M.receiveShadow = true; p.add(M); return M; };
  // origin = head tube; -z is forward; handlebar centre at y 1.06
  add(tube([V(-.31, 1.05, .15), V(-.24, 1.07, .06), V(-.13, 1.07, -.03), V(0, 1.045, -.06), V(.13, 1.07, -.03), V(.24, 1.07, .06), V(.31, 1.05, .15)], .0125, 50), chrome);
  add([seg(V(0, .8, .02), V(0, 1.04, -.03), .017), seg(V(0, 1.0, -.02), V(0, 1.045, -.06), .021), ball(V(0, 1.045, -.045), .026)], chrome); add([seg(V(0, .62, .02), V(0, .86, .015), .026)], red);
  for (const s of [-1, 1]) {
    add(seg(V(.245 * s, 1.068, .068), V(.335 * s, 1.043, .19), .019, .021), black); add(ball(V(.336 * s, 1.043, .192), .022), black);
    add([tube([V(.2 * s, 1.062, .015), V(.25 * s, 1.052, .005), V(.32 * s, 1.03, .09), V(.355 * s, 1.022, .13)], .0055, 16)], chrome); add(tube([V(.19 * s, 1.06, .01), V(.12 * s, 1.03, -.12), V(.03 * s, .95, -.12), V(.01 * s, .75, -.03)], .0035, 24), black);
    // hand: palm over the grip, four fingers curling forward and under, thumb inside
    const w = V(.318 * s, 1.09, .225), P = [], S = [], out = V(.6 * s, 0, .8).normalize(), fwd = V(.8 * s, 0, -.6).normalize();
    P.push(new T.SphereGeometry(.04, 16, 12).scale(1.02, .62, 1.3).rotateY(-.64 * s).translate(.297 * s, 1.083, .135), new T.SphereGeometry(.033, 14, 10).scale(1, .8, 1.2).translate(.31 * s, 1.09, .185));
    for (let i = 0; i < 4; i++) { const b = V(.268 * s, 1.09, .088).addScaledVector(out, i * .0215), l = [1, 1.08, 1.02, .85][i], k = b.clone().addScaledVector(fwd, .034 * l).add(V(0, -.004, 0)), q = k.clone().addScaledVector(fwd, .008).add(V(0, -.03 * l, 0)), e = q.clone().addScaledVector(fwd, -.02).add(V(0, -.014, 0)); P.push(seg(b, k, .0115, .0108), ball(b, .0125), ball(k, .0112)); S.push(seg(k, q, .0098, .0092), ball(q, .0093), seg(q, e, .0092, .008), ball(e, .0082)); }
    const t0 = V(.272 * s, 1.08, .125), t1 = V(.243 * s, 1.074, .1), t2 = V(.226 * s, 1.056, .072); P.push(seg(t0, t1, .0145, .012), ball(t1, .0122)); S.push(seg(t1, t2, .011, .009), ball(t2, .0092));
    P.push(seg(V(.312 * s, 1.092, .2), V(.327 * s, 1.1, .255), .028, .031)); add(P, glove); add(S, skin);
    const elbow = V(.4 * s, 1.03, .6); add(seg(V(.325 * s, 1.099, .25), V(.352 * s, 1.085, .36), .0265, .034), skin); add([seg(V(.348 * s, 1.087, .345), elbow, .043, .056), new T.TorusGeometry(.041, .008, 8, 20).lookAt(V(.13 * s, -.13, .64)).translate(.348 * s, 1.087, .345)], sleeve);
  }
  const bell = add(new T.SphereGeometry(.027, 20, 10, 0, 6.3, 0, 1.6).translate(-.165, 1.075, -.01), std('#d6a83a', .25, .9));
  // wire basket with a bag from the bakery
  const W = []; for (const y of [.78, .87, .96, 1.0]) { const k = .82 + (y - .78) * .8; W.push(tube([V(-.17 * k, y, -.12), V(-.17 * k, y, -.37 * k), V(.17 * k, y, -.37 * k), V(.17 * k, y, -.12), V(-.17 * k, y, -.12)], y > .99 ? .005 : .0022, 60)); } for (let i = 0; i <= 10; i++) { const x = -.15 + i * .03; W.push(seg(V(x * .84, .78, -.31), V(x, 1.0, -.375), .0018)); W.push(seg(V(x * .84, .78, -.12), V(x * .84, .78, -.31), .0018)); if (i < 7) for (const s of [-1, 1]) W.push(seg(V(.142 * s, .78, -.12 - i * .03), V(.17 * s, 1.0, -.12 - i * .037), .0018)); } add(W, wire);
  const bag = new T.Group(); bars.add(bag); const bg = new T.BoxGeometry(.17, .22, .12, 4, 5, 3), bp = bg.attributes.position; for (let i = 0; i < bp.count; i++) { bp.setX(i, bp.getX(i) + Math.sin(i * 7) * .006); bp.setZ(i, bp.getZ(i) + Math.cos(i * 5) * .006); } bg.computeVertexNormals(); add(bg.translate(0, .9, -.24), std('#c49a68', .95), bag); for (let i = 0; i < 3; i++) add(new T.TorusGeometry(.032, .013, 8, 16, 4.4).rotateX(.5 + i).rotateY(i * 2).translate(-.045 + i * .042, 1.025 + (i % 2) * .012, -.24), std('#b9742f', .7), bag); bag.visible = false;
  // wheel, mudguard, lamp
  const wheel = new T.Group(); wheel.position.set(0, .34, -.2); bars.add(wheel); add(new T.TorusGeometry(.32, .02, 10, 48).rotateY(Math.PI / 2), black, wheel); add(new T.TorusGeometry(.298, .009, 8, 48).rotateY(Math.PI / 2), chrome, wheel); const sp = []; for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283; sp.push(seg(V((i % 2 - .5) * .05, 0, 0), V(0, Math.sin(a) * .295, Math.cos(a) * .295), .001)); } add(sp, wire, wheel);
  add(new T.TorusGeometry(.35, .028, 6, 30, 2.4).rotateY(Math.PI / 2).rotateX(-.4).translate(0, .34, -.2), red); add([seg(V(.045, .62, .02), V(.045, .34, -.2), .011), seg(V(-.045, .62, .02), V(-.045, .34, -.2), .011)], red);
  add([seg(V(0, .82, .02), V(0, .7, .72), .017), seg(V(0, .68, .03), V(0, .32, .55), .018)], red, own);
  const lamp = add(new T.CylinderGeometry(.032, .02, .06, 16).rotateX(-Math.PI / 2).translate(0, .73, -.14), chrome), lens = new T.MeshStandardMaterial({ color: '#fff', emissive: '#fff0cc', emissiveIntensity: 0 }); add(new T.CircleGeometry(.029, 16).rotateY(Math.PI).translate(0, .73, -.172), lens);
  const spot = new T.SpotLight('#ffe9c4', 0, 45, .5, .7, 1.4); spot.position.set(0, .75, -.3); spot.target.position.set(0, -.2, -12); rig.add(spot, spot.target);
  // little speedometer
  const [sc, sg] = canvas(128, 80), st = tex(sc); add(box(.072, .014, .048, 0, 1.079, -.035).rotateX(0), black); const face = new T.Mesh(new T.PlaneGeometry(.062, .039).rotateX(-Math.PI / 2 + .0).translate(0, 1.087, -.035), new T.MeshBasicMaterial({ map: st, toneMapped: false })); bars.add(face); let shown = -1;
  own.traverse(o => { o.frustumCulled = false; }); standalone(rig); let hill = 0, carry = false, M = MODES.bike;
  const rides = { bike: { g: own, bag, pose() { bars.rotation.y = -b.steer * 1.25; wheel.rotation.x = -b.spin; } } }, bags = { get visible() { return carry; }, set visible(v) { carry = v; for (const k in rides) rides[k].bag.visible = v; } };
  const b = { x: 0, z: 0, a: 0, v: 0, steer: 0, lean: 0, y: 0, ph: 0, stand: 0, surf: 'road', rig, bars, bag: bags, bell, mode: 'bike', M, rpm: 0, spin: 0, night: 0, look: 0, pitch: 0, dist: 0, pedal: 0, brake: 0, rough: 0,
    place(x, z, a) { Object.assign(b, { x, z, a, v: 0, steer: 0, lean: 0, look: 0, pitch: 0 }); },
    setMode(m) {
      if (!rides[m]) { const q = rides[m] = buildRide(m, st); rig.add(q.g); standalone(q.g); q.bag.visible = carry; }
      for (const k in rides) rides[k].g.visible = k === m; b.mode = m; M = b.M = MODES[m]; Object.assign(b, { v: 0, steer: 0, lean: 0, stand: 0, pedal: 0, ph: 0, rpm: 0 }); spot.position.set(0, m === 'car' ? .7 : .75, m === 'car' ? -2.3 : m === 'moto' ? -.6 : -.3); spot.target.position.set(0, -.2, M.drive ? -20 : -12); spot.distance = M.drive ? 70 : 45; b.setNight(b.night);
    },
    // room for this vehicle here, without touching a wall or anything parked
    fits(x, z, a, pad = .15) { return M.at.every(o => { const X = x + Math.sin(a) * o, Z = z + Math.cos(a) * o; return bld(X, Z) > M.r + .33 + pad && obstacles(X, Z).every(q => Math.hypot(q.x - X, q.z - Z) > q.r + M.r + pad); }); },
    setNight(n) { b.night = n; spot.intensity = n > .9 ? M.lamp : 0; lens.emissiveIntensity = n * 4; },
    update(dt, inp) {
      b.surf = surface(b.x, b.z); const sprint = inp.sprint && inp.go > 0, max = (sprint ? M.run : M.max) * M.grip[b.surf];
      b.pedal += (inp.go - b.pedal) * Math.min(1, dt * 6); b.brake = inp.brake; b.stand += ((sprint && b.mode === 'bike' ? 1 : 0) - b.stand) * Math.min(1, dt * 5);
      if (inp.go > 0 && b.v < max) b.v = Math.min(Math.max(b.v, max), b.v + inp.go * (sprint && M.runAcc || M.acc) * dt * (1.15 - Math.max(0, b.v) / max * .8)); else b.v -= Math.sign(b.v) * Math.min(Math.abs(b.v), (M.drag + b.v * b.v * (M.engine ? .003 : .008) + (b.v > max ? M.engine ? 5 : 2.6 : 0)) * dt);
      if (Math.abs(b.v) > .4) b.v -= 9.81 * slope(b.x, b.z, b.a) * dt * M.hill; // downhill helps, uphill costs
      if (inp.brake) { if (b.v > .1) b.v = Math.max(0, b.v - M.brk * dt); else b.v = Math.max(-M.rev, b.v - (M.yaw ? 5 : 2) * dt); } else if (b.v < 0 && !inp.go) b.v = Math.min(0, b.v + 3 * dt);
      const sp = Math.abs(b.v), ease = Math.min(1, dt * (inp.turn ? 4.5 : 6.5));
      if (M.yaw) { b.steer += (inp.turn * .3 - b.steer) * Math.min(1, dt * 10); b.a -= b.steer / .3 * M.yaw / (1 + sp * .12) * dt; b.lean = 0; } // on foot you can turn on the spot
      else { const ms = M.st / (1 + sp * sp * M.stv); b.steer += (inp.turn * ms - b.steer) * ease; b.a -= b.v * Math.tan(b.steer) / M.base * dt; b.lean += (Math.atan(b.v * b.v * Math.tan(b.steer) / M.base / 9.81) * .7 * M.lean - b.lean) * Math.min(1, dt * 6); }
      const fx = Math.sin(b.a), fz = Math.cos(b.a), ox = b.x, oz = b.z; b.x += fx * b.v * dt; b.z += fz * b.v * dt;
      // buildings: slide along the wall using the distance field's gradient; every circle of the body is tested
      const near = [...obstacles(b.x, b.z), ...inp.movers];
      for (const at of M.at) {
        const w = M.r + .33, X = b.x + fx * at, Z = b.z + fz * at, d = bld(X, Z); if (d < w) { const e = .4, gx = bld(X + e, Z) - bld(X - e, Z), gz = bld(X, Z + e) - bld(X, Z - e), l = Math.hypot(gx, gz); if (l > .05) hit(gx / l, gz / l, w - d, 'wall'); else { b.x = ox; b.z = oz; b.v = 0; } }
        for (const o of near) { const dx = b.x + fx * at - o.x, dz = b.z + fz * at - o.z, l = Math.hypot(dx, dz), m = o.r + M.r; if (l < m && l > .001) hit(dx / l, dz / l, m - l, o.kind); }
      }
      const cx = Math.max(BOUNDS.x0, Math.min(BOUNDS.x1, b.x)), cz = Math.max(BOUNDS.z0, Math.min(BOUNDS.z1, b.z)); if (cx !== b.x || cz !== b.z) { b.x = cx; b.z = cz; b.v *= .9; onHit('edge', 0); }
      b.dist += Math.abs(b.v) * dt; b.spin += b.v * dt / .34; if (M.step) b.ph += b.v * dt * Math.PI / (M.step * (1 + sp * .16)); else if (inp.go > 0) b.ph += dt * (3 + b.v * .75); if (M.engine) { const G = b.mode === 'car' ? 6.4 : 5.2, q = sp / G, gear = Math.min(4, Math.floor(Math.sqrt(q * 1.4))), lo = gear * gear / 1.4, hi = (gear + 1) ** 2 / 1.4, want = sp < .5 ? .14 + b.pedal * .2 : .24 + .6 * (q - lo) / (hi - lo) + b.pedal * .1; b.rpm += (want - b.rpm) * Math.min(1, dt * 7); } b.rough = ({ road: .15, path: .3, dirt: 1, grass: 1.5 })[b.surf] * Math.min(1, sp / 5);
      const kmh = Math.round(sp * 3.6); if (kmh !== shown) { shown = kmh; sg.fillStyle = '#b9c4a4'; sg.fillRect(0, 0, 128, 80); sg.fillStyle = '#1c2318'; sg.font = '600 62px Barlow Condensed'; sg.textAlign = 'center'; sg.fillText(kmh, 50, 62); sg.font = '500 20px Barlow'; sg.fillText('km/h', 102, 62); st.needsUpdate = true; }
    },
    pose(dt, t) {
      const foot = !!M.step, k = foot ? Math.min(1, Math.abs(b.v) / 1.5) : 0, j = b.rough * (foot ? 0 : b.mode === 'car' ? .0025 : .006), sway = foot ? 0 : b.mode === 'bike' ? Math.sin(b.ph) * b.pedal * (.012 + b.stand * .05) : 0, bob = foot ? (Math.abs(Math.sin(b.ph)) - .5) * .045 * k * (1 + Math.max(0, b.v - 2) * .35) : b.mode === 'bike' ? Math.abs(Math.cos(b.ph)) * b.pedal * (.008 + b.stand * .035) : 0, jy = (Math.sin(t * 43) + Math.sin(t * 61.7)) * j + (M.engine ? Math.sin(t * 90) * .0004 : 0);
      const gy = height(b.x, b.z), roll = b.mode === 'car' ? b.steer * Math.min(1, b.v * b.v / 60) * .35 : -b.lean; hill += (Math.atan(slope(b.x, b.z, b.a)) - hill) * Math.min(1, dt * 8); rig.position.set(b.x, gy + jy, b.z); rig.rotation.set(0, b.a + Math.PI, 0); rig.rotateX(hill); rig.rotateZ(roll - sway * .8); rides[b.mode].pose(b, t);
      const h = M.eye + b.stand * .2 + bob + jy * (b.mode === 'car' ? 1 : .6), back = M.back - b.stand * .06, off = M.side - (-b.lean * .5 + sway * .3) + (foot ? Math.cos(b.ph) * .014 * k : 0); camera.position.set(b.x - Math.sin(b.a) * back - Math.cos(b.a) * off, gy + h - Math.sin(hill) * back, b.z - Math.cos(b.a) * back + Math.sin(b.a) * off);
      camera.rotation.set(0, 0, 0); camera.rotateY(b.a + Math.PI + b.look - (foot ? 0 : b.steer * .35)); camera.rotateX((foot ? b.mode === 'pram' ? -.2 : -.06 : b.mode === 'car' ? -.05 : b.mode === 'scooter' ? -.24 : -.17) + hill * Math.cos(b.look) + b.pitch - b.stand * .1); camera.rotateZ(-b.lean * .5);
      const f = (camera.aspect < 1 ? 86 : 72) + Math.min(14, Math.max(0, b.v - 5) * (M.engine ? .9 : 1.6)); if (Math.abs(camera.fov - f) > .05) { camera.fov += (f - camera.fov) * Math.min(1, dt * 3); camera.updateProjectionMatrix(); }
    } };
  function hit(nx, nz, pen, kind) { b.x += nx * pen; b.z += nz * pen; const into = -(Math.sin(b.a) * nx + Math.cos(b.a) * nz) * Math.sign(b.v || 1); if (into > 0) { const s = Math.abs(b.v) * into; if (s > .8) onHit(kind, s); b.v *= 1 - Math.min(1, into * (into > .6 ? 1 : .35)); const tx = -nz, tz = nx, sg = Math.sign(Math.sin(b.a) * tx + Math.cos(b.a) * tz) || 1; if (into < .85) { const ta = Math.atan2(tx * sg, tz * sg); b.a += Math.atan2(Math.sin(ta - b.a), Math.cos(ta - b.a)) * .12; } } }
  return b;
}
