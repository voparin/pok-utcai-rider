"""Tree trunks in the aligned point clouds (docs/terv-adatok.md, phase 4): a trunk is a thin column of points from knee height up into the crown, with open air around it at the
same heights. Every cloud votes once per half-metre cell, so one long walk does not outvote the rest. Winter clouds see the trunks through the bare crowns.
Writes photos/trunks.npz: col (clouds with points in at least two of the three bands 0.4-1.4, 1.4-2.4, 2.4-3.6 m), ring (clouds with points 1-1.8 m around, same heights),
seen (clouds with any point within 12 m of the cell at those heights)."""
import json, os, sys, math, multiprocessing as mp
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, align as A
from scipy import ndimage as nd
R = A.R; X0, Z0, S = -560, -470, 2; W, H = 1080 * S, 860 * S
def one(a):
    k, v = a
    try: W_, C, d = A.load(f'{R}photos/sfm/{k}.z')
    except Exception: return None
    g = np.median(C[:, 2]) - 1.9; c0 = np.array(v[6:8]); t = v[2]; c, s = math.cos(t), math.sin(t); q = W_[:, :2] - c0
    x = q[:, 0] * c - q[:, 1] * s + c0[0] + v[0]; z = q[:, 0] * s + q[:, 1] * c + c0[1] + v[1]; h = W_[:, 2] - g
    near = np.min(np.linalg.norm(W_[:, None, :2] - C[None, ::max(1, len(C) // 16), :2], axis=2), 1); ok = (near < 25) & (h > .4) & (h < 3.6)
    i, j, b = ((z[ok] - Z0) * S).astype(int), ((x[ok] - X0) * S).astype(int), np.digitize(h[ok], [1.4, 2.4]); m = (i >= 0) & (j >= 0) & (i < H) & (j < W)
    occ = np.zeros((3, H, W), bool); occ[b[m], i[m], j[m]] = True
    bands = occ.sum(0); col = bands >= 2
    disk = np.zeros((9, 9), bool); yy, xx = np.mgrid[-4:5, -4:5]; rr = np.hypot(yy, xx) / S; disk[(rr >= 1) & (rr <= 1.8)] = True
    ring = nd.binary_dilation(occ.any(0), disk)   # a cell is crowded when something stands 1-1.8 m away at trunk height
    cx = (C[:, 0] - c0[0]) * c - (C[:, 1] - c0[1]) * s + c0[0] + v[0]; cz = (C[:, 0] - c0[0]) * s + (C[:, 1] - c0[1]) * c + c0[1] + v[1]
    seen = np.zeros((H, W), bool); ci, cj = ((cz - Z0) * S).astype(int), ((cx - X0) * S).astype(int); mm = (ci >= 0) & (cj >= 0) & (ci < H) & (cj < W); seen[ci[mm], cj[mm]] = True; seen = nd.distance_transform_edt(~seen) < 12 * S
    return np.flatnonzero(col), np.flatnonzero(col & ring), np.flatnonzero(seen)
if __name__ == '__main__':
    AL = [(k, v) for k, v in json.load(open(R + 'photos/align.json')).items() if v and math.hypot(v[0], v[1]) < 15]
    col, ring, seen = (np.zeros(H * W, np.float32) for _ in range(3))
    with mp.get_context('fork').Pool(8) as p:
        for r in p.imap_unordered(one, AL, 4):
            if r is None: continue
            np.add.at(col, r[0], 1); np.add.at(ring, r[1], 1); np.add.at(seen, r[2], 1)
    np.savez_compressed(R + 'photos/trunks.npz', col=col.reshape(H, W), ring=ring.reshape(H, W), seen=seen.reshape(H, W)); print(len(AL), 'clouds; cells with a column in 2+ clouds', int((col >= 2).sum()))
