"""Reads the rows of parked cars along every street from contacts.npz: which side, how many, and nose-in or along the kerb (from the rhythm of the row).
Writes src/parked.json: cars [x, z, heading in degrees, 1 = nose-in], bays [x0, z0, x1, z1, depth side] to pave, seen [8 m cells where photos decide]."""
import json, os, math, numpy as np, cv2
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'; X0, Z0, S = -560, -470, 2
o = np.load(R + 'photos/contacts.npz')['o']; car = cv2.GaussianBlur(o[2], (0, 0), .9); look = cv2.GaussianBlur(o[3], (0, 0), .9); rate = car / (look + 1.2); H, W = car.shape
M = json.load(open(R + 'src/map.json')); bld = np.zeros((H, W), np.uint8)
for b in M['b']: cv2.fillPoly(bld, [np.round((np.array(b['p']).reshape(-1, 2) - [X0, Z0]) * S).astype(np.int32)], 1)
at = lambda A, x, z: A[np.clip(((z - Z0) * S).astype(int), 0, H - 1), np.clip(((x - X0) * S).astype(int), 0, W - 1)]
CW = np.load(R + 'photos/carwidth.npy')
green = cv2.GaussianBlur(o[1], (0, 0), .9) / (look + 1.2); stop = (green > .085) | (bld > 0)   # hedges and walls limit how deep a car can stand
cars, bays, seen, stat = [], [], set(), [0, 0]
def taken(x, z, d): return any((c[0] - x) ** 2 + (c[1] - z) ** 2 < d * d for c in cars)
for w in M['roads']:
    if w['k'] not in ('residential', 'living_street', 'service', 'tertiary', 'unclassified'): continue
    p = np.array(w['p'], float).reshape(-1, 2); L = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
    if L[-1] < 9: continue
    s = np.arange(0, L[-1], .5); x, z = np.interp(s, L, p[:, 0]), np.interp(s, L, p[:, 1]); g = lambda a: np.convolve(np.pad(a, 6, 'edge'), np.ones(13) / 13, 'valid'); xs, zs = g(x), g(z); tx, tz = np.gradient(xs), np.gradient(zs); n = np.hypot(tx, tz) + 1e-9; tx, tz = tx / n, tz / n
    for side in (1, -1):
        nx, nz = -tz * side, tx * side; off = np.arange(1, 9.5, .5); P = np.array([at(rate, x + nx * q, z + nz * q) for q in off]); V = np.array([at(look, x + nx * q, z + nz * q) for q in off]); vis = V.max(0) > 3
        for i in np.flatnonzero(vis)[::4]: seen.add((int((x[i] + nx[i] * 4) // 8), int((z[i] + nz[i] * 4) // 8)))
        for a in range(0, len(s), 48):   # 40 m at a time
            q = slice(a, min(a + 48, len(s))); m = vis[q]
            if m.sum() < 10: continue
            pr = P[:, q].max(0) * m; line = P[:, q][:, m].sum(1); d0 = off[int(line.argmax())]; near = np.abs(off - d0) <= 1.5; pr = P[near][:, q].max(0) * m
            if np.percentile(pr[m], 65) < .06: continue
            u = pr - np.convolve(np.pad(pr, 8, 'edge'), np.ones(17) / 17, 'valid'); ac = lambda k: max(float((u[:-j] * u[j:]).mean()) for j in k) / (u.var() + 1e-9) if len(u) > 16 else 0
            B = [next((q for q in np.arange(1, 6.5, .5) if at(stop, x[k:k + 1] + nx[k:k + 1] * (d0 + q), z[k:k + 1] + nz[k:k + 1] * (d0 + q))[0]), 6.5) for k in range(a, min(a + 48, len(s)), 3)]; deep = float(np.median(B))
            mx, mz, ax, az_ = x[q], z[q], nx[q], nz[q]; e = CW[np.hypot(CW[:, 0] - mx.mean(), CW[:, 1] - mz.mean()) < len(mx) * .25 + 4]; k = np.hypot(e[:, 0][:, None] - mx - ax * d0, e[:, 1][:, None] - mz - az_ * d0); n_ = k.argmin(1); k = k.min(1); face = np.sin(e[:, 2]) * ax[n_] - np.cos(e[:, 2]) * az_[n_]; e = e[(k < 1.8) & (face > .93)]
            wide_ = float(np.median(e[:, 3])) if len(e) > 5 else 0; nose = wide_ < 2.75 if wide_ else deep >= 3.4 and ac((5, 6)) > ac((10, 11, 12))
            if deep < 2.5: nose = False
            step = 5 if nose else 11.6; stat[0 if nose else 1] += 1; room = .07; t = 0.; run = []
            best = max(range(int(step)), key=lambda k: pr[k::int(step)].sum()); t = best
            while t < len(pr):
                i = a + int(t); k = slice(max(0, int(t) - 2), int(t) + 3)
                if m[int(t)] and pr[k].max() > room:
                    c = max(d0, w['w'] / 2 - (.2 if nose else 1.9)) + (2.15 if nose else .95); X, Z = x[i] + nx[i] * c, z[i] + nz[i] * c
                    if not at(bld, np.array([X]), np.array([Z]))[0] and not taken(X, Z, 2.3 if nose else 4.6):
                        h = math.degrees(math.atan2(nx[i], nz[i]) if nose else math.atan2(tx[i], tz[i])); cars.append([round(float(X), 1), round(float(Z), 1), round(h) % 360, int(nose)]); run.append(i)
                t += step + (.2 if nose else 0)
            if nose and len(run) > 2: i, j = run[0], run[-1]; e = max(0, w['w'] / 2 - .4); bays.append([round(float(v), 1) for v in (x[i] - tx[i] * 1.3 + nx[i] * e, z[i] - tz[i] * 1.3 + nz[i] * e, x[j] + tx[j] * 1.3 + nx[j] * e, z[j] + tz[j] * 1.3 + nz[j] * e, nx[i], nz[i], max(d0, w['w'] / 2 - .2) + 4.6 - e)])
# car parks: a stall is filled only where photos show a car standing in it
lots = 0
for A in M['areas']:
    if A['k'] != 'parking': continue
    p = np.array(A['p'], float).reshape(-1, 2); e = np.roll(p, -1, 0) - p; ln = np.hypot(*e.T); i = int(ln.argmax()); u = e[i] / ln[i]; v = np.array([-u[1], u[0]]); poly = p.astype(np.float32)
    for row in (2.7, 8.6, 13.5, 18.6, 24, 29.4):
        for sg in (1, -1):
            for t in np.arange(1.6, ln[i], 2.6):
                X, Z = p[i] + u * t + v * row * sg
                if cv2.pointPolygonTest(poly, (float(X), float(Z)), True) < 1.1 or taken(X, Z, 2.3): continue
                g = [at(rate, np.array([X + v[0] * q + u[0] * o]), np.array([Z + v[1] * q + u[1] * o]))[0] for q in np.arange(-2.6, 2.7, .65) for o in (-.6, 0, .6)]
                if max(g) > .1: h = math.degrees(math.atan2(v[0], v[1])); cars.append([round(float(X), 1), round(float(Z), 1), round(h) % 360, 1]); lots += 1
FOOT = [np.array(q, np.float32) for q in ([(24, 98), (55, 74), (80, 106), (52, 133), (44, 131)],)]   # closed to cars by bollards
cars = [c for c in cars if all(cv2.pointPolygonTest(f, (c[0], c[1]), True) < -1 for f in FOOT)]; print('in car parks', lots)
json.dump({'cars': cars, 'bays': bays, 'seen': sorted(map(list, seen))}, open(R + 'src/parked.json', 'w'), separators=(',', ':'))
print(len(cars), 'cars', sum(c[3] for c in cars), 'nose-in', len(bays), 'bays', len(seen), 'cells; stretches nose/along', stat, os.path.getsize(R + 'src/parked.json'))
im = np.zeros((H, W, 3), np.uint8); im[..., 2] = np.clip(rate * 500, 0, 255)
for p in M['b']: cv2.polylines(im, [((np.array(p['p']).reshape(-1, 2) - [X0, Z0]) * S).astype(np.int32)], True, (150, 150, 150), 1)
for c in cars:
    a = math.radians(c[2]); r = cv2.boxPoints((((c[0] - X0) * S, (c[1] - Z0) * S), (1.8 * S, 4.2 * S), -c[2])); cv2.polylines(im, [np.round(r).astype(np.int32)], True, (0, 255, 255) if c[3] else (255, 200, 0), 1)
cv2.imwrite(R + 'photos/parked.png', im[600:1560, 600:2000])
