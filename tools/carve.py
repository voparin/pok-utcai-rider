"""Carves the space round the cameras: a spot is a crown, a shrub or a parked car only if (nearly) every photo that looks through it says so.
Writes photos/carve.npz: per height layer the share of 'yes' and the number of looks, on the one-metre grid of trees.py."""
import sys, os, glob, math, time, multiprocessing as mp
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, cv2, facades as F
X0, Z0, W, H = -560, -470, 1080, 860; LAY = [.7, 1.6, 3, 5, 7.5, 10.5, 14, 18]; CAM = 2.0; FAR = 34
bld = np.zeros((H, W), np.uint8)
for p in F.POLY: cv2.fillPoly(bld, [np.round(p - [X0, Z0]).astype(np.int32)], 1)
yy, xx = np.mgrid[-FAR:FAR + 1, -FAR:FAR + 1]; DD = np.hypot(xx, yy); AZ = (np.degrees(np.arctan2(xx, -yy)) % 360)
def free(cx, cy):
    """Cells seen from the camera with no building in between (walks 180 rays outward)."""
    a = np.radians(np.arange(0, 360, 1) + .5)[:, None]; r = np.arange(1, FAR + 1)[None]; X = np.clip((cx + np.sin(a) * r).astype(int), 0, W - 1); Y = np.clip((cy - np.cos(a) * r).astype(int), 0, H - 1)
    b = np.maximum.accumulate(bld[Y, X], 1); return np.where(b.any(1), b.argmax(1) + 1, FAR + 1)
def part(files):
    veg = np.zeros((len(LAY), H, W), np.float32); car = np.zeros((H, W), np.float32); look = np.zeros((len(LAY), H, W), np.float32); lookc = np.zeros((H, W), np.float32); n = 0
    for f in files:
        z = np.load(f)
        for s, m in zip(z['spot'], z['m']):
            if s[3] <= 0: continue
            cx, cy = s[0] - X0, s[1] - Z0; ix, iy = int(cx), int(cy)
            if not (FAR < ix < W - FAR - 1 and FAR < iy < H - FAR - 1) or bld[iy, ix]: continue
            n += 1; far = free(cx, cy)[AZ.astype(int) % 360]; sl = (slice(iy - FAR, iy + FAR + 1), slice(ix - FAR, ix + FAR + 1)); vis = (DD < far) & (DD > 2.5) & (DD < FAR)
            for k, h in enumerate(LAY):
                el = np.degrees(np.arctan2(h - CAM, DD)); r = (el + 30).astype(int); ok = vis & (r >= 0) & (r < 90); v = m[np.clip(r, 0, 89), AZ.astype(int) % 360]; ok &= v != 5
                w = ok * np.minimum(1, 9 / np.maximum(DD, 1)); veg[k][sl] += w * (v == 1); look[k][sl] += w * ~((v == 2) & (h < 3))   # a car in front says nothing about what is behind it
                if k == 0: car[sl] += w * (v == 2); lookc[sl] += w
    return veg, look, car, lookc, n
if __name__ == '__main__':
    t = time.time(); L = sorted(glob.glob(F.R + 'photos/masks/*.npz')); K = 8
    with mp.get_context('fork').Pool(K) as p: R = p.map(part, [L[i::K] for i in range(K)])
    veg, look, car, lookc = (sum(r[i] for r in R) for i in range(4)); print(sum(r[4] for r in R), 'photos', round(time.time() - t), 's')
    np.savez_compressed(F.R + 'photos/carve.npz', veg=veg, look=look, car=car, lookc=lookc)
    q = np.where(look > .8, veg / np.maximum(look, .01), 0); im = np.stack([q[1], q[4], np.where(lookc > .8, car / np.maximum(lookc, .01), 0) * 1.3], -1); im[look[4] < .8] = .12; im = (np.clip((im - .25) * 1.6, 0, 1) * 255).astype(np.uint8); im = cv2.resize(im, None, fx=1.7, fy=1.7)
    for p in F.POLY: cv2.polylines(im, [((p - [X0, Z0]) * 1.7).astype(np.int32)], True, (160, 160, 160), 1)
    cv2.imwrite(F.R + 'photos/carve.png', im); print('seen share', (look[4] > .8).mean())
