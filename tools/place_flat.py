"""Puts ordinary photos where they really stood, the way place.py does it for panoramas: stretches of a walk are moved as a whole until walls, rooflines and roads agree with the map.
python tools/place_flat.py x0 z0 x1 z1 -> photos/placed-flat.npz: ids, v [x, z, turn, score, margin], q [quality, year, half-stretch disagreement in m]. Masks: photos/flat-masks.npz (90 x 360 as in fetch-all.py, 255 = outside the picture)."""
import sys, os, math, time, collections, importlib, multiprocessing as mp; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, cv2, place as A
FA = importlib.import_module('fetch-all'); FL = importlib.import_module('fetch-flat'); K = FA.K
def look(m):
    """Mask by compass direction; None when nothing useful was recognised."""
    c = m.get('camera_parameters'); D = m['detections']
    if not c or not m.get('computed_rotation') or len(D) < 5 or m.get('camera_type') not in ('perspective', 'fisheye'): return None
    w, h = m['width'], m['height']; big = max(w, h); W, H = int(480 * w / big), int(480 * h / big); im = np.zeros((H, W), np.uint8); G = [(v, K.rings(g)) for v, g in D]
    for name, code in FA.KIND:
        for v, r in G:
            if v.startswith(name) and r: cv2.fillPoly(im, [np.round(q * [W, H]).astype(np.int32) for q in r], code)
    R = cv2.Rodrigues(np.array(m['computed_rotation'], float))[0]; p = K.DIR @ R.T; z = p[..., 2]; f, k1, k2 = (list(c) + [0, 0])[:3]; r = np.hypot(p[..., 0], p[..., 1]) + 1e-9
    q = np.arctan2(r, z) if m['camera_type'] == 'fisheye' else r / np.maximum(z, 1e-6); s = f * q * (1 + k1 * q * q + k2 * q ** 4) / r; ok = (z > .15) & (q < 2.2)
    u = (p[..., 0] * s * 480 + W / 2); v = (p[..., 1] * s * 480 + H / 2); ok &= (u >= 0) & (u < W) & (v >= 0) & (v < H); o = np.full((90, 360), 255, np.uint8); o[ok] = im[v[ok].astype(int), u[ok].astype(int)]; return o
P0, S0 = A.points, A.seen_sky
def points(m):
    e = m == 255; c = np.flatnonzero((~e[:29]).sum(0) > 6)   # directions in which this photo shows the ground
    if len(c) < 10: return [np.zeros((0, 2))] * 5
    g = m.copy(); g[e] = 0; g[:, np.setdiff1d(np.arange(360), c)] = 0; ok = np.zeros(360, bool); ok[c] = True; o = P0(g); r = []
    low = np.where((~e[:29]).any(0), (~e[:29]).argmax(0), 29); reach = 1.8 / np.tan(np.radians(np.maximum(.5, -A.EL[np.minimum(low, 28)])))
    for a in o:
        if not len(a): r.append(a); continue
        i = (np.degrees(np.arctan2(a[:, 0], -a[:, 1])) % 360).astype(int) % 360; r.append(a[ok[i]])
    return r
def seen_sky(m): g = m.copy(); g[m == 255] = 0; k, e = S0(g); top = (m == 255)[::-1, ::2].argmin(0); hid = (m == 255)[:, ::2].all(0); k[hid] = 0; return k, e
A.points, A.seen_sky = points, seen_sky
def stretches(G):
    C = collections.defaultdict(list); [C[g[4]].append(g) for g in G]; J = []
    for k, L in C.items():
        rest = L
        while rest:
            p = np.array([(q[1], q[2]) for q in rest]); o = np.hypot(*(p - p[np.argmin(p[:, 0] + p[:, 1] * .3)]).T).argsort(); d = np.hypot(*(p - p[o[0]]).T); n = [i for i in o[:24] if d[i] < 30]; J.append((k, [rest[i] for i in n])); s = set(n); rest = [q for i, q in enumerate(rest) if i not in s]
    return J
def both(j):
    """Place the stretch, then each half of it alone: how far the halves disagree tells how sure the place is."""
    k, L = j; f = A.solve(j); e = float('nan')
    if len(L) >= 6:
        a, b = ({r[0]: r for r in A.solve((k, L[i::2]))} for i in (0, 1)); m = lambda h: np.mean([[r[1] - q[1], r[2] - q[2]] for q in L for r in [h.get(q[0])] if r], 0); e = float(np.hypot(*(m(a) - m(b))))
    return [(*r, e) for r in f]
def tables(G):
    use = np.zeros((A.H // A.S, A.W // A.S), np.uint8); [cv2.circle(use, (int(q[1] - A.X0), int(q[2] - A.Z0)), 13, 1, -1) for q in G]; c = [(x, z) for z, x in np.argwhere(use)]; ch = [c[i:i + 300] for i in range(0, len(c), 300)]
    with mp.get_context('fork').Pool(8) as p: A.TAB = np.concatenate([np.array(r) for r in p.imap(A.sky_cells, ch)] + [np.zeros((1, A.NA), np.uint8)])
    A.TAB_I = np.full(use.shape, len(c)); A.TAB_I[use > 0] = np.arange(len(c))
if __name__ == '__main__':
    t0 = time.time(); box = list(map(float, sys.argv[1:5])); L = list(FL.load(box)); why = collections.Counter()
    with mp.get_context('fork').Pool(8) as p: Q = p.map(look, L, 8)
    G = []; info = {}
    for m, o in zip(L, Q):
        if o is None: why['nothing recognised or no camera data'] += 1; continue
        G.append((m['id'], m['x'], m['z'], m.get('computed_altitude'), str((m.get('sfm_cluster') or {}).get('id') or 'x' + m['id']), o)); info[m['id']] = (m.get('quality_score') or 0, 1970 + m['captured_at'] / 3.15576e10)
    J = stretches(G); print(len(L), 'photos', dict(why), len(G), 'usable', len(J), 'stretches', round(time.time() - t0), 's', flush=True); tables(G)
    with mp.get_context('fork').Pool(8) as p: o = [r for l in p.imap_unordered(both, J) for r in l]
    np.savez_compressed(A.R + 'photos/placed-flat.npz', ids=np.array([r[0] for r in o]), v=np.array([r[1:6] for r in o], float), q=np.array([[*info[r[0]], r[6]] for r in o])); np.savez_compressed(A.R + 'photos/flat-masks.npz', ids=np.array([g[0] for g in G]), m=np.array([g[5] for g in G])); print(len(o), 'placed', round(time.time() - t0), 's')
