"""Autumn colour group of every plant of the Romai part, read off the November panoramas: the leaf-coloured pixels round the line of sight to its crown (bush: its body).
Writes src/part-colours.json {"x:z": group}; src/nature.js reads it. No red group: what cannot be read stays plain yellow-brown.
  python tools/part-colours.py"""
import collections, json, math, os, sys
import numpy as np, cv2
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import partview as V
NOV = [i for i in V.HAVE if V.L[i]['pano'] and V.L[i]['date'].startswith('2026-11')]
T = json.load(open(V.ROOT + '/src/part-things.json'))
P = [(t['x'], t['z'], 6.0 if t['k'] != 'bs' else 1.0) for t in T['things'] if t['k'] in ('t', 'p', 'v', 'bs')]
for l in T['lines']:
    if l['k'] == 'H': P += [((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, .8) for a, b in zip(l['p'], l['p'][1:])]
jobs = collections.defaultdict(list)
for n, (x, z, h) in enumerate(P):
    near = sorted((math.hypot(V.L[i]['x'] - x, V.L[i]['z'] - z), i) for i in NOV)
    for d, i in [q for q in near if 4 < q[0] < 30][:3]: jobs[i].append((n, d, x, z, h))
px = collections.defaultdict(list)
for i, J in jobs.items():
    m = V.L[i]
    for n, d, x, z, h in J:
        o = V.view(i, math.degrees(math.atan2(x - m['x'], m['z'] - z)) % 360, math.degrees(math.atan2(h - V.CAM, d)), 12 if h > 2 else 8, 48, 48)
        q = cv2.cvtColor(o, cv2.COLOR_BGR2HSV).reshape(-1, 3).astype(int)
        px[n] += [p for p in q if p[1] > 85 and 50 < p[2] < 250 and p[0] < 75]     # saturated and lit: leaves, not sky, trunk or paving
    V._im.clear()
def group(a):
    if len(a) < 120: return 'u'
    h = float(np.median([p[0] for p in a]))
    return 'b' if h < 14 else 'o' if h < 20 else 'y' if h < 30 else 'l' if h < 48 else 'g'
out = {f'{x:.1f}:{z:.1f}': group(px[n]) for n, (x, z, h) in enumerate(P)}
json.dump(out, open(V.ROOT + '/src/part-colours.json', 'w'), separators=(',', ':'))
print(len(NOV), 'November panoramas;', len(out), 'plants', collections.Counter(out.values()), '(b brown, o ochre, y yellow, l olive, g green, u unread)')
