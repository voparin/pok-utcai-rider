"""What the ground is made of, read off every well placed panorama: road / pavement / lawn or earth, votes per half metre (nearer photos count more). Writes photos/ground.npz: s [3, H, W]."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, place as A
z = np.load(A.R + 'photos/placed.npz'); V = {i: v for i, v in zip(z['ids'], z['v'])}; S = 2; W, H = 1080 * S, 860 * S; s = np.zeros((3, H * W), np.float32); n = 0
d = A.CAM / np.tan(np.radians(-A.EL[:28])); D = np.repeat(d[:, None], 360, 1); near = D < 12; w = 1 / (1 + (D / 5) ** 2)
for q in A.load():
    v = V.get(q[0])
    if v is None or v[3] < 1.1: continue
    m = np.asarray(q[5])[:28]; az = np.radians(np.arange(360) + .5) + v[2]; x = ((v[0] + np.sin(az)[None] * D - A.X0) * S).astype(int); y = ((v[1] - np.cos(az)[None] * D - A.Z0) * S).astype(int); ok = near & (x >= 0) & (y >= 0) & (x < W) & (y < H); n += 1
    for k, c in enumerate((8, 9, 10)): j = ok & (m == c); s[k] += np.bincount(y[j] * W + x[j], w[j], H * W).astype(np.float32)
s = s.reshape(3, H, W); np.savez_compressed(A.R + 'photos/ground.npz', s=s); print(n, 'photos', (s.sum(0) > 1).sum() / 4, 'm2 seen')
