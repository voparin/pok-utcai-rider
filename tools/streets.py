"""Streets measured on the straightened photo ground (tools/streetstrip.py). Every number below was read off a strip: s = metres along the mapped line, v = metres to its right. Writes src/streets.json.
gutter: near edge of the pale block strip between road and bays; kerb: edge of the pavement on the other side; bays: [s0, s1, asphalt depth from the gutter, or 0 = up to the wall]. Cars stand where the photos of all years show one most often (photos/contacts.npz)."""
import json, os, numpy as np, cv2
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'; X0, Z0, S = -560, -470, 2
STREETS = [dict(name='Lőpormalom utca', gutter=[(0, 5), (10, 5.2), (25, 4.7), (45, 4.4), (65, 4.3), (80, 5), (90, 5.7), (105, 5.9), (120, 5.7), (130, 5.3), (145, 4.7), (160, 2.6), (182, .8), (205, .5), (235, 0), (255, .1), (285, 0), (300, 0)],
    kerb=[(0, -.6), (15, -.3), (28, -.7), (40, -1), (65, -1.1), (80, -.7), (90, -.5), (118, -.5), (135, -.9), (150, -2), (165, -3.4), (185, -4.6), (205, -5.4), (245, -5.5), (275, -5.6), (300, -5.6)], strip=.8, walk=1.9,
    bays=[(20, 28, 0), (34, 45.3, 6.4), (46, 74, 0), (88.5, 149, 6.4), (166.5, 225.5, 6.4), (239, 289.2, 6.4)],
    # sunken pockets with a kerb round them, read off the strips and off how often a car stood on each metre in all years; between them the raised drives to the garages, which stay empty
    pockets=[(20.3, 28), (34, 40.5), (46, 74), (88.5, 102.8), (106.5, 112.8), (116.5, 123.9), (129.4, 137.7), (145.2, 149), (166.5, 172), (178.5, 187), (191.2, 198.5), (203.5, 208.6), (214.7, 225.5), (239, 247.6), (254, 259), (263.4, 267.4), (271.5, 279), (283.4, 289.2)],
    drives=[(40.5, 45.3), (102.8, 106.5), (112.8, 116.5), (123.9, 129.4), (137.7, 145.2), (172, 178.5), (187, 191.2), (198.5, 203.5), (208.6, 214.7), (247.6, 254), (259, 263.4), (267.4, 271.5), (279, 283.4)], drop=[[261.1, 201.9], [191.8, 193], [123.1, 183.1], [114, 181.9], [105.1, 180.3], [43.6, 172], [-18.3, 163.4]])]
o = np.load(R + 'photos/contacts.npz')['o']; car, look = (cv2.GaussianBlur(o[k], (0, 0), .8) for k in (2, 3)); rate = car / (look + 1.2)
at = lambda x, z: rate[np.clip(((np.asarray(z) - Z0) * S).round().astype(int), 0, rate.shape[0] - 1), np.clip(((np.asarray(x) - X0) * S).round().astype(int), 0, rate.shape[1] - 1)]
M = json.load(open(R + 'src/map.json')); OUT = []
def seg(p, a, b): t = np.clip(((p - a) @ (b - a)) / max((b - a) @ (b - a), 1e-9), 0, 1); return np.hypot(*(p - a - t * (b - a)))
for st in STREETS:
    r = next(r for r in M['roads'] if r.get('n') == st['name']); P = np.array(r['p'], float).reshape(-1, 2); L = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; d = (P[-1] - P[0]) / np.hypot(*(P[-1] - P[0])); n = np.array([-d[1], d[0]])
    g, k = (lambda s, q=q: np.interp(s, *np.array(st[q], float).T) for q in ('gutter', 'kerb')); on = lambda s, v: np.array([np.interp(s, L, P[:, 0]), np.interp(s, L, P[:, 1])]) + n * v
    ss = sorted(set(L.round(2)) | set(np.arange(12, L[-1] - 6, 12.).tolist())); mid = lambda s: on(s, (g(s) + k(s)) / 2)
    road = [[*mid(a).round(2), *mid(b).round(2), round(float(g((a + b) / 2) - k((a + b) / 2)), 2)] for a, b in zip(ss, ss[1:]) if b - a > .05]
    move = [[*P[i], *mid(L[i]).round(2)] for i in range(len(P))]
    # the pavement: vertices of the mapped footway beside the street go behind the measured kerb
    for w in M['roads']:
        if w['k'] == 'footway':
            for x, z in np.array(w['p'], float).reshape(-1, 2):
                q = np.array([x, z]) - P[0]; s, v = float(q @ d), float(q @ n)
                if 3 < s < L[-1] - 1 and -7.5 < v < -4.5 and not any(m[0] == x and m[1] == z for m in move): move.append([x, z, *on(s, k(s) - st['walk'] / 2).round(2)])
    side = sorted(float((np.array(m[2:]) - P[0]) @ d) for m in move[len(P):]); ws = sorted(set(np.round(side, 1)) | {q for q in np.arange(side[0], side[-1], 10.).round(1) if min(abs(q - c) for c in side) > 3})
    walk = []; [walk.extend(next((m[2:] for m in move[len(P):] if abs(float((np.array(m[2:]) - P[0]) @ d) - q) < .06), on(q, k(q) - st['walk'] / 2).round(2).tolist())) for q in ws]
    poly = lambda a, b, f, t: [float(c) for s in np.linspace(a, b, max(2, int((b - a) / 6) + 1)) for c in on(s, f(s)).round(2)] + [float(c) for s in np.linspace(b, a, max(2, int((b - a) / 6) + 1)) for c in on(s, t(s)).round(2)]
    bays, gut, cars = [], [], []; e = st['strip']
    others = [(np.array(w['p'][i:i + 2], float), np.array(w['p'][i + 2:i + 4], float), w['w'] / 2) for w in M['roads'] if w['k'] in ('living_street', 'residential', 'service', 'tertiary') and w is not r for i in range(0, len(w['p']) - 2, 2)]
    clear = lambda p, m: all(seg(p, a, b) > w + m for a, b, w in others)
    houses = [np.array(b['p'], float).reshape(-1, 1, 2).astype(np.float32) for b in M['b']]; wall = lambda p: -max(cv2.pointPolygonTest(b, (float(p[0]), float(p[1])), True) for b in houses)
    for a, b, deep in st['bays']:
        far = (lambda s: g(s) + e + deep) if deep else (lambda s: next((v for v in np.arange(g(s) + 5, 17, .2) if wall(on(s, v)) < 1), g(s) + 8)); bays.append(poly(a, b, g, far)); 
    pock = [poly(a, b, lambda s: g(s) + e, lambda s: g(s) + e + 4.8) for a, b in st['pockets']]; drv = [poly(a, b, lambda s: g(s) + e, lambda s: g(s) + e + 4.8) for a, b in st['drives']]; gut = [poly(a, b, g, lambda s: g(s) + e) for a, b in st['drives']]
    for a, b in st['pockets']:
        m = max(1, int((b - a + .3) / 2.5)); u = a + (b - a) / m * (np.arange(m) + .5)   # one car per 2.5 m of a pocket
        for s in u:
            c = on(s, g(s) + e + 2.5); f = max(float(np.mean([at(*on(s + q, g(s) + v)) for q in (-.6, 0, .6)])) for v in (1.4, 2.1, 2.8, 3.5))
            if f > .05 and clear(c, 1.2) and wall(c) > 2.4: cars.append([*c.round(1), round(float(np.degrees(np.arctan2(*n))) % 360), 1, round(f, 2)])
    f = lambda s: float(np.mean([at(*on(s + q, k(s) + v)) for q in (-1.6, -.8, 0, .8, 1.6) for v in (.3, 1, 1.7)])); u = np.arange(8, L[-1] - 10, .5); F = np.array([f(s) if clear(on(s, k(s) + 1), 3.2) else 0 for s in u]); used = []
    for i in np.argsort(-F):
        if F[i] > .02 and all(abs(u[i] - q) >= 5.4 for q in used): used.append(u[i]); cars.append([*on(u[i], k(u[i]) + 1.05).round(1), round(float(np.degrees(np.arctan2(*d))) % 360), 0, round(F[i], 2)])
    hood = poly(6, L[-1] - 2, lambda s: k(s) - 1.5, lambda s: g(s) + 9); print(st['name'], 'nose-in', sum(c[3] for c in cars), 'along the kerb', len(used), 'of', int((L[-1] - 12) / 5.6), 'vertices moved', len(move))
    OUT.append(dict(n=st['name'], road=[[float(q) for q in w] for w in road], move=[[float(q) for q in m] for m in move], bays=bays, gut=gut, pock=pock, drv=drv, deep=[b[2] for b in st['bays']], drop=st['drop'], side=[m[:2] for m in move[len(P):]], walk=[float(q) for q in walk], ww=st['walk'], cars=[[float(q) for q in c[:4]] for c in cars], area=hood, line=[[float(q) for q in [*on(0, 0), *on(L[-1], 0)]], [float(q) for q in n]]))
json.dump(OUT, open(R + 'src/streets.json', 'w'), separators=(',', ':'))
