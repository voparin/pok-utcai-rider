"""Pictures of every tree that photos show, for naming its kind by eye. Usage: python treesheets.py <first sheet> <sheets> <out folder>. Writes photos/treelist.json (order of the sheets) once."""
import sys, os, json, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, cv2, place as A, facades as F, crops as C, concurrent.futures as cf
J = A.R + 'photos/treelist.json'; TH = A.R + 'photos/thumbs/'; os.makedirs(TH, exist_ok=True); COL, ROW = 10, 7
if not os.path.exists(J):
    import subprocess
    T = [t for t in json.load(open(A.R + 'photos/trees-seen.json')) if -490 < t[0] < 460 and -420 < t[1] < 310]; T.sort(key=lambda t: (t[1] // 40, t[0] * (1 if (t[1] // 40) % 2 else -1))); out = []
    leafy = {m['id'] for m in F.POOL if m['date'][5:7] in ('05', '06', '07', '08', '09', '10')}; C.nearest(0, 0); ids, P = C.POS; keep = [k for k, i in enumerate(ids) if i in leafy]; C.POS = [ids[k] for k in keep], P[keep]
    for t in T: n = C.nearest(t[0], t[1], 4, 18, max(6, min(11, t[2] * .8)), 1); out.append([*t[:3], n[0] if n else None])
    json.dump(out, open(J, 'w')); print(len(out), 'trees', sum(o[3] is not None for o in out), 'with a photo')
L = [t for t in json.load(open(J)) if t[3]]
def fetch(ids):
    ids = [i for i in dict.fromkeys(ids) if not os.path.exists(TH + i + '.jpg')]
    def b(k):
        for m in json.loads(F.get('https://graph.mapillary.com/images?image_ids=' + ','.join(ids[k:k + 10]) + '&fields=id,thumb_2048_url,computed_rotation', True))['data']:
            try: open(TH + m['id'] + '.jpg', 'wb').write(F.get(m['thumb_2048_url'])); json.dump(m['computed_rotation'], open(TH + m['id'] + '.json', 'w'))
            except Exception: pass
    with cf.ThreadPoolExecutor(8) as ex: list(ex.map(b, range(0, len(ids), 10)))
def cell(a):
    n, (x, z, h, i) = a; W, H = 180, 230; o = np.zeros((H, W, 3), np.uint8)
    try:
        v = C.V[i]; im = cv2.imread(TH + i + '.jpg'); R = cv2.Rodrigues(np.array(json.load(open(TH + i + '.json')), float))[0]; hh, ww = im.shape[:2]; d = math.hypot(x - v[0], z - v[1]); y = math.atan2(x - v[0], v[1] - z) - v[2]; f = W / 2 / math.tan(math.radians(29)); p = math.radians(18); X, Y = np.meshgrid((np.arange(W) - W / 2) / f, (np.arange(H) - H / 2) / f); c, s = math.cos(p), math.sin(p); fw, up = c + Y * s, s - Y * c
        P = np.stack([math.sin(y) * fw + X * math.cos(y), math.cos(y) * fw - X * math.sin(y), up], -1) @ R.T; u = (np.arctan2(P[..., 0], P[..., 2]) / 2 / np.pi + .5) * ww; t = (np.arctan2(P[..., 1], np.hypot(P[..., 0], P[..., 2])) / np.pi + .5) * hh; o = cv2.remap(im, u.astype(np.float32), t.astype(np.float32), 1, borderMode=cv2.BORDER_WRAP); g = o.mean()
        if g < 95: o = np.clip(255 * (o / 255.) ** (.62 if g > 60 else .5), 0, 255).astype(np.uint8)
    except Exception: pass
    cv2.line(o, (W // 2, H - 1), (W // 2, H - 9), (0, 0, 255), 2); cv2.rectangle(o, (0, 0), (44, 15), (0, 0, 0), -1); cv2.putText(o, str(n), (2, 12), 0, .45, (90, 255, 255), 1, cv2.LINE_AA); return o
s, k, out = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]; N = COL * ROW; fetch([t[3] for t in L[s * N:(s + k) * N]])
for q in range(s, s + k):
    R = [cell(a) for a in enumerate(L[q * N:(q + 1) * N], q * N)]
    if not R: break
    while len(R) < N: R.append(R[0] * 0)
    cv2.imwrite(f'{out}/tree{q}.jpg', np.vstack([np.hstack(R[r:r + COL]) for r in range(0, N, COL)]), [1, 80])
print(len(L), 'trees,', math.ceil(len(L) / N), 'sheets')
