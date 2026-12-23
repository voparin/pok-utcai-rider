"""Finds where an ordinary photo was taken by matching its picture with placed panoramas nearby (SIFT, known directions, sight lines from two or more panoramas).
python tools/match_flat.py test N x0 z0 x1 z1   treats N placed panoramas as unknown and reports the true error
python tools/match_flat.py run N x0 z0 x1 z1    N ordinary photos (0 = all) -> photos/matched-flat.npz: ids, v [x, z, turn, panoramas agreeing, spread m]"""
import sys, os, math, json, time, importlib, concurrent.futures as cf; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, cv2, facades as F, place as A
FL = importlib.import_module('fetch-flat'); C = F.R + 'photos/thumb2k/'; os.makedirs(C, exist_ok=True); cv2.setNumThreads(1)
z = np.load(F.R + 'photos/placed.npz'); POSE = {i: v for i, v in zip(z['ids'], z['v']) if v[3] > 1.1}; META = {}; SEQ = {m['id']: m for m in FL._all()}
def fetch(ids):
    ids = [i for i in ids if not (os.path.exists(C + i + '.jpg') and os.path.exists(C + i + '.json'))]
    def b(L):
        try: D = json.loads(F.get('https://graph.mapillary.com/images?image_ids=' + ','.join(L) + '&fields=id,computed_rotation,camera_type,camera_parameters,thumb_2048_url,width,height', True))['data']
        except Exception: return
        for m in D:
            try: j = F.get(m.pop('thumb_2048_url')); open(C + m['id'] + '.jpg', 'wb').write(j); open(C + m['id'] + '.json', 'w').write(json.dumps(m))
            except Exception: pass
    with cf.ThreadPoolExecutor(12) as e: list(e.map(b, [ids[i:i + 4] for i in range(0, len(ids), 4)]))
def meta(i): return json.load(open(C + i + '.json'))
def rot(m): return cv2.Rodrigues(np.array(m['computed_rotation'], float))[0]
rot_of = lambda m: rot(m)[2]   # viewing direction (east, north, up)
def grab(i): return cv2.imread(C + i + '.jpg', 0)
def crop(i, az, W=900, fov=80):
    """Level view out of a panorama; az = map direction (radians). Rays come back as map vectors (east, north, up)."""
    im = grab(i); h, w = im.shape; f = W / 2 / math.tan(math.radians(fov / 2)); H = int(W * .75); X, Y = np.meshgrid((np.arange(W) - W / 2) / f, (np.arange(H) - H * .6) / f); t = POSE[i][2]; a = az - t; d = np.stack([math.sin(a) + X * math.cos(a), math.cos(a) - X * math.sin(a), -Y], -1); p = d @ rot(meta(i)).T
    u = (np.arctan2(p[..., 0], p[..., 2]) / 2 / np.pi + .5) * w; v = (np.arctan2(p[..., 1], np.hypot(p[..., 0], p[..., 2])) / np.pi + .5) * h; g = cv2.remap(im, u.astype(np.float32), v.astype(np.float32), 1, borderMode=cv2.BORDER_WRAP); return g, lambda k: norm(np.stack([math.sin(az) + (k[:, 0] - W / 2) / f * math.cos(az), math.cos(az) - (k[:, 0] - W / 2) / f * math.sin(az), -(k[:, 1] - H * .6) / f], -1))
norm = lambda a: a / np.linalg.norm(a, axis=1, keepdims=True); SI = cv2.SIFT_create(2500, contrastThreshold=.02); CL = cv2.createCLAHE(3, (8, 8))
def feat(g): k, d = SI.detectAndCompute(CL.apply(g), None); return np.array([p.pt for p in k], float).reshape(-1, 2), None if d is None else np.sqrt(d / (d.sum(1, keepdims=True) + 1e-6))
def flat(i):
    m = meta(i); g = grab(i); h, w = g.shape; s = min(1, 1100 / max(h, w)); g = cv2.resize(g, None, fx=s, fy=s, interpolation=3); h, w = g.shape; f, k1, k2 = (list(m['camera_parameters']) + [0, 0])[:3]; R = rot(m); big = max(w, h)
    def rays(k):
        q = (k - [w / 2, h / 2]) / big / f; r0 = np.hypot(*q.T) + 1e-9; r = r0.copy()
        for _ in range(8): r = r0 / (1 + k1 * r * r + k2 * r ** 4)
        zed = np.ones(len(r)) if m['camera_type'] != 'fisheye' else r / np.tan(np.clip(r, 1e-6, 1.5)); return norm(np.c_[q * (r / r0)[:, None], zed]) @ R
    c = rays(np.array([[w / 2, h / 2]], float))[0]; return g, rays, math.atan2(c[0], c[1])
def pair(a, b):
    """a = unknown rays, b = panorama rays (map frame). Finds turn and direction of the way between: b . (T x Rz(t) a) = 0"""
    best = (0, 0, None, None); g = np.random.default_rng(1); n = len(a); up = np.array([0, 0, 1.])
    for t in np.radians(np.arange(-14, 14.1, 1)):
        c, s = math.cos(t), math.sin(t); r = np.c_[a[:, 0] * c + a[:, 1] * s, -a[:, 0] * s + a[:, 1] * c, a[:, 2]]; N = np.cross(r, b); l = np.linalg.norm(N, axis=1); I = g.integers(0, n, (120, 2)); T = np.cross(N[I[:, 0]], N[I[:, 1]]); q = np.linalg.norm(T, axis=1); T = T[q > 1e-7] / q[q > 1e-7, None]; T = T[np.abs(T[:, 2]) < .25]
        if not len(T): continue
        e = np.abs(T @ N.T) / (l + .02); k = (e < .006) & (l > .012); c_ = k.sum(1); j = int(c_.argmax())
        if c_[j] > best[0]: best = (int(c_[j]), t, T[j], k[j], r)
    if best[0] < 9: return None
    k = best[3]; N = np.cross(best[4], b)[k]; T = np.linalg.svd(N / np.linalg.norm(N, axis=1, keepdims=True))[2][2]; ra, rb = best[4][k], b[k]; T = T if T @ best[2] > 0 else -T   # from the panorama towards the unknown camera, sign by points lying in front of both
    M = np.stack([rb, -ra], -1); s = np.array([np.linalg.lstsq(m, T, rcond=None)[0] for m in M]); front = ((s > 0).all(1)).mean(); T = T if front > .5 else -T; return best[0], best[1], T, max(front, 1 - front)
def locate(job):
    i, x, zz, ban = job
    try:
        if ban is None: g, rays, az = flat(i)
        else: az = (int(i) % 12) * math.pi / 6; g, rays = crop(i, az)
        ka, da = feat(g); near = sorted((math.hypot(v[0] - x, v[1] - zz), p) for p, v in POSE.items() if abs(v[0] - x) < 22 and abs(v[1] - zz) < 22 and p != i and os.path.exists(C + p + '.json') and (ban is None or SEQ[p]['seq'] != ban)); pick = []
        for d, p in near:
            if all(math.hypot(POSE[p][0] - POSE[q][0], POSE[p][1] - POSE[q][1]) > 2.5 for q in pick): pick.append(p)
            if len(pick) == 9: break
        if da is None: return i, None, 0
        got = []; ray = rays(ka)
        for p in pick:
            h, br = crop(p, az, 900, 95); kb, db = feat(h)
            if db is None or len(db) < 20: continue
            m = [q for q, r in (o for o in cv2.BFMatcher().knnMatch(da, db, k=2) if len(o) == 2) if q.distance < .8 * r.distance]
            if len(m) < 12: continue
            r = pair(ray[[q.queryIdx for q in m]], br(kb[[q.trainIdx for q in m]]))
            if r and r[0] > max(9, .28 * len(m)) and r[3] > .7: got.append((p, *r))
        best = None
        for a in range(len(got)):   # sight lines crossing
            for b in range(a):
                pa, pb = (np.array([POSE[got[k][0]][0], -POSE[got[k][0]][1]]) for k in (a, b)); ta, tb = (got[k][3][:2] / np.linalg.norm(got[k][3][:2]) for k in (a, b)); den = ta[0] * tb[1] - ta[1] * tb[0]
                if abs(den) < .3: continue
                w = pb - pa; s = (w[0] * tb[1] - w[1] * tb[0]) / den; r = (w[0] * ta[1] - w[1] * ta[0]) / den
                if s < 0 or r < 0 or s > 30 or r > 30: continue
                o = pa + ta * s; ok = []
                for k in got:
                    q = o - [POSE[k[0]][0], -POSE[k[0]][1]]; t = k[3][:2] / np.linalg.norm(k[3][:2]); L = np.hypot(*q)
                    if q @ t > 0 and abs(q[0] * t[1] - q[1] * t[0]) < max(.5, .08 * L): ok.append(k)
                if best is None or len(ok) > len(best[1]): best = (o, ok)
        if best is None: return i, None, len(got)
        ok = best[1]; M = np.zeros((2, 2)); v = np.zeros(2)
        for k in ok: t = k[3][:2] / np.linalg.norm(k[3][:2]); Q = (np.eye(2) - np.outer(t, t)) * k[1]; M += Q; v += Q @ [POSE[k[0]][0], -POSE[k[0]][1]]
        o = np.linalg.solve(M, v); sp = np.sqrt(np.mean([((np.eye(2) - np.outer(t, t)) @ (o - [POSE[k[0]][0], -POSE[k[0]][1]]) @ (o - [POSE[k[0]][0], -POSE[k[0]][1]])) for k in ok for t in [k[3][:2] / np.linalg.norm(k[3][:2])]])); return i, (o[0], -o[1], float(np.median([k[2] for k in ok])), len(ok), float(sp)), len(got)
    except Exception as e: return i, None, repr(e)[:80]
if __name__ == '__main__':
    import multiprocessing as mp, collections
    mode, n, box = sys.argv[1], int(sys.argv[2]), list(map(float, sys.argv[3:7])); g = np.random.default_rng(4); t0 = time.time(); inb = [i for i, v in POSE.items() if box[0] - 22 < v[0] < box[2] + 22 and box[1] - 22 < v[1] < box[3] + 22]; fetch(inb)
    if mode == 'test': L = [i for i in inb if box[0] < POSE[i][0] < box[2] and box[1] < POSE[i][1] < box[3] and os.path.exists(C + i + '.json')]; L = list(g.permutation(L)[:n]); J = [(i, POSE[i][0] + g.normal() * 5, POSE[i][1] + g.normal() * 5, SEQ[i]['seq']) for i in L]
    else: M = [m for m in FL.load(box) if m.get('camera_parameters') and m.get('computed_rotation')]; M = [M[k] for k in (g.permutation(len(M))[:n] if n else range(len(M)))]; fetch([m['id'] for m in M]); J = [(m['id'], m['x'], m['z'], None) for m in M if os.path.exists(C + m['id'] + '.json')]
    print(len(inb), 'panoramas', len(J), 'photos to place, pictures ready', round(time.time() - t0), 's', flush=True)
    with mp.get_context('fork').Pool(10) as p: R = list(p.imap_unordered(locate, J))
    ok = [r for r in R if r[1]]; print('placed', len(ok), 'of', len(R), '; sight lines per photo', dict(collections.Counter(str(r[2]) for r in R).most_common(8)), round(time.time() - t0), 's')
    if mode == 'test':
        e = np.array([(math.hypot(r[1][0] - POSE[r[0]][0], r[1][1] - POSE[r[0]][1]), r[1][3], r[1][4]) for r in ok]).reshape(-1, 3)
        for k in (2, 3, 4): q = e[e[:, 1] >= k, 0]; print(f'{k}+ panoramas agree: {len(q)} photos, true error m (50/75/90 %)', np.percentile(q, [50, 75, 90]).round(2) if len(q) else '', 'within 1 m', round((q < 1).mean() * 100) if len(q) else '', '%')
    else: np.savez_compressed(F.R + 'photos/matched-flat.npz', ids=np.array([r[0] for r in ok]), v=np.array([r[1] for r in ok], float))
