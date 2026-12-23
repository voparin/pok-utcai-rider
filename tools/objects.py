"""Street objects that photos really show. Every recognised object gives a direction and, from its foot, a distance; a spot counts only if several photos agree.
Writes photos/objects.json: per kind [x, z, photos that show it, photos that should show it, days, last date, best photo ids]."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, json, collections, math, place as A, facades as F
from scipy import ndimage as nd
KIND = {'bench': 'object--bench', 'bin': 'object--trash-can', 'box': 'object--junction-box', 'mail': 'object--mailbox', 'hydrant': 'object--fire-hydrant', 'rack': 'object--bike-rack', 'phone': 'object--phone-booth', 'lamp': 'object--street-light', 'pole': 'object--support--utility-pole', 'manhole': 'object--manhole', 'valve': 'object--water-valve'}
z = np.load(A.R + 'photos/placed.npz'); V = {i: v for i, v in zip(z['ids'], z['v'])}; DATE = {m['id']: m['date'] for m in F.POOL}; S = 2; W, H = 1080 * S, 860 * S; G = [q for q in A.load() if q[0] in V and V[q[0]][3] > .6]
hit = {k: [] for k in KIND}; cam = np.array([V[q[0]][:3] for q in G]); lim = np.zeros((len(G), 360), np.float32)
for n, q in enumerate(G):
    x, zz, t = cam[n]; m = q[5][:29]; s = np.isin(m, (1, 2, 3, 4, 5, 6, 7)); f = np.where(s.any(0), s.argmax(0), 28); lim[n] = A.CAM / np.tan(np.radians(-A.EL[f])); w = min(1.5, max(.3, V[q[0]][3]))
    for name, az, wd, lo, hi in q[6]:
        for k, v in KIND.items():
            if name.startswith(v) and lo < -4:
                d = (A.CAM - (.45 if k == 'mail' else 0)) / math.tan(math.radians(-lo))
                if 1.2 < d < 22: a = math.radians(az) + t; hit[k].append((x + math.sin(a) * d, zz - math.cos(a) * d, d, n, w, 2 * d * math.tan(math.radians(min(80, wd) / 2)), A.CAM + d * math.tan(math.radians(hi))))
out = {}
for k, L in hit.items():
    if not L: out[k] = []; continue
    h = np.array(L); g = np.zeros((H, W), np.float32)
    for lo, hi in ((0, 5), (5, 9), (9, 14), (14, 22)):
        u = h[(h[:, 2] >= lo) & (h[:, 2] < hi)]; q = np.zeros((H, W), np.float32); i = ((u[:, 1] - A.Z0) * S).astype(int); j = ((u[:, 0] - A.X0) * S).astype(int); ok = (i >= 0) & (j >= 0) & (i < H) & (j < W); np.add.at(q, (i[ok], j[ok]), u[ok, 4]); sg = (.7 + .07 * hi) * S; g += nd.gaussian_filter(q, sg) * 2 * np.pi * sg ** 2 * (1.4 / (.7 + .07 * hi)) ** 1.0
    R = {'bench': 1.6, 'lamp': 5, 'pole': 5, 'bin': 1.2}.get(k, 2); pk = (g == nd.maximum_filter(g, int(2 * R * S) + 1)) & (g > 1.2); r = []
    for i, j in np.argwhere(pk):
        x, zz = j / S + A.X0 + .25, i / S + A.Z0 + .25; e = np.hypot(h[:, 0] - x, h[:, 1] - zz); c = h[e < 1 + .12 * h[:, 2]]
        if len(c) < 2: continue
        w = c[:, 4] / c[:, 2]; x, zz = float((c[:, 0] * w).sum() / w.sum()), float((c[:, 1] * w).sum() / w.sum()); d = np.hypot(cam[:, 0] - x, cam[:, 1] - zz); a = (np.degrees(np.arctan2(x - cam[:, 0], cam[:, 1] - zz) - cam[:, 2]) % 360).astype(int) % 360; see = (d > 2) & (d < 11) & (lim[np.arange(len(G)), a] > d - 1.2)
        ids = {int(n) for n in c[:, 3]}; days = {DATE[G[n][0]] for n in ids}; late = max([DATE[G[n][0]] for n in np.flatnonzero(see)] + [max(days)]); near = sorted(ids, key=lambda n: abs(d[n] - 5)); r.append([round(x, 1), round(zz, 1), len(ids), int(see.sum()), len(days), max(days), late, round(float(np.median(c[:, 5])), 1), round(float(np.median(c[:, 6])), 1), [G[n][0] for n in near[:4]]])
    out[k] = sorted(r, key=lambda q: -q[2])
json.dump(out, open(A.R + 'photos/objects.json', 'w'))
T = json.load(open(A.R + 'src/things.json')); O = {'bench': 'benches', 'bin': 'bins', 'box': 'boxes', 'hydrant': 'hydrants', 'rack': 'racks', 'lamp': 'lamps', 'pole': 'poles', 'manhole': 'manholes', 'phone': 'phones', 'mail': 'mail'}
for k, r in out.items():
    s = [q for q in r if q[2] >= 3 and q[4] >= 1]; old = T.get(O.get(k, ''), []); near = sum(any(math.hypot(o[0] - q[0], o[1] - q[1]) < 4 for q in s) for o in old if -500 < o[0] < 460 and -420 < o[1] < 320); print(f'{k:8} sightings {len(hit[k]):5}  spots {len(r):4}  in 3+ photos {len(s):4}  in the game now {len(old):4}, of those confirmed {near}')
