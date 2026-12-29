"""The brush stretches of tools/part-shapes.txt measured on the panoramas, clump by clump, into src/part-shrubs.json: run after part-shapes.py.
Each clump is looked at on the nearest of the panoramas its stretch was read on (else the nearest December one): h = the highest elevation where half of the window is
stems, tall = where a quarter still is (the single stems), dens = how full the band under h is, tint = the colour of the dark pixels against that of all the clumps."""
import json, math, os, sys, cv2, numpy as np
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); sys.path.insert(0, ROOT + '/tools'); import partview as V
S = json.load(open(ROOT + '/src/part-shrubs.json')); W, H, FOV = 200, 600, 24; F = W / 2 / math.tan(math.radians(FOV / 2)); DEC = [i for i in V.HAVE if V.L[i]['date'].startswith('2026-12')]
def row(e, pitch=12): return int(round(H / 2 - F * math.tan(math.radians(e - pitch))))
# no clump stands on a path down to the water (src/part-west.json shorepaths)
W_ = json.load(open(ROOT + '/src/part-west.json'))['shorepaths']
def off(q, a, b):
    ux, uz = b[0] - a[0], b[1] - a[1]; t = max(0, min(1, ((q['x'] - a[0]) * ux + (q['z'] - a[1]) * uz) / (ux * ux + uz * uz))); return math.hypot(q['x'] - a[0] - ux * t, q['z'] - a[1] - uz * t)
n0 = len(S); S = [q for q in S if all(off(q, a, b) > p['w'] / 2 + min(q['w'], 2) * .42 for p in W_ for a, b in zip(p['p'], p['p'][1:]))]; print(n0 - len(S), 'clumps taken off the paths to the water')
tints = []
for q in S:
    if q.get('e') != 'stretch': continue
    seen = [i for i in V.HAVE if any(i.startswith(p) for p in q.get('seen', []))] or DEC
    dist = lambda i: math.hypot(V.L[i]['x'] - q['x'], V.L[i]['z'] - q['z'])
    i = min((j for j in seen if dist(j) >= 4), key=dist, default=min(DEC, key=dist)); m = V.L[i]; d = dist(i); az = math.degrees(math.atan2(q['x'] - m['x'], m['z'] - q['z'])) % 360
    o = V.view(i, az, 12, FOV, W, H); g = cv2.cvtColor(o, cv2.COLOR_BGR2GRAY).astype(float); sky = np.median(g[:H // 4][g[:H // 4] >= np.percentile(g[:H // 4], 60)]); dark = g < .72 * sky
    frac = cv2.blur(dark.mean(1).astype(np.float32).reshape(-1, 1), (1, 15)).ravel()
    def top(t):   # going up from just over the far bank, the last elevation still that full (a gap of 1.5 degrees ends it)
        best, miss = 1.5, 0
        for e in np.arange(1.5, 30, .5):
            if frac[row(e)] > t: best, miss = e, 0
            else: miss += 1
            if miss > 3: break
        return 1.75 + d * math.tan(math.radians(best))
    h = min(5.0, max(1.2, top(.5))); tall = min(6.0, max(h, top(.22))); band = dark[row(math.degrees(math.atan((h - 1.75) / d)) if h > 2 else 2):row(1.0)]
    full = float(band.mean()) if band.size else .4
    px = o[row(8):row(-6)][dark[row(8):row(-6)]]; tint = px.mean(0)[::-1] if len(px) else np.array([60., 55, 50])
    q.update(h=round(h, 1), tall=round(tall, 1), dens=round(min(1.35, max(.3, full * 1.6)), 2), by=i[:8]); tints.append((q, tint))
base = np.mean([t for _, t in tints], axis=0)
for q, t in tints:
    r = t / base; lum = float(r.mean()); q['tint'] = [round(float(np.clip(lum * (1 + 2.2 * (c / lum - 1)), .6, 1.5)), 2) for c in r]
json.dump(S, open(ROOT + '/src/part-shrubs.json', 'w'), separators=(',', ':'))
hs = [q['h'] for q, _ in tints]; ds = [q['dens'] for q, _ in tints]
print(len(tints), 'clumps measured; h', min(hs), '..', max(hs), 'median', float(np.median(hs)), 'dens', min(ds), '..', max(ds), 'with single tall stems', sum(q['tall'] > q['h'] + .8 for q, _ in tints))
