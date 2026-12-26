"""The photos of the Romai part (photos/part, written by tools/fetch-part.mjs): perspective views out of the panoramas, ground seen from above,
detections as polygons in world directions.
  python tools/partview.py at out.jpg x,z,tx,tz[,fov[,height]] ...   from the panorama nearest to (x,z), towards (tx,tz); two per row
  python tools/partview.py top out.jpg x0 z0 x1 z1 [px per m] [camera height]   flat things come out to scale
  python tools/partview.py pano out.jpg id ...                       whole panoramas with compass marks"""
import sys, os, json, math, base64
import numpy as np, cv2
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); P = ROOT + os.environ.get('PARTDIR', '/photos/part/')   # PARTDIR=/photos/cross/ for the streets between Nanasi ut and the bank (tools/fetch-cross.mjs)
L = {m['id']: m for m in json.load(open(P + 'list.json'))}
DET = {}
if os.path.exists(P + 'detections.jsonl'):
    for l in open(P + 'detections.jsonl'):
        try: d = json.loads(l)
        except Exception: continue
        DET[d['id']] = d
HAVE = [i for i in L if os.path.exists(P + 'pano/' + i + '.jpg')]
CAM = 1.8
_im = {}
def image(i):
    if i not in _im:
        if len(_im) > 60: _im.clear()
        _im[i] = cv2.imread(P + 'pano/' + i + '.jpg')
    return _im[i]
def rot(i):
    d = DET.get(i)
    if d and d.get('computed_rotation'): return cv2.Rodrigues(np.array(d['computed_rotation'], float))[0]
    a = math.radians(L[i]['a'])   # no solved rotation: level, turned by the compass
    return np.array([[math.cos(a), -math.sin(a), 0], [0, 0, -1], [math.sin(a), math.cos(a), 0]], float)
def uv(i, D, w, h):
    """Pixel of world directions D (..., 3) = east, north, up."""
    p = D @ rot(i).T
    return (np.arctan2(p[..., 0], p[..., 2]) / 2 / np.pi + .5) * w, (np.arctan2(p[..., 1], np.hypot(p[..., 0], p[..., 2])) / np.pi + .5) * h
def dirs(i, u, t):
    """World directions of pixels given as fractions of the width and height."""
    lon, lat = (np.asarray(u) - .5) * 2 * np.pi, (np.asarray(t) - .5) * np.pi
    p = np.stack([np.cos(lat) * np.sin(lon), np.sin(lat), np.cos(lat) * np.cos(lon)], -1)
    return p @ rot(i)
def view(i, az, pitch=0, fov=70, W=800, H=450):
    """Level perspective view: az compass degrees, pitch degrees up."""
    im = image(i); h, w = im.shape[:2]; f = W / 2 / math.tan(math.radians(fov / 2)); a, p = math.radians(az), math.radians(pitch)
    X, Y = np.meshgrid((np.arange(W) - W / 2 + .5) / f, (np.arange(H) - H / 2 + .5) / f)
    fw, up = math.cos(p) + Y * math.sin(p), math.sin(p) - Y * math.cos(p)
    D = np.stack([math.sin(a) * fw + X * math.cos(a), math.cos(a) * fw - X * math.sin(a), up], -1)
    u, v = uv(i, D, w, h)
    return cv2.remap(im, u.astype(np.float32), v.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)
def nearest(x, z, k=1, lo=0, hi=60, have=HAVE):
    o = sorted((math.hypot(L[i]['x'] - x, L[i]['z'] - z), i) for i in have)
    return [i for d, i in o if lo <= d < hi][:k]
def text(o, s, y=18):
    cv2.putText(o, s, (6, y), 0, .5, (0, 0, 0), 3, cv2.LINE_AA); cv2.putText(o, s, (6, y), 0, .5, (0, 255, 255), 1, cv2.LINE_AA)
def sheet(out, tiles, cols=2, q=80):
    while len(tiles) % cols: tiles.append(tiles[0] * 0)
    cv2.imwrite(out, np.vstack([np.hstack(tiles[k:k + cols]) for k in range(0, len(tiles), cols)]), [1, q])
def at(out, specs, cols=2):
    T = []
    for s in specs:
        v = [float(q) for q in s.split(',')]; x, z, tx, tz = v[:4]; fov = v[4] if len(v) > 4 else 70; hh = v[5] if len(v) > 5 else None
        i = nearest(x, z, hi=1e9)[0]; m = L[i]; az = math.degrees(math.atan2(tx - m['x'], m['z'] - tz))
        pitch = 6 if hh is None else math.degrees(math.atan2(hh - CAM, max(1, math.hypot(tx - m['x'], tz - m['z']))))
        o = view(i, az, pitch, fov, 800, 450); text(o, f"{m['x']:.0f},{m['z']:.0f} -> {tx:.0f},{tz:.0f} az {az % 360:.0f} {m['date']} {i[:6]}"); T.append(o)
    sheet(out, T, cols)
def top(out, x0, z0, x1, z1, K=20, cam=CAM):
    W, H = int((x1 - x0) * K), int((z1 - z0) * K); X, Z = np.meshgrid(x0 + (np.arange(W) + .5) / K, z0 + (np.arange(H) + .5) / K)
    ids = sorted((i for i in HAVE if x0 - 8 < L[i]['x'] < x1 + 8 and z0 - 8 < L[i]['z'] < z1 + 8), key=lambda i: L[i]['date'], reverse=True)[:80]
    best = np.full((H, W), 1e9); o = np.zeros((H, W, 3), np.uint8)
    for i in ids:
        m = L[i]; dx, dz = X - m['x'], Z - m['z']; d = np.hypot(dx, dz); sel = (d < 14) & (d < best) & (d > 1.4)
        if not sel.any(): continue
        im = image(i); h, w = im.shape[:2]; D = np.stack([dx[sel], -dz[sel], np.full(sel.sum(), -cam)], -1)
        u, v = uv(i, D, w, h); n = len(u); pad = 4096 - n % 4096
        u = np.pad(u, (0, pad)).reshape(-1, 4096).astype(np.float32); v = np.pad(v, (0, pad)).reshape(-1, 4096).astype(np.float32)
        o[sel] = cv2.remap(im, u, v, 1, borderMode=cv2.BORDER_WRAP).reshape(-1, 3)[:n]; best[sel] = d[sel]
    for x in range(int(np.ceil(x0 / 5) * 5), int(x1) + 1, 5):
        p = int((x - x0) * K); cv2.line(o, (p, 0), (p, H), (0, 255, 255) if x % 10 == 0 else (0, 130, 130), 1); cv2.putText(o, str(x), (p + 2, 12), 0, .4, (0, 255, 255), 1)
    for z in range(int(np.ceil(z0 / 5) * 5), int(z1) + 1, 5):
        p = int((z - z0) * K); cv2.line(o, (0, p), (W, p), (0, 255, 255) if z % 10 == 0 else (0, 130, 130), 1); cv2.putText(o, str(z), (2, p - 3), 0, .4, (0, 255, 255), 1)
    for i in ids: cv2.circle(o, (int((L[i]['x'] - x0) * K), int((L[i]['z'] - z0) * K)), 3, (0, 0, 255), -1)
    cv2.imwrite(out, o, [1, 85])
def whole(out, ids):
    T = []
    for i in ids:
        i = next(k for k in HAVE if k.startswith(i)); m = L[i]
        o = np.hstack([view(i, a, 8, 90, 500, 420) for a in (0, 90, 180, 270)])
        for k, n in enumerate('NESW'): text(o[:, k * 500:(k + 1) * 500], n + (f"  {m['x']:.0f},{m['z']:.0f} {i[:6]}" if k == 0 else ''))
        T.append(o)
    cv2.imwrite(out, np.vstack(T), [1, 78])
def rings(b):
    """Polygons of a Mapbox vector tile with one feature, as fractions of the picture (as in tools/fetch-masks.py)."""
    def var(b, i):
        s = v = 0
        while True:
            c = b[i]; i += 1; v |= (c & 127) << s; s += 7
            if c < 128: return v, i
    def fields(b):
        i = 0
        while i < len(b):
            k, i = var(b, i); w = k & 7
            if w == 0: v, i = var(b, i)
            elif w == 2: n, i = var(b, i); v = b[i:i + n]; i += n
            else: n = 8 if w == 1 else 4; v = b[i:i + n]; i += n
            yield k >> 3, v
    ext, out = 4096, []
    for k, layer in fields(b):
        if k != 3: continue
        F = list(fields(layer)); ext = next((v for q, v in F if q == 5), 4096)
        for q, feat in F:
            if q != 2: continue
            for z, g in fields(feat):
                if z != 4: continue
                i = x = y = 0; ring = []
                while i < len(g):
                    c, i = var(g, i); cmd, n = c & 7, c >> 3
                    if cmd == 7:
                        if ring: out.append(np.array(ring) / ext)
                        ring = []; continue
                    for _ in range(n):
                        a, i = var(g, i); b_, i = var(g, i); x += (a >> 1) ^ -(a & 1); y += (b_ >> 1) ^ -(b_ & 1); ring.append((x, y))
    return out
def detections(i, value=None):
    for q in DET.get(i, {}).get('detections', {}).get('data', []):
        if value is None or q['value'] == value:
            for r in rings(base64.b64decode(q['geometry'])): yield q['value'], r
def mask(i, value, W=2048, H=1024):
    o = np.zeros((H, W), np.uint8)
    for _, r in detections(i, value): cv2.fillPoly(o, [(r * (W, H)).astype(np.int32)], 1)
    return o
if __name__ == '__main__':
    cmd, out = sys.argv[1], sys.argv[2]
    if cmd == 'at': at(out, sys.argv[3:])
    elif cmd == 'pano': whole(out, sys.argv[3:])
    elif cmd == 'top': top(out, *map(float, sys.argv[3:]))
