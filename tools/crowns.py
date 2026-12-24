"""Fits every measured tree to the outline of the greenery in the 360 photos: crown radius, top and bottom (tools/crowns.c). Reference photos are never used for fitting.
A tree is added only where at least 6 photos want it, at least four times as many as speak against it, AND the satellite canopy map shows more than 3 m there: photos alone give the direction, not the distance.
Run after plant.py:  python crowns.py photos ; node tests/planted.mjs ; python crowns.py fit   (python crowns.py check: leaves out the photos of a fifth of the estate and scores there, writes nothing)"""
import sys, os, json, base64, ctypes, subprocess, tempfile; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, place as A, facades as F
from scipy import ndimage as nd; from scipy.spatial import cKDTree
E0 = 20; R, NR, K, FAR, f_ = A.R, 42 + E0, 1.1, 60., ctypes.c_float   # E0: rows below the horizon the fit also sees (there the photo shows the ground under a crown that does not hang low)   # K: the leaves of the game reach this much beyond the ellipsoid (measured on its own pictures)
SPEC = dict(broad=(7.2, 3.7, 3.9), birch=(6.6, 2.3, 4.4), poplar=(11.6, 1.75, 9.6), pine=(6.4, 2.7, 5.8), spruce=(7.4, 2.9, 7.2), thuja=(4.2, 1.25, 4.1), plum=(4, 2.4, 2.2), golden=(4.9, 2.9, 2.4), willow=(6.6, 5, 5.4), juniper=(.7, 1.9, .8), plane=(10, 4.6, 6.4), silver=(7.4, 2.9, 7.2), bush=(.75, 1, .8))   # as in src/nature.js
z = np.load(R + 'photos/placed.npz'); V = {i: v for i, v in zip(z['ids'], z['v'])}; mode = sys.argv[1]; dec = lambda s: np.frombuffer(base64.b64decode(s), np.uint8).reshape(90, 360)
# Every good photo of a cell is used, not the best two: on the left-out fifth 70.8 % against 69.0 %. Crown radius may reach 8 m (it was 5.5: 57 % of the crowns stopped at that bound;
# left-out fifth 71.4 % against 70.8 %, at 10 m 71.2 %). docs/naplo.md, entry 40.
if mode == 'photos':
    ref = {q[0] for q in json.load(open(R + 'photos/ref.json'))}; DATE = {m['id']: m['date'] for m in F.POOL}; C = {}
    for q in A.load():
        v = V.get(q[0])
        if v is None or v[3] < 1 or q[0] in ref or not (-490 < v[0] < 450 and -410 < v[1] < 310) or DATE[q[0]][5:7] not in ('05', '06', '07', '08', '09', '10'): continue
        C.setdefault((int(v[0] // 6), int(v[1] // 6)), []).append((v[3] + (DATE[q[0]] > '2025') * .8, q[0], v, q[5]))
    T = [t for c in C.values() for t in sorted(c, key=lambda t: -t[0])]; json.dump([[t[1], *map(float, t[2][:3])] for t in T], open(R + 'photos/train.json', 'w')); np.savez_compressed(R + 'photos/train.npz', m=np.array([t[3] for t in T], np.uint8))
    P = np.array([v[:2] for v in V.values() if v[3] >= .9]); json.dump(P.round(2).tolist(), open(R + 'photos/cams.json', 'w')); print(len(T), 'photos to learn from,', len(P), 'camera places'); sys.exit()
SDK = '/Library/Developer/CommandLineTools/SDKs/MacOSX26.5.sdk'; lib = tempfile.mkdtemp() + '/crowns.so'; subprocess.run(['clang', '-O3', '-ffast-math', '-march=native', '-shared', '-fPIC', *(['-isysroot', SDK] if os.path.isdir(SDK) else []), f'-DE0={E0}', '-o', lib, R + 'tools/crowns.c'], check=True); C = ctypes.CDLL(lib)
def fp(a): assert a.flags['C_CONTIGUOUS']; return a.ctypes.data_as(ctypes.c_void_p)
c_ = lambda a, t=np.float32: np.ascontiguousarray(a, t)
W = c_([[*b['p'][k:k + 2], *(b['p'] + b['p'][:2])[k + 2:k + 4], h] for b, h in zip(A.M['b'], A.RH) for k in range(0, len(b['p']), 2)]); P = json.load(open(R + 'photos/planted.json')); L = json.load(open(R + 'photos/ref.json')); n = len(L); h = np.array(P['h'])
v = np.array([q[1:4] for q in L], float); tv = np.array([q[1:] for q in json.load(open(R + 'photos/train.json'))]); tm = np.load(R + 'photos/train.npz')['m']; W[:, 4] += [h[np.argmin((v[:, 0] - w[0]) ** 2 + (v[:, 1] - w[1]) ** 2)] for w in W]
print(sum(bool(p[7]) for p in P['t']), 'trees measured by hand in the street files: their own sizes win in the game (src/nature.js KNOWN)')
T = c_([(x, y, g, SPEC[k][1] * sx * K, (SPEC[k][0] + SPEC[k][2] * K) * sy, max(.02, (SPEC[k][0] - SPEC[k][2] * K) * sy)) for k, x, y, g, sx, sy, _, _ in P['t']]); src = np.array([p[6] for p in P['t']]); tall = np.array([p[0] not in ('bush', 'juniper') for p in P['t']])
blk = lambda q: np.floor(q[:, 0] / 40).astype(int) * 7919 + np.floor(q[:, 1] / 40).astype(int); ub = np.unique(np.r_[blk(tv), blk(v)]); held = ub[np.random.default_rng(5).random(len(ub)) < (.2 if mode == 'check' else 0)]; use, hr = ~np.isin(blk(tv), held), np.isin(blk(v), held)
def scene(v, h):
    cam = c_(np.c_[v[:, 0], v[:, 1], h + 1.8, v[:, 2]]); d = np.empty((len(cam), 360, NR), np.float32); C.depth(len(cam), fp(cam), len(W), fp(W), fp(d)); return cam, d
def cover(cam, d, far): o = np.zeros(d.shape, np.uint16); C.cover(len(cam), fp(cam), fp(d), len(T), fp(T), f_(far), fp(o)); return o
cam, dep = scene(tv[use], h[n:][use]); rc, rd = scene(v, h[:n]); lab = np.full(tm.shape, 2, np.uint8); lab[tm == 1] = 1; lab[np.isin(tm, (3, 4, 6, 8, 9, 10))] = 0; veg = c_(lab[use][:, 30 - E0:72].transpose(0, 2, 1), np.uint8); rv = np.array([dec(q[5])[30:72].T == 1 for q in L]); rvl = np.array([dec(q[5])[30 - E0:30].T == 1 for q in L])
def report(name):
    cc = cover(rc, rd, 110) > 0; c = cc[:, :, E0:]; f = lambda m: m.astype(np.float32).reshape(len(m), 60, 6, 7, 6).mean((2, 4)); s = lambda k: 100 * np.minimum(f(rv[k]), f(c[k])).sum() / np.maximum(f(rv[k]), f(c[k])).sum(); print(f'{name}: greenery agrees {s(slice(None)):.1f} %' + (f', where no photo was used {s(hr):.1f} %' if hr.any() else ''), flush=True); fl = lambda m: m.astype(np.float32).reshape(len(m), 60, 6, E0 // 4, 4).mean((2, 4)); sl = lambda k: 100 * np.minimum(fl(rvl[k]), fl(cc[k][:, :, :E0])).sum() / np.maximum(fl(rvl[k]), fl(cc[k][:, :, :E0])).sum(); print(f'{name}: greenery below the horizon agrees {sl(slice(None)):.1f} %' + (f', where no photo was used {sl(hr):.1f} %' if hr.any() else ''), flush=True)
report('before'); T0 = T.copy(); cnt = cover(cam, dep, FAR + 1); lim = c_([1, 8, 2.5, 24]); g = np.random.default_rng(0); mov = src >= 0; new = np.zeros(len(T), bool)
def fit(step): o = c_(g.permutation(np.where(mov)[0]), np.int32); s = np.zeros(len(o), np.float32); C.fit(len(cam), fp(cam), fp(dep), fp(veg), fp(cnt), len(T), fp(T), fp(T0), len(o), fp(o), fp(lim), f_(FAR), f_(60), f_(step), fp(s))
def value(Q, there): o = np.zeros((len(Q), 3), np.float32); C.value(len(cam), fp(cam), fp(dep), fp(veg), fp(cnt), len(Q), fp(Q), there, f_(FAR), fp(o)); return o
def put(Q, by): C.place(len(cam), fp(cam), fp(dep), fp(cnt), len(Q), fp(Q), f_(FAR + 1), by)
cv = np.load(R + 'photos/carve.npz'); q3 = [nd.gaussian_filter(cv['veg'][k], .8) / (nd.gaussian_filter(cv['look'][k], .8) + .25) for k in (3, 4)]; raw = nd.gaussian_filter(nd.shift(np.load(R + 'photos/canopy.npz')['h'], (-1.5, -6.5), order=1), 1.); G = np.array(P['free'], np.float32)
i, j = np.clip((G[:, 0] - A.X0).astype(int), 0, 1079), np.clip((G[:, 1] - A.Z0).astype(int), 0, 859); G = G[(np.maximum(q3[0][j, i], q3[1][j, i]) > .5) & (raw[np.clip((G[:, 1] + 470).astype(int), 0, raw.shape[0] - 1), np.clip((G[:, 0] + 560).astype(int), 0, raw.shape[1] - 1)] > 3)]
for turn in range(3):
    fit(.2); fit(.12)
    if turn:   # a tree that many photos see through goes
        k = np.where(mov)[0]; o = value(c_(T[k]), 1); k = k[(o[:, 0] < -20) & (o[:, 2] >= 4) & (o[:, 2] > 3 * o[:, 1])]; put(c_(T[k]), -1); T[k, 3] = .001; mov[k] = False
    far = cKDTree(T[tall & (T[:, 3] > .01)][:, :2]).query(G[:, :2])[0] > 3.3; q = G[far]; best = None
    for H in (6.5, 10, 15): Q = c_(np.c_[q, np.full(len(q), .36 * H * (1 if H < 12 else .85)), np.full(len(q), H), np.full(len(q), .25 * H)]); o = np.c_[value(Q, 0), Q]; best = o if best is None else np.where((o[:, 0] > best[:, 0])[:, None], o, best)
    best = best[(best[:, 0] > 60) & (best[:, 1] >= 6) & (best[:, 2] * 4 < best[:, 1])]; add = []
    for b in best[np.argsort(-best[:, 0])]:
        if all((b[3] - a[3]) ** 2 + (b[4] - a[4]) ** 2 > 49 for a in add): add.append(b)
    Q = c_(np.array([a[3:] for a in add]).reshape(-1, 6)); put(Q, 1); T = c_(np.r_[T, Q]); T0 = c_(np.r_[T0, Q]); mov, new, tall = (np.r_[a, np.ones(len(Q), bool)] for a in (mov, new, tall)); print('  added', len(Q))
for s in (.15, .1, .08, .06): fit(s)
report('fitted')
if mode == 'check': sys.exit()
cams = cKDTree(json.load(open(R + 'photos/cams.json'))); rows = json.load(open(R + 'src/trees.json')); drop, lifted = set(), 0
def crown(q):   # in the units of the game; where a photographer stood below it, the leaves start above the head
    global lifted
    r, c, d = float(q[3]) / K, float(q[4] + q[5]) / 2, float(q[4] - q[5]) / 2 / K; top, bot = c + d, max(.3, c - d); b0 = bot
    for i in cams.query_ball_point(q[:2], r + .3): s = np.sqrt(max(0, 1 - (np.hypot(*(cams.data[i] - q[:2])) / (r + .3)) ** 2)); bot = max(bot, (4 - top * (1 - s)) / (1 + s))
    lifted += bot > b0; return [round(r, 1), round(max(top, bot + 1.5), 1), round(min(bot, 3.4), 1)]
for i, q in enumerate(T):
    if i < len(src) and src[i] >= 0:
        if not mov[i]: drop.add(int(src[i])); continue
        t = rows[src[i]]; rows[src[i]] = [*t[:4], t[4] if len(t) > 4 else 0, crown(q)]
    elif i >= len(src): c = crown(q); rows.append([round(float(q[0]), 1), round(float(q[1]), 1), c[1], c[0], 0, c])
out = [(i, t) for i, t in enumerate(rows) if i not in drop]; gone = moved = 0; keep = []
game = {-2 - int(p[6]): (p[1], p[2], SPEC[p[0]][1] * p[4]) for p in P['t'] if p[6] <= -2 and p[0] in SPEC}   # where the game really puts a shrub (it pushes them off walls and paths) and how wide, as tests/physical.mjs checks it (0.8 of the radius)
for i, t in out:   # a shrub does not stand where a photographer stood: up to 1 m aside, or left out
    if t[2] < 0:
        r = -t[2] * .62 + .3; a = np.array(t[:2], float)
        if i in game:   # the game pushes a moved shrub again, so one the game puts on a photographer's place is left out, not moved
            gx, gz, gr = game[i]
            if cams.query([gx, gz])[0] < .8 * gr + .1: gone += 1; continue
        for _ in range(6):
            d, i = cams.query(a)
            if d >= r: break
            a += (a - cams.data[i]) / max(d, .05) * (r - d + .05)
        if cams.query(a)[0] < r - .05 or np.hypot(*(a - t[:2])) > 1: gone += 1; continue
        moved += np.hypot(*(a - t[:2])) > .01; t = [round(float(a[0]), 1), round(float(a[1]), 1), *t[2:]]
    keep.append(t)
json.dump(keep, open(R + 'src/trees.json', 'w'), separators=(',', ':')); print('trees added', int(new.sum()), 'taken out', len(drop), 'crowns lifted over camera places', lifted, 'shrubs moved', moved, 'left out', gone)
