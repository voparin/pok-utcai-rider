"""Every panorama of the estate (all years, no selection): what stands in each compass direction, and each recognised object by itself.
Resumable. Writes photos/all/<n>.pkl: id, spot from Mapillary, 1-degree mask (90 x 360, row 0 = 30 degrees down), objects [name, azimuth, width, lowest, highest elevation]. Usage: python fetch-all.py [seconds]"""
import sys, os, json, glob, time, base64, pickle, zlib, math, importlib.util, concurrent.futures as cf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, cv2, facades as F
q = importlib.util.spec_from_file_location('masks', F.R + 'tools/fetch-masks.py'); K = importlib.util.module_from_spec(q); q.loader.exec_module(K)
O = F.R + 'photos/all/'; os.makedirs(O, exist_ok=True); END = time.time() + float(sys.argv[1] if len(sys.argv) > 1 else 600)
KIND = [('construction--flat--road', 8), ('construction--flat--parking', 8), ('construction--flat--driveway', 8), ('construction--flat--sidewalk', 9), ('nature--terrain', 10)] + K.KIND
WANT = ('object--bench', 'object--trash-can', 'object--junction-box', 'object--mailbox', 'object--fire-hydrant', 'object--support--utility-pole', 'object--street-light', 'object--vehicle--car', 'object--vehicle--truck', 'object--vehicle--other', 'object--bike-rack', 'object--phone-booth', 'object--manhole', 'object--traffic-sign', 'object--water-valve', 'object--sign', 'object--banner', 'regulatory', 'information', 'warning', 'construction--barrier--fence', 'construction--barrier--wall', 'construction--barrier--concrete-block', 'nature--vegetation', 'marking--discrete--crosswalk')
def one(M):
    W, H = 720, 360; im = np.zeros((H, W), np.uint8); T = M['detections']['data']; R = cv2.Rodrigues(np.array(M['computed_rotation'], float))[0]; obj = []; G = [(d['value'], K.rings(base64.b64decode(d['geometry']))) for d in T]
    for name, code in KIND:
        for v, r in G:
            if v.startswith(name) and r: cv2.fillPoly(im, [np.round(q * [W, H]).astype(np.int32) for q in r], code)
    P = K.DIR @ R.T; u = (np.arctan2(P[..., 0], P[..., 2]) / (2 * np.pi) + .5) * W; v = (np.arcsin(np.clip(P[..., 1], -1, 1)) / np.pi + .5) * H
    for name, r in G:
        if not r or not name.startswith(WANT): continue
        q = max(r, key=len); lo, la = (q[:, 0] - .5) * 2 * np.pi, (q[:, 1] - .5) * np.pi; d = np.stack([np.sin(lo) * np.cos(la), np.sin(la), np.cos(lo) * np.cos(la)], -1) @ R   # camera to world
        az = np.degrees(np.arctan2(d[:, 0], d[:, 1])); el = np.degrees(np.arcsin(np.clip(d[:, 2], -1, 1))); c = math.degrees(math.atan2(np.sin(np.radians(az)).mean(), np.cos(np.radians(az)).mean())); s = (az - c + 180) % 360 - 180
        obj.append((name, round((c + (s.min() + s.max()) / 2) % 360, 2), round(float(s.max() - s.min()), 2), round(float(el.min()), 2), round(float(el.max()), 2)))
    return im[np.clip(v.astype(int), 0, H - 1), u.astype(int) % W], obj
def batch(j):
    n, ids = j; f = f'{O}{n}.pkl'
    if os.path.exists(f) or time.time() > END: return 0
    D = None
    for t in range(4):
        try: D = json.loads(F.get('https://graph.mapillary.com/images?image_ids=' + ','.join(ids) + '&fields=id,computed_rotation,computed_geometry,computed_altitude,sfm_cluster,detections{value,geometry}', True))['data']; break
        except Exception: time.sleep(2 + 3 * t)
    if D is None: return 0
    out = []
    for m in D:
        if not (m.get('detections') and m.get('computed_rotation') and m.get('computed_geometry')): continue
        try: k, o = one(m)
        except Exception: continue
        lon, lat = m['computed_geometry']['coordinates']; out.append((m['id'], (lon - F.LON) * F.KX, (F.LAT - lat) * F.KZ, m.get('computed_altitude'), (m.get('sfm_cluster') or {}).get('id'), k, o))
    open(f, 'wb').write(zlib.compress(pickle.dumps(out), 6)); return len(out)
if __name__ == '__main__':
    L = [m['id'] for m in sorted(F.POOL, key=lambda m: (m['seq'], m['id'])) if -520 < m['x'] < 480 and -440 < m['z'] < 340]; jobs = [(i // 10, L[i:i + 10]) for i in range(0, len(L), 10)]
    with cf.ThreadPoolExecutor(8) as ex: n = sum(ex.map(batch, jobs))
    print('new', n, 'batches', len(glob.glob(O + '*.pkl')), 'of', len(jobs))
