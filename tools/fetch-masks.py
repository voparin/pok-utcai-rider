"""What each well-placed panorama shows in every compass direction: plants, cars, sky, buildings (outlines recognised by Mapillary).
Resumable. Usage: python fetch-masks.py [seconds] [photos per 3 m cell]. Writes photos/masks/<n>.npz with ids, spots and 1-degree masks."""
import sys, os, json, glob, zlib, time, base64, math, urllib.request, concurrent.futures as cf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, cv2, facades as F
O = F.R + 'photos/masks/'; os.makedirs(O, exist_ok=True); END = time.time() + float(sys.argv[1] if len(sys.argv) > 1 else 60); PER = int(sys.argv[2]) if len(sys.argv) > 2 else 3
KIND = [('nature--sky', 3), ('construction--structure--building', 4), ('construction--barrier--wall', 6), ('construction--barrier--fence', 7), ('nature--vegetation', 1), ('object--vehicle--car', 2), ('object--vehicle--truck', 2), ('object--vehicle--bus', 5), ('human', 5), ('void--ego', 5), ('void--car-mount', 5)]
AZ, EL = np.meshgrid(np.radians(np.arange(360) + .5), np.radians(np.arange(-30, 60) + .5)); DIR = np.stack([np.sin(AZ) * np.cos(EL), np.cos(AZ) * np.cos(EL), np.sin(EL)], -1)   # east, north, up; row 0 = 30 degrees down
def rings(b):
    """Polygons of a Mapbox vector tile with one feature, in tile units."""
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
        L = list(fields(layer)); ext = next((v for q, v in L if q == 5), 4096)
        for q, feat in L:
            if q != 2: continue
            for z, g in fields(feat):
                if z != 4: continue
                i = x = y = 0; cur = []
                while i < len(g):
                    c, i = var(g, i)
                    if c & 7 == 7:
                        if len(cur) > 2: out.append(np.array(cur, float) / ext)
                        cur = []; continue
                    for _ in range(c >> 3):
                        a, i = var(g, i); d, i = var(g, i); x += (a >> 1) ^ -(a & 1); y += (d >> 1) ^ -(d & 1)
                        if c & 7 == 1: cur = []
                        cur.append((x, y))
    return out
def mask(M, turn):
    W, H = 720, 360; im = np.zeros((H, W), np.uint8); D = M['detections']['data']
    for name, code in KIND:
        for d in D:
            if d['value'].startswith(name):
                r = rings(base64.b64decode(d['geometry']))
                if r: cv2.fillPoly(im, [np.round(q * [W, H]).astype(np.int32) for q in r], code)
    c, s = math.cos(turn), math.sin(turn); E = np.stack([DIR[..., 0] * c - DIR[..., 1] * s, DIR[..., 0] * s + DIR[..., 1] * c, DIR[..., 2]], -1)
    P = E @ cv2.Rodrigues(np.array(M['computed_rotation'], float))[0].T
    u = (np.arctan2(P[..., 0], P[..., 2]) / (2 * np.pi) + .5) * W; v = (np.arcsin(np.clip(P[..., 1], -1, 1)) / np.pi + .5) * H
    return im[np.clip(v.astype(int), 0, H - 1), u.astype(int) % W]
def batch(j):
    n, ids = j; f = f'{O}{n}.npz'
    if os.path.exists(f) or time.time() > END: return 0
    for t in range(3):
        try: D = json.loads(F.get('https://graph.mapillary.com/images?image_ids=' + ','.join(ids) + '&fields=id,computed_rotation,computed_geometry,sfm_cluster,detections{value,geometry}', True))['data']; break
        except Exception: time.sleep(1 + t); D = None
    if D is None: return 0
    G = [m for m in D if m.get('detections') and m.get('computed_rotation') and m.get('computed_geometry')]; Q = [F.pose(m) for m in G]
    np.savez_compressed(f, ids=np.array([m['id'] for m in G]), spot=np.array([[*q[0], q[1], q[2]] for q in Q], np.float32).reshape(-1, 4), m=np.array([mask(m, q[1]) for m, q in zip(G, Q)], np.uint8).reshape(-1, 90, 360)); return len(G)
if __name__ == '__main__':
    J = F.R + 'photos/masks-ids.json'
    if not os.path.exists(J):
        good = {k for k, v in F.ALIGN.items() if v and v[4] >= .25 and v[5] >= 300}; shot = {}
        for k in good:
            for r in json.loads(zlib.decompress(open(f'{F.R}photos/sfm/{k}.z', 'rb').read())):
                for s in r['shots'].values(): shot[s.get('skey')] = k   # sequence name
        print(len(good), 'clouds', len(shot), 'sequences'); cell = {}; L = []
        for m in sorted((m for m in F.POOL if m['seq'] in shot and -520 < m['x'] < 480 and -440 < m['z'] < 340), key=lambda m: m['date'], reverse=True):
            c = cell.setdefault((m['x'] // 3, m['z'] // 3), [])
            if len(c) < PER and m['seq'] not in c: c.append(m['seq']); L.append(m['id'])
        np.random.default_rng(1).shuffle(L); json.dump(L, open(J, 'w'))
    L = json.load(open(J)); jobs = [(i // 10, L[i:i + 10]) for i in range(0, len(L), 10)]; print(len(L), 'photos', len(jobs), 'batches')
    with cf.ThreadPoolExecutor(6) as ex: n = sum(ex.map(batch, jobs))
    print('new', n, 'batches done', len(glob.glob(O + '*.npz')))
