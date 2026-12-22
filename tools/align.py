"""Shifts and turns every Mapillary point cloud so its walls lie on the OpenStreetMap building outlines. Writes photos/align.json
{cluster: [dx, dz, turn, share of wall points on an outline before, after, points]}; positions in the game's metres."""
import json, zlib, os, sys, glob, math, multiprocessing as mp
import numpy as np
from scipy.ndimage import distance_transform_edt, map_coordinates
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
KX, KZ, LON, LAT = 75108, 111180, 19.0554418, 47.5686801; X0, Z0, N, S = -700, -620, 2800, .5
def field():
    import cv2
    m = np.ones((N, N), np.uint8)
    for b in json.load(open(R + 'src/map.json'))['b']:
        if b['a'] < 60: continue
        p = np.array(b['p']).reshape(-1, 2); q = np.round((p - [X0, Z0]) / S * 16).astype(np.int32); cv2.polylines(m, [q], True, 0, 1, cv2.LINE_8, 4)
    return (distance_transform_edt(m) * S).astype(np.float32)
def load(f):
    d = json.loads(zlib.decompress(open(f, 'rb').read()))[0]; r = d['reference_lla']; o = np.array([(r['longitude'] - LON) * KX, (LAT - r['latitude']) * KZ])
    P = np.array([p['coordinates'] for p in d['points'].values()], float).reshape(-1, 3); cams = {}
    for k, s in d['shots'].items():
        rv, t = np.array(s['rotation']), np.array(s['translation']); th = np.linalg.norm(rv); a = rv / th if th else rv; K = np.array([[0, -a[2], a[1]], [a[2], 0, -a[0]], [-a[1], a[0], 0]]); M = np.eye(3) + math.sin(th) * K + (1 - math.cos(th)) * K @ K
        c = -M.T @ t; cams[k] = [c[0] + o[0], -c[1] + o[1], c[2]]
    C = np.array(list(cams.values())).reshape(-1, 3); W = np.stack([P[:, 0] + o[0], -P[:, 1] + o[1], P[:, 2]], -1) if len(P) else P
    return W, C, d
F = None
def fit(f):
    k = os.path.basename(f)[:-2]
    try:
        W, C, _ = load(f)
        if len(W) < 150 or not len(C): return k, None
        g = np.median(C[:, 2]); c0 = C[:, :2].mean(0); near = np.min(np.linalg.norm(W[:, None, :2] - C[None, ::max(1, len(C) // 12), :2], axis=2), 1)
        Q = W[(W[:, 2] > g + 1.5) & (W[:, 2] < g + 28) & (near < 45)][:, :2]   # above parked cars, so mostly walls and trees
        if len(Q) < 100: return k, None
        if len(Q) > 4000: Q = Q[np.random.default_rng(1).choice(len(Q), 4000, False)]
        def score(dx, dz, t):
            c, s = math.cos(t), math.sin(t); q = Q - c0; x = q[:, 0] * c - q[:, 1] * s + c0[0] + dx; z = q[:, 0] * s + q[:, 1] * c + c0[1] + dz
            i = np.clip(((x - X0) / S).astype(int), 0, N - 1); j = np.clip(((z - Z0) / S).astype(int), 0, N - 1); d = F[j, i]; return np.exp(-(d / .7) ** 2).mean() - .0012 * math.hypot(dx, dz)
        s0 = score(0, 0, 0); best = (s0, 0, 0, 0)
        for t in np.radians([-6, -4, -2, 0, 2, 4, 6]):
            for dx in range(-14, 15):
                for dz in range(-14, 15):
                    v = score(dx, dz, t); best = max(best, (v, dx, dz, t))
        for st, sr in ((.5, .015), (.25, .006), (.1, .003)):
            _, a, b, t = best
            for i in range(-3, 4):
                for j in range(-3, 4):
                    for r in range(-2, 3): best = max(best, (score(a + i * st, b + j * st, t + r * sr), a + i * st, b + j * st, t + r * sr))
        v, a, b, t = best; return k, [round(float(a), 2), round(float(b), 2), round(float(t), 4), round(float(s0), 3), round(float(v), 3), len(Q), *map(lambda q: round(float(q), 1), c0)]
    except Exception as e: return k, None
def init():
    global F; F = field()
if __name__ == '__main__':
    fs = glob.glob(R + 'photos/sfm/*.z'); out = R + 'photos/align.json'; old = json.load(open(out)) if os.path.exists(out) else {}; fs = [f for f in fs if os.path.basename(f)[:-2] not in old]
    if len(sys.argv) > 1: fs = fs[:int(sys.argv[1])]
    with mp.get_context('fork').Pool(8, init) as p:
        for k, v in p.imap_unordered(fit, fs, 4): old[k] = v
    json.dump(old, open(out, 'w')); G = [v for v in old.values() if v]; A = np.array([v[:6] for v in G]); print(len(old), 'clouds', len(G), 'fitted; median shift', np.median(np.hypot(A[:, 0], A[:, 1])).round(2), 'score', np.median(A[:, 3]), '->', np.median(A[:, 4]), 'good', int((A[:, 4] > .3).sum()))
