"""Crops of the spots in photos/part/candidates.json that our marks do not have, one tile per spot with a line where it should stand.
  python tools/part-crops.py out.jpg kind z0 z1 [strong|weak|all] [page]"""
import json, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import partview as V, cv2
out, kind, z0, z1 = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]); how = sys.argv[5] if len(sys.argv) > 5 else 'all'; page = int(sys.argv[6]) if len(sys.argv) > 6 else 0
MARK = {'pole': 'ul', 'bin': 'n', 'bench': ['b', 'pb', 'k'], 'sign': 'i', 'manhole': ['mh'], 'rack': 'r', 'box': ['bx'], 'mail': ['bx']}
T = json.load(open(V.ROOT + '/tools/part-evidence.json')); C = json.load(open(V.P + 'candidates.json')); strong = lambda q: q['seqs'] > 1 and q['places'] > 4
un = [q for q in C if q['k'] == kind and z0 <= q['z'] < z1 and (how == 'all' or strong(q) == (how == 'strong')) and all(math.hypot(q['x'] - t['x'], q['z'] - t['z']) > 2 for t in T if t['k'] in MARK.get(kind, []))]
un.sort(key=lambda q: q['z']); tiles = []; print(len(un), 'spots')
for q in un[page * 35:page * 35 + 35]:
    n = V.nearest(q['x'], q['z'], 6, 2.5, 14); n = sorted(n, key=lambda i: V.L[i]['date'], reverse=True)[:1]
    if not n: print('no picture near', q['x'], q['z']); continue
    m = V.L[n[0]]; az = math.degrees(math.atan2(q['x'] - m['x'], m['z'] - q['z'])); d = math.hypot(q['x'] - m['x'], q['z'] - m['z'])
    f = 170 / math.tan(math.radians(25)); o = V.view(n[0], az, 0, 50, 340, 400); y = int(200 + f * V.CAM / d); cv2.line(o, (170, min(399, y)), (170, 399), (0, 0, 255), 2); cv2.circle(o, (170, min(396, y)), 5, (0, 0, 255), 2)
    V.text(o, f"{q['x']:.1f},{q['z']:.1f} {q['places']}p {q['seqs']}s {q['share']}"); V.text(o, f"{m['date']} d{d:.0f} top {q['top']}", 36); tiles.append(o)
if tiles: V.sheet(out, tiles, 7, 78)
