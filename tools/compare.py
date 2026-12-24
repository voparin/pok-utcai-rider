"""Compares the game with the photos taken at the same places (photos/ref.json and photos/game.json of tests/photo.mjs). Prints how much agrees, writes photos/gaps.json (worst places, by kind of fault), photos/gaps.jpg (map) and photos/surface.npz (what covers the ground, per half metre, in photos and in the game)."""
import sys, os, json, base64; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, cv2, place as A
from scipy import ndimage as nd
L = json.load(open(A.R + 'photos/ref.json')); G = json.load(open(sys.argv[1] if len(sys.argv) > 1 else A.R + 'photos/game.json')); TRY = len(sys.argv) > 1; D = lambda s: np.frombuffer(base64.b64decode(s), np.uint8).reshape(90, 360)
CL = {'greenery': (1,), 'building': (4, 6), 'sky': (3,)}; rows = []; S = 2; W, H = 1080 * S, 860 * S; surf = np.zeros((2, 3, H, W), np.float32); tot = {k: [0, 0, 0] for k in CL}; conf = np.zeros((3, 3)); lowg = [0, 0, 0]
low = slice(0, 28); d = 1.8 / np.tan(np.radians(-A.EL[low])); near = d < 14
for i, g in G:
    q = L[i]; P, B = D(q[5]), D(g); up = slice(30, 72); r = [q[1], q[2], i]
    for k, c in CL.items():   # share of the view, in blocks of 6 degrees, so that a leaf here or there does not count
        a, b = (np.isin(m[up], c).astype(np.float32).reshape(7, 6, 60, 6).mean((1, 3)) for m in (P, B)); r += [float(np.maximum(a - b, 0).mean()), float(np.maximum(b - a, 0).mean())]; tot[k][0] += np.minimum(a, b).sum(); tot[k][1] += np.maximum(a - b, 0).sum(); tot[k][2] += np.maximum(b - a, 0).sum()
    a, b = (np.isin(m[12:30], (1,)).astype(np.float32).reshape(3, 6, 60, 6).mean((1, 3)) for m in (P, B)); lowg[0] += np.minimum(a, b).sum(); lowg[1] += np.maximum(a - b, 0).sum(); lowg[2] += np.maximum(b - a, 0).sum()   # leaves below eye height (18 degrees down to the horizon): a crown hanging to the ground where the photo sees under it (docs/visszajelzesek.md)
    az = np.radians(np.arange(360) + .5) + q[3]; x = ((q[1] + np.sin(az)[None] * d[:, None] - A.X0) * S).astype(int); y = ((q[2] - np.cos(az)[None] * d[:, None] - A.Z0) * S).astype(int); ok = near[:, None] & (x >= 0) & (y >= 0) & (x < W) & (y < H); bad = 0; n = 0
    for s, c in enumerate((8, 9, 10)):
        for w, m in enumerate((P, B)): k = ok & (m[low] == c); np.add.at(surf[w, s], (y[k], x[k]), 1)
        for t, e in enumerate((8, 9, 10)): v = int((ok & (P[low] == c) & (B[low] == e)).sum()); conf[s, t] += v; n += v; bad += v * (s != t)
    rows.append(r + [bad / max(n, 1)])
# Ground, read against the game's own ground map. A photo's GPS place errs by 1-4 m (docs/utcak/vitorla-utca.md: lane measured on house walls within 0.6 m, photos 1.5-3 m off), so the camera
# stood on the lane while the game, put at the GPS place, looked at the lawn beside it. Each photo may move as one rigid piece by at most 3 m, in 1 m steps, to where it fits the map best; a
# fault larger than that, or of only a part of the view, still counts. The old pixel-against-pixel rule is printed as "ground, unmoved".
gm = surf[1].argmax(0).astype(np.int8); gm[surf[1].sum(0) == 0] = -1; conf2 = np.zeros((3, 3)); SH = [(a, b) for a in range(-3, 4) for b in range(-3, 4) if a * a + b * b <= 9]
for i, g in G:
    q = L[i]; P = D(q[5])[low]; az = np.radians(np.arange(360) + .5) + q[3]; wx = (q[1] + np.sin(az)[None] * d[:, None])[near[:, None] & np.isin(P, (8, 9, 10))]; wz = (q[2] - np.cos(az)[None] * d[:, None])[near[:, None] & np.isin(P, (8, 9, 10))]
    pc = (P[near[:, None] & np.isin(P, (8, 9, 10))] - 8).astype(np.int8); best = None
    for a, b in SH:
        x = ((wx + a - A.X0) * S).astype(int); y = ((wz + b - A.Z0) * S).astype(int); k = (x >= 0) & (y >= 0) & (x < W) & (y < H); m = np.full(len(pc), -1, np.int8); m[k] = gm[y[k], x[k]]; v = m >= 0
        if v.sum() < .5 * len(pc): continue
        f = (m[v] == pc[v]).mean() - .002 * (a * a + b * b)   # the smallest move wins a tie
        if best is None or f > best[0]: best = (f, m, v)
    if best is None: continue
    _, m, v = best; np.add.at(conf2, (pc[v], m[v]), 1)
R = np.array(rows); print(len(R), 'places'); score = {}
score['greenery low'] = round(float(100 * lowg[0] / sum(lowg)), 1); print(f"greenery low agrees {score['greenery low']:5.1f} %   missing {100 * lowg[1] / sum(lowg):5.1f} %   too much {100 * lowg[2] / sum(lowg):5.1f} %")
for k, (a, m, e) in tot.items(): score[k] = round(float(100 * a / (a + m + e)), 1); print(f'{k:9} agrees {score[k]:5.1f} %   missing {100 * m / (a + m + e):5.1f} %   too much {100 * e / (a + m + e):5.1f} %')
print(f"ground, unmoved  {100 * np.trace(conf) / conf.sum():5.1f} %"); score['ground'] = round(float(100 * np.trace(conf2) / conf2.sum()), 1); print(f"ground    agrees {score['ground']:5.1f} %"); conf = conf2; print('photo says (rows) / game says (columns): road pavement lawn, % of all\n', (100 * conf / conf.sum()).round(1))
if TRY: sys.exit()
np.savez_compressed(A.R + 'photos/surface.npz', s=surf); names = ['greenery missing', 'greenery too much', 'building missing', 'building too much', 'sky missing', 'sky too much', 'ground wrong']; out = {}
for j, n in enumerate(names): o = np.argsort(-R[:, 3 + j])[:40]; out[n] = [[round(float(R[k, 0]), 1), round(float(R[k, 1]), 1), round(float(R[k, 3 + j]), 2), int(R[k, 2])] for k in o]; print(n.ljust(18), '  '.join(f'{a:.0f},{b:.0f} ({v})' for a, b, v, _ in out[n][:6]))
json.dump({'score': score, 'worst': out}, open(A.R + 'photos/gaps.json', 'w')); im = np.full((H // 2, W // 2, 3), 40, np.uint8)
for r in R: e = r[3:9].sum() / 2 + r[9] * .3; cv2.circle(im, (int(r[0] - A.X0), int(r[1] - A.Z0)), 4, tuple(int(v) for v in cv2.applyColorMap(np.uint8([[min(255, e * 420)]]), cv2.COLORMAP_JET)[0, 0]), -1)
cv2.imwrite(A.R + 'photos/gaps.jpg', im)
