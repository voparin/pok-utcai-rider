"""Contact sheets of ordinary photos from places no panorama covers, for finding by eye what the game lacks (their position is only good to 2-7 m, so nothing is placed from them).
python tools/gapsheets.py list            -> photos/gaplist.json: the best photo since 2023 of every 8 m cell without a placed panorama (exam photos left out)
python tools/gapsheets.py sheets a b      (thin the list first if neighbours repeat) -> photos/gapsheets/<n>.jpg, 20 photos each"""
import sys, os, json, math, importlib, concurrent.futures as cf; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, cv2
MODE, ARG = sys.argv[1], sys.argv[2:]; import match_flat as Q
O = Q.F.R + 'photos/gapsheets/'; os.makedirs(O, exist_ok=True); J = Q.F.R + 'photos/gaplist.json'; N = 20
if MODE == 'list':
    seen = {(int(v[0] // 8), int(v[1] // 8)) for v in Q.POSE.values()}; best = {}; n = 0
    for m in Q.FL.load((-500, -420, 460, 310)):
        n += 1; k = int(m['x'] // 8), int(m['z'] // 8)
        if k in seen or Q.FL.exam(m['id']) or m['captured_at'] < 1.6725e12 or not m.get('computed_rotation') or not m.get('camera_parameters'): continue
        names = {v for v, _ in m['detections']}; s = (m.get('quality_score') or 0) + .012 * min(25, sum(v.startswith(('object--', 'construction--')) for v in names)); r = Q.rot_of(m)
        if k not in best or s > best[k][0]: best[k] = s, [m['id'], round(m['x']), round(m['z']), round(math.degrees(math.atan2(r[0], r[1])) % 360), round(m.get('quality_score') or 0, 2)]
    L = sorted((b[1] for b in best.values()), key=lambda q: (q[1] // 60, q[2] // 60 if (q[1] // 60) % 2 else -(q[2] // 60), q[1])); json.dump(L, open(J, 'w')); print(n, 'photos read,', len(L), 'cells,', math.ceil(len(L) / N), 'sheets')
else:
    L = json.load(open(J)); a, b = map(int, ARG); Q.fetch([q[0] for q in L[a * N:b * N]])
    def cell(j):
        n, q = j; c = np.zeros((345, 460, 3), np.uint8); im = cv2.imread(Q.C + q[0] + '.jpg')
        if im is not None: h, w = im.shape[:2]; s = min(460 / w, 345 / h); im = cv2.resize(im, None, fx=s, fy=s, interpolation=3); c[:im.shape[0], :im.shape[1]] = im
        cv2.rectangle(c, (0, 0), (210, 17), (0, 0, 0), -1); cv2.putText(c, f'{n}: {q[1]},{q[2]} yaw {q[3]}', (4, 13), 0, .47, (0, 255, 255), 1, cv2.LINE_AA); return c
    for k in range(a, b):
        T = list(enumerate(L))[k * N:(k + 1) * N]
        if not T: break
        with cf.ThreadPoolExecutor(8) as e: c = list(e.map(cell, T))
        while len(c) % 5: c.append(c[0] * 0)
        cv2.imwrite(f'{O}{k}.jpg', np.vstack([np.hstack(c[i:i + 5]) for i in range(0, len(c), 5)]), [1, 80])
    print('sheets', a, 'to', b - 1)
