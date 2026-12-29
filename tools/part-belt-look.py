"""The west side of the walk unrolled: bearings 180..360 of a panorama at 14 px a degree, elevation +24..-12 degrees, two strips (180..270, 270..360). Red marks at the top:
where the measured poles should appear (a check of the panorama's heading). Read for tools/part-belt.txt.
  python tools/part-belt-look.py out.jpg id ..."""
import sys, os, math, cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import partview as V
PX = 14; CHECK = 'check' in sys.argv; TREES = __import__('json').load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'part-belt.json'))) if CHECK else []; DH = {}
if CHECK: sys.argv.remove('check')
SIDES = (0, 90) if 'east' in sys.argv else (180, 270)
if 'east' in sys.argv: sys.argv.remove('east')
POLES = {'p5': (696, 5.8), 'p34': (686, 34.4), 'p61': (692, 61.6), 'p76': (675, 76), 'p-7': (684.4, -6.9), 'p-14': (686.1, -14.3), 'p-21': (687.6, -21.1)}
def strip(i, a0):
    az = np.radians(a0 + np.arange(90 * PX) / PX); el = np.radians(24 - np.arange(36 * PX) / PX)
    A, E = np.meshgrid(az, el); D = np.stack([np.sin(A) * np.cos(E), np.cos(A) * np.cos(E), np.sin(E)], -1)
    im = V.image(i); h, w = im.shape[:2]; mu, mv = V.uv(i, D, w, h)
    return cv2.remap(im, mu.astype(np.float32), mv.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)
out = []
for q in sys.argv[2:]:
    i = next(k for k in V.HAVE if k.startswith(q)); m = V.L[i]
    for a0 in SIDES:
        o = strip(i, a0)
        for k in range(0, 90, 5):
            x = k * PX; cv2.line(o, (x, o.shape[0] - 8), (x, o.shape[0]), (0, 255, 255), 1); cv2.putText(o, str(a0 + k), (x - 10, o.shape[0] - 12), 0, .4, (0, 255, 255), 1)
        for n, p in POLES.items():
            a = math.degrees(math.atan2(p[0] - m['x'], m['z'] - p[1])) % 360; d = math.hypot(p[0] - m['x'], p[1] - m['z'])
            if a0 <= a < a0 + 90 and d < 45: x = int((a - a0) * PX); cv2.line(o, (x, 0), (x, 26), (0, 0, 255), 2); cv2.putText(o, n, (x + 2, 38), 0, .5, (0, 0, 255), 1)
        if CHECK:   # the crossed trees of tools/part-belt.json, numbered, a line as wide as the trunk
            for k, t in enumerate(TREES):
                a = math.degrees(math.atan2(t['x'] - m['x'], m['z'] - t['z'])) % 360; d = math.hypot(t['x'] - m['x'], t['z'] - m['z']); a -= DH.get(q, 0)
                if a0 <= a < a0 + 90 and d < 75: x = int((a - a0) * PX); w = max(1, int(math.degrees(math.atan(t['w'] / d)) * PX / 2)); y = 70 + 18 * (k % 5); [cv2.line(o, (x + e, y), (x + e, y + 60), (0, 255, 0), 1) for e in (-w, w)]; cv2.putText(o, f"{k}:{d:.0f}", (x - 12, y - 3), 0, .42, (0, 255, 0), 1)
        V.text(o, f"{q} {m['date'][5:]} ({m['x']:.0f},{m['z']:.0f}) from {a0}", 56)
        out.append(o)
cv2.imwrite(sys.argv[1], np.vstack([np.vstack([o, np.full((6, 90 * PX, 3), 255, np.uint8)]) for o in out]), [1, 85])
