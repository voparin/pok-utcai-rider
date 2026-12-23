"""How far each photo cloud leans: the upright edges in the 360 photos (house corners, window sides, poles) must point to one zenith.
Writes photos/plumb.json {cloud: [gx, gy, photos, spread]}: true height = z + gx * east + gy * north in the frame of that cloud. Usage: python plumb.py x0 z0 x1 z1 [photos per cloud]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, cv2, json, math, collections, facades as F, concurrent.futures as cf
W, FL = 720, 360.; X, Y = np.meshgrid((np.arange(W) - W / 2) / FL, (np.arange(W) - W / 2) / FL); PITCH = math.radians(18)
BAD = collections.Counter()
def zenith(i):
    M = F.meta(i); im = F.image(i); R = cv2.Rodrigues(np.array(M['computed_rotation'], float))[0]; hh, ww = im.shape[:2]; N, L = [], []; c, s = math.cos(PITCH), math.sin(PITCH)
    for az in np.radians(np.arange(0, 360, 60)):
        fw, up = c + Y * s, s - Y * c; D = np.stack([math.sin(az) * fw + X * math.cos(az), math.cos(az) * fw - X * math.sin(az), up], -1); P = D @ R.T
        u = (np.arctan2(P[..., 0], P[..., 2]) / 2 / np.pi + .5) * ww; t = (np.arctan2(P[..., 1], np.hypot(P[..., 0], P[..., 2])) / np.pi + .5) * hh
        g = cv2.cvtColor(cv2.remap(im, u.astype(np.float32), t.astype(np.float32), 1, borderMode=cv2.BORDER_WRAP), cv2.COLOR_BGR2GRAY); q = cv2.createLineSegmentDetector(0).detect(g)[0]
        if q is None: continue
        q = q.reshape(-1, 4); q = q[np.hypot(q[:, 0] - q[:, 2], q[:, 1] - q[:, 3]) > 45]
        ray = lambda x, y: (lambda a, b: np.stack([math.sin(az) * (c + b * s) + a * math.cos(az), math.cos(az) * (c + b * s) - a * math.sin(az), s - b * c], -1))((x - W / 2) / FL, (y - W / 2) / FL)
        n = np.cross(ray(q[:, 0], q[:, 1]), ray(q[:, 2], q[:, 3])); n /= np.linalg.norm(n, axis=1, keepdims=True); k = abs(n[:, 2]) < math.sin(math.radians(5)); N.append(n[k]); L.append(np.hypot(q[:, 0] - q[:, 2], q[:, 1] - q[:, 3])[k])
    N, L = np.concatenate(N), np.concatenate(L); g = np.zeros(2); T = .03
    if len(N) < 25: return None
    for k in range(25):
        T = max(.004, T * .85); e = N[:, :2] @ g + N[:, 2]; w = L / (1 + (e / T) ** 2) ** 2; A = N[:, :2] * w[:, None]; g = np.linalg.solve(A.T @ N[:, :2] + np.eye(2) * 1e-6, -A.T @ N[:, 2])
    return g[0], g[1], float((abs(N[:, :2] @ g + N[:, 2]) < .006).mean()), len(N)
if __name__ == '__main__':
    x0, z0, x1, z1 = map(float, sys.argv[1:5]); per = int(sys.argv[5]) if len(sys.argv) > 5 else 4; O = json.load(open(F.R + 'photos/altitude.json')); by = collections.defaultdict(list)
    for o in O:
        if 'computed_geometry' not in o or not o.get('sfm_cluster'): continue
        a, b = o['computed_geometry']['coordinates']; x, z = (a - F.LON) * F.KX, (F.LAT - b) * F.KZ
        if x0 < x < x1 and z0 < z < z1: by[o['sfm_cluster']['id']].append(o['id'])
    f = F.R + 'photos/plumb.json'; out = json.load(open(f)) if os.path.exists(f) else {}; J = [(c, i) for c, l in by.items() if c not in out for i in l[::max(1, len(l) // per)][:per]]; print(len(by), 'clouds', len(J), 'photos to read')
    def one(j):
        try: return j[0], zenith(j[1])
        except Exception as e: BAD[repr(e)[:80]] += 1; return j[0], None
    G = collections.defaultdict(list); BAD.clear()
    with cf.ThreadPoolExecutor(8) as e: [G[c].append(g) for c, g in e.map(one, J) if g]
    for c, l in G.items(): a = np.array(l); m = np.median(a[:, :2], 0); out[c] = [*m.round(5).tolist(), len(l), round(float(np.abs(a[:, :2] - m).mean()), 5)]
    json.dump(out, open(f, 'w')); a = np.array(list(out.values())); print(dict(BAD)); print(len(out), 'clouds; lean deg', np.degrees(np.percentile(np.hypot(a[:, 0], a[:, 1]), [25, 50, 75, 95])).round(2), 'spread within a cloud deg', np.degrees(np.percentile(a[:, 3], [50, 80])).round(2)); sys.stdout.flush(); os._exit(0)
