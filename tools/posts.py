"""Lamp posts, plain poles, bollards and concrete blocks, located by where their feet meet the ground (outlines from fetch-poles.py, camera positions from place.py).
Writes tools/posts.json: lamps [x, z, height, heading of the arm or null], poles [x, z, height], bollards [x, z], blocks [x, z]. A spot counts when at least 3 photos agree."""
import sys, os, glob, zlib, pickle, json, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, place as A
from scipy import ndimage as nd
z = np.load(A.R + os.environ.get('PLACED', 'photos/placed.npz')); V = {i: v for i, v in zip(z['ids'], z['v'])}; S = 2; W, H = 1080 * S, 860 * S; T, B, C = [], [], []; n = 0
for f in glob.glob(A.R + 'photos/poles/*.pkl'):
    for q in pickle.loads(zlib.decompress(open(f, 'rb').read())):
        v = V.get(q[0])
        if v is None or v[3] < .6: continue
        n += 1; x, zz, t = v[:3]; w = min(1.5, max(.3, v[3])); heads = [o for o in q[6] if o[0].startswith('object--street-light')]
        for name, az, wd, lo, hi in q[6]:
            if lo > -4.5 or 'street-light' in name or 'traffic-sign' == name[8:20] or 'curb' in name: continue
            d = A.CAM / math.tan(math.radians(-lo)); a = math.radians(az) + t; top = A.CAM + d * math.tan(math.radians(min(80, hi)))
            if not 1.2 < d < 20: continue
            p = (x + math.sin(a) * d, zz - math.cos(a) * d, d, n, w)
            if '--pole' in name and .5 < top < 1.25 and wd < 8 and d < 12: B.append((*p, top))
            elif 'concrete-block' in name: C.append((*p, top))
            elif 'pole' in name and wd < 24:
                h = [(abs((o[1] - az + 180) % 360 - 180), (o[1] - az + 180) % 360 - 180, o[4]) for o in heads if o[4] > hi - 12]; r = math.degrees(math.atan(2.2 / d)) + 2; h = [o for o in h if o[0] < r]; L = min(h) if h else None
                T.append((*p, max(top, A.CAM + d * math.tan(math.radians(min(80, L[2])))) if L else top, 1 if L else 0, d * math.tan(math.radians(L[1])) if L else 0, a, 'utility' in name))
def spots(L, R, g0, least):
    h = np.array([l[:6] for l in L]); g = np.zeros((H, W), np.float32)
    for lo, hi in ((0, 5), (5, 9), (9, 14), (14, 20)):
        k = (h[:, 2] >= lo) & (h[:, 2] < hi); u = h[k]; q = np.zeros((H, W), np.float32); i = ((u[:, 1] - A.Z0) * S).astype(int); j = ((u[:, 0] - A.X0) * S).astype(int); ok = (i >= 0) & (j >= 0) & (i < H) & (j < W); np.add.at(q, (i[ok], j[ok]), u[ok, 4]); s = (.5 + .06 * hi) * S; g += nd.gaussian_filter(q, s) * 2 * np.pi * s ** 2 * 1.2 / (.6 + .06 * hi)
    out = []
    for i, j in np.argwhere((g == nd.maximum_filter(g, int(2 * R * S) + 1)) & (g > g0)):
        x, zz = j / S + A.X0 + .25, i / S + A.Z0 + .25; e = np.hypot(h[:, 0] - x, h[:, 1] - zz); k = np.flatnonzero(e < .8 + .1 * h[:, 2])
        if len(set(h[k, 3])) < least: continue
        w = h[k, 4] / h[k, 2] ** 1.5; out.append((float((h[k, 0] * w).sum() / w.sum()), float((h[k, 1] * w).sum() / w.sum()), k))
    return out
lamps, poles, sizes = [], [], []
for x, zz, k in spots(T, 3, 1.5, 3):
    L = [T[i] for i in k]; near = [l for l in L if l[2] < 12] or L; top = float(np.percentile([l[5] for l in near], 75)); lit = sum(l[6] for l in L) / len(L)
    if top < 2.9 and lit < .3: continue            # sign posts have their own list
    head = None
    if lit > .3:   # heading of the arm: sideways offsets of the head seen from several sides
        M = np.array([[math.cos(l[8]), math.sin(l[8])] for l in L if l[6]]); y = np.array([l[7] for l in L if l[6]])
        if len(y) > 3:
            u, *_ = np.linalg.lstsq(M.T @ M + np.eye(2) * .3, M.T @ y, rcond=None); 
            if math.hypot(*u) > .55: head = round(math.degrees(math.atan2(u[0], u[1])))
        lamps.append([round(x, 1), round(zz, 1), round(max(3.4, min(8.4, top)), 1), head])
    elif top > 5.5 and len({l[3] for l in L}) >= 6 and sum(l[9] for l in L) / len(L) > .5: poles.append([round(x, 1), round(zz, 1), round(min(10, top), 1)])
out = {'lamps': lamps, 'poles': poles, 'bollards': [[round(a, 1), round(b, 1)] for a, b, k in spots(B, .6, 4, 8)], 'blocks': [[round(a, 1), round(b, 1)] for a, b, k in spots(C, .7, 2.5, 5)] if C else []}
json.dump(out, open(os.environ.get('OUT', A.R + 'tools/posts.json'), 'w'), separators=(',', ':')); print(n, 'photos', {k: len(v) for k, v in out.items()}, 'with arm', sum(l[3] is not None for l in lamps), 'heights', np.histogram([l[2] for l in lamps], bins=[3, 4, 5, 6, 7, 8, 9, 10.1])[0]); s = [q for q in out['bollards'] + out['blocks'] if 20 < q[0] < 85 and 70 < q[1] < 140]; print('Sulyok ter', s)
