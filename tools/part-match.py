"""The second bearing for the trunks and brush of tools/part-shapes.txt. For each: its foot on the panorama it was read on (left) and a second panorama 6-15 m
along the walk (right) with the distances of the first ray marked. Where the same foot is seen, its column in the right-hand picture gives the bearing, which goes
under the item in part-shapes.txt as "X pano az"; part-shapes.py crosses the two. One without an X line is "one photo".
  python tools/part-match.py z0 z1 out_prefix [alt]      sheets and out_prefix.json   (alt: two other second panoramas each)
  python tools/part-match.py read out_prefix.json n:x ...   the X lines of items n from the column x of the sheet"""
import sys, math, json, cv2, numpy as np, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, ROOT + '/tools'); import partview as V
F = 500 / math.tan(math.radians(50)); c10, s10 = math.cos(math.radians(10)), math.sin(math.radians(10)); fb = 400 / math.tan(math.radians(40))
def ray(u, v, az):
    r, up = u - 500, 375 - v; h = F * c10 - up * s10; return az + math.degrees(math.atan2(r, h)), (F * s10 + up * c10) / math.hypot(h, r)
def toward(i, p): n = V.L[i]; return math.degrees(math.atan2(p[0] - n['x'], n['z'] - p[1])) % 360
def along(i, az, d): m = V.L[i]; a = math.radians(az); return m['x'] + d * math.sin(a), m['z'] - d * math.cos(a)
if sys.argv[1] == 'read':
    M = json.load(open(sys.argv[2]))
    for tok in sys.argv[3:]:
        n, x = map(float, tok.split(':')); it = M[int(n)]; caz = toward(it['B'], along(it['A'], it['azA'], 8))
        az = (caz + math.degrees(math.atan((x - 406 - 400) / fb))) % 360; print(it['line'], it['name'], f"X {it['B'][:8]} {az:.1f}")
    sys.exit()
z0, z1, pre = float(sys.argv[1]), float(sys.argv[2]), sys.argv[3]; ALT = 'alt' in sys.argv
T = json.load(open(ROOT + '/src/part-shapes.json')); R = json.load(open(ROOT + '/src/part-shrubs.json'))
view = None; ti = ri = 0; items = []; need = False
for n, line in enumerate(open(ROOT + '/tools/part-shapes.txt')):
    s = line.split()
    if not s or s[0] in ('#', 'X'): continue
    if s[0] == 'V':
        i = next(q for q in V.HAVE if q.startswith(s[1])); az = float(s[2]); view = (i, az, math.degrees(math.atan(ray(500, float(s[3]), az)[1])) + .7)
    elif s[0] == 'T': q = T[ti]; ti += 1; cur = (s[1], n, q); need = True
    elif s[0] == 'S':
        u, v = map(float, s[2].split(',')[:2]); q = R[ri]; ri += 1
        if z0 <= q['z'] < z1: items.append({'kind': 'S', 'name': f'S{n}', 'line': n, 'uv': (u, v), 'view': view, 'x': q['x'], 'z': q['z']})
    elif s[0] == 'P' and need:
        need = False; u, v = map(float, s[1].split(',')[:2]); name, ln, q = cur
        if z0 <= q['z'] < z1: items.append({'kind': 'T', 'name': name, 'line': ln, 'uv': (u, v), 'view': view, 'x': q['x'], 'z': q['z']})
H = [i for i in V.HAVE if V.L[i]['pano'] and V.L[i]['date'].startswith('2026-1')]
tiles = []; meta = []
for k, it in enumerate(items):
    i, az, off = it['view']; m = V.L[i]; baz, ta = ray(*it['uv'], az); el = math.degrees(math.atan(ta)) - off
    P = along(i, baz, max(4, min(14, math.hypot(it['x'] - m['x'], it['z'] - m['z']))))
    def score(j):
        n = V.L[j]; base = math.hypot(n['x'] - m['x'], n['z'] - m['z']); dp = math.hypot(P[0] - n['x'], P[1] - n['z'])
        if not (5 <= base <= 15 and 3.5 <= dp <= 16): return -1
        ang = abs((toward(j, P) - baz + 180) % 360 - 180)
        return min(ang, 60) - 2 * dp + (8 if n['date'][5:7] == m['date'][5:7] else 0)
    best = sorted(H, key=score, reverse=True); picks = best[:1]
    if ALT:
        used = [(V.L[picks[0]]['x'], V.L[picks[0]]['z'])]; picks = []
        for j in best[1:]:
            if score(j) <= -1 or len(picks) == 2: break
            q = (V.L[j]['x'], V.L[j]['z'])
            if all(math.dist(q, u) > 3 for u in used): picks.append(j); used.append(q)
    for j in picks:
        n = V.L[j]; pit = max(-12, min(2, el + 5))
        A = V.view(i, baz, pit, 45, 400, 300); f = 200 / math.tan(math.radians(22.5))
        cv2.drawMarker(A, (200, int(150 + f * math.tan(math.radians(pit - el)))), (0, 0, 255), 1, 16, 2)
        V.text(A, f"#{len(meta)} {it['name']} {m['date'][5:]} az{baz:.0f}", 16)
        caz = toward(j, along(i, baz, 8)); B = V.view(j, caz, -6, 80, 800, 300)
        X = lambda q: int(400 + fb * math.tan(math.radians((q - caz + 180) % 360 - 180)))
        for d in (4, 6, 8, 10, 13, 17, 22):
            q = toward(j, along(i, baz, d))
            if abs((q - caz + 180) % 360 - 180) < 40: x = X(q); cv2.line(B, (x, 0), (x, 22), (0, 0, 255), 2); cv2.putText(B, str(d), (x - 6, 36), 0, .5, (0, 0, 255), 2)
        for q in range(0, 360, 5):
            if abs((q - caz + 180) % 360 - 180) < 39: x = X(q); cv2.line(B, (x, 286), (x, 300), (0, 255, 255), 1); cv2.putText(B, str(q), (x - 10, 284), 0, .38, (0, 255, 255), 1)
        V.text(B, f"{n['date'][5:]} base {math.hypot(n['x'] - m['x'], n['z'] - m['z']):.0f} m", 56)
        tiles.append(np.hstack([A, np.full((300, 6, 3), 255, np.uint8), B])); meta.append({**it, 'view': [i, az, off], 'A': i, 'azA': baz, 'B': j, 'item': k, 'hand': round(math.hypot(it['x'] - m['x'], it['z'] - m['z']), 1)})
for q in range(0, len(tiles), 6):
    cv2.imwrite(f'{pre}{q // 6}.jpg', np.vstack([np.vstack([t, np.full((6, 1206, 3), 255, np.uint8)]) for t in tiles[q:q + 6]]), [1, 80])
json.dump(meta, open(pre + '.json', 'w')); print(len(items), 'items', sum(x['kind'] == 'T' for x in items), 'trunks', len(tiles), 'tiles')
