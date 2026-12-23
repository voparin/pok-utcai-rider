"""Contact sheet of what the photos really show at given spots, for checking by eye.
Usage: python crops.py out.jpg kind first count   (kind from photos/objects.json), or  python crops.py out.jpg at x,z,label[,height[,field]] ..."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, cv2, json, math, place as A, facades as F, concurrent.futures as cf
z = np.load(A.R + 'photos/placed.npz'); V = {i: v for i, v in zip(z['ids'], z['v'])}; POS = None
def crop(i, x, zz, h=.6, fov=50, size=(300, 240)):
    v = V[i]; M = F.meta(i); im = F.image(i); R = cv2.Rodrigues(np.array(M['computed_rotation'], float))[0]; hh, ww = im.shape[:2]; d = math.hypot(x - v[0], zz - v[1]); y = math.atan2(x - v[0], v[1] - zz) - v[2]; p = math.atan2(h - A.CAM, d)
    W, H = size; f = W / 2 / math.tan(math.radians(fov / 2)); X, Y = np.meshgrid((np.arange(W) - W / 2) / f, (np.arange(H) - H / 2) / f); c, s = math.cos(p), math.sin(p); fw, up = c + Y * s, s - Y * c
    D = np.stack([math.sin(y) * fw + X * math.cos(y), math.cos(y) * fw - X * math.sin(y), up], -1); P = D @ R.T; u = (np.arctan2(P[..., 0], P[..., 2]) / 2 / np.pi + .5) * ww; t = (np.arctan2(P[..., 1], np.hypot(P[..., 0], P[..., 2])) / np.pi + .5) * hh
    return cv2.remap(im, u.astype(np.float32), t.astype(np.float32), 1, borderMode=cv2.BORDER_WRAP), d
def nearest(x, zz, lo=3, hi=11, want=6, n=1, clear=True):
    """Photos that look at a spot freely, best first."""
    global POS
    if POS is None:
        ids = [i for i in V if V[i][3] > .8]; POS = ids, np.array([V[i][:2] for i in ids])
    ids, P = POS; d = np.hypot(P[:, 0] - x, P[:, 1] - zz); o = [k for k in np.argsort(np.abs(d - want)) if lo < d[k] < hi][:40]; o = [k for k in o if not F.crosses(P[k], np.array([x, zz]), -1, 0)] if clear else o; o.sort(key=lambda k: abs(d[k] - want) - .8 * min(3, V[ids[k]][3])); got = []
    for k in o:
        if all(math.hypot(*(P[k] - P[g])) > 1.5 for g in got): got.append(k)
        if len(got) == n: break
    return [ids[k] for k in got]
def cell(j):
    lab, tries, x, zz, h, fov = j; o = np.zeros((240, 300, 3), np.uint8)
    for i in tries:
        try: o, d = crop(i, x, zz, h, fov); lab += f' {d:.0f}m ' + F.meta(i).get('captured', '')[:4]; break
        except Exception: pass
    cv2.rectangle(o, (0, 0), (299, 16), (0, 0, 0), -1); cv2.putText(o, lab, (3, 12), 0, .42, (90, 255, 255), 1, cv2.LINE_AA); return o
def sheet(out, J, cols=6):
    with cf.ThreadPoolExecutor(12) as ex: L = list(ex.map(cell, J))
    while len(L) % cols: L.append(L[0] * 0)
    cv2.imwrite(out, np.vstack([np.hstack(L[k:k + cols]) for k in range(0, len(L), cols)]), [1, 82])
if __name__ == '__main__':
    out, k = sys.argv[1:3]
    if k == 'at':
        J = []
        for a in sys.argv[3:]: p = a.split(','); x, zz = float(p[0]), float(p[1]); J.append((p[2], nearest(x, zz, n=3), x, zz, float(p[3]) if len(p) > 3 else 1.2, float(p[4]) if len(p) > 4 else 60))
    else:
        L = [q for q in json.load(open(A.R + 'photos/objects.json'))[k] if q[2] >= 3 and -500 < q[0] < 460 and -420 < q[1] < 320]; a, n = int(sys.argv[3]), int(sys.argv[4]); print(len(L)); J = [(f'{a + i}: {q[0]:.0f},{q[1]:.0f} {q[2]}/{q[3]}', q[-1], q[0], q[1], .6, 50) for i, q in enumerate(L[a:a + n])]
    sheet(out, J)
