"""Moves the mapped footways off the rows of parked cars: photos show the cars, so the pavement runs beside them. Every footway is slid sideways (up to 6 m) to where the photos show pavement (photos/ground.npz), clear of cars, walls and the measured carriageways (tools/streetfit.py first). Ends and crossings stay where they join other ways. Adds "paths" to src/roadfit.json: [road index, width, x, z, ...]."""
import json, math, sys, numpy as np, streetfit as F, cv2
R = F.R; M = json.load(open(R + 'src/map.json')); fit = json.load(open(R + 'src/roadfit.json')); G = json.load(open(R + 'src/ground.json')); ST = json.load(open(R + 'src/streets.json')); K = 4; X0, Z0 = -560, -470; H, W = 860 * K, 1080 * K; V = np.arange(-8, 8.01, .25)
T = lambda p: ((np.array(p, float).reshape(-1, 2) - [X0, Z0]) * K * 16).round().astype(np.int32)
drop = {(a, b) for a, b in G['drop']}; cars = [c for c in json.load(open(R + 'src/parked.json'))['cars'] if (c[0], c[1]) not in drop] + [c for s in ST for c in s['cars']]
car = np.zeros((H, W), np.uint8); wall = car.copy(); road = car.copy()
for x, z, h, *_ in cars: cv2.fillPoly(car, [T(cv2.boxPoints(((x, z), (1.8, 4.5), -h)))], 255, shift=4)
for b in M['b']: cv2.fillPoly(wall, [T(b['p'])], 255, shift=4)
used = {r[0] for r in fit['roads']}
for i, *m in fit['roads']:
    m = np.array(m).reshape(-1, 3)
    for a, b in zip(m, m[1:]): cv2.line(road, *(tuple(T(q[:2])[0].tolist()) for q in (a, b)), 255, max(1, int((a[2] + b[2]) / 2 * K)), shift=4)
for s in ST:
    for a, b, c, d, w in s['road']: cv2.line(road, *(tuple(T(q)[0].tolist()) for q in ((a, b), (c, d))), 255, int(w * K), shift=4)
for i, r in enumerate(M['roads']):
    if i not in used and r['k'] in ('living_street', 'residential', 'service', 'tertiary') and r.get('n') != 'Lőpormalom utca': cv2.polylines(road, [T(r['p'])], False, 255, int(r['w'] * K), shift=4)
hand = {(a, b): (c, d) for s in ST for a, b, c, d in s['move']}; rm = {(a, b): (c, d) for a, b, c, d in fit['move']}; fm = {(a, b): (c, d) for a, b, c, d in G['moves']}; final = lambda v: hand.get(v) or rm.get(v) or fm.get(v) or v
keepout = {tuple(q) for s in ST for q in s['drop'] + s['side']}; deg = {}
for r in M['roads']:
    p = list(map(tuple, np.array(r['p'], float).reshape(-1, 2).tolist()))
    for k, v in enumerate(p): deg[v] = deg.get(v, 0) + 1 + (0 < k < len(p) - 1) * 0
tot = F.G.sum(0); pave = F.G[1] / (tot + 1.5); lawn = tot * 0 + F.G[2] / (tot + 1.5)
def dist(m): return cv2.distanceTransform((m == 0).astype(np.uint8), cv2.DIST_L2, 5) / K
dc, dw, dr = dist(car), dist(wall), dist(road); smp = lambda a, x, z, k: cv2.remap(a.astype(np.float32), ((x - X0) * k - .5).astype(np.float32), ((z - Z0) * k - .5).astype(np.float32), 1, borderMode=cv2.BORDER_REPLICATE)
LEFT = []; out = []; n0 = n1 = 0; skip = {(-236, -45, -213, -90), (-151, -102, -93, -150)}; EXTRA = [(5.4, -130), (13.6, -93.6)]
def solve(P, w):
    L = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]
    if L[-1] < 3: return None
    s = np.linspace(0, L[-1], max(3, int(L[-1] / 1.) + 1)); x, z = np.interp(s, L, P[:, 0]), np.interp(s, L, P[:, 1]); g = lambda a: np.convolve(np.pad(np.gradient(a), 3, 'edge'), np.ones(7) / 7, 'valid'); tx, tz = g(x), g(z); n = np.hypot(tx, tz) + 1e-9; tx, tz = tx / n, tz / n
    X, Z = x[:, None] - tz[:, None] * V, z[:, None] + tx[:, None] * V; c, a, b = (smp(q, X, Z, K) for q in (dc, dw, dr)); pv, lw = smp(pave, X, Z, 2), smp(lawn, X, Z, 2)
    block = lambda c: np.clip(w / 2 + .25 - c, 0, 1.4)
    cost = 3 * block(c) + 6 * np.clip(w / 2 + .5 - a, 0, 2) + 1.2 * np.clip(w / 2 - b, 0, 1.2) - 1.1 * pv + .25 * lw + .07 * np.abs(V)[None]; j0 = len(V) // 2; cost[0] = cost[-1] = 1e4; cost[0, j0] = cost[-1, j0] = 0
    Tt = cost[0].copy(); B = []; st = np.arange(-3, 4)
    for i in range(1, len(s)):
        q = np.stack([np.concatenate([np.full(max(0, j), 1e6), Tt[max(0, -j):len(V) - max(0, j)], np.full(max(0, -j), 1e6)]) + .12 * abs(j) for j in st]); a_ = q.argmin(0); B.append(np.arange(len(V)) - st[a_]); Tt = q.min(0) + cost[i]
    k = [j0]; [k.append(int(q[k[-1]])) for q in B[::-1]]; k = np.array(k[::-1]); r = np.arange(len(s)); return np.c_[X[r, k], Z[r, k]], (c[:, j0] < w / 2).sum(), (c[r, k] < w / 2).sum()
for i, r in enumerate(M['roads']):
    if r['k'] not in ('footway', 'path') or r.get('b') or r.get('t'): continue
    raw = list(map(tuple, np.array(r['p'], float).reshape(-1, 2).tolist()))
    if any(v in keepout for v in raw) or tuple(round(q) for q in raw[0] + raw[-1]) in skip or any(-10 < x < 30 and -145 < z < -85 for x, z in raw) or not any(-520 < x < 480 and -440 < z < 330 for x, z in raw): continue
    w = G['widths'].get(f'{raw[0][0]:g},{raw[0][1]:g}', r['w']); P = np.array([final(v) for v in raw]); cut = [0] + [k for k in range(1, len(raw) - 1) if deg[raw[k]] > 1] + [len(raw) - 1]; Q = []; a = b = 0
    for u, v in zip(cut, cut[1:]):
        q = solve(P[u:v + 1], w)
        if q is not None and q[2] > 2:   # tight place: the pavement on the photos is narrower than the map says
            q2 = solve(P[u:v + 1], 1.5)
            if q2[2] < q[2] - 1: q = q2; w = 1.5
        seg = P[u:v + 1] if q is None else q[0]; a, b = (a, b) if q is None else (a + q[1], b + q[2])
        if q is not None and q[2] >= q[1]: seg = P[u:v + 1]; b += q[1] - q[2]
        e = np.c_[seg, np.zeros(len(seg))]; seg = seg[F.simple(e, .15)] if len(seg) > 2 else seg; Q += seg.tolist()[(1 if Q else 0):]
    n0 += a; n1 += b
    if b > 3: LEFT.append((int(b), int(a), i, r['k'], [round(t) for t in raw[0] + raw[-1]]))
    if b < a: out.append([i, round(w, 2), *np.round(Q, 2).ravel().tolist()])
fit['paths'] = out; json.dump(fit, open(R + 'src/roadfit.json', 'w'), separators=(',', ':')); print(sorted(LEFT, reverse=True)[:24]); print(len(out), 'footways moved; metres of footway under parked cars', int(n0), '->', int(n1))
