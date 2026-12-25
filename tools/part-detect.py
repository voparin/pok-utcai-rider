"""Independent list of what stands in the Romai part: Mapillary's detections on every panorama, each a bearing and (from its foot) a distance, gathered where several camera places agree.
Does not look at our own marks until the end, where the two lists are compared. Writes photos/part/candidates.json; prints both differences.
  python tools/part-detect.py"""
import json, math, os, sys, collections
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import partview as V
KIND = {'pole': ('object--support--utility-pole', 'object--support--pole', 'object--street-light'), 'bin': ('object--trash-can',), 'bench': ('object--bench',), 'sign': ('object--sign--', 'object--traffic-sign--', 'object--banner', 'regulatory--', 'information--', 'warning--'),
        'box': ('object--junction-box',), 'hydrant': ('object--fire-hydrant',), 'mail': ('object--mailbox',), 'manhole': ('object--manhole', 'object--catch-basin'), 'rack': ('object--bike-rack',), 'boat': ('object--vehicle--boat',), 'block': ('construction--barrier--concrete-block',)}
MARK = {'pole': 'ul', 'bin': 'n', 'bench': ['b', 'pb', 'k'], 'sign': 'i', 'manhole': ['mh'], 'rack': 'r', 'box': ['bx'], 'mail': ['bx']}
hits = collections.defaultdict(list); cams = []
for i, m in V.L.items():
    if not m['pano'] or not m['solved'] or i not in V.DET or 'computed_rotation' not in V.DET[i]: continue
    n = len(cams); cams.append((m['x'], m['z'], m['date'], i, m['seq']))
    for name, r in V.detections(i):
        k = next((k for k, v in KIND.items() if name.startswith(v)), None)
        if not k: continue
        D = V.dirs(i, r[:, 0], r[:, 1]); a = np.arctan2(D[:, 0], D[:, 1]); el = np.arctan2(D[:, 2], np.hypot(D[:, 0], D[:, 1])); c = math.atan2(np.sin(a).sum(), np.cos(a).sum()); lo = float(el.min())
        if name.startswith('object--support') or k == 'pole':        # a leaning outline: the bearing of the foot counts
            f = el < lo + .15 * (el.max() - lo) + 1e-6; c = math.atan2(np.sin(a[f]).sum(), np.cos(a[f]).sum())
        hang = lo > math.radians(-3.5)                                   # foot not on the ground nearby: bearing only
        hits[k].append((n, c, None if hang else V.CAM / math.tan(-lo), float(el.max())))
C = np.array([(c[0], c[1]) for c in cams]); out = []
print('panoramas', len(cams))
for k, H in hits.items():
    c = C[[h[0] for h in H]]; b = np.array([h[1] for h in H]); d = np.array([h[2] or np.nan for h in H]); S = np.sin(b); K = -np.cos(b); used = np.zeros(len(H), bool)
    seeds = [(c[j, 0] + S[j] * d[j], c[j, 1] + K[j] * d[j]) for j in np.flatnonzero(d < 16)]
    def near(p, wide):
        r = np.array(p) - c; t = r[:, 0] * S + r[:, 1] * K; off = np.abs(r[:, 0] * K - r[:, 1] * S); ok = (t > .8) & (t < 18) & (off < wide + .015 * t) & ~used
        return ok & (np.isnan(d) | (np.abs(d - t) < .35 * t + .7)), off, t
    def solve(p):
        for w in (.9, .7, .5):
            ok, off, t = near(p, w); j = np.flatnonzero(ok)
            if len(j) < 3: return None
            A = np.stack([K[j], -S[j]], 1) / (t[j, None] + 2); q = ((A * c[j]).sum(1)); G = A.T @ A
            if np.linalg.cond(G) > 60: return None
            q = np.linalg.solve(G, A.T @ q)
            if math.hypot(q[0] - p[0], q[1] - p[1]) > 3: return None
            p = q
        ok, off, t = near(p, .5); j = np.flatnonzero(ok); pl = []; seqs = {cams[H[u][0]][4] for u in j}
        for u in j:
            if all(math.hypot(*(c[u] - q)) > 2 for q in pl): pl.append(c[u])
        return (len(pl), len(seqs), tuple(p), j, float(np.sqrt((off[j] ** 2).mean()))) if len(pl) >= 3 else None
    R = [s for s in (solve(p) for p in seeds) if s]
    while R:
        best = max(R, key=lambda s: (s[0], s[1])); j = best[3]; used[j] = True; p = best[2]; dc = np.hypot(*(C - p).T); see = (dc > 1.5) & (dc < 9); ids = sorted(j, key=lambda u: abs(math.hypot(*(c[u] - p)) - 5))
        days = sorted({cams[H[u][0]][2] for u in j}); out.append(dict(k=k, x=round(float(p[0]), 2), z=round(float(p[1]), 2), places=best[0], seqs=best[1], photos=len(j), could=int(see.sum()), share=round(len({H[u][0] for u in j if dc[H[u][0]] < 9}) / max(1, see.sum()), 2), res=round(best[4], 2), first=days[0], last=days[-1], newest_near=max([cams[n][2] for n in np.flatnonzero(see)] + ['']), top=round(max(V.CAM + math.tan(H[u][3]) * math.hypot(*(c[u] - p)) for u in j), 1), ids=[cams[H[u][0]][3] for u in ids[:5]]))
        R = [s2 for s2 in (solve(s[2]) if np.intersect1d(s[3], j).size else s for s in R) if s2]
out = [o for o in out if -640 < o['z'] < 430]
json.dump(out, open(V.P + 'candidates.json', 'w'), indent=0)
T = json.load(open(V.ROOT + '/tools/part-evidence.json')); reach = 2
for k in KIND:
    o = [q for q in out if q['k'] == k]; m = [t for t in T if t['k'] in MARK.get(k, [])]
    f = lambda a, L: min([math.hypot(a['x'] - b['x'], a['z'] - b['z']) for b in L] + [99])
    un = [q for q in o if f(q, m) > reach]; lone = [t for t in m if f(t, o) > reach]
    print(f"{k:8} detections {len(hits[k]):5}  spots {len(o):4}  strong(2+ sequences, 5+ places) {sum(q['seqs'] > 1 and q['places'] > 4 for q in o):4} | marked {len(m):3}, met {len(m) - len(lone):3} | spots not marked {len(un)}, strong {sum(q['seqs'] > 1 and q['places'] > 4 for q in un)}")
