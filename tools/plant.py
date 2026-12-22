"""Joins every source of greenery into src/trees.json, best first:
1 trees measured in the point clouds (trees.py)   2 trunks seen touching the ground below a crown (contacts.py, carve.py)
3 crowns seen from the street behind a shrub line  4 tops of the open canopy height map (fetch-canopy.py), unless street photos see through that spot.
Shrubs and hedges come from wide ground contacts. Rows: [x, z, height, crown radius]; negative height = shrub of that height."""
import json, os, math, numpy as np
from scipy import ndimage as nd
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'; X0, Z0 = -560, -470
raw = np.load(R + 'photos/canopy.npz')['h']; h = nd.shift(raw, (-2.5, -5.5), order=1); s = nd.gaussian_filter(h, 1.1); H, W = h.shape
c = np.load(R + 'photos/carve.npz'); g1 = lambda a: nd.gaussian_filter(a, .7); q = np.array([g1(v) / (g1(l) + .25) for v, l in zip(c['veg'], c['look'])]); look = np.array([g1(l) for l in c['look']]); LAY = [.7, 1.6, 3, 5, 7.5, 10.5, 14, 18]
o = np.load(R + 'photos/contacts.npz')['o']; o = o[:, :H * 2, :W * 2]; thin, wide, seen = nd.gaussian_filter(o[0], 1.1), nd.gaussian_filter(o[1], 1), nd.gaussian_filter(o[3], 1.1)
import cv2
M = json.load(open(R + 'src/map.json')); bad = np.zeros((H, W), np.uint8)
for b in M['b']: cv2.fillPoly(bad, [np.round(np.array(b['p']).reshape(-1, 2) - [X0, Z0]).astype(np.int32)], 1)
for w in M['roads']: cv2.polylines(bad, [np.round(np.array(w['p']).reshape(-1, 2) - [X0, Z0]).astype(np.int32)], False, 1, max(1, int(w['w'])))
crown = np.maximum(q[3], q[4]); clear = (np.maximum.reduce([q[3], q[4], q[5]]) < .3) & (look[4] > 2)
def height(x, z):   # highest layer that nearly every photo calls green, blended with the canopy map
    y, u = int(z - Z0), int(x - X0); v = q[:, max(0, y - 1):y + 2, max(0, u - 1):u + 2].mean((1, 2)); top = 4.
    for k, l in enumerate(LAY):
        if k > 2 and v[k] > .62: top = l + 1.5
    m = float(s[y, u]) * 1.5; return min(20., max(4.5, top if m < 3 else (top + m) / 2))
grid, out, count = {}, [], {}
def near(x, z, d): return any((a - x) ** 2 + (b - z) ** 2 < d * d for i in (-1, 0, 1) for j in (-1, 0, 1) for a, b in grid.get((int(x // 6) + i, int(z // 6) + j), ()))
def add(x, z, hh, r, src): grid.setdefault((int(x // 6), int(z // 6)), []).append((x, z)); out.append([round(float(x), 1), round(float(z), 1), round(float(hh), 1), round(float(r), 1)]); count[src] = count.get(src, 0) + 1
for t in json.load(open(R + 'photos/trees.json')):
    if t[4] >= 2 and t[2] > 2.5: add(t[0], t[1], min(t[2], 24), max(1.5, t[3]), 'cloud')
rate = thin / (seen + .8); pk = (rate == nd.maximum_filter(rate, 5)) & (rate > .055) & (thin > .35)
for r, i, j in sorted(((rate[i, j], i, j) for i, j in zip(*np.nonzero(pk))), reverse=True):
    x, z = j / 2 + X0 + .25, i / 2 + Z0 + .25; y, u = int(z - Z0), int(x - X0)
    if crown[y, u] > .5 and not bad[y, u] and not near(x, z, 2.8): hh = height(x, z); add(x, z, hh, min(4.5, 1.2 + hh * .22), 'trunk')
front = nd.binary_dilation((crown < .4) & (look[4] > 1), iterations=7); g = np.random.default_rng(3); full = np.minimum(q[3], q[4]) > .8
for _ in range(60000):
    y, u = int(g.integers(2, H - 2)), int(g.integers(2, W - 2))
    if full[y, u] and front[y, u] and not bad[y, u] and look[4][y, u] > 1.5:
        x, z = u + X0 + g.random(), y + Z0 + g.random(); hh = height(x, z)
        if not near(x, z, 4.6): add(x, z, hh, min(4.5, 1.2 + hh * .22), 'crown')
peak = sorted(((s[z, x], x, z) for z, x in zip(*np.nonzero((s == nd.maximum_filter(s, 5)) & (s > 2.6)))), reverse=True)
fill = [(s[z, x], x, z) for z, x in zip(g.integers(0, H, 60000), g.integers(0, W, 60000)) if s[z, x] > 4]
for v, x, z in peak + fill:
    d = min(6., 3.6 + v * .16); X, Z = x + X0 + .5, z + Z0 + .5
    if not clear[z, x] and not near(X, Z, d): add(X, Z, max(3.2, v * 1.5), min(5., d * .62), 'canopy')
n = len(out); rw = wide / (seen + .8); taken = np.zeros_like(rw, bool)
for r, i, j in sorted(((rw[i, j], i, j) for i, j in zip(*np.nonzero((rw == nd.maximum_filter(rw, 3)) & (rw > .06) & (wide > .5)))), reverse=True):
    y, u = min(H - 1, i // 2), min(W - 1, j // 2)
    if taken[i, j] or bad[y, u] or q[1][y, u] < .35: continue
    a = slice(max(0, i - 2), i + 3), slice(max(0, j - 2), j + 3); taken[a] = True; tall = q[2][y, u] > .6; low = q[1][y, u] < .55
    out.append([round(j / 2 + X0 + .25, 1), round(i / 2 + Z0 + .25, 1), -(2.4 if tall else .9 if low else 1.6), 1]); count['shrub'] = count.get('shrub', 0) + 1
# thicket: where photos see green from knee to crown height just behind the edge, fill the undergrowth
thick = (np.minimum(q[1], q[2]) > .78) & (q[3] > .6) & nd.binary_dilation((q[2] < .45) & (look[2] > 1), iterations=5) & (look[2] > 1.2) & (bad == 0); seenb = {}
for y, u in g.permutation(np.argwhere(thick)):
    k = (u // 2, y // 2)
    if any((k[0] + a, k[1] + b) in seenb for a in (-1, 0, 1) for b in (-1, 0, 1)): continue
    seenb[k] = 1; out.append([round(float(u + X0 + g.random()), 1), round(float(y + Z0 + g.random()), 1), -round(float(1.7 + g.random() * 1.1), 1), 1]); count['thicket'] = count.get('thicket', 0) + 1
json.dump(out, open(R + 'src/trees.json', 'w'), separators=(',', ':')); a = np.array(out[:n]); print(count, 'trees', n, 'height', np.percentile(a[:, 2], [10, 50, 90]).round(1), os.path.getsize(R + 'src/trees.json'))
