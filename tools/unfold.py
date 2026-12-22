"""One strip per building: the least hidden view of each wall, side by side, left to right as you walk round it.
Usage: python unfold.py <px per metre> <building> ...   Writes photos/unfold/<building>.jpg, rows at most 1600 px wide."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, cv2, facades as F
ppm = float(sys.argv[1])
for b in map(int, sys.argv[2:]):
    B = F.MAP['b'][b]; H = 33 if B['l'] >= 10 else 18 if B['c'] else 14; tiles = []; n = len(F.POLY[b])
    for e in range(n - 1, -1, -1):   # the outline runs right to left when seen from outside
        f = f'{F.R}{os.environ.get("SHEETS", "photos/walls/")}{b}_{e}.jpg'; im = cv2.imread(f) if os.path.exists(f) else None; L = F.wall(b, e)[2]
        if L < 9: continue
        if im is None: t = np.full((int(H * ppm), int(L * ppm), 3), 40, np.uint8); s = -1
        else:
            q = min(24, 1500 / L); h = int(H * q); rows = [im[y:y + h] for y in range(0, im.shape[0] - h // 2, h)]
            def score(r):
                z = cv2.cvtColor(cv2.resize(r, (160, 90)), cv2.COLOR_BGR2HSV)[25:]; leaf = ((z[..., 0] > 26) & (z[..., 0] < 90) & (z[..., 1] > 60)).mean(); dark = (z[..., 2] < 55).mean(); g = cv2.cvtColor(r, cv2.COLOR_BGR2GRAY); return -leaf - dark * .8 + min(.3, cv2.Laplacian(g, cv2.CV_32F).var() / 6000)
            s = max(map(score, rows)); t = cv2.resize(max(rows, key=score), (int(L * ppm), int(H * ppm)), interpolation=cv2.INTER_AREA)
        t = t.copy(); cv2.rectangle(t, (0, 0), (t.shape[1] - 1, t.shape[0] - 1), (0, 0, 255), 1); cv2.putText(t, f'{e} {L:.0f}m', (4, 14), 0, .45, (0, 0, 255), 1); tiles.append(t)
    W, rows, cur = 1600, [], []
    for t in tiles + [None]:
        if t is None or sum(q.shape[1] for q in cur) + t.shape[1] > W:
            if cur: r = np.hstack(cur)[:, :W]; rows.append(np.hstack([r, np.zeros((r.shape[0], W - r.shape[1], 3), np.uint8)]))
            cur = []
        if t is not None: cur.append(t)
    if rows: cv2.imwrite(f'{F.R}photos/unfold/{b}.jpg', np.vstack(rows), [1, 84]); print(b, B['l'], np.vstack(rows).shape)
