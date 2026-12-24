"""Where road, pavement and lawn disagree with the photos, per 6 m cell: python tools/groundwrong.py x0 z0 x1 z1 [game.json]. Points of the total ground score, photo surface > game surface."""
import sys, os, json, base64; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, place as A
from collections import defaultdict
x0, z0, x1, z1 = map(float, sys.argv[1:5]); L = json.load(open(A.R + 'photos/ref.json')); G = json.load(open(sys.argv[5] if len(sys.argv) > 5 else A.R + 'photos/game.json')); D = lambda s: np.frombuffer(base64.b64decode(s), np.uint8).reshape(90, 360)
low = slice(0, 28); d = 1.8 / np.tan(np.radians(-A.EL[low])); near = (d < 14)[:, None]; T = 0; by = defaultdict(int); ok_ = defaultdict(int); N = {8: 'road', 9: 'pavement', 10: 'lawn'}
for i, g in G:
    q = L[i]; P, B = D(q[5])[low], D(g)[low]; k = near & np.isin(P, (8, 9, 10)) & np.isin(B, (8, 9, 10)); T += int(k.sum())
    if not (x0 - 14 < q[1] < x1 + 14 and z0 - 14 < q[2] < z1 + 14): continue
    az = np.radians(np.arange(360) + .5) + q[3]; x = q[1] + np.sin(az)[None] * d[:, None]; z = q[2] - np.cos(az)[None] * d[:, None]; k &= (x > x0) & (x < x1) & (z > z0) & (z < z1)
    for X, Z, p, b in zip((x[k] // 6 * 6 + 3).astype(int), (z[k] // 6 * 6 + 3).astype(int), P[k], B[k]):
        if p != b: by[X, Z, N[p], N[b]] += 1
        else: ok_[X, Z] += 1
if len(sys.argv) > 6: json.dump({"by": [[*k, v / T * 100] for k, v in by.items()], "ok": [[*k, v / T * 100] for k, v in ok_.items()]}, open(sys.argv[6], "w"), default=int)
s = defaultdict(int)
for (_, _, p, b), n in by.items(): s[p + ' > ' + b] += n
print('right', round(100 * sum(ok_.values()) / T, 2), {k: round(100 * v / T, 2) for k, v in s.items()})
for (x, z, p, b), n in sorted(by.items(), key=lambda t: -t[1])[:28]: print(f'{x:5},{z:5}  {p} > {b}  {100 * n / T:.3f}')
