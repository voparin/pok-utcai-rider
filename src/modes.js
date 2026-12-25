// The ways to get around. Speeds in m/s; "at" lists the collision circles along the length of the body, forward positive.
export const MODES = {
  walk: { max: 1.9, run: 4.4, acc: 9, brk: 12, rev: 1.1, drag: 9, yaw: 2.1, hill: 0, r: .27, at: [0], eye: 1.66, back: 0, side: 0, step: .78, grip: { road: 1, path: 1, dirt: 1, grass: .95 }, reach: 2.6, lamp: 0 },
  // the sled has its own physics (glide() in bike.js): max is its speed limit, kick and hard the speed the legs can push to
  sled: { sled: true, max: 9, kick: 1.8, hard: 2.8, brk: 3.6, rev: .5, r: .3, at: [.35, -.35], eye: 1.06, back: .05, side: 0, reach: 2.6, lamp: 0 },
  bike: { max: 7.4, run: 10.5, acc: 2.5, runAcc: 3.4, brk: 7.5, rev: 1.2, drag: .35, st: .62, stv: .055, base: 1.12, hill: .8, r: .32, at: [0], eye: 1.58, back: .74, side: 0, lean: 1, grip: { road: 1, path: .95, dirt: .8, grass: .6 }, reach: 2.6, lamp: 60 },
  scooter: { max: 5.6, run: 6.95, acc: 2.4, brk: 6, rev: .8, drag: .5, st: .6, stv: .1, base: .95, hill: .35, r: .3, at: [0], eye: 1.62, back: .62, side: 0, lean: .8, grip: { road: 1, path: 1, dirt: .55, grass: .35 }, reach: 2.6, lamp: 40 },
  moto: { max: 13.9, run: 19.5, acc: 5, runAcc: 6.5, brk: 9.5, rev: 1, drag: .7, st: .55, stv: .06, base: 1.42, hill: .2, r: .4, at: [.45, -.45], eye: 1.44, back: .62, side: 0, lean: 1.15, grip: { road: 1, path: .55, dirt: .5, grass: .35 }, reach: 5, lamp: 150, drive: true, engine: 1 },
  car: { max: 13.9, run: 22, acc: 3.4, runAcc: 4.6, brk: 9, rev: 4, drag: .6, st: .6, stv: .042, base: 2.6, hill: .15, r: .85, at: [1.3, 0, -1.3], eye: 1.23, back: .16, side: -.36, lean: 0, grip: { road: 1, path: .45, dirt: .4, grass: .3 }, reach: 6, lamp: 190, drive: true, engine: 1 },
};
// a walk in company: a dog or a cat on a lead, or a gecko on the hand
for (const pet of ['dog', 'cat', 'gecko']) MODES[pet] = { ...MODES.walk, pet };
export const ORDER = Object.keys(MODES);
