"""Merges the aligned point clouds into one height map of everything green and picks out single trees.
Writes photos/green.npz (maps) and photos/trees.json [[x, z, height, crown radius, votes, r, g, b] ...]"""
import json, os, sys, glob, math, multiprocessing as mp
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, align as A
from scipy import ndimage as nd
R = A.R; X0, Z0, W, H = -560, -470, 1080, 860   # one-metre cells
def one(a):
    k, v = a
    W_, C, d = A.load(f'{R}photos/sfm/{k}.z'); col = np.array([p['color'] for p in d['points'].values()], float)
    g = np.median(C[:, 2]) - 1.9; c0 = np.array(v[6:8]); t = v[2]; c, s = math.cos(t), math.sin(t)
    near = np.min(np.linalg.norm(W_[:, None, :2] - C[None, ::max(1, len(C) // 16), :2], axis=2), 1); q = W_[:, :2] - c0
    x = q[:, 0] * c - q[:, 1] * s + c0[0] + v[0]; z = q[:, 0] * s + q[:, 1] * c + c0[1] + v[1]; h = W_[:, 2] - g; ok = (near < 30) & (h > .2) & (h < 32)
    return np.column_stack([x, z, h, col])[ok].astype(np.float32)
if __name__ == '__main__':
    AL = [(k, v) for k, v in json.load(open(R + 'photos/align.json')).items() if v and math.hypot(v[0], v[1]) < 15]
    with mp.get_context('fork').Pool(8) as p: L = p.map(one, AL, 8)
    Q = np.concatenate(L); src = np.concatenate([np.full(len(l), i, np.int32) for i, l in enumerate(L)]); print(len(AL), 'clouds', len(Q), 'points')
    D = A.field(); bd = D[np.clip(((Q[:, 1] - A.Z0) / A.S).astype(int), 0, A.N - 1), np.clip(((Q[:, 0] - A.X0) / A.S).astype(int), 0, A.N - 1)]
    r, g, b = Q[:, 3], Q[:, 4], Q[:, 5]; green = (g > b * 1.12) & (g > r * .93) | (r + g + b < 130) & (g >= b)
    m = (bd > 1.6) & green & (Q[:, 2] > 1.2); i, j = (Q[:, 1] - Z0).astype(int), (Q[:, 0] - X0).astype(int); m &= (i >= 0) & (j >= 0) & (i < H) & (j < W)
    # a cell counts once per cloud, so one long walk does not outvote the rest
    key = np.unique(np.stack([src[m], i[m], j[m]], 1), axis=0); votes = np.zeros((H, W), np.float32); np.add.at(votes, (key[:, 1], key[:, 2]), 1)
    top = np.zeros((H, W), np.float32); o = np.lexsort((Q[m][:, 2], i[m] * W + j[m])); ci = (i[m] * W + j[m])[o]; hh = Q[m][:, 2][o]; st = np.flatnonzero(np.r_[True, ci[1:] != ci[:-1]]); en = np.r_[st[1:], len(ci)]; top.flat[ci[st]] = hh[np.minimum(en - 1, st + ((en - st) * .92).astype(int))]
    colr = np.stack([np.bincount(i[m] * W + j[m], Q[m][:, 3 + c], H * W).reshape(H, W) for c in range(3)], -1); cnt = np.bincount(i[m] * W + j[m], minlength=H * W).reshape(H, W); seen = np.zeros((H, W), np.float32); mm = (i >= 0) & (j >= 0) & (i < H) & (j < W); np.add.at(seen, (i[mm], j[mm]), 1)
    np.savez_compressed(R + 'photos/green.npz', votes=votes, top=top, cnt=cnt, seen=seen); s = nd.gaussian_filter(np.where(votes >= 2, np.minimum(top, 25), 0), 1.6) * (nd.gaussian_filter(np.minimum(votes, 8), 1.2) > .8)
    mx = (s == nd.maximum_filter(s, 7)) & (s > 1.6); T = []
    for y, x in zip(*np.nonzero(mx)):
        h = float(np.percentile(top[max(0, y - 2):y + 3, max(0, x - 2):x + 3], 90)); rad = 1.
        for q in np.arange(1.5, 7.6, .5):
            a = np.linspace(0, 2 * np.pi, 16, False); v = s[np.clip((y + np.sin(a) * q).astype(int), 0, H - 1), np.clip((x + np.cos(a) * q).astype(int), 0, W - 1)]
            if v.mean() < s[y, x] * .45: break
            rad = q
        sl = (slice(max(0, y - 2), y + 3), slice(max(0, x - 2), x + 3)); cc = colr[sl].sum((0, 1)) / max(1, cnt[sl].sum()); T.append([round(float(x + X0 + .5), 1), round(float(y + Z0 + .5), 1), round(h, 1), round(float(rad), 1), int(votes[y, x]), *cc.round().astype(int).tolist()])
    json.dump(T, open(R + 'photos/trees.json', 'w')); a = np.array(T); print(len(T), 'trees; height quartiles', np.percentile(a[:, 2], [10, 25, 50, 75, 90]), 'over 4 m', int((a[:, 2] > 4).sum()))
    import cv2
    im = np.zeros((H, W, 3), np.uint8); im[..., 1] = np.clip(s * 14, 0, 255); im = cv2.resize(im, None, fx=1.7, fy=1.7, interpolation=cv2.INTER_LINEAR)
    for p in A.json.load(open(R + 'src/map.json'))['b']: cv2.polylines(im, [((np.array(p['p']).reshape(-1, 2) - [X0, Z0]) * 1.7).astype(np.int32)], True, (90, 90, 230), 1)
    for t in T: cv2.circle(im, (int((t[0] - X0) * 1.7), int((t[1] - Z0) * 1.7)), 2, (255, 255, 255), -1)
    cv2.imwrite(R + 'photos/green.png', im)
