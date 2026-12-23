"""Ordinary (not 360 degree) photos: camera data and the outlines of everything Mapillary recognised in them. Resumable, no pictures are fetched.
python tools/fetch-flat.py x0 z0 x1 z1 [seconds]  -> photos/flat/<cell>-<n>.pkl. One photo in ten (by its id) is an exam photo: never used for building, only for checking (exam())."""
import sys, os, json, glob, time, base64, pickle, zlib, hashlib, importlib.util, concurrent.futures as cf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import facades as F
O = F.R + 'photos/flat/'; exam = lambda i: int(hashlib.md5(str(i).encode()).hexdigest(), 16) % 10 == 0
def _all():
    d = json.load(open(F.R + 'photos/pool-cells.json')); return list(d['done'].values())
FIELDS = 'id,captured_at,computed_rotation,computed_geometry,computed_altitude,camera_type,camera_parameters,sfm_cluster,quality_score,width,height,detections{value,geometry}'
def batch(j):
    f, ids = j
    if os.path.exists(f): return 'old'
    if time.time() > END: return 'late'
    D = None
    for t in range(4):
        try: D = json.loads(F.get('https://graph.mapillary.com/images?image_ids=' + ','.join(ids) + '&fields=' + FIELDS, True))['data']; break
        except Exception as e: time.sleep(2 + 3 * t)
    if D is None: return 'failed'
    for m in D: m['detections'] = [(d['value'], base64.b64decode(d['geometry'])) for d in (m.get('detections') or {}).get('data', [])]
    open(f, 'wb').write(zlib.compress(pickle.dumps(D), 6)); return 'new'
def load(box=None):
    for f in sorted(glob.glob(O + '*.pkl')):
        for m in pickle.loads(zlib.decompress(open(f, 'rb').read())):
            g = m.get('computed_geometry')
            if not g: continue
            m['x'], m['z'] = (g['coordinates'][0] - F.LON) * F.KX, (F.LAT - g['coordinates'][1]) * F.KZ
            if box is None or box[0] < m['x'] < box[2] and box[1] < m['z'] < box[3]: yield m
if __name__ == '__main__':
    b = list(map(float, sys.argv[1:5])); END = time.time() + float(sys.argv[5] if len(sys.argv) > 5 else 600); C = {}
    for m in _all():
        if not m['pano'] and b[0] <= m['x'] < b[2] and b[1] <= m['z'] < b[3]: C.setdefault((int(m['x'] // 40), int(m['z'] // 40)), []).append(m['id'])
    J = [(f'{O}{a}_{c}-{i // 10}.pkl', sorted(L)[i:i + 10]) for (a, c), L in C.items() for i in range(0, len(L), 10)]; t = time.time()
    import collections
    with cf.ThreadPoolExecutor(8) as ex: r = collections.Counter(ex.map(batch, J))
    print(sum(map(len, C.values())), 'photos in', len(J), 'batches', dict(r), round(time.time() - t), 's')
