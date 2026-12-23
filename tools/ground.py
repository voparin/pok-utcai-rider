"""Corrects the map's ground by the photos (photos/ground.npz of surface.py). Writes src/ground.json:
 moves  [x, z, new x, new z] vertices of footways that photos show beside the mapped line;  widths {first vertex: width}
 bays   outlines of asphalt that photos show under and round parked cars where the map has none
 drop   parked cars that stand on lawn or on unseen ground: nothing shows a parking place there
python tools/ground.py paths ; node tests/surface.mjs ; python tools/ground.py bays"""
import sys, os, json, math, numpy as np, cv2
from scipy import ndimage as nd
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'; X0, Z0 = -560, -470; H, W = 1720, 2160; F = R + 'src/ground.json'
s = np.load(R + 'photos/ground.npz')['s']; s = np.array([nd.gaussian_filter(a, .8) for a in s]); M = json.load(open(R + 'src/map.json')); OUT = json.load(open(F)) if os.path.exists(F) else {}
at = lambda x, z: s[:, np.clip(((z - Z0) * 2).astype(int), 0, H - 1), np.clip(((x - X0) * 2).astype(int), 0, W - 1)]
if sys.argv[1] == 'paths':
    fixed = {tuple(w['p'][i:i + 2]) for w in M['roads'] if w['k'] not in ('footway', 'path') for i in range(0, len(w['p']), 2)}; mv = {}; wid = {}; m0 = m1 = 0; O = np.arange(-3.5, 3.6, .25)
    for w in M['roads']:
        if w['k'] != 'footway': continue
        p = np.array(w['p'], float).reshape(-1, 2); L = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
        if L[-1] < 8: continue
        t = np.arange(0, L[-1], .5); x, z = np.interp(t, L, p[:, 0]), np.interp(t, L, p[:, 1]); tx, tz = np.gradient(x), np.gradient(z); n = np.hypot(tx, tz) + 1e-9; nx, nz = -tz / n, tx / n; g = np.array([at(x + nx * q, z + nz * q) for q in O]); T = []; WW = []
        for c in np.arange(0, L[-1] + 6, 12):
            k = np.abs(t - c) < 14; a = g[:, :, k].sum(2); f = a[:, 1] / (a.sum(1) + k.sum() * .4); f = np.convolve(f, np.ones(5) / 5, 'same'); i = int(f.argmax()); z0 = len(O) // 2
            if a[:, 1].sum() < k.sum() * 2 or f[i] < .3 or abs(O[i]) > 3 or f[i] < f[z0] + .06: T.append((c, 0. if f[z0] > .25 else np.nan)); continue
            T.append((c, float(O[i]))); l = r = i
            while l > 0 and f[l - 1] > f[i] * .55: l -= 1
            while r < len(O) - 1 and f[r + 1] > f[i] * .55: r += 1
            WW.append((r - l) * .25)
        T = np.array(T); ok = ~np.isnan(T[:, 1])
        if not ok.any() or not np.abs(T[ok, 1]).max(): continue
        o = np.interp(L, T[ok, 0], nd.median_filter(T[ok, 1], 3, mode='nearest')); m0 += 1
        for j, q in enumerate(p):
            i = min(len(t) - 1, int(L[j] * 2)); v = tuple(w['p'][2 * j:2 * j + 2])
            if v in fixed or v in mv or abs(o[j]) < .3: continue
            mv[v] = (round(float(q[0] + nx[i] * o[j]), 1), round(float(q[1] + nz[i] * o[j]), 1)); m1 += 1
        if len(WW) > 1: wid['%s,%s' % tuple(w['p'][:2])] = round(min(3.4, max(1.4, float(np.median(WW)))), 1)
    OUT = {'moves': [[*k, *v] for k, v in mv.items()], 'widths': wid, 'bays': [], 'drop': []}; print(m0, 'footways moved,', m1, 'vertices, widths', sorted(wid.values()))
else:
    G = np.fromfile(R + 'photos/gameground.bin', np.uint8).reshape(H, W); assert (G > 0).mean() > .1, 'empty ground: restart the dev server'; cars = json.load(open(R + 'src/parked.json'))['cars']; tot = s.sum(0); share = s[0] / (tot + .3); hard = (share > .55) & (tot > .8); under = np.zeros((H, W), np.uint8); allc = np.zeros((H, W), np.uint8); drop = []
    # two or more cars together outside the walls really park there: the 24 largest such groups were looked at on the photos and 22 are parked there, on asphalt, grass pavers or bare earth, which the surface votes take for lawn; the smaller groups follow the same rule unchecked
    P_ = np.array([c[:2] for c in cars]); NOT = [(393.8, -145.3), (66.3, -275.2)]; kin = lambda c: (np.hypot(*(P_ - c[:2]).T) < 8).sum() > 1 and all(math.hypot(c[0] - a, c[1] - b) > 9 for a, b in NOT)
    for c in cars:
        a = math.radians(c[2]); r = np.round(cv2.boxPoints((((c[0] - X0) * 2 - .5, (c[1] - Z0) * 2 - .5), (2.3 * 2, 4.9 * 2), -c[2]))).astype(np.int32)
        l = (max(0, r[:, 0].min() - 1), max(0, r[:, 1].min() - 1), r[:, 0].max() + 2, r[:, 1].max() + 2); m = np.zeros((l[3] - l[1], l[2] - l[0]), np.uint8); cv2.fillPoly(m, [r - [l[0], l[1]]], 1); sl = slice(l[1], l[3]), slice(l[0], l[2]); m = m[:G[sl].shape[0], :G[sl].shape[1]] > 0; g = G[sl][m]; v = s[(slice(None), *sl)][:, m].sum(1)
        if (g == 3).mean() > .04: drop.append(c[:2] + ['wall']); continue
        if (g == 1).mean() > .93: allc[sl][m] = 1; continue
        if v.sum() < 4 or v.argmax() == 2: 
            if (g == 1).mean() < .88 and not kin(c): drop.append(c[:2] + ['lawn' if v.sum() >= 4 else 'unseen']); continue
        under[sl][m] = 1; allc[sl][m] = 1
    reach = cv2.dilate(under, np.ones((11, 11), np.uint8)); add = ((under > 0) | (hard & (reach > 0))) & (G != 3); add = cv2.morphologyEx(add.astype(np.uint8), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))); add[(G == 3)] = 0; old = cv2.erode((G == 1).astype(np.uint8), np.ones((3, 3), np.uint8)); add[old > 0] = 0
    hardG = ((add > 0) | (G == 1)).astype(np.uint8); shut = cv2.morphologyEx(hardG, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))); cars_near = cv2.dilate(((allc > 0) | (add > 0)).astype(np.uint8), np.ones((9, 9), np.uint8)); add[(shut > 0) & (hardG == 0) & (G != 3) & (G != 2) & (cars_near > 0)] = 1   # no blade of lawn between a parking row and its road: photos show a kerb or a gutter there
    big = cv2.resize(add * 255, None, fx=4, fy=4, interpolation=cv2.INTER_LINEAR); big = (cv2.GaussianBlur(big, (0, 0), 2) > 110).astype(np.uint8); B = []
    for c in cv2.findContours(big, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0]:
        if cv2.contourArea(c) / 64 < 2.5: continue
        q = cv2.approxPolyDP(c, 1.8, True)[:, 0]; B.append([round(float(v), 1) for a in q for v in ((a[0] + .5) / 8 + X0, (a[1] + .5) / 8 + Z0)])
    OUT['bays'] = B; OUT['drop'] = [d[:2] for d in drop]; import collections; pol = np.zeros_like(big); [cv2.fillPoly(pol, [np.round((np.array(p).reshape(-1, 2) - [X0, Z0]) * 8).astype(np.int32)], 1) for p in B]; print('filled by mistake inside rings', round(float(((pol > 0) & (big == 0)).sum()) / 64), 'm2;', len(B), 'bays', round(big.sum() / 64), 'm2; cars left out', dict(collections.Counter(d[2] for d in drop)))
json.dump(OUT, open(F, 'w'), separators=(',', ':')); print(os.path.getsize(F), 'bytes')
