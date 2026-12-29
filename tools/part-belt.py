"""Crosses the trunk readings of tools/part-belt.txt (the west side of the walk) into tools/part-belt.json. A tree needs bearings from three camera places that meet
within .12 m + 1.4 % of the distance (.6 m at most; trees up to 34 m off, the columnar poplars of the far row, kind f, up to 75 m and only with each other) (two are enough only for a trunk over .3 m seen 4-16 m away from both, meeting at 25 degrees or more, that matches nothing else). The
heading of a panorama with no pole in sight ('?') is solved from the trunks. Prints what stayed unused.   python tools/part-belt.py [bank]"""
import itertools, json, math, os, sys
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, ROOT + '/tools'); import partview as V
R = []; DH = {}; free_dh = []
BANK = 'bank' in sys.argv   # the water's side of the walk (tools/part-bank.txt -> tools/part-bank.json)
NAME = 'part-bank' if BANK else 'part-belt'; X0, X1, Z0, Z1 = (694, 716, 10, 74) if BANK else (640, 690, -46, 100)
for row in open(ROOT + f'/tools/{NAME}.txt'):
    if row[0] == '#' or not row.strip(): continue
    pid, dh, body = [q.strip() for q in row.split('|')]; i = next(q for q in V.HAVE if q.startswith(pid))
    DH[i] = 0.0 if dh == '?' else float(dh)
    if dh == '?': free_dh.append(i)
    for tok in body.split():
        f = tok.split('/'); r, x, w = map(int, f[:3]); R.append(dict(i=i, c=(V.L[i]['x'], V.L[i]['z']), raz=180 + 90 * r + x / 14, wd=w / 14, kind=f[3] if len(f) > 3 else ''))
def dirs():
    for o in R: o['az'] = o['raz'] + DH[o['i']]; o['s'], o['k'] = math.sin(math.radians(o['az'])), -math.cos(math.radians(o['az']))
def solve(js):
    A = np.array([[R[j]['k'], -R[j]['s']] for j in js]); b = np.array([A[n] @ R[j]['c'] for n, j in enumerate(js)]); p = np.linalg.lstsq(A, b, rcond=None)[0]
    for _ in range(2):
        t = np.array([(p[0] - R[j]['c'][0]) * R[j]['s'] + (p[1] - R[j]['c'][1]) * R[j]['k'] for j in js]); w = 1 / (np.maximum(t, 1) + 3)
        if np.linalg.cond((A * w[:, None]).T @ (A * w[:, None])) > 150: return None
        p = np.linalg.lstsq(A * w[:, None], b * w, rcond=None)[0]
    return p
def fit(p, j, k=1.0):
    o = R[j]; dx, dz = p[0] - o['c'][0], p[1] - o['c'][1]; t = dx * o['s'] + dz * o['k']; off = abs(dx * o['k'] - dz * o['s']); wd = 2 * t * math.tan(math.radians(o['wd'] / 2))
    if not 2 < t < (75 if o['kind'] == 'f' else 34) or off > k * (.12 + .014 * min(t, 34)) or not .08 < wd < 1.7 or not X0 <= p[0] <= X1 or not Z0 <= p[1] <= Z1: return None
    return off, t, wd
def members(p, free, k):
    got = {}
    for j in free:
        f = fit(p, j, k)
        if f and (not got or (R[j]['kind'] == 'f') == (R[next(iter(got.values()))[0]]['kind'] == 'f')) and (R[j]['i'] not in got or f[0] < got[R[j]['i']][1][0]): got[R[j]['i']] = (j, f)
    if not got: return []
    med = float(np.median([f[2] for j, f in got.values()])); return [(j, f) for j, f in got.values() if med / 1.7 < f[2] < med * 1.7]
def places(js):
    P = []
    for j in js:
        if all(math.dist(R[j]['c'], q) > 3 for q in P): P.append(R[j]['c'])
    return len(P)
def cross(k, least=3):
    free = set(range(len(R))); trees = []
    while True:
        best = None
        for a, b in itertools.combinations(sorted(free), 2):
            if R[a]['i'] == R[b]['i'] or (R[a]['kind'] == 'f') != (R[b]['kind'] == 'f') or not 3 < math.dist(R[a]['c'], R[b]['c']) < 40: continue
            w = abs((R[a]['az'] - R[b]['az'] + 180) % 360 - 180)
            if not 10 < w < 170: continue
            p = solve([a, b])
            if p is None or not fit(p, a, k) or not fit(p, b, k): continue
            M = members(p, free, k)
            for _ in range(2):
                if len(M) < 2: break
                q = solve([j for j, f in M])
                if q is None: break
                p = q; M = members(p, free, k)
            js = [j for j, f in M]; n = places(js)
            if n < least: continue
            res = math.sqrt(np.mean([f[0] ** 2 for j, f in M])); score = (min(n, 6), -res / k - .02 * min(f[1] for j, f in M))
            if best is None or score > best[0]: best = (score, p, M, n, res)
        if not best: return trees, free
        _, p, M, n, res = best; free -= {j for j, f in M}; trees.append((p, M, n, res))
# the unknown headings: cross loosely, move each by the median of what is left over its trunks, four times
for it in range(5):
    dirs(); trees, free = cross(2.6 - .35 * it)
    for i in free_dh:
        e = []
        for p, M, n, res in trees:
            for j, f in M:
                if R[j]['i'] == i: e.append((math.degrees(math.atan2(p[0] - R[j]['c'][0], R[j]['c'][1] - p[1])) - R[j]['az'] + 180) % 360 - 180)
        if len(e) > 1: DH[i] = max(-12, min(12, DH[i] + .8 * float(np.median(e))))
dirs(); trees, free = cross(1.0)
# two bearings only: a thick trunk near both, and neither reading fits anything else
two = []
for a, b in itertools.combinations(sorted(free), 2):
    if R[a]['i'] == R[b]['i'] or 'f' in (R[a]['kind'], R[b]['kind']) or math.dist(R[a]['c'], R[b]['c']) < 3: continue
    w = abs((R[a]['az'] - R[b]['az'] + 180) % 360 - 180)
    if not 25 < w < 155: continue
    p = solve([a, b])
    if p is None: continue
    fa, fb = fit(p, a), fit(p, b)
    if fa and fb and fa[1] < 16 and fb[1] < 16 and .3 < fa[2] < 1.4 and .3 < fb[2] < 1.4 and .75 < fa[2] / fb[2] < 1.33: two.append((a, b, p, fa, fb))
use = [j for t in two for j in t[:2]]
for a, b, p, fa, fb in two:
    if use.count(a) == 1 and use.count(b) == 1 and all(math.hypot(p[0] - q[0][0], p[1] - q[0][1]) > 1.5 for q in trees): trees.append((p, [(a, fa), (b, fb)], 2, 0.0)); free -= {a, b}
out = []
for p, M, n, res in sorted(trees, key=lambda t: t[0][1]):
    kinds = [R[j]['kind'] for j, f in M if R[j]['kind']]; W = sorted(f[2] for j, f in M)
    out.append(dict(x=round(float(p[0]), 2), z=round(float(p[1]), 2), w=round(float(W[len(W) // 2]), 2), places=n, res=round(res, 2), kind=max(set(kinds), key=kinds.count) if kinds else '',
                    obs=[[R[j]['i'][:8], round(R[j]['az'] % 360, 1)] for j, f in sorted(M, key=lambda m: m[1][1])]))
json.dump(out, open(ROOT + f'/tools/{NAME}.json', 'w'), separators=(',', ':'))
print('readings', len(R), 'trees', len(out), '3+ places', sum(t['places'] > 2 for t in out), 'unused', len(free))
print('solved headings', {i[:8]: round(DH[i], 1) for i in free_dh})
for t in out: print(f"{t['x']:6.1f} {t['z']:6.1f} w{t['w']:.2f} p{t['places']} r{t['res']:.2f} {t['kind']}", t['obs'][:3])
