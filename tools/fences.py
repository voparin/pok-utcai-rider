"""Fence lines from OpenStreetMap (photos/fences-osm.json) with the kind read off a 360 photo of that very side (KIND: way, x, z of the spot looked at). A side nobody photographed stays a plain wire net. Writes src/fences.json: [kind, x, z, x, z, ...]."""
import json, os, numpy as np
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
KIND = [  # kind, last digits of the way, spot
  ('rail', 261171, -490, 204), ('rail', 261171, -485, 240), ('white', 617106, -160, -421), ('white', 617105, -162, -409), ('lattice', 617103, -167, -371), ('oldwood', 617106, -125, -408), ('panel', 617105, -132, -387), ('board', 617104, -132, -371),
  ('greenslat', 729159, -86, -119), ('greenslat', 729159, -62, -93), ('bars', 729159, -25, -88), ('stake', 298375, 12, -262), ('stake', 298375, 47, -261), ('bars', 298376, 30, -260), ('bars', 298378, 87, -257), ('bars', 298375, 84, -254), ('brownbars', 298378, 105, -226), ('brownbars', 298375, 95, -218),
  ('greennet', 948787, 32, -122), ('greennet', 948787, 49, -88), ('greennet', 948787, 86, -86), ('greennet', 948787, 91, -125),
  ('stonestake', 617095, 24, -379), ('stonebars', 617097, 129, -402), ('brownbars', 617096, 124, -365), ('basebars', 617091, 144, -359), ('basebars', 617092, 141, -358), ('stonebars', 617093, 141, -339), ('redwood', 617090, 151, -401),
  ('whitebars', 692656, 199, -331), ('whitebars', 692653, 259, -423), ('blacknet', 617089, 218, -405), ('basenet', 975767, 252, 286), ('basenet', 975767, 217, 296), ('basenet', 975767, 286, 276), ('basebars', 692652, 297, -386), ('bars', 218684, 340, -414), ('bars', 617085, 354, -409),
  ('whitestake', 56546, 429, -404), ('whitestake', 617081, 425, -395), ('blackstake', 56544, 447, -399), ('bars', 617084, 393, -380), ('redpicket', 617080, 457, -364), ('redpicket', 56543, 460, -339)]
E = json.load(open(R + 'photos/fences-osm.json'))['elements']; nd = {n['id']: n for n in E if n['type'] == 'node'}; out = []; used = set()
ROAD = [(np.array(r['p'][k:k + 2], float), np.array(r['p'][k + 2:k + 4], float)) for r in json.load(open(R + 'src/map.json'))['roads'] for k in range(0, len(r['p']) - 2, 2)]; side = set()
def front(a, b, p):   # a photo from the street shows the fence along the street, not the border between two gardens that ends there
    u = b - a; return any(dist(*r, p) < 17 and abs(u @ (r[1] - r[0])) > .85 * np.hypot(*u) * max(np.hypot(*(r[1] - r[0])), 1e-9) for r in ROAD)
def dist(a, b, p): t = np.clip(((p - a) @ (b - a)) / max((b - a) @ (b - a), 1e-9), 0, 1); return np.hypot(*(p - a - t * (b - a)))
for w in E:
    if w['type'] != 'way' or w.get('tags', {}).get('barrier') != 'fence': continue
    g = w.get('geometry') or [nd[i] for i in w['nodes'] if i in nd]; P = np.array([((q['lon'] - 19.0554418) * 75108, (47.5686801 - q['lat']) * 111180) for q in g]); n = len(P) - 1; kind = ['net'] * n
    for j, (k, i, x, z) in enumerate(KIND):
        if i != w['id'] % 1000000: continue
        d = [dist(P[s], P[s + 1], np.array([x, z], float)) for s in range(n)]; d = [q if front(P[t], P[t + 1], np.array([x, z], float)) else 99 for t, q in enumerate(d)]; s = int(np.argmin(d))
        if d[s] > 4: side.add(j); continue
        used.add(j); kind[s] = k; u = lambda s: (P[s + 1] - P[s]) / max(np.hypot(*(P[s + 1] - P[s])), 1e-9)
        for step in (1, -1):   # the same fence goes on round slight bends
            t = s + step
            while 0 <= t < n and kind[t] == 'net' and u(t) @ u(s) > .9 and not any(q[1] == i and q != KIND[j] and dist(P[t], P[t + 1], np.array(q[2:], float)) < 1.5 for q in KIND): kind[t] = k; t += step
    # one long side can carry several photos: every 3 m piece takes the kind of the nearest one, if that photo is on this side
    piece = []
    for q in range(n):
        L = np.hypot(*(P[q + 1] - P[q])); m = max(1, round(L / 3)); own = [K for K in KIND if K[1] == w['id'] % 1000000 and dist(P[q], P[q + 1], np.array(K[2:], float)) < 4 and front(P[q], P[q + 1], np.array(K[2:], float))]
        for t in range(m):
            A, B = P[q] + (P[q + 1] - P[q]) * t / m, P[q] + (P[q + 1] - P[q]) * (t + 1) / m; c = (A + B) / 2; piece.append((min(own, key=lambda K: np.hypot(*(c - K[2:])))[0] if own else kind[q], q, A, B))
    run = None
    for k, q, A, B in piece:
        if run and run[0] == k:
            if run[1] == q: run[2][-1] = B
            else: run[2].append(B); run[1] = q
        else:
            if run: out.append([run[0], *np.array(run[2]).round(1).ravel().tolist()])
            run = [k, q, [A, B]]
    if run: out.append([run[0], *np.array(run[2]).round(1).ravel().tolist()])
json.dump(out, open(R + 'src/fences.json', 'w'), separators=(',', ':')); L = {}
for f in out: q = np.array(f[1:]).reshape(-1, 2); L[f[0]] = L.get(f[0], 0) + np.hypot(*np.diff(q, axis=0).T).sum()
print(len(out), 'pieces, metres:', {k: round(float(v)) for k, v in sorted(L.items())}); print('front fence on the photo, but no mapped line along the street:', [KIND[j] for j in range(len(KIND)) if j not in used])
