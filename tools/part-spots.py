"""Where the things of photos/part/seen.jsonl (tools/part-see.py) stand: bearings of one class from several camera places crossed, as in part-detect.py. One panorama in five is held out and only checks.
Writes photos/part/spots.json and prints, per class, spots, how often a held-out panorama within 9 m sees them, the same for spots moved 3 m aside (chance), and how many of our marks they meet.
  python tools/part-spots.py"""
import collections, json, math, os, sys, zlib
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import partview as V
Q = ['trunk', 'bin', 'bench', 'table', 'sign', 'lamp', 'pole', 'rack', 'boat', 'parasol', 'post', 'pot', 'railing', 'vending', 'stairs', 'dumpster', 'bush', 'stump', 'tap', 'trailer']
GROUP = {'trunk': [0], 'pole': [5, 6], 'bin': [1, 15], 'bench': [2], 'table': [3], 'sign': [4], 'rack': [7], 'boat': [8, 19], 'parasol': [9], 'pot': [11], 'vending': [13], 'stairs': [14], 'stump': [17]}
MARK = {'trunk': ['t', 'p', 'v', 'c'], 'pole': ['u', 'l'], 'bin': ['n'], 'bench': ['b', 'pb'], 'table': ['k'], 'sign': ['i'], 'rack': ['r']}
MIN = {'trunk': .15, 'pole': .16}; WIDE = {'trunk': .9, 'pole': .5}
P = [json.loads(l) for l in open(V.P + 'seen.jsonl')]; C = np.array([(V.L[p['id']]['x'], V.L[p['id']]['z']) for p in P]); held = np.array([zlib.crc32(p['id'].encode()) % 5 == 0 for p in P]); out = []
print('panoramas', len(P), 'held out', int(held.sum()))
for k, qs in GROUP.items():
    H = [(n, math.radians(s[1]), s[2] or np.nan, s[3], s[4], s[5]) for n, p in enumerate(P) for s in p['s'] if s[0] in qs and s[5] >= MIN.get(k, .18) and not (s[2] and s[2] * math.tan(math.radians(s[3])) * 2 > WIDE.get(k, 5))]
    if len(H) < 3: continue
    H = np.array(H); I = H[:, 0].astype(int); c = C[I]; b, d = H[:, 1], H[:, 2]; S, K = np.sin(b), -np.cos(b); fit = ~held[I]; used = np.zeros(len(H), bool)
    far = 22 if k in ('trunk', 'pole') else 15; seeds = np.stack([c[:, 0] + S * d, c[:, 1] + K * d], 1)[fit & (d < min(far, 16))]
    cell = collections.defaultdict(list)
    for s in seeds: cell[tuple(np.floor(s / .6).astype(int))].append(s)
    seeds = [np.mean(v, 0) for v in cell.values()]                       # one start per 0.6 m cell is enough
    def near(p, w, ok0):
        r = p - c; t = r[:, 0] * S + r[:, 1] * K; off = np.abs(r[:, 0] * K - r[:, 1] * S); return ok0 & (t > .8) & (t < far) & (off < w + .012 * t) & (np.isnan(d) | (np.abs(d - t) < .3 * t + .7)), off, t
    def solve(p):
        p = np.array(p, float); p0 = p
        for w in (.9, .6, .45):
            ok, off, t = near(p, w, fit & ~used); j = np.flatnonzero(ok)
            if len(j) < 3: return None
            w8 = 1 / (t[j] + 2); A = np.stack([K[j], -S[j]], 1) * w8[:, None]; G = A.T @ A
            if np.linalg.cond(G) > 80: return None
            p = np.linalg.solve(G, A.T @ (A * c[j]).sum(1))
            if np.hypot(*(p - p0)) > 2.5: return None
        ok, off, t = near(p, .45, fit & ~used); j = np.flatnonzero(ok); pl = []
        for u in j[np.argsort(t[j])]:
            if all(np.hypot(*(c[u] - q)) > 2 for q in pl): pl.append(c[u])
        return (len(pl), float(H[j, 5].sum()), p, j, float(np.sqrt((off[j] ** 2).mean()))) if len(pl) >= 3 else None
    R = [s for s in map(solve, seeds) if s]; spots = []
    while R:
        n, sc, p, j, res = max(R, key=lambda s: (s[0], s[1])); used[j] = True; dc = np.hypot(*(C - p).T); see = (dc > 1.5) & (dc < 9) & ~held; ids = sorted(j, key=lambda u: abs(np.hypot(*(c[u] - p)) - 5)); near9 = {I[u] for u in j if dc[I[u]] < 9}
        w = [2 * np.hypot(*(c[u] - p)) * math.tan(math.radians(H[u, 3])) for u in j]
        spots.append(dict(k=k, x=round(float(p[0]), 2), z=round(float(p[1]), 2), places=n, could=int(see.sum()), share=round(len(near9) / max(1, int(see.sum())), 2), res=round(res, 2), w=round(float(np.median(w)), 2), last=max(V.L[P[I[u]]['id']]['date'] for u in j), ids=[P[I[u]]['id'] for u in ids[:5]]))
        R = [s for s in (solve(s[2]) if np.intersect1d(s[3], j).size else s for s in R) if s]
    def exam(shift):
        a = n = 0
        for s in spots:
            p = np.array([s['x'], s['z']]) + shift; dc = np.hypot(*(C - p).T); E = np.flatnonzero(held & (dc > 2) & (dc < 9)); ok, _, _ = near(p, .5, held[I]); a += len(set(I[ok]) & set(E)); n += len(E)
        return a / max(1, n), n
    T = [t for t in json.load(open(V.ROOT + '/tools/part-evidence.json')) if t['k'] in MARK.get(k, [])]; f = lambda a, L: min([math.hypot(a['x'] - q['x'], a['z'] - q['z']) for q in L] + [99])
    ex, n = exam(0); by = np.mean([exam(np.array(o))[0] for o in ((3, 0), (-3, 0), (0, 3), (0, -3))]); good = [s for s in spots if s['places'] >= 4 and s['share'] >= .3]
    print(f"{k:8} seen {len(H):5} spots {len(spots):4} good {len(good):4} | held-out sees {ex:.0%} of {n}, by chance {by:.0%} | marks {len(T):3} met {sum(f(t, spots) < 1.5 for t in T):3} | good spots without mark {sum(f(s, T) > 1.5 for s in good)}", flush=True); out += spots
json.dump(out, open(V.P + 'spots.json', 'w'), indent=0)
