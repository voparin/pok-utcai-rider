"""Straight-on pictures of real walls, made by projecting Mapillary panoramas onto the building outlines.
Usage: python facades.py <building index> <edge index> [max photos]   (needs photos/pool.json and MAPILLARY_TOKEN in .env)"""
import sys, json, os, math, urllib.request, concurrent.futures as cf
import numpy as np, cv2
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
TOKEN = ([l for l in (open(R + '.env').read().splitlines() if os.path.exists(R + '.env') else []) if l.startswith('MAPILLARY_TOKEN=')] or ['='])[0]  # a street worktree has none and works from the photos already here
TOKEN = TOKEN.split('=', 1)[1].strip().strip('"\'')
KX, KZ, LON, LAT = 75108, 111180, 19.0554418, 47.5686801
OUT, META = R + 'photos/ortho/', R + 'photos/orig/'
os.makedirs(OUT, exist_ok=True); os.makedirs(META, exist_ok=True)
MAP = json.load(open(R + 'src/map.json')); POOL = [m for m in json.load(open(R + 'photos/pool.json')) if m['pano']]
POLY = [np.array(b['p']).reshape(-1, 2) for b in MAP['b']]

def get(url, auth=False):
    if not TOKEN: raise OSError('no token here: only photos already downloaded')
    q = urllib.request.Request(url, headers={'Authorization': 'OAuth ' + TOKEN} if auth else {})
    return urllib.request.urlopen(q, timeout=25).read()
def meta(i):
    f = META + i + '.json'
    if not os.path.exists(f):
        d = json.loads(get(f'https://graph.mapillary.com/{i}?fields=id,sfm_cluster,computed_rotation,computed_geometry,thumb_original_url,captured_at,width,creator', True)); open(f, 'w').write(json.dumps(d))
    return json.load(open(f))
ALIGN = json.load(open(R + 'photos/align.json')) if os.path.exists(R + 'photos/align.json') else {}
def pose(M):
    """Camera spot after alignment to the building outlines, the turn, and how well that cloud fitted."""
    lon, lat = M['computed_geometry']['coordinates']; C = np.array([(lon - LON) * KX, (LAT - lat) * KZ]); v = ALIGN.get(str((M.get('sfm_cluster') or {}).get('id')))
    if not v or v[4] < .25 or v[5] < 300: return C, 0., 0.
    t = v[2]; c, q = math.cos(t), math.sin(t); d = C - v[6:8]; return np.array([d[0] * c - d[1] * q, d[0] * q + d[1] * c]) + v[6:8] + v[:2], t, v[4]
def image(i):
    f = META + i + '.jpg'
    if not os.path.exists(f):
        m = meta(i)
        try: b = get(m['thumb_original_url'])
        except Exception:  # the link has run out: ask for a new one, and keep the old record until the new one is here
            if not TOKEN: raise
            d = json.loads(get(f'https://graph.mapillary.com/{i}?fields=id,sfm_cluster,computed_rotation,computed_geometry,thumb_original_url,captured_at,width,creator', True)); b = get(d['thumb_original_url']); open(META + i + '.json', 'w').write(json.dumps(d))
        open(f, 'wb').write(b)
    return cv2.imread(f)
def crosses(a, b, skip, edge):
    """Does the sight line from a to b pass through a building?"""
    for k, p in enumerate(POLY):
        if np.hypot(*(p.mean(0) - a)) > 120: continue
        q = np.roll(p, -1, 0); d = b - a; e = q - p; den = d[0] * e[:, 1] - d[1] * e[:, 0]; den = np.where(np.abs(den) < 1e-9, 1e-9, den); w = p - a
        t = (w[:, 0] * e[:, 1] - w[:, 1] * e[:, 0]) / den; u = (w[:, 0] * d[1] - w[:, 1] * d[0]) / den; h = (t > 0) & (t < .97) & (u >= 0) & (u <= 1)
        if k == skip: h[edge] = False
        if h.any(): return True
    return False
def wall(bi, ei):
    p = POLY[bi]; a, e = p[ei], p[(ei + 1) % len(p)]; L = np.hypot(*(e - a)); u = (e - a) / L; return a, e, L, u, np.array([u[1], -u[0]])   # outward normal
def candidates(bi, ei, H, n=12, near=4, far=28):
    a, e, L, u, nn = wall(bi, ei); o = []
    for m in POOL:
        c = np.array([m['x'], m['z']]); d = (c - a) @ nn; s = (c - a) @ u
        if not (near < d < far) or s < -d * .8 or s > L + d * .8: continue
        t = min(max(s, 0), L)
        if crosses(c, a + u * t + nn * .15, bi, ei): continue
        mon = int(m['date'][5:7]); o.append((abs(d - max(8, H)) * .6 + max(0, -s, s - L) * .8 + (0 if mon in (11, 12, 1, 2, 3, 4) else 3) + (2026 - int(m['date'][:4])) * .8, m, s))
    o.sort(key=lambda q: q[0]); got = []; gap = max(1.2, L / n)
    for q in o:
        if len(got) < n and all(abs(q[2] - g[2]) > gap * .5 or q[1]['date'] != g[1]['date'] for g in got): got.append(q)
    return [g[1] for g in got]
def project(m, bi, ei, H, ppm=32, cam=2.0, off=(0, 0)):
    """Resample one panorama on the wall plane; returns picture and a weight per column."""
    a, e, L, u, nn = wall(bi, ei); M = meta(m['id'])
    if not M.get('computed_rotation'): return None
    img = image(m['id'])
    if img is None: return None
    h, w = img.shape[:2]; C, turn, fit = pose(M); C = C + off
    W, HH = int(L * ppm), int(H * ppm); X, Y = np.meshgrid((np.arange(W) + .5) / ppm, H - (np.arange(HH) + .5) / ppm)
    # seen from outside the outline runs right to left, so mirror to read naturally
    X = L - X; wx, wz = a[0] + u[0] * X, a[1] + u[1] * X; dx, dz = wx - C[0], wz - C[1]; ct, st = math.cos(turn), math.sin(turn); E = np.stack([dx * ct + dz * st, -(-dx * st + dz * ct), Y - cam], -1)
    Rm = cv2.Rodrigues(np.array(M['computed_rotation'], float))[0]; P = E @ Rm.T; r = np.linalg.norm(P, axis=-1)
    uu = (np.arctan2(P[..., 0], P[..., 2]) / (2 * np.pi) + .5) * w; vv = (np.arcsin(P[..., 1] / r) / np.pi + .5) * h
    D = (C - a) @ nn
    return cv2.remap(img, uu.astype(np.float32), vv.astype(np.float32), cv2.INTER_AREA if False else cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP), (D / r) ** 2
if __name__ == '__main__':
    bi, ei = int(sys.argv[1]), int(sys.argv[2]); n = int(sys.argv[3]) if len(sys.argv) > 3 else 6; H = float(sys.argv[4]) if len(sys.argv) > 4 else 12
    c = candidates(bi, ei, H, n); print(len(c), 'photos', [(m['date'], m['x'], m['z'], *np.round(pose(meta(m['id']))[0], 1).tolist(), pose(meta(m['id']))[2]) for m in c], 'wall', round(wall(bi, ei)[2], 1))
    with cf.ThreadPoolExecutor(6) as ex: res = list(ex.map(lambda m: project(m, bi, ei, H), c))
    for k, q in enumerate(res):
        if q: cv2.imwrite(f'{OUT}{bi}_{ei}_{k}.jpg', q[0], [1, 88])
