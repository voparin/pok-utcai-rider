"""Measures every street the way Lőpormalom utca was measured by hand, from the surface votes (photos/ground.npz, surface.py) and the car outlines (photos/contacts.npz): per half metre along the mapped line, where the free lane lies, what ends it on each side (kerb, lawn, a row of parked cars) and how sure that is.
v = metres to the right of the mapped line. Import fit(); run it to print the check against the hand-measured street and the shifts of all streets."""
import json, os, numpy as np, cv2
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'; DS, DV, HW = .5, .25, 12.; V = np.arange(-HW, HW + .01, DV)
G = np.load(R + 'photos/ground.npz')['s']; o = np.load(R + 'photos/contacts.npz')['o']; RATE = cv2.GaussianBlur(o[2], (0, 0), .8) / (cv2.GaussianBlur(o[3], (0, 0), .8) + 1.2)
def frame(p):
    P = np.array(p, float).reshape(-1, 2); L = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; s = np.arange(0, L[-1] + .01, DS); f = np.arange(0, L[-1], .1); fx, fz = np.interp(f, L, P[:, 0]), np.interp(f, L, P[:, 1]); k = 61; g = lambda a: np.convolve(np.pad(a, k // 2, 'edge'), np.ones(k) / k, 'valid')
    tx, tz = g(np.gradient(fx)), g(np.gradient(fz)); n = np.hypot(tx, tz) + 1e-9; return P, L, s, np.interp(s, L, P[:, 0]), np.interp(s, L, P[:, 1]), np.interp(s, f, tx / n), np.interp(s, f, tz / n)
def med(a, k): k |= 1; b = np.lib.stride_tricks.sliding_window_view(np.pad(a, k // 2, 'edge'), k); return np.nanmedian(b, axis=1)
def fit(p, width=6.):
    P, L, s, x, z, tx, tz = frame(p); X, Z = x[:, None] - tz[:, None] * V, z[:, None] + tx[:, None] * V; mp = ((X + 560) * 2 - .5).astype(np.float32), ((Z + 470) * 2 - .5).astype(np.float32)
    cl = np.stack([cv2.remap(q, *mp, 1) for q in G]); car = cv2.remap(RATE, *mp, 1); a = np.stack([cv2.GaussianBlur(q, (0, 0), sigmaX=.8, sigmaY=1.5) for q in cl]); b = np.stack([cv2.GaussianBlur(q, (0, 0), sigmaX=.8, sigmaY=8) for q in cl]); a = a + b * .15; tot = a.sum(0); road = (a[0] + .5) / (tot + 1.); free = np.where(car > .05, 0, road)
    k = int(1.5 / DV); u = cv2.blur(free, (2 * k + 1, 1)); cost = -u + .006 * np.abs(V)[None]; m = np.abs(V) < 6; cost[:, ~m] = 9; T = cost[0].copy(); B = []; st = np.arange(-1, 2)   # smooth path of the lane centre
    for i in range(1, len(s)): q = np.stack([np.roll(T, j) + abs(j) * .12 for j in st]); j = q.argmin(0); B.append((np.arange(len(V)) - st[j]) % len(V)); T = q.min(0) + cost[i]
    c = [int(T.argmin())]; [c.append(int(q[c[-1]])) for q in B[::-1]]; c = np.array(c[::-1])
    out = {}
    for side in (-1, 1):
        e, why, sure = np.full(len(s), np.nan), np.zeros(len(s), int), np.zeros(len(s))
        for i in range(len(s)):
            j = c[i] + side
            while 0 <= j < len(V) and abs(V[j] - V[c[i]]) < 9 and car[i, j] <= .05 and road[i, j] > .5: j += side
            if 0 <= j < len(V) and abs(V[j] - V[c[i]]) < 9 and tot[i, j] > .6: e[i] = V[j] - side * DV / 2; why[i] = 2 if car[i, j] > .05 else 1; sure[i] = tot[i, j]
        out[side] = e, why, sure
    return dict(P=P, L=L, s=s, x=x, z=z, tx=tx, tz=tz, c=V[c], l=out[-1], r=out[1], car=car, road=road, tot=tot, lane=np.array([free[i, c[i]] for i in range(len(s))]))
def edges(q, cars):
    """outer edges of the carriageway: a row along the kerb stands on the road, a nose-in row begins behind its edge"""
    n = len(q['s']); e = []; u = (cars[:, 0][:, None] - q['x']) * -q['tz'] + (cars[:, 1][:, None] - q['z']) * q['tx']; d = np.hypot(cars[:, 0][:, None] - q['x'], cars[:, 1][:, None] - q['z']); j = d.argmin(1); near = d.min(1) < 11; v = u[np.arange(len(cars)), j]
    for sd, k in ((-1, 'l'), (1, 'r')):
        a, w, _ = q[k]; nose = np.full(n, np.nan)
        for c, jj, vv in zip(cars[near], j[near], v[near]):
            if np.sign(vv - q['c'][jj]) == sd: nose[max(0, jj - 4):jj + 5] = c[3]
        o = a + sd * np.where(w == 2, np.where(nose == 1, -.4, 1.95), 0); o[w == 0] = np.nan; e.append(med(o, 31))
    return e
def line(q, cars, w0):
    """centre and width per half metre, and the share of the street that was measured"""
    lo, hi = edges(q, cars); w = hi - lo; ok = ~np.isnan(w) & (w > 3.2) & (w < 8.6); c = np.where(ok, (lo + hi) / 2, np.nan); wide = ~np.isnan(w) & (w >= 8.6); c = np.where(wide, med(q['c'], 31), c); i = np.arange(len(c)); g = ~np.isnan(c)
    if g.mean() < .4: return None
    from scipy.ndimage import gaussian_filter1d as sm; W = np.where(ok, w, np.nan); W = np.interp(i, i[ok], W[ok]) if ok.sum() > 10 else np.full(len(c), w0); c = np.interp(i, i[g], c[g]); c = sm(med(c, 15), 6, mode='nearest'); W = np.clip(sm(med(W, 31), 8, mode='nearest'), 3.4, 8)
    far = np.abs(i[:, None] - i[g][None]).min(1) * DS; t = sm(np.clip(1.5 - far / 10, 0, 1), 6, mode='nearest'); return c * t, W * t + w0 * (1 - t), g.mean()   # no photo, no measurement: back to the map
def simple(p, tol):
    k = [0, len(p) - 1]
    def go(a, b):
        if b - a < 2: return
        d = p[b] - p[a]; n = np.hypot(*d[:2]) + 1e-9; t = np.linspace(0, 1, b - a + 1)[:, None]; e = np.abs(p[a:b + 1] - (p[a] + d * t)) @ np.array([1, 1, .6]); m = int(e.argmax())
        if e[m] > tol: k.append(a + m); go(a, a + m); go(a + m, b)
    go(0, len(p) - 1); return sorted(set(k))
SKIP = {'Lőpormalom utca', 'Sulyok utca', 'Őrlő köz', 'Szentendrei út', 'Pók utca', 'Nánási út', 'Monostori út'}; DRIVES = [(-130.7, -254.1), (-186.3, -250.5), (215.8, -3.7), (-286.2, -114.4), (-65.2, 185.1), (54.9, 217.6), (75.5, None)]
NARROW = [(-64, 29, 1.3)]   # the hall steps reach 3.8 m from the wall there: the carriageway ends before them
def build():
    M = json.load(open(R + 'src/map.json')); C = np.array(json.load(open(R + 'src/parked.json'))['cars']); use, con = {}, {}; road_like = {}
    def score(X, Z, tx, tz, c, w, q):   # share of photo ground the drawn carriageway gets right, 9 m either side
        m = (np.abs(V) < 9) & (q['tot'] > .6); see = (q['road'] > .55) & (q['car'] <= .05); us = np.abs(V[None] - c[:, None]) < w[:, None] / 2; a = (see & us & m).sum(); b = ((see | us) & m & (q['car'] <= .05)).sum(); return a / max(b, 1)
    for i, r in enumerate(M['roads']):
        if r['k'] not in ('living_street', 'residential', 'service', 'tertiary') or r.get('n') in SKIP or r.get('b') or r.get('t'): continue
        p = np.array(r['p'], float).reshape(-1, 2)
        if any(((np.abs(p[:, 0] - a) < .06) & ((np.abs(p[:, 1] - b) < .06) if b is not None else True)).any() for a, b in DRIVES): continue
        inn = (p[:, 0] > -500) & (p[:, 0] < 462) & (p[:, 1] > -425) & (p[:, 1] < 315)
        if inn.mean() < .5: continue
        q = fit(r['p'])
        if len(q['s']) < 40: continue
        f = line(q, C, r['w'])
        if not f: continue
        c, w, share = f; old = score(0, 0, 0, 0, np.zeros(len(c)), np.full(len(c), r['w']), q); new = score(0, 0, 0, 0, c, w, q)
        if new < old + .015: continue
        use[i] = (q, c, w, old, new, share)
        for a, b, cut in NARROW: w -= cut * (np.hypot(q['x'] - a, q['z'] - b) < 9)
        for k, (x, z) in enumerate(p):
            j = int(np.abs(q['s'] - q['L'][k]).argmin()); con.setdefault((x, z), []).append((-q['tz'][j], q['tx'][j], c[j]))
    mv = {}
    for v, a in con.items():
        a = np.array(a); N, b = a[:, :2], a[:, 2]; d = np.linalg.solve(N.T @ N + .05 * np.eye(2), N.T @ b); l = np.hypot(*d); mv[v] = np.array(v) + d * min(1, 5 / max(l, 1e-6))
    hand = {(a, b): np.array([c, d]) for st in json.load(open(R + 'src/streets.json')) for a, b, c, d in st['move']}; hand.update({tuple(q): np.array(q, float) for st in json.load(open(R + 'src/streets.json')) for q in st['drop'] + st['side'] if tuple(q) not in hand}); mv.update({v: hand[v] for v in mv if v in hand})
    OUT = {'move': [[*map(float, v), *np.round(t, 2).tolist()] for v, t in mv.items() if v not in hand], 'roads': []}
    for i, (q, c, w, old, new, share) in use.items():
        n = len(c); ends = [mv[tuple(q['P'][k])] for k in range(len(q['P']))]; base = np.c_[q['x'] - q['tz'] * c, q['z'] + q['tx'] * c]; fix = np.array([int(np.abs(q['s'] - l).argmin()) for l in q['L']]); off = np.array([ends[k] - base[j] for k, j in enumerate(fix)]); s = q['s']
        near = np.abs(s[:, None] - q['L'][None]); g = near.argmin(1); h = np.clip(1 - near.min(1) / 8, 0, 1)[:, None]; pts = base + off[g] * h * h * (3 - 2 * h); pts[fix] = ends; T = np.c_[pts, w]
        keep = sorted(set(sum([[a + k for k in simple(T[a:b + 1], .35)] for a, b in zip(fix, fix[1:]) if b > a], [])) | set(fix.tolist())); OUT['roads'].append([i, *np.round(np.c_[pts[keep], w[keep]], 2).ravel().tolist()])
        OUT.setdefault('log', []).append([i, M['roads'][i].get('n', '-'), round(old, 3), round(new, 3), round(float(np.abs(c).mean()), 2)])
    log = OUT.pop('log'); json.dump(OUT, open(R + 'src/roadfit.json', 'w'), separators=(',', ':')); a = np.array([l[2:] for l in log]); print(len(log), 'streets measured, mean shift %.2f m, photo ground right %.3f -> %.3f' % (a[:, 2].mean(), a[:, 0].mean(), a[:, 1].mean()), 'moved vertices', len(mv), os.path.getsize(R + 'src/roadfit.json'), 'bytes'); return log
if __name__ == '__main__':
    M = json.load(open(R + 'src/map.json'))['roads']; import re; src = open(R + 'tools/streets.py').read(); g = np.array(eval(re.search(r'gutter=(\[.*?\]),\n', src).group(1)), float); k = np.array(eval(re.search(r'kerb=(\[.*?\]), strip', src).group(1)), float)
    q = fit(next(r for r in M if r.get('n') == 'Lőpormalom utca')['p']); s = q['s']; on = (s > 12) & (s < 285); e, w, _ = q['r']; G_ = np.interp(s, *g.T); K_ = np.interp(s, *k.T)
    for name, a, t in (('gutter side', q['r'], G_), ('kerb side', q['l'], K_)):
        for kind, t2 in ((1, t), (2, t + (1 if name[0] == 'g' else 1.95))): i = on & (a[1] == kind); d = med(a[0], 21)[i] - t2[i]; print(name, {1: 'edge', 2: 'cars'}[kind], i.sum(), 'median error %.2f  80%% within %.2f' % (np.nanmedian(d), np.nanpercentile(np.abs(d - np.nanmedian(d)), 80)))
    import warnings; warnings.filterwarnings('ignore'); [print(*l) for l in sorted(build(), key=lambda l: l[3] - l[2])[:12]]
