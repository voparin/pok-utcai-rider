"""Photos looking square at given wall spots, to check stairs, bin sheds and rails by eye.
python tools/fronts.py out.jpg first last [entries.json]   (tests/out/entries.json: [{id,x,z,nx,nz}]). Each file is given at most a minute."""
import sys, os, math, json, datetime, concurrent.futures as cf; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cv2, numpy as np, crops as C
out, a, b = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); E = json.load(open(sys.argv[4] if len(sys.argv) > 4 else C.A.R + 'tests/out/entries.json'))[a:b]
ids = [i for i in C.V if C.V[i][3] > .75]; P = np.array([C.V[i][:2] for i in ids], float); W, H = 600, 420; USED = {}
def one(k):
    e = E[k]; tx, tz = e['x'] + e['nx'] * 1.2, e['z'] + e['nz'] * 1.2; d = P - [tx, tz]; r = np.hypot(*d.T); front = (d @ [e['nx'], e['nz']]) / np.maximum(r, .1); ok = np.flatnonzero((r > 4.5) & (r < 17) & (front > .6)); ok = sorted(ok, key=lambda q: abs(r[q] - 8) - 5 * front[q])[:12]
    im = np.zeros((H, W, 3), np.uint8); lab = f"{a + k}: h{e['id']} {e['x']:.0f},{e['z']:.0f}"
    for q in ok:
        if C.F.crosses(P[q], np.array([tx, tz]), -1, 0): continue
        try: im, dd = C.crop(ids[q], tx, tz, 1.5, 78, (W, H)); USED[a + k] = [float(P[q][0]), float(P[q][1])]; lab += f' {dd:.0f}m {datetime.date.fromtimestamp(C.F.meta(ids[q])["captured_at"] / 1000)}'; break
        except Exception: pass
    cv2.rectangle(im, (0, 0), (W, 20), (0, 0, 0), -1); cv2.putText(im, lab, (4, 15), 0, .5, (90, 255, 255), 1, cv2.LINE_AA); return im
ex = cf.ThreadPoolExecutor(12); F = [ex.submit(one, k) for k in range(len(E))]; cf.wait(F, timeout=58); L = [f.result() if f.done() and not f.exception() else np.zeros((H, W, 3), np.uint8) for f in F]; print('ready', sum(f.done() for f in F), 'of', len(F))
while len(L) % 3: L.append(L[0] * 0)
cv2.imwrite(out, np.vstack([np.hstack(L[k:k + 3]) for k in range(0, len(L), 3)]), [1, 85]); json.dump(USED, open(out + '.json', 'w')); sys.stdout.flush(); os._exit(0)
