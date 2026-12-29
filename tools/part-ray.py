"""The second bearing for a trunk of which one bearing is read: left the panorama it was read on, right other panoramas with the distances along that ray marked.
  python tools/part-ray.py out_prefix name,pano,az[,pano2[,pano3]] ...
The column read in a right-hand picture gives the second bearing: python tools/part-ray.py read out_prefix.json n:x ... prints the crossing."""
import sys, os, math, json, cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import partview as V
fb = 400 / math.tan(math.radians(40))
def pano(q): return next(k for k in V.HAVE if k.startswith(q))
def toward(j, p): m = V.L[j]; return math.degrees(math.atan2(p[0] - m['x'], m['z'] - p[1])) % 360
def along(i, az, d): m = V.L[i]; return m['x'] + d * math.sin(math.radians(az)), m['z'] - d * math.cos(math.radians(az))
if sys.argv[1] == 'read':
    M = json.load(open(sys.argv[2]))
    for tok in sys.argv[3:]:
        n, x = tok.split(':'); i, az, j, caz, name = M[int(n)]; az2 = caz + math.degrees(math.atan((float(x) - 406 - 400) / fb)); a, b = math.radians(az), math.radians(az2)
        u, v = (math.sin(a), -math.cos(a)), (math.sin(b), -math.cos(b)); d = ((V.L[j]['x'] - V.L[i]['x']) * v[1] - (V.L[j]['z'] - V.L[i]['z']) * v[0]) / (u[0] * v[1] - u[1] * v[0])
        P = along(i, az, d); print(name, round(P[0], 1), round(P[1], 1), 'd', round(d, 1), [(i[:8], round(az % 360, 1)), (j[:8], round(az2 % 360, 1))])
    sys.exit()
pre = sys.argv[1]; tiles = []; meta = []
H = [i for i in V.HAVE if V.L[i]['pano'] and V.L[i]['date'].startswith(('2026-11', '2026-12'))]
for spec in sys.argv[2:]:
    name, q, az, *others = spec.split(','); i = pano(q); az = float(az); m = V.L[i]; P = along(i, az, 8)
    def score(j):
        n = V.L[j]; base = math.hypot(n['x'] - m['x'], n['z'] - m['z']); dp = math.hypot(P[0] - n['x'], P[1] - n['z'])
        if not (5 <= base <= 14 and 3.5 <= dp <= 14): return -99
        return min(abs((toward(j, P) - az + 180) % 360 - 180), 60) - 2 * dp
    for j in ([pano(o) for o in others] or [max(H, key=score)]):
        A = V.view(i, az, -2, 45, 400, 300); V.text(A, f"#{len(meta)} {name} az{az:.0f}", 16); cv2.line(A, (200, 0), (200, 20), (0, 0, 255), 2)
        caz = toward(j, along(i, az, 8)); B = V.view(j, caz, -6, 80, 800, 300)
        for d in (3, 4, 6, 8, 10, 13, 17, 22):
            a = toward(j, along(i, az, d))
            if abs((a - caz + 180) % 360 - 180) < 40: x = int(400 + fb * math.tan(math.radians((a - caz + 180) % 360 - 180))); cv2.line(B, (x, 0), (x, 22), (0, 0, 255), 2); cv2.putText(B, str(d), (x - 6, 36), 0, .5, (0, 0, 255), 2)
        V.text(B, f"{V.L[j]['date'][5:]} {j[:8]}", 56)
        tiles.append(np.hstack([A, np.full((300, 6, 3), 255, np.uint8), B])); meta.append((i, az, j, caz, name))
for k in range(0, len(tiles), 6):
    cv2.imwrite(f'{pre}{k // 6}.jpg', np.vstack([np.vstack([t, np.full((6, 1206, 3), 255, np.uint8)]) for t in tiles[k:k + 6]]), [1, 82])
json.dump(meta, open(pre + '.json', 'w'))
print(len(tiles), 'tiles')
