"""Our marks (green: trunk-like, yellow: other things) and the detector's spots (red trunks, magenta other) drawn on the photos where they should stand: a wrong place or a missing thing shows at a glance.
  python tools/part-over.py out.jpg x,z,az ...      the newest panorama within 3 m of the place; two per row
  x,z,az,fov for a closer look; under 40 degrees the scale has single degrees. The lines assume level ground 1.8 m below the camera: down the bank a foot lies lower on the photo, its bearing still counts"""
import json, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import partview as V, cv2
E = json.load(open(V.ROOT + '/tools/part-evidence.json')); S = json.load(open(V.P + 'spots.json')) if __import__('os').path.exists(V.P + 'spots.json') else []; W, H, FOV, PITCH = 1100, 620, 85, 4; f = W / 2 / math.tan(math.radians(FOV / 2)); T = []
for a in sys.argv[2:]:
    x, z, az = map(float, a.split(',')[:3]); FOV = float(a.split(',')[3]) if a.count(',') > 2 else 85; f = W / 2 / math.tan(math.radians(FOV / 2)); c = V.nearest(x, z, 40, 0, 3) or V.nearest(x, z, 1, 0, 30); i = max(c, key=lambda i: V.L[i]['date']); m = V.L[i]; o = V.view(i, az, PITCH, FOV, W, H)
    def put(px, pz, col, s, up=0):
        e, n = px - m['x'], m['z'] - pz; r = math.radians(az); d = e * math.sin(r) + n * math.cos(r); l = e * math.cos(r) - n * math.sin(r)
        if d < 1 or math.hypot(e, n) > 30: return
        p = math.radians(PITCH); g = lambda h: (int(W / 2 + f * l / (d * math.cos(p) + h * math.sin(p))), int(H / 2 - f * (h * math.cos(p) - d * math.sin(p)) / (d * math.cos(p) + h * math.sin(p))))
        A, B = g(-V.CAM), g(-V.CAM + 1.5 + up); cv2.line(o, A, B, col, 2); cv2.circle(o, A, 4, col, -1); cv2.putText(o, s, (B[0] + 3, B[1] + 4), 0, .42, (0, 0, 0), 3); cv2.putText(o, s, (B[0] + 3, B[1] + 4), 0, .42, col, 1)
    for t in E: put(t['x'], t['z'], (0, 230, 0) if t['k'] in 'tpvc' else (0, 230, 230), f"{t['k']}{'' if t['how'] == 'crossed' else '?'} {math.hypot(t['x'] - m['x'], t['z'] - m['z']):.0f}m")
    for s in S:
        if s['places'] >= 5 and s['share'] >= .3: put(s['x'], s['z'], (60, 60, 255) if s['k'] == 'trunk' else (255, 60, 255), f"{s['k']} {s['places']}p", .5)
    for b in range(int(az) - 45, int(az) + 46):       # compass scale on the horizon: the bearing of a foot is read here
        l = math.tan(math.radians(b - az)); p = math.radians(PITCH); u, y = int(W / 2 + f * l / math.cos(p)), int(H / 2 + f * math.tan(p))
        if 0 <= u < W and b % (1 if FOV < 40 else 5) == 0: cv2.line(o, (u, y - (9 if b % 5 == 0 else 4)), (u, y + (9 if b % 5 == 0 else 4)), (255, 255, 0), 1); b % 5 == 0 and cv2.putText(o, str(b % 360), (u + 2, y - 11), 0, .4, (255, 255, 0), 1)
    V.text(o, f"{m['x']:.0f},{m['z']:.0f} az {az:.0f} {m['date']} {i}"); T.append(o)
V.sheet(sys.argv[1], T, 2, 82)
