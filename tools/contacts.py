"""Where plants and cars touch the ground: the lower edge of each outline gives a direction and, from the camera height, a distance.
Writes photos/contacts.npz on a half-metre grid: hits of plants (thin = trunk, wide = shrub or hedge) and cars, and how often each spot was in view."""
import sys, os, glob, math, time, multiprocessing as mp
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, cv2, carve as C
S = 2; W, H = C.W * S, C.H * S; CAM = 2.05; EL = np.arange(-30, 60) + .5; AZ = np.radians(np.arange(360) + .5)
def part(files):
    o = np.zeros((4, H, W), np.float32)
    for f in files:
        z = np.load(f)
        for s, m in zip(z['spot'], z['m']):
            if s[3] <= 0: continue
            cx, cy = s[0] - C.X0, s[1] - C.Z0
            if not (30 < cx < C.W - 30 and 30 < cy < C.H - 30): continue
            far = C.free(cx, cy); g = m[:25]                       # up to 5 degrees below the horizon: 4 to 23 m
            first = np.where((g != 0).any(0), (g != 0).argmax(0), 25); a = np.arange(360); cls = np.where(first < 25, g[np.minimum(first, 24), a], 0); e = -30. + first; d = CAM / np.tan(np.radians(np.maximum(.5, -e)))
            ok = (first > 1) & (first < 25) & (d < far)
            veg = ok & (cls == 1); w = np.zeros(360, int)          # run length of similar depth: thin runs are trunks
            idx = np.flatnonzero(veg)
            if len(idx):
                br = np.flatnonzero((np.diff(idx) > 1) | (np.abs(np.diff(d[idx])) > np.maximum(1, d[idx][:-1] * .18))); st = np.r_[0, br + 1]; en = np.r_[br + 1, len(idx)]
                for p, q in zip(st, en): w[idx[p:q]] = q - p
            width = w * np.radians(1) * d
            for k, sel in ((0, veg & (width < .95)), (1, veg & (width >= .95)), (2, ok & (cls == 2))):
                np.add.at(o[k], (((cy - np.cos(AZ[sel]) * d[sel]) * S).astype(int), ((cx + np.sin(AZ[sel]) * d[sel]) * S).astype(int)), np.minimum(1.5, 5 / d[sel]))
            r = np.arange(3, 20, .5)[None]; lim = np.minimum(np.where(first < 25, d, 20), far)[:, None]; v = r < lim + .3; X = ((cx + np.sin(AZ)[:, None] * r) * S).astype(int); Y = ((cy - np.cos(AZ)[:, None] * r) * S).astype(int); np.add.at(o[3], (Y[v], X[v]), np.broadcast_to(np.minimum(1.5, 5 / r), v.shape)[v])
    return o
if __name__ == '__main__':
    t = time.time(); L = sorted(glob.glob(C.F.R + 'photos/masks/*.npz')); K = 8
    with mp.get_context('fork').Pool(K) as p: o = sum(p.map(part, [L[i::K] for i in range(K)]))
    print(round(time.time() - t), 's'); np.savez_compressed(C.F.R + 'photos/contacts.npz', o=o); sm = [cv2.GaussianBlur(q, (0, 0), 1.2) for q in o]; den = sm[3] + 1.5
    im = np.stack([sm[0] / den * 5, sm[1] / den * 3, sm[2] / den * 3], -1); im = (np.clip(im, 0, 1) * 255).astype(np.uint8); im[(sm[3] < .3)] = 30
    for p in C.F.POLY: cv2.polylines(im, [((p - [C.X0, C.Z0]) * S).astype(np.int32)], True, (160, 160, 160), 1)
    cv2.imwrite(C.F.R + 'photos/contacts.png', im[700:1500, 700:1900])
