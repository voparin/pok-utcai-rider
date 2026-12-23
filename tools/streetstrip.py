"""The ground along a street, straightened: python tools/streetstrip.py out.jpg "street name" s0 s1. s runs in metres from the first mapped point, v across it (down = right side). Yellow: every 5 m of s and 2 m of v; red: the mapped centre. Edges read off here go to src/things.json (kerb)."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import json, numpy as np, cv2, plumb, crops as C, concurrent.futures as cf
out, name, s0, s1 = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]); K, HW, CAM = 20, 13, C.A.CAM
r = next(r for r in json.load(open(C.A.R + 'src/map.json'))['roads'] if r.get('n') == name); P = np.array(r['p'], float).reshape(-1, 2); L = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]
s = np.arange(s0, s1, 1 / K); v = np.arange(-HW, HW, 1 / K); g = lambda a: np.convolve(np.pad(a, 100, 'edge'), np.ones(201) / 201, 'valid'); cx, cz = np.interp(s, L, P[:, 0]), np.interp(s, L, P[:, 1]); tx, tz = g(np.gradient(cx)), g(np.gradient(cz)); n = np.hypot(tx, tz); tx, tz = tx / n, tz / n
X, Z = cx[None] - tz[None] * v[:, None], cz[None] + tx[None] * v[:, None]; H, W = X.shape; I = [i for i, q in C.V.items() if q[3] > .93 and np.hypot(cx - q[0], cz - q[1]).min() < 7]
def one(i):
    try: im = C.F.image(i); g = plumb.zenith(i)
    except Exception: return None
    if not g or g[2] < .35 or g[3] < 40: return None   # a photo that cannot be set plumb would shift the ground by metres
    up = np.array([g[0], g[1], 1.]); up /= np.linalg.norm(up); fw = np.array([0, 1., 0]) - up * up[1]; fw /= np.linalg.norm(fw); rt = np.cross(fw, up)
    v = C.V[i]; R = cv2.Rodrigues(np.array(C.F.meta(i)['computed_rotation'], float))[0]; h, w = im.shape[:2]; dx, dz = X - v[0], Z - v[1]; d = np.hypot(dx, dz); y = np.arctan2(dx, -dz) - v[2]; P = ((np.sin(y) * d)[..., None] * rt + (np.cos(y) * d)[..., None] * fw - CAM * up) @ R.T
    u = (np.arctan2(P[..., 0], P[..., 2]) / 2 / np.pi + .5) * w; t = (np.arctan2(P[..., 1], np.hypot(P[..., 0], P[..., 2])) / np.pi + .5) * h; c = np.where(d < 1.3, 50, np.abs(d - 2.5) + 2 - v[3] * .4); return cv2.remap(im, u.astype(np.float32), t.astype(np.float32), 1, borderMode=cv2.BORDER_WRAP), c.astype(np.float32)
with cf.ThreadPoolExecutor(8) as e: Q = [r for r in e.map(one, I[:90]) if r]
c = np.stack([r[1] for r in Q]); b = c.argmin(0); o = np.zeros((H, W, 3), np.uint8)
for k, r in enumerate(Q): o[b == k] = r[0][b == k]
o[c.min(0) > 11] = 0
for a in range(int(np.ceil(s0 / 5) * 5), int(s1), 5): u = int((a - s0) * K); cv2.line(o, (u, 0), (u, H), (0, 255, 255), 1); cv2.putText(o, f"{a} ({np.interp(a, L, P[:, 0]):.0f})", (u + 3, 12), 0, .4, (0, 255, 255), 1)
for a in range(-12, 13, 2): u = int((a + HW) * K); cv2.line(o, (0, u), (W, u), (0, 0, 255) if a == 0 else (0, 255, 255), 1); cv2.putText(o, str(a), (3, u - 3), 0, .4, (0, 255, 255), 1)
cv2.imwrite(out, o, [1, 88]); print(len(Q), 'photos')
