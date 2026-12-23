"""The ground seen from above, put together from the nearest street photos: python tools/topview.py out.jpg x0 z0 x1 z1 [pixels per metre] [camera height]. Flat things and the feet of objects come out in place; everything tall leans away from the camera."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, cv2, crops as C, concurrent.futures as cf
out, x0, z0, x1, z1 = sys.argv[1], *map(float, sys.argv[2:6]); K = float(sys.argv[6]) if len(sys.argv) > 6 else 30; CAM = float(sys.argv[7]) if len(sys.argv) > 7 else C.A.CAM
W, H = int((x1 - x0) * K), int((z1 - z0) * K); X, Z = np.meshgrid(x0 + (np.arange(W) + .5) / K, z0 + (np.arange(H) + .5) / K); I = [i for i in C.V if C.V[i][3] > .9 and x0 - 6 < C.V[i][0] < x1 + 6 and z0 - 6 < C.V[i][1] < z1 + 6]
def one(i):
    try: im = C.F.image(i)
    except Exception: return None
    v = C.V[i]; R = cv2.Rodrigues(np.array(C.F.meta(i)['computed_rotation'], float))[0]; h, w = im.shape[:2]; dx, dz = X - v[0], Z - v[1]; d = np.hypot(dx, dz); y = np.arctan2(dx, -dz) - v[2]; P = np.stack([np.sin(y) * d, np.cos(y) * d, np.full_like(d, -CAM)], -1) @ R.T
    u = (np.arctan2(P[..., 0], P[..., 2]) / 2 / np.pi + .5) * w; t = (np.arctan2(P[..., 1], np.hypot(P[..., 0], P[..., 2])) / np.pi + .5) * h; c = np.where(d < 1.3, 50, np.abs(d - 2.5) + 2 - v[3] * .4); return cv2.remap(im, u.astype(np.float32), t.astype(np.float32), 1, borderMode=cv2.BORDER_WRAP), c.astype(np.float32)
with cf.ThreadPoolExecutor(8) as e: L = [r for r in e.map(one, I[:60]) if r]
c = np.stack([r[1] for r in L]); b = c.argmin(0); o = np.zeros((H, W, 3), np.uint8)
for k, r in enumerate(L): o[b == k] = r[0][b == k]
o[c.min(0) > 11] = 0
for x in range(int(np.ceil(x0 / 5) * 5), int(x1) + 1, 5): u = int((x - x0) * K); cv2.line(o, (u, 0), (u, H), (0, 255, 255), 1); cv2.putText(o, str(x), (u + 3, 14), 0, .5, (0, 255, 255), 1)
for z in range(int(np.ceil(z0 / 5) * 5), int(z1) + 1, 5): u = int((z - z0) * K); cv2.line(o, (0, u), (W, u), (0, 255, 255), 1); cv2.putText(o, str(z), (3, u - 4), 0, .5, (0, 255, 255), 1)
for i in I: cv2.circle(o, (int((C.V[i][0] - x0) * K), int((C.V[i][1] - z0) * K)), 4, (0, 0, 255), -1)
cv2.imwrite(out, o, [1, 88]); print(len(L), 'photos')
