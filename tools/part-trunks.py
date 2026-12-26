"""Crosses the trunk readings of tools/part-trunks.txt into tools/part-trunks.json. A tree needs bearings from at least two camera places that meet within 0.5 m, agreeing
with each other in thickness and with the distances read from the feet; three places or more are preferred (they are taken first). Prints what stayed unused.
  python tools/part-trunks.py"""
import itertools, json, math, os, sys
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, ROOT + '/tools'); import partview as V
exec(open(ROOT + '/tools/part-things.py').read().split('PART = ')[0]) if False else None
SH = json.load(open(ROOT + '/src/part.json'))['shore']
def shore(z):
    i = 1
    while i < len(SH) - 1 and z > SH[i][1]: i += 1
    a, b = SH[i - 1], SH[i]; return a[0] + (b[0] - a[0]) * max(0, min(1, (z - a[1]) / ((b[1] - a[1]) or 1)))
PROF = [[-12, -4.6], [2, -2.55], [13, -1.9], [20, 0]]
def drop(x, z):
    d = shore(z) - x
    if d >= PROF[-1][0]: return 0
    for a, b in zip(PROF, PROF[1:]):
        if d <= b[0]: t = max(0, (d - a[0]) / (b[0] - a[0])); return a[1] + (b[1] - a[1]) * t
    return 0
def foot(c, az, el):
    y0 = drop(*c) + 1.8; s, k = math.sin(math.radians(az)), -math.cos(math.radians(az)); t = math.tan(math.radians(el)); d = .5
    while d < 45:
        if y0 + d * t <= drop(c[0] + s * d, c[1] + k * d): return d
        d += .1
O = []
for row in open(ROOT + '/tools/part-trunks.txt'):
    if row[0] == '#' or not row.strip(): continue
    pid, body = row.split('|'); i = next(q for q in V.HAVE if q.startswith(pid.strip())); m = V.L[i]; c = (m['x'], m['z'])
    for tok in body.split():
        f = tok.split('/'); r, x, w, y = map(int, f[:4]); az = r * 90 + x / 16; el = 9 - (y - r * 485) / 16
        O.append(dict(i=i, c=c, az=az, wd=w / 16, d=foot(c, az, el) if y and el < -1 else None, note=f[4] if len(f) > 4 else ''))
for o in O: o['s'], o['k'] = math.sin(math.radians(o['az'])), -math.cos(math.radians(o['az']))
def solve(js):
    A = np.array([[O[j]['k'], -O[j]['s']] for j in js]); b = np.array([A[n] @ O[j]['c'] for n, j in enumerate(js)])
    t = None; p = np.linalg.lstsq(A, b, rcond=None)[0]
    for _ in range(2):
        t = np.array([(p[0] - O[j]['c'][0]) * O[j]['s'] + (p[1] - O[j]['c'][1]) * O[j]['k'] for j in js]); w = 1 / (np.maximum(t, 1) + 3)
        if np.linalg.cond((A * w[:, None]).T @ (A * w[:, None])) > 150: return None
        p = np.linalg.lstsq(A * w[:, None], b * w, rcond=None)[0]
    return p
def fit(p, j, tol):
    o = O[j]; dx, dz = p[0] - o['c'][0], p[1] - o['c'][1]; t = dx * o['s'] + dz * o['k']; off = abs(dx * o['k'] - dz * o['s'])
    if not 1 < t < 32 or off > min(tol, .12 + .014 * t): return None
    if o['d'] and abs(o['d'] - t) > .22 * t + .8: return None
    return off, t, 2 * t * math.tan(math.radians(o['wd'] / 2))
def members(p, free):
    got = {}
    for j in free:
        f = fit(p, j, .5)
        if f and (O[j]['i'] not in got or f[0] < got[O[j]['i']][1][0]): got[O[j]['i']] = (j, f)
    W = [f[2] for j, f in got.values()]
    if not W: return []
    med = float(np.median(W))
    return [(j, f) for j, f in got.values() if med / 2 < f[2] < med * 2]
def places(js):
    P = []
    for j in js:
        if all(math.dist(O[j]['c'], q) > 2 for q in P): P.append(O[j]['c'])
    return len(P)
free = set(range(len(O))); trees = []
while True:
    best = None
    for a, b in itertools.combinations(sorted(free), 2):
        if O[a]['i'] == O[b]['i'] or math.dist(O[a]['c'], O[b]['c']) > 30: continue
        w = abs((O[a]['az'] - O[b]['az'] + 180) % 360 - 180)
        if not 10 < w < 170: continue
        p = solve([a, b])
        if p is None or not fit(p, a, .5) or not fit(p, b, .5): continue
        M = members(p, free)
        for _ in range(2):
            if len(M) < 2: break
            q = solve([j for j, f in M])
            if q is None: break
            p = q; M = members(p, free)
        js = [j for j, f in M]; n = places(js)
        if n < 2: continue
        d = [f[1] for j, f in M]; feet = [abs(O[j]['d'] - f[1]) / (.22 * f[1] + .8) for j, f in M if O[j]['d']]
        if n == 2 and (not feet or max(feet) > .7 or min(d) > 16): continue   # two bearings meet almost anywhere: the feet must agree
        res = math.sqrt(np.mean([f[0] ** 2 for j, f in M]))
        score = (min(n, 6), len(feet), -res - .03 * min(d) - .3 * (np.mean(feet) if feet else 1))
        if res <= .4 and (best is None or score > best[0]): best = (score, p, M, n, res)
    if not best: break
    _, p, M, n, res = best; js = [j for j, f in M]; free -= set(js); notes = [O[j]['note'] for j in js if O[j]['note']]
    W = sorted(f[2] for j, f in sorted(M, key=lambda m: m[1][1])[:3]); w = W[len(W) // 2]
    trees.append(dict(x=round(float(p[0]), 2), z=round(float(p[1]), 2), w=round(float(w), 2), places=n, res=round(res, 2), form=sorted(set(notes), key=lambda s: -notes.count(s)),
                      obs=[[O[j]['i'], round(O[j]['az'], 1)] for j, f in sorted(M, key=lambda m: m[1][1])]))
# a crossing by chance: under this spot the panoramas show the cocktail counter and no trunk
trees = [t for t in trees if not any(abs(t['x'] - x) < .5 and abs(t['z'] - z) < .5 for x, z in ((749.7, -476.8), (750.2, -465.3), (773.6, -382.6), (769.5, -366.9)))]  # the last two cross out in the Danube  # the second: bare sand on the panorama from 743,-467
json.dump(sorted(trees, key=lambda t: t['z']), open(ROOT + '/tools/part-trunks.json', 'w'), separators=(',', ':'))
print('readings', len(O), 'trees', len(trees), 'with 3+ places', sum(t['places'] > 2 for t in trees), 'used', len(O) - len(free))
for t in sorted(trees, key=lambda t: t['z']): print(f"{t['x']:6.1f} {t['z']:7.1f} w{t['w']:.2f} p{t['places']} r{t['res']:.2f} {','.join(t['form'])}")
