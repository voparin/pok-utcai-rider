"""Straight-on pictures of the walls of the Romai part's houses, projected from the panoramas onto the map outlines, with a metre grid.
  python tools/partwalls.py list.json outdir n [n ...]   (list.json: [{n, p: [[x, z], ...]}]; writes outdir/<n>.jpg, the wall (or two) best seen)"""
import sys, os, json, math
import numpy as np, cv2
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import partview as V
def inside(p, x, z):
    c = False
    for i in range(len(p)):
        (ax, az), (bx, bz) = p[i], p[i - 1]
        if (az > z) != (bz > z) and x < (bx - ax) * (z - az) / (bz - az) + ax: c = not c
    return c
def walls(p):
    n = len(p); A = sum(p[i][0] * p[(i + 1) % n][1] - p[(i + 1) % n][0] * p[i][1] for i in range(n))
    for i in range(n):
        a, b = np.array(p[i]), np.array(p[(i + 1) % n]); L = np.linalg.norm(b - a)
        if L < 2.5: continue
        u = (b - a) / L; nn = np.array([u[1], -u[0]]) * (1 if A > 0 else -1)
        yield i, a, b, L, nn
def best(p, want=1):
    out = []
    for i, a, b, L, nn in walls(p):
        m = (a + b) / 2
        for k in V.HAVE:
            c = np.array([V.L[k]['x'], V.L[k]['z']]); d = (c - m) @ nn
            if not 3 < d < 40: continue
            s = abs((c - m) @ np.array([-nn[1], nn[0]]))
            if s > d * 1.3 + L / 2: continue
            score = min(L, 25) * min(1, d / 8) / (1 + abs(d - 14) / 14 + s / (d + 3))
            out.append((score, i, k, a, b, L, nn, d))
    out.sort(key=lambda q: -q[0]); got = []
    for q in out:
        if all(q[1] != g[1] for g in got): got.append(q)
        if len(got) == want: break
    return got, out
def rect(k, a, b, L, nn, H=10, pad=2, ppm=36):
    im = V.image(k); h, w = im.shape[:2]; right = np.array([nn[1], -nn[0]])
    if (b - a) @ right < 0: a, b = b, a
    ppm = min(ppm, 1500 / (L + 2 * pad))
    S = np.arange(int((L + 2 * pad) * ppm)) / ppm - pad; Y = H - np.arange(int((H + 1.5) * ppm)) / ppm
    S, Y = np.meshgrid(S, Y); X = a[0] + right[0] * S; Z = a[1] + right[1] * S; m = V.L[k]
    D = np.stack([X - m['x'], -(Z - m['z']), Y - V.CAM], -1); u, v = V.uv(k, D, w, h)
    o = cv2.remap(im, u.astype(np.float32), v.astype(np.float32), 1, borderMode=cv2.BORDER_WRAP)
    for s in range(-pad, int(L) + pad + 1):
        x = int((s + pad) * ppm); cv2.line(o, (x, o.shape[0] - 8), (x, o.shape[0]), (0, 255, 255), 1)
        if s % 2 == 0: cv2.putText(o, str(s), (x - 5, o.shape[0] - 10), 0, .35, (0, 255, 255), 1)
    for y in range(0, H + 1):
        r = int((H - y) * ppm); cv2.line(o, (0, r), (10, r), (0, 255, 255), 1); cv2.putText(o, str(y), (12, r + 4), 0, .35, (0, 255, 255), 1)
    for s in (0, L):
        x = int((s + pad) * ppm); cv2.line(o, (x, 0), (x, 14), (0, 0, 255), 2)
    return o
if __name__ == '__main__':
    B = {b['n']: b for b in json.load(open(sys.argv[1]))}; od = sys.argv[2]; os.makedirs(od, exist_ok=True)
    for n in map(int, sys.argv[3:]):
        p = B[n]['p']; got, _ = best(p, 2); T = []
        for score, i, k, a, b, L, nn, d in got:
            o = rect(k, a, b, L, nn); V.text(o, f"#{n} edge {i} L {L:.1f} d {d:.0f} from {V.L[k]['x']:.0f},{V.L[k]['z']:.0f} {k[:6]}", 16); T.append(o)
        if not T: print(n, 'not seen'); continue
        W = max(t.shape[1] for t in T); cv2.imwrite(f'{od}/{n}.jpg', np.vstack([np.pad(t, ((0, 4), (0, W - t.shape[1]), (0, 0))) for t in T]), [1, 80])
        print(n, [(q[1], round(q[5]), round(q[7])) for q in got])
