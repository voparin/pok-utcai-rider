"""Measures the roof height of every house from the well-placed photos; writes photos/roof.json."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, json, collections, place as A
z = np.load(A.R + 'photos/placed.npz'); V = {i: v for i, v in zip(z['ids'], z['v']) if v[3] > 1.5 and v[4] > .15}; own = np.concatenate([np.full(len(q['p']) // 2, i) for i, q in enumerate(A.M['b'])]); o = collections.defaultdict(list)
for q in A.load():
    if q[0] not in V: continue
    v = V[q[0]]; k, e = A.seen_sky(q[5]); s = A.SEG; dx, dz = np.sin(A.A2 + v[2])[:, None], -np.cos(A.A2 + v[2])[:, None]; near = np.hypot(*(A.SM - v[:2]).T) < 90; s = s[near]; w = own[near]
    a = s[:, :2] - v[:2]; f = s[:, 2:4] - s[:, :2]; den = dx * f[:, 1] - dz * f[:, 0]; den = np.where(np.abs(den) < 1e-9, 1e-9, den); r = (a[:, 0] * f[:, 1] - a[:, 1] * f[:, 0]) / den; u = (a[:, 0] * dz - a[:, 1] * dx) / den; r = np.where((r > .3) & (u >= .02) & (u <= .98), r, 1e9); j = r.argmin(1); d = r[np.arange(len(j)), j]
    for i in np.flatnonzero((k == 1) & (d > 5) & (d < 45)): o[int(w[j[i]])].append(A.CAM + d[i] * np.tan(np.radians(e[i])))
out = list(A.RH); n = 0
for b, h in o.items():
    if len(h) < 25: continue
    c, x = np.histogram(h, np.arange(2, 40, .5)); c = np.convolve(c, [1, 2, 1], 'same'); m = x[c.argmax()] + .25; near = [t for t in h if abs(t - m) < 1.2]
    if len(near) > .3 * len(h): out[b] = round(float(np.median(near)), 2); n += 1
json.dump(out, open(A.R + 'photos/roof.json', 'w')); print('measured', n, 'houses'); print({k: [round(float(v), 1) for v in np.percentile([out[b] for b in o if len(o[b]) > 25 and lo < A.HB[b] < hi] or [0], [5, 25, 50, 75, 95])] for k, lo, hi in (('four storeys', 10, 16), ('towers', 25, 40), ('low', 0, 10))})
