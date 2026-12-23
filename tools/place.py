"""Puts every panorama where it really stood: each stretch of a walk (up to 24 photos of one point cloud) is moved and turned as a whole
until its walls, rooflines, road surface and open ground agree with the building outlines and streets of the map.
Reads photos/all/*.pkl, writes photos/placed.npz: ids, x, z, turn, score, margin."""
import os, sys, glob, json, math, time, pickle, zlib, collections, multiprocessing as mp
import numpy as np, cv2
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'; X0, Z0, S, W, H = -560, -470, 2, 1080 * 2, 860 * 2; CAM = 1.8
M = json.load(open(R + 'src/map.json')); HB = [(h or 0) for h, b in json.load(open(R + 'photos/heights.json'))]
px = lambda p: np.round((np.array(p, float).reshape(-1, 2) - [X0, Z0]) * S).astype(np.int32)
def fields():
    b = np.ones((H, W), np.uint8); hi = {k: np.ones((H, W), np.uint8) for k in ('low', 'mid', 'top')}; road = np.ones((H, W), np.uint8)
    for q, h in zip(M['b'], HB):
        cv2.fillPoly(b, [px(q['p'])], 0)
        k = 'top' if h > 25 else 'mid' if 10 < h < 16 else None
        if k: cv2.polylines(hi[k], [px(q['p'])], True, 0, 1)
    for r in M['roads']:
        if r['k'] in ('residential', 'living_street', 'service', 'tertiary', 'secondary', 'primary', 'unclassified'): cv2.polylines(road, [px(r['p'])], False, 0, max(1, int(r['w'] * S)))
        elif r['k'] in ('footway', 'path', 'cycleway', 'pedestrian'): cv2.polylines(road, [px(r['p'])], False, 0, max(1, int(r['w'] * S)))
    for a in M['areas']:
        if a['k'] in ('parking', 'plaza'): cv2.fillPoly(road, [px(a['p'])], 0)
    dt = lambda m: cv2.distanceTransform(m, cv2.DIST_L2, 5) / S
    out, ins = dt(b), dt(1 - b); wall = np.maximum(out, ins); near = lambda d, s: np.exp(-(d / s) ** 2 / 2)
    lines = np.ones((H, W), np.uint8); [cv2.polylines(lines, [px(q['p'])], True, 0, 1) for q in M['b']]
    return np.stack([near(dt(lines), .8), np.clip(ins / 1.2, 0, 1), near(dt(road), 1.2), near(dt(hi['mid']), 1.2), near(dt(hi['top']), 1.8)]).astype(np.float32)
AZ = np.radians(np.arange(360) + .5); EL = np.arange(-30, 60) + .5; HM, HT = 13.2, 33.4   # measured from 669 well-fitted photos
def points(m):
    """Clues of one photo, in metres east and south of the camera: wall feet, open ground, paved ground, roof edges."""
    solid = np.isin(m[:29], (1, 2, 3, 4, 5, 6, 7)); first = np.where(solid.any(0), solid.argmax(0), 29); d = CAM / np.tan(np.radians(-EL[:29])); o = [[], [], [], [], []]; a = np.arange(360)
    foot = (first < 29) & (first > 2) & (m[np.minimum(first, 28), a] == 4)
    o[0] = np.stack([np.sin(AZ[foot]) * d[first[foot]], -np.cos(AZ[foot]) * d[first[foot]]], -1) if foot.any() else np.zeros((0, 2))
    far = np.minimum(first - 1, 26); rr = np.where(far >= 0, d[np.maximum(far, 0)], 0); fr = [np.stack([np.sin(AZ) * rr * f, -np.cos(AZ) * rr * f], -1)[::3] for f in (.6, .95)]; o[1] = np.concatenate(fr)
    r, c = np.nonzero(np.isin(m[4:27:2, ::3], (8, 9))); e, c = 4 + r * 2, c * 3; k = e < first[c]; e, c = e[k], c[k]; o[2] = np.stack([np.sin(AZ[c]) * d[e], -np.cos(AZ[c]) * d[e]], -1)
    b = m == 4; top = 89 - b[::-1].argmax(0); ok = b.any(0) & (top > 36) & (top < 88) & (m[np.minimum(top + 1, 89), a] == 3)
    for j, h in ((3, HM), (4, HT)):
        dd = (h - CAM) / np.tan(np.radians(np.maximum(1, EL[top] + .5))); k = ok & (dd < (45 if j == 3 else 90)) & (dd > 4); o[j] = np.stack([np.sin(AZ[k]) * dd[k], -np.cos(AZ[k]) * dd[k]], -1)
    return o
RH = [13.2 if 10 < h < 16 else 33.4 if h > 25 else h for h in HB]
if os.path.exists(R + 'photos/roof.json'): RH = json.load(open(R + 'photos/roof.json'))   # roof heights measured house by house
SEG = np.concatenate([np.c_[np.array(q['p']).reshape(-1, 2), np.roll(np.array(q['p']).reshape(-1, 2), -1, 0), np.full(len(q['p']) // 2, h)] for q, h in zip(M['b'], RH)]); SM = (SEG[:, :2] + SEG[:, 2:4]) / 2
A2 = np.radians(np.arange(1, 360, 2)); NA = 180
def skyline(x, z, az=A2):
    """Highest roofline in degrees for each direction."""
    s = SEG[np.hypot(*(SM - [x, z]).T) < 55 + SEG[:, 4] * 3]
    if not len(s): return np.zeros(len(az), np.float32)
    dx, dz = np.sin(az)[:, None], -np.cos(az)[:, None]; a = s[:, :2] - [x, z]; e = s[:, 2:4] - s[:, :2]; den = dx * e[:, 1] - dz * e[:, 0]; den = np.where(np.abs(den) < 1e-9, 1e-9, den)
    r = (a[:, 0] * e[:, 1] - a[:, 1] * e[:, 0]) / den; u = (a[:, 0] * dz - a[:, 1] * dx) / den; ok = (r > .3) & (u >= 0) & (u <= 1); return np.minimum(60, np.degrees(np.arctan(np.where(ok, (s[:, 4] - CAM) / np.maximum(r, .3), 0).max(1)))).astype(np.float32)
def sky_cells(c): return [np.round(skyline(X0 + x + .5, Z0 + z + .5) * 4).astype(np.uint8) for x, z in c]
def seen_sky(m):
    """Per 2 degrees: kind (1 roof against sky, 2 building up to at least here, 3 open sky down to here) and elevation."""
    k, e = np.zeros(NA, np.uint8), np.zeros(NA, np.float32); c = m[:, ::2]; a = np.arange(NA); b = c == 4; top = 89 - b[::-1].argmax(0); has = b.any(0) & (top > 32); sk = c == 3; low = np.where(sk.any(0), sk.argmax(0), 90)
    k[has] = 2; e[has] = EL[top[has]] + .5; edge = has & (top < 88) & (c[np.minimum(top + 1, 89), a] == 3); k[edge] = 1; o = ~has & (low < 85); k[o] = 3; e[o] = EL[low[o]] - .5; return k, e
def sky_score(k, e, p):
    d = p - e; return np.where(k == 1, 1.6 * np.exp(-(d / 2.5) ** 2 / 2) - .3, np.where(k == 2, np.where(d > -1.5, .25, -.5), np.where(k == 3, np.where(d < 1.5, .1, -.9), 0)))
def solve(job):
    key, L = job; c0 = np.mean([(q[1], q[2]) for q in L], 0); cl = [[], [], [], [], []]; w = []
    for q in L:
        o = points(q[5]); s = np.array([q[1], q[2]]) - c0
        for j in range(5): cl[j].append(o[j] + s)
    cl = [np.concatenate(c) if len(c) else np.zeros((0, 2)) for c in cl]; g = np.random.default_rng(0); cl = [c[g.permutation(len(c))[:n]] for c, n in zip(cl, (500, 500, 600, 400, 400))]
    pick = L if len(L) <= 10 else [L[i] for i in np.linspace(0, len(L) - 1, 10).astype(int)]; KE = [seen_sky(q[5]) for q in pick]; PS = np.array([(q[1], q[2]) for q in pick]) - c0; KK = np.stack([k for k, _ in KE]); EE = np.stack([e for _, e in KE]); nk = np.maximum(30, (KK > 0).sum(1))[:, None]
    WT = (1.2, -2.2, .7, 0, 0); size = [min(1, len(c) / 60) for c in cl]
    def score(dx, dz, t, exact=False):
        tot = 0
        cs, sn = np.cos(t), np.sin(t)
        for j, c in enumerate(cl):
            if len(c) < 6: continue
            x = c[:, 0] * cs - c[:, 1] * sn + c0[0] - X0; z = c[:, 0] * sn + c[:, 1] * cs + c0[1] - Z0
            ix = np.clip(((x[None] + dx[:, None]) * S).astype(int), 0, W - 1); iz = np.clip(((z[None] + dz[:, None]) * S).astype(int), 0, H - 1); tot = tot + WT[j] * size[j] * FLD[j][iz, ix].mean(1)
        px_ = PS[:, 0] * cs - PS[:, 1] * sn + c0[0]; pz_ = PS[:, 0] * sn + PS[:, 1] * cs + c0[1]
        if exact: T = np.stack([[skyline(x + a, z + b, A2 + t) for x, z in zip(px_, pz_)] for a, b in zip(dx, dz)])
        else:
            i = TAB_I[np.clip((pz_[None] + dz[:, None] - Z0).astype(int), 0, H // S - 1), np.clip((px_[None] + dx[:, None] - X0).astype(int), 0, W // S - 1)]; T = np.roll(TAB[i], -int(round(math.degrees(t) / 2)), -1) / 4.
        tot = tot + 3 * (sky_score(KK[None], EE[None], T).sum(-1) / nk.T).mean(1)
        return tot - (dx ** 2 + dz ** 2) * .0022
    g1 = np.arange(-11, 11.1, 1.); DX, DZ = [v.ravel() for v in np.meshgrid(g1, g1)]; best = []
    for t in np.radians(np.arange(-8, 8.1, 2)):
        s = score(DX, DZ, t); k = s.argsort()[-4:]; best += [(s[i], DX[i], DZ[i], t) for i in k]
    best.sort(reverse=True); fin = []
    keep = []
    for q in best:
        if all(math.hypot(q[1] - k[1], q[2] - k[2]) > 1.6 or abs(q[3] - k[3]) > .06 for k in keep): keep.append(q)
        if len(keep) == 4: break
    for s, x, z, t in keep:
        for st, tt in ((.6, 1), (.25, .5)):
            f = np.arange(-1, 2) * st; fx, fz = [v.ravel() for v in np.meshgrid(x + f, z + f)]; r = []
            for u in t + np.radians(np.arange(-1, 2) * tt): q = score(fx, fz, u, True); i = q.argmax(); r.append((q[i], fx[i], fz[i], u))
            s, x, z, t = max(r)
        fin.append((s, x, z, t))
    fin.sort(reverse=True); b = fin[0]; other = max([f[0] for f in fin if math.hypot(f[1] - b[1], f[2] - b[2]) > 2.5] or [b[0] - 1]); cs, sn = math.cos(b[3]), math.sin(b[3]); out = []
    for q in L:
        s = np.array([q[1], q[2]]) - c0; out.append((q[0], c0[0] + b[1] + s[0] * cs - s[1] * sn, c0[1] + b[2] + s[0] * sn + s[1] * cs, b[3], b[0], b[0] - other))
    return out
def load():
    g = []; [g.extend(pickle.loads(zlib.decompress(open(f, 'rb').read()))) for f in glob.glob(R + 'photos/all/*.pkl')]; return g
FLD = fields()
if __name__ == '__main__':
    t0 = time.time(); C = collections.defaultdict(list); G = load(); [C[q[4] or 'x' + q[0]].append(q) for q in G]; jobs = []
    for k, L in C.items():
        rest = L
        while rest:   # stretches of neighbours
            p = np.array([(q[1], q[2]) for q in rest]); o = np.hypot(*(p - p[np.argmin(p[:, 0] + p[:, 1] * .3)]).T).argsort(); d = np.hypot(*(p - p[o[0]]).T); n = [i for i in o[:24] if d[i] < 30]; jobs.append((k, [rest[i] for i in n])); s = set(n); rest = [q for i, q in enumerate(rest) if i not in s]
    print(len(G), 'photos', len(C), 'clouds', len(jobs), 'stretches')
    use = np.zeros((H // S, W // S), np.uint8)
    for q in G: cv2.circle(use, (int(q[1] - X0), int(q[2] - Z0)), 13, 1, -1)
    c = [(x, z) for z, x in np.argwhere(use)]; ch = [c[i:i + 400] for i in range(0, len(c), 400)]
    with mp.get_context('fork').Pool(8) as p: TAB = np.concatenate([np.array(r) for r in p.imap(sky_cells, ch)] + [np.zeros((1, NA), np.uint8)])
    TAB_I = np.full(use.shape, len(c)); TAB_I[use > 0] = np.arange(len(c)); print('skylines', len(c), round(time.time() - t0), 's', flush=True)
    if len(sys.argv) > 1: jobs = [j for j in jobs if hash(str(j[0])[-3:]) is not None][::int(sys.argv[1])]
    with mp.get_context('fork').Pool(8) as p: o = [r for L in p.imap_unordered(solve, jobs, 8) for r in L]
    np.savez_compressed(R + 'photos/placed.npz', ids=np.array([r[0] for r in o]), v=np.array([r[1:] for r in o], float)); print(len(o), 'placed', round(time.time() - t0), 's')
