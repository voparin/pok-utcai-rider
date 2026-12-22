"""Second stage: clouds that already sit well on the building outlines become extra landmarks (their walls, trees, poles) for the rest.
A fit counts only if two separate halves of the cloud land on the same spot. Writes photos/align.json."""
import json, os, sys, glob, math, multiprocessing as mp
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, align as A
from scipy.ndimage import distance_transform_edt
from scipy.signal import fftconvolve
R = A.R; N, S = 2240, .5; X0, Z0 = -620, -520; F = None; CL = {}
def raster(p, w=None):
    m = np.zeros((N, N), np.float32); i = ((p[:, 1] - Z0) / S).astype(int); j = ((p[:, 0] - X0) / S).astype(int); ok = (i >= 0) & (j >= 0) & (i < N) & (j < N); np.add.at(m, (i[ok], j[ok]), 1); return m
def load(k):
    try: W, C, d = A.load(f'{R}photos/sfm/{k}.z')
    except Exception: return k, None
    if len(W) < 120 or not len(C): return k, None
    col = np.array([p['color'] for p in d['points'].values()], float); r, gr, b = col.T
    g = np.median(C[:, 2]); near = np.min(np.linalg.norm(W[:, None, :2] - C[None, ::max(1, len(C) // 12), :2], axis=2), 1)
    leaf = (gr > b * 1.12) & (gr > r * .95) | (r + gr + b < 105); sel = (W[:, 2] > g + 1) & (W[:, 2] < g + 28) & (near < 40)
    def thin(q): return q[np.unique(np.round(q / .25).astype(int), axis=0, return_index=True)[1]].astype(np.float32) if len(q) else q.astype(np.float32)
    q = thin(W[sel & ~leaf][:, :2]); t = thin(W[sel & leaf][:, :2])   # walls line up with outlines, leaves only with other leaves
    return k, ((q, C[:, :2].mean(0), t) if len(q) >= 80 else None)
def place(q, c0, v): c, s = math.cos(v[2]), math.sin(v[2]); d = q - c0; return np.column_stack([d[:, 0] * c - d[:, 1] * s + c0[0] + v[0], d[:, 0] * s + d[:, 1] * c + c0[1] + v[1]])
def fit(k, F=None):
    F = F if F is not None else globals()['F']; q, c0 = CL[k][:2]; q = q if len(q) < 3000 else q[np.random.default_rng(1).choice(len(q), 3000, False)]; n = len(q); r = 28; best = None
    j0 = int((c0[0] - X0) / S); i0 = int((c0[1] - Z0) / S)
    for t in np.radians(np.arange(-8, 8.1, 1.6)):   # every shift within 14 m at once, by looking the field up on a grid of offsets
        p = place(q, c0, (0, 0, t)); i = ((p[:, 1] - Z0) / S).astype(int); j = ((p[:, 0] - X0) / S).astype(int); ok = (i > r) & (j > r) & (i < N - r - 1) & (j < N - r - 1)
        if ok.sum() < 80: return k, None
        acc = np.zeros((2 * r + 1, 2 * r + 1), np.float32)
        for a, b in zip(i[ok][::3], j[ok][::3]): acc += F[a - r:a + r + 1, b - r:b + r + 1]
        acc /= max(1, len(i[ok][::3]))
        if best is None or acc.max() > best[0].max(): best = (acc, t)
    acc, t = best; a, b = np.unravel_index(acc.argmax(), acc.shape); yy, xx = np.mgrid[:2 * r + 1, :2 * r + 1]; far = np.hypot(yy - a, xx - b) > 6; base = np.median(acc); lead = float((acc.max() - base) / max(1e-4, acc[far].max() - base))
    v = [(b - r) * S, (a - r) * S, t]
    def sc(v): p = place(q, c0, v); i = np.clip((p[:, 1] - Z0) / S, 0, N - 2); j = np.clip((p[:, 0] - X0) / S, 0, N - 2); a, b = i.astype(int), j.astype(int); return float(F[a, b].mean())
    s = sc(v)
    for st, sr in ((.3, .012), (.12, .004)):
        for _ in range(6):
            o = [(sc([v[0] + x * st, v[1] + z * st, v[2] + w * sr]), [v[0] + x * st, v[1] + z * st, v[2] + w * sr]) for x in (-1, 0, 1) for z in (-1, 0, 1) for w in (-1, 0, 1)]; m = max(o, key=lambda e: e[0])
            if m[0] <= s: break
            s, v = m
    return k, [round(float(v[0]), 2), round(float(v[1]), 2), round(float(v[2]), 4), 0, round(s, 3), n, round(float(c0[0]), 1), round(float(c0[1]), 1), round(lead, 2)]
def trio(k):   # whole cloud and its two halves (4 m chequerboard), walls and leaves each against their own map
    q, c0, t = CL[k]; out = []
    for h in (None, 0, 1):
        def cut(p): return p if h is None else p[(np.floor(p[:, 0] / 4) + np.floor(p[:, 1] / 4)).astype(int) % 2 == h]
        a, b = cut(q), cut(t); CL['_'] = (a, c0) if len(b) < 100 or not LEAF.any() else (np.concatenate([a, b + SHIFT]), c0); out.append(fit('_')[1] if len(CL['_'][0]) >= 60 else None)
    v, a, b = out
    if not (v and a and b): return k, None
    d = math.hypot(a[0] - b[0], a[1] - b[1]); m = max(math.hypot(v[0] - o[0], v[1] - o[1]) for o in (a, b)); return k, v[:8] + [round(d, 2), round(m, 2), round(abs(a[2] - b[2]), 3)]
LEAF = np.zeros(1); SHIFT = np.array([0, 0], np.float32)
if __name__ == '__main__':
    ctx = mp.get_context('fork'); ks = [os.path.basename(f)[:-2] for f in glob.glob(R + 'photos/sfm/*.z')]
    with ctx.Pool(9) as p: CL = {k: v for k, v in p.imap_unordered(load, ks, 16) if v}
    import cv2; full = A.field(); i0, j0 = int((Z0 - A.Z0) / S), int((X0 - A.X0) / S); wall = np.exp(-(full[i0:i0 + N, j0:j0 + N] / .8) ** 2); good = {}; print(len(CL), 'usable clouds', flush=True)
    for step in range(int(sys.argv[1]) if len(sys.argv) > 1 else 8):
        F = wall
        if good:
            m = sum((raster(place(*CL[k][:2], v)) > 0).astype(np.float32) for k, v in good.items()); F = np.maximum(wall, np.clip(cv2.GaussianBlur((np.minimum(m, 4) / 4).astype(np.float32), (0, 0), 1.1) * 1.8, 0, 1))
        todo = [k for k in CL if k not in good]
        with ctx.Pool(9) as p: res = dict(p.imap_unordered(trio, todo, 4))
        new = {k: v for k, v in res.items() if v and v[8] < 1.8 and v[9] < 1.5 and v[10] < .05 and v[4] > .13 and math.hypot(v[0], v[1]) < 13.3}
        good.update(new); print('round', step, 'new', len(new), 'total', len(good), flush=True)
        if len(new) < 5: break
    out = {k: None for k in ks}; out.update({k: [*v[:3], 0, max(.31, v[4]), max(400, v[5]), *v[6:]] for k, v in good.items()}); json.dump(out, open(R + 'photos/align.json', 'w'))
    s = json.load(open(R + 'photos/align-stage1.json')); d = [math.hypot(v[0] - s[k][0], v[1] - s[k][1]) for k, v in good.items() if s.get(k) and s[k][4] > .3 and s[k][5] > 400]; print('versus stage 1:', len(d), 'shared,', sum(x < 1.5 for x in d), 'agree')
