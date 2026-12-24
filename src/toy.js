// A toy to throw on a walk: a tennis ball for the dog, a ball of yarn for the cat. It flies, bounces, rolls, and stops against
// walls and posts; the dog brings it back, the cat catches it and plays with it. All of it is drawn from simple shapes here.
import * as T from 'three';
import { bld, obstacles, BOUNDS } from './geo.js';
import { height, standalone } from './terrain.js';
const G = 9.81, WALL = .33; // the same margin off the facades as the walker's (bike.js)
const KINDS = { dog: { r: .05, bounce: .55, roll: 1.4, speed: 5.5 }, cat: { r: .055, bounce: .3, roll: 1.8, speed: 4.6 } };
function ball() {
  const g = new T.Group(), skin = new T.MeshStandardMaterial({ color: '#c8d832', roughness: .9 }), seam = new T.MeshStandardMaterial({ color: '#f2f1e6', roughness: .8 }), r = KINDS.dog.r;
  g.add(new T.Mesh(new T.SphereGeometry(r, 20, 14), skin)); for (const a of [.6, -.6]) { const q = new T.Mesh(new T.TorusGeometry(r * .995, r * .045, 6, 32), seam); q.rotation.set(1.57 + a, 0, 0); g.add(q); } return g;
}
function yarn() {
  const g = new T.Group(), a = new T.MeshStandardMaterial({ color: '#b02a3c', roughness: 1 }), b = new T.MeshStandardMaterial({ color: '#d0485a', roughness: 1 }), r = KINDS.cat.r;
  g.add(new T.Mesh(new T.SphereGeometry(r * .9, 18, 12), a)); for (let i = 0; i < 16; i++) { const q = new T.Mesh(new T.TorusGeometry(r * (.9 + (i % 3) * .025), r * .07, 5, 28), i % 2 ? a : b); q.rotation.set(i * 1.9, i * .83, i * .37); g.add(q); } return g;
}
export function createToy(scene, pets, onCatch) {
  const look = { dog: ball(), cat: yarn() }; for (const k in look) { const g = look[k]; g.visible = false; g.traverse(m => m.castShadow = true); scene.add(g); standalone(g); }
  const s = { kind: null, state: null, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, t: 0, pat: 0, rest: false }, mouth = new T.Vector3(), axis = new T.Vector3();
  const end = () => { if (s.kind) look[s.kind].visible = false; s.state = s.kind = null; pets.goal = null; };
  // turn back off a wall or a round obstacle whose outward direction is (nx, nz)
  const bounceOff = (nx, nz) => { const into = s.vx * nx + s.vz * nz; if (into < 0) { s.vx -= 1.4 * into * nx; s.vz -= 1.4 * into * nz; } };
  function fly(dt) {
    const K = KINDS[s.kind], n = Math.ceil(Math.max(Math.hypot(s.vx, s.vz), Math.abs(s.vy)) * dt / .08) || 1, h = dt / n;
    for (let i = 0; i < n; i++) {
      const ox = s.x, oz = s.z; s.x += s.vx * h; s.z += s.vz * h;
      const w = K.r + WALL, d = bld(s.x, s.z); if (d < w) { const e = .4, gx = bld(s.x + e, s.z) - bld(s.x - e, s.z), gz = bld(s.x, s.z + e) - bld(s.x, s.z - e), l = Math.hypot(gx, gz); s.x = ox; s.z = oz; if (l > .05) { bounceOff(gx / l, gz / l); if (bld(ox, oz) < w) { s.x += gx / l * (w - bld(ox, oz)); s.z += gz / l * (w - bld(ox, oz)); } } else { s.vx *= -.4; s.vz *= -.4; } }
      for (const o of obstacles(s.x, s.z)) { const dx = s.x - o.x, dz = s.z - o.z, l = Math.hypot(dx, dz), m = o.r + K.r; if (l < m && l > .001) { s.x = o.x + dx / l * m; s.z = o.z + dz / l * m; bounceOff(dx / l, dz / l); } }
      s.x = Math.max(BOUNDS.x0, Math.min(BOUNDS.x1, s.x)); s.z = Math.max(BOUNDS.z0, Math.min(BOUNDS.z1, s.z));
      s.vy -= G * h; s.y += s.vy * h; const floor = height(s.x, s.z) + K.r;
      if (s.y <= floor + .002) {
        s.y = floor; if (s.vy < -.9) { s.vy *= -K.bounce; s.vx *= .75; s.vz *= .75; continue; } s.vy = 0; // bounce, or roll
        const sx = (height(s.x + .3, s.z) - height(s.x - .3, s.z)) / .6, sz = (height(s.x, s.z + .3) - height(s.x, s.z - .3)) / .6; s.vx -= G * .7 * sx * h; s.vz -= G * .7 * sz * h;
        const v = Math.hypot(s.vx, s.vz), k = v ? Math.max(0, v - K.roll * h) / v : 0; s.vx *= k; s.vz *= k;
      }
    }
    const v = Math.hypot(s.vx, s.vz); s.rest = v < .05 && s.vy === 0; if (v > .01) look[s.kind].rotateOnWorldAxis(axis.set(s.vz / v, 0, -s.vx / v), v * dt / K.r);
  }
  return {
    get state() { return s.state; }, at: s, look, end,
    // thrown where the walker is looking
    toss(b) {
      const kind = b.M.pet; if (!KINDS[kind] || s.state) return false; const a = b.a + b.look, fx = Math.sin(a), fz = Math.cos(a), clear = bld(b.x + fx * .4, b.z + fz * .4) > KINDS[kind].r + WALL, x = b.x + (clear ? fx * .4 : 0), z = b.z + (clear ? fz * .4 : 0), v = 5.5 + Math.max(0, b.v * Math.cos(b.look));
      Object.assign(s, { kind, state: 'thrown', x, z, y: height(x, z) + 1.3, vx: fx * v, vz: fz * v, vy: Math.max(.5, Math.min(5, 2.6 + b.pitch * 3)), t: 0, pat: 0, rest: false }); const m = look[kind]; m.visible = true; m.position.set(s.x, s.y, s.z); return true;
    },
    update(b, dt) {
      if (!s.state) return; if (b.M.pet !== s.kind || Math.hypot(s.x - b.x, s.z - b.z) > 30) { end(); pets.at.far = 1; return; }
      const K = KINDS[s.kind], p = pets.at, m = look[s.kind], home = { x: b.x + Math.sin(b.a) * .7, z: b.z + Math.cos(b.a) * .7, speed: K.speed }; s.t += dt;
      if (s.state !== 'carried') fly(dt);
      const near = Math.hypot(p.x - s.x, p.z - s.z), low = s.y - height(s.x, s.z) < .35;
      if (s.state === 'thrown') { pets.goal = s.t > .3 ? { x: s.x, z: s.z, speed: K.speed } : { x: p.x, z: p.z, speed: 0 };
        if (s.t > .3 && near < .45 && low) { onCatch(s.kind); s.t = 0; if (s.kind === 'dog') s.state = 'carried'; else { s.state = 'played'; s.vx = s.vz = s.vy = 0; } } else if (s.t > 14) { s.state = 'back'; s.t = 0; } } // cannot get to it
      else if (s.state === 'played') { // the cat bats it about for a while
        pets.goal = { x: s.x, z: s.z, speed: 2, short: .25 }; s.pat -= dt; if (s.pat < 0 && near < .45 && s.rest) { s.pat = .8; const a = s.t * 2.4 + p.a; s.vx = Math.sin(a) * .7; s.vz = Math.cos(a) * .7; s.vy = .6; s.y += .01; } if (s.t > 4) { s.state = 'back'; s.t = 0; } }
      else { // coming back to the walker: with the ball in its mouth, or without
        pets.goal = home; if (Math.hypot(p.x - b.x, p.z - b.z) < 1.3 || s.t > 12) { end(); return; } }
      if (s.state === 'carried' && pets.mouth(mouth)) { s.x = mouth.x; s.y = mouth.y; s.z = mouth.z; }
      m.position.set(s.x, s.y, s.z);
    },
  };
}
