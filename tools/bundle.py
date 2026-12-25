"""Bundle adjustment of the panoramas (docs/terv-adatok.md, phase 1). place.py moves each stretch of a walk as one rigid piece until its walls agree with the map; the walls
leave 1-4 m. Lamp posts, poles and bollards are seen from many stretches at once: the place of every post and the move of every stretch are fitted together, so that the
feet of a post, seen from all sides, meet in one point. The wall fit stays as the prior (each stretch may move only as far as the walls allow).
Exam photos (one in ten by id, as fetch-flat.py exam()) never take part in the fit: they only measure it, by how far their own sightings of the fitted posts land.
python tools/bundle.py            -> prints the exam numbers; writes photos/placed-ba.npz (same layout as placed.npz) only with   WRITE=1"""
import sys, os, glob, zlib, pickle, json, math, hashlib; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, place as A
from scipy.optimize import least_squares
from scipy.sparse import lil_matrix
RW = float(os.environ.get('RANGE', 1))   # how little the distance from the foot's angle counts against the bearing (camera height and slope make it the weak part)
exam = lambda i: int(hashlib.md5(str(i).encode()).hexdigest(), 16) % 10 == 0
z = np.load(A.R + 'photos/placed.npz'); ids, V = z['ids'], z['v']; row = {i: k for k, i in enumerate(ids)}
# stretches: place.py gives every photo of one stretch the same turn, score and margin
key = {}; st = np.array([key.setdefault((round(v[2], 7), round(v[3], 7), round(v[4], 7)), len(key)) for v in V]); NS = len(key)
O = []   # sightings: photo row, bearing in the photo's own frame (rad), distance from the foot's angle below the horizon
for f in glob.glob(A.R + 'photos/poles/*.pkl'):
    for q in pickle.loads(zlib.decompress(open(f, 'rb').read())):
        k = row.get(q[0])
        if k is None or V[k][3] < .6: continue
        for name, az, wd, lo, hi in q[6]:
            if lo > -4.5 or 'street-light' in name or 'traffic-sign' == name[8:20] or 'curb' in name or 'pole' not in name or wd > 24: continue
            d = A.CAM / math.tan(math.radians(-lo))
            if 1.5 < d < 16: O.append((k, math.radians(az), d))
O = np.array(O); pk = O[:, 0].astype(int); s_of = st[pk]; ex = np.array([exam(ids[k]) for k in pk])
P = json.load(open(A.R + 'tools/posts.json')); L0 = np.array([q[:2] for q in P['lamps'] + P['poles'] + P['bollards']], float)
def feet(dx, dz, dt):  # where each sighting's foot lands with the stretch moves dx, dz (m) and dt (rad), turning about the stretch's own centre
    x, zz, t = V[pk, 0], V[pk, 1], V[pk, 2]; c = C[s_of]; u, w = x - c[:, 0], zz - c[:, 1]; ct, sn = np.cos(dt[s_of]), np.sin(dt[s_of])
    X = c[:, 0] + u * ct - w * sn + dx[s_of]; Z = c[:, 1] + u * sn + w * ct + dz[s_of]; a = O[:, 1] + t + dt[s_of]
    return X + np.sin(a) * O[:, 2], Z - np.cos(a) * O[:, 2], X, Z, a
C = np.zeros((NS, 2)); np.add.at(C, st, V[:, :2]); C /= np.bincount(st, minlength=NS)[:, None]
zero = np.zeros(NS); fx, fz, *_ = feet(zero, zero, zero)
# each sighting to the nearest known post, if it lands near enough for its distance (the same tolerance as posts.py)
from scipy.spatial import cKDTree
dd, li = cKDTree(L0).query(np.c_[fx, fz]); ok = dd < .8 + .12 * O[:, 2]
print(len(ids), 'photos', NS, 'stretches', len(O), 'post sightings', ok.sum(), 'near a known post', len(L0), 'posts')
# wall feet: where the photos see a house wall meet the ground, against the house outlines of the map (the same clue place.py fitted to); a dozen per photo, only those
# that already lie within 3 m of a wall (a hedge or a car in front of the wall is not a wall foot)
import cv2
lines = np.ones((A.H, A.W), np.uint8); [cv2.polylines(lines, [A.px(q['p'])], True, 0, 1) for q in A.M['b']]; DW = (cv2.distanceTransform(lines, cv2.DIST_L2, 5) / A.S).astype(np.float32)
def wd(x, z):   # distance to the nearest map wall, bilinear
    j = (x - A.X0) * A.S; i = (z - A.Z0) * A.S; j0 = np.clip(np.floor(j).astype(int), 0, A.W - 2); i0 = np.clip(np.floor(i).astype(int), 0, A.H - 2); fj = np.clip(j - j0, 0, 1); fi = np.clip(i - i0, 0, 1)
    return DW[i0, j0] * (1 - fi) * (1 - fj) + DW[i0, j0 + 1] * (1 - fi) * fj + DW[i0 + 1, j0] * fi * (1 - fj) + DW[i0 + 1, j0 + 1] * fi * fj
WP = []; g = np.random.default_rng(1)
for f in glob.glob(A.R + 'photos/all/*.pkl'):
    for q in pickle.loads(zlib.decompress(open(f, 'rb').read())):
        k = row.get(q[0])
        if k is None or V[k][3] < .6: continue
        o = A.points(q[5])[0]
        if len(o) < 8: continue
        o = o[g.permutation(len(o))[:12]]; t = V[k][2]; x = V[k][0] + o[:, 0] * np.cos(t) - o[:, 1] * np.sin(t); z = V[k][1] + o[:, 0] * np.sin(t) + o[:, 1] * np.cos(t)
        for a, b in zip(x, z): WP.append((st[k], a, b, exam(q[0])))
WP = np.array(WP); WS = WP[:, 0].astype(int); WX = WP[:, 1:3]; WE = WP[:, 3] > 0; WIN = wd(WX[:, 0], WX[:, 1]) < 3
print(len(WP), 'wall feet,', int(WIN.sum()), 'within 3 m of a map wall')
def wall_at(dx, dz, dt, m):
    c = C[WS[m]]; u, w = WX[m, 0] - c[:, 0], WX[m, 1] - c[:, 1]; t = dt[WS[m]]; return wd(c[:, 0] + u * np.cos(t) - w * np.sin(t) + dx[WS[m]], c[:, 1] + u * np.sin(t) + w * np.cos(t) + dz[WS[m]])
WALL = float(os.environ.get('WALL', 1))
def fit(use):
    lm = L0.copy(); m = use & ok; idx = np.flatnonzero(m); wm = np.flatnonzero(WIN & ~WE) if WALL else np.zeros(0, int); seen = np.unique(np.r_[s_of[idx], WS[wm]]); smap = -np.ones(NS, int); smap[seen] = np.arange(len(seen)); posts = np.unique(li[idx]); pmap = -np.ones(len(L0), int); pmap[posts] = np.arange(len(posts))
    ns, npo, n, nw = len(seen), len(posts), len(idx), len(wm); SIGP, SIGT = 2.0, math.radians(1.5); wmask = np.zeros(len(WP), bool); wmask[wm] = True
    def unpack(p):
        dx = np.zeros(NS); dz = np.zeros(NS); dt = np.zeros(NS); dx[seen] = p[:ns]; dz[seen] = p[ns:2 * ns]; dt[seen] = p[2 * ns:3 * ns]; q = lm.copy(); q[posts] = p[3 * ns:].reshape(-1, 2); return dx, dz, dt, q
    def res(p):
        dx, dz, dt, q = unpack(p); X, Z, cx, cz, a = feet(dx, dz, dt); X, Z, cx, cz, a, d = X[idx], Z[idx], cx[idx], cz[idx], a[idx], O[idx, 2]; t = q[li[idx]]
        ex_, ez = t[:, 0] - cx, t[:, 1] - cz; along = ex_ * np.sin(a) - ez * np.cos(a); side = ex_ * np.cos(a) + ez * np.sin(a)   # the post seen from the camera: along the ray and across it
        return np.r_[side / (.25 + .015 * d), (along - d) / (.3 + .12 * d) / RW, WALL * wall_at(dx, dz, dt, wmask) / .6, p[:2 * ns] / SIGP, p[2 * ns:3 * ns] / SIGT]
    J = lil_matrix((2 * n + nw + 3 * ns, 3 * ns + 2 * npo), dtype=int); r = np.arange(n); sj = smap[s_of[idx]]; pj = pmap[li[idx]]
    for o in (0, n):
        J[r + o, sj] = 1; J[r + o, sj + ns] = 1; J[r + o, sj + 2 * ns] = 1; J[r + o, 3 * ns + 2 * pj] = 1; J[r + o, 3 * ns + 2 * pj + 1] = 1
    rw = 2 * n + np.arange(nw); wj = smap[WS[wm]]; J[rw, wj] = 1; J[rw, wj + ns] = 1; J[rw, wj + 2 * ns] = 1
    J[2 * n + nw + np.arange(3 * ns), np.arange(3 * ns)] = 1
    p0 = np.r_[np.zeros(3 * ns), L0[posts].ravel()]; R = least_squares(res, p0, jac_sparsity=J.tocsr(), loss='soft_l1', f_scale=2, x_scale='jac', max_nfev=60, verbose=0)
    return unpack(R.x)
def wscore(dx, dz, dt):   # exam photos' wall feet: median distance to the map wall
    m = WIN & WE; return float(np.median(wall_at(dx, dz, dt, m))), float(np.percentile(wall_at(dx, dz, dt, m), 80))
def score(dx, dz, dt, q, m):   # how far each sighting's foot lands from its post, and across the ray only (the bearing is the sharp part of a sighting)
    X, Z, cx, cz, a = feet(dx, dz, dt); m = m & ok; t = q[li[m]]; e = np.hypot(X[m] - t[:, 0], Z[m] - t[:, 1]); side = np.abs((t[:, 0] - cx[m]) * np.cos(a[m]) + (t[:, 1] - cz[m]) * np.sin(a[m])); return e, side
b = score(zero, zero, zero, L0, ex); dx, dz, dt, q = fit(~ex); e = score(dx, dz, dt, q, ex)
for r in range(int(os.environ.get('ROUNDS', 2))):   # sightings that land near a post only once the stretches have moved join in, and the fit runs again
    fx, fz, *_ = feet(dx, dz, dt); dd, li2 = cKDTree(q).query(np.c_[fx, fz]); ok2 = dd < .8 + .12 * O[:, 2]; print('round', r + 1, 'sightings near a post', ok2.sum())
    L0, li, ok = q, li2, ok2; dx, dz, dt, q = fit(~ex); e = score(dx, dz, dt, q, ex)
moved = np.hypot(dx, dz); print('exam wall feet to map wall, median / 80 pct: %.3f / %.3f before' % wscore(zero, zero, zero), '%.3f / %.3f after' % wscore(dx, dz, dt)); print('exam sightings', len(b[0]), '| foot to post, median / 80 %:', f'{np.median(b[0]):.2f} / {np.percentile(b[0], 80):.2f} m before', f'{np.median(e[0]):.2f} / {np.percentile(e[0], 80):.2f} m after',
      '| across the ray:', f'{np.median(b[1]):.2f} / {np.percentile(b[1], 80):.2f} before', f'{np.median(e[1]):.2f} / {np.percentile(e[1], 80):.2f} after')
print('stretch moves: median', round(float(np.median(moved[moved > 0])), 2), 'm, over 1 m', int((moved > 1).sum()), 'over 2 m', int((moved > 2).sum()), 'turn median', round(float(np.degrees(np.median(np.abs(dt[dt != 0])))), 2), 'deg', '| posts moved median', round(float(np.median(np.hypot(*(q - L0).T)[np.hypot(*(q - L0).T) > 0])), 2), 'm')
if os.environ.get('WRITE'):
    dx, dz, dt, q = fit(np.ones(len(O), bool)); c = C[st]; u, w = V[:, 0] - c[:, 0], V[:, 1] - c[:, 1]; W2 = V.copy(); W2[:, 0] = c[:, 0] + u * np.cos(dt[st]) - w * np.sin(dt[st]) + dx[st]; W2[:, 1] = c[:, 1] + u * np.sin(dt[st]) + w * np.cos(dt[st]) + dz[st]; W2[:, 2] = V[:, 2] + dt[st]
    np.savez_compressed(A.R + 'photos/placed-ba.npz', ids=ids, v=W2); print('wrote photos/placed-ba.npz')
