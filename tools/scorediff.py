"""Where the likeness to the photos changed between two renders of tests/photo.mjs: python tools/scorediff.py old-game.json new-game.json. Net change per street, 20 m cells of the worst losses, each as points of the total score."""
import sys, os, json, base64; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, place as A
L = json.load(open(A.R + 'photos/ref.json')); D = lambda s: np.frombuffer(base64.b64decode(s), np.uint8).reshape(90, 360); up = slice(30, 72)
a, b = (dict((i, g) for i, g in json.load(open(f))) for f in sys.argv[1:3]); roads = [(r.get('n'), np.array(r['p']).reshape(-1, 2)) for r in json.load(open(A.R + 'src/map.json'))['roads'] if r.get('n')]
def street(x, z):
    best = (30, '-')
    for n, P in roads:
        for p, q in zip(P[:-1], P[1:]): e = q - p; t = np.clip(((x, z) - p) @ e / max(e @ e, 1e-9), 0, 1); best = min(best, (float(np.hypot(*(np.array((x, z)) - p - t * e))), n))
    return best[1]
for k, c in {'greenery': (1,), 'building': (4, 6)}.items():
    B = lambda m: np.isin(m[up], c).astype(np.float32).reshape(7, 6, 60, 6).mean((1, 3)); R = []
    for i in a:
        if i not in b or a[i] == b[i]: continue
        p, x, y = B(D(L[i][5])), B(D(a[i])), B(D(b[i])); R.append((L[i][1], L[i][2], np.minimum(p, x).sum(), np.maximum(p, x).sum(), np.minimum(p, y).sum(), np.maximum(p, y).sum(), i))
    tot = sum(float(np.maximum(B(D(L[i][5])), B(D(a[i]))).sum()) for i in a); by = {}; cell = {}
    for x, z, m0, M0, m1, M1, i in R: v = 100 * ((m1 - m0) - .52 * (M1 - M0)) / tot; by[street(x, z)] = by.get(street(x, z), 0) + v; q = (round(x / 20) * 20, round(z / 20) * 20); cell[q] = cell.get(q, 0) + v
    print(k, 'places changed', len(R), '|', '  '.join(f'{n} {v:+.2f}' for n, v in sorted(by.items(), key=lambda t: t[1]) if abs(v) > .015)); print('   worst', '  '.join(f'{x},{z} {v:+.3f}' for (x, z), v in sorted(cell.items(), key=lambda t: t[1])[:10]))
