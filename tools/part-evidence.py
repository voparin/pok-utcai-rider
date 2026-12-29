"""Evidence for every thing marked in the Romai part, and the list the game builds from (src/part-things.json).
An observation is a photo and the compass bearing from its camera to the thing: the mark it came from, further marks of the same thing, what Mapillary's detector found there
(poles, lamps, bins, benches, boards, bicycle stands), and what was read on crops of other photos (tools/part-seen.txt, made with `crops`). Bearings from two camera places cross at the thing.
  python tools/part-evidence.py                      writes tools/part-evidence.json and src/part-things.json
  python tools/part-evidence.py crops out z0 z1      sheets of crops of the things without crossing bearings between z0 and z1
  python tools/part-evidence.py holdout              a fifth of the photos left out of the fitting, then searched for every detectable thing"""
import json, math, os, sys, zlib
import numpy as np, cv2
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import partview as V
ROOT = V.ROOT
RAW = json.load(open(ROOT + '/tools/part-raw.json'))
POLE = ('object--support--utility-pole', 'object--support--pole', 'object--street-light')
CLASS = {'u': POLE, 'l': POLE, 'n': ('object--trash-can',), 'b': ('object--bench',), 'r': ('object--bike-rack',), 'mh': ('object--manhole',),
         'i': ('object--sign--advertisement', 'object--sign--store', 'object--sign--information', 'object--sign--other', 'object--traffic-sign--front', 'object--banner')}
held = lambda i: zlib.crc32(i.encode()) % 5 == 0
PANOS = sorted(i for i in V.DET if i in V.L and V.L[i]['pano'])  # flat photos project differently: left out
_det = {}
def bearings(i, names):
    """(bearing, half width) in degrees of every detection of these classes in one photo."""
    if i not in _det:
        o = []
        for name, r in V.detections(i):
            if name.startswith('object--'):
                D = V.dirs(i, r[:, 0], r[:, 1]); a = np.degrees(np.arctan2(D[:, 0], D[:, 1])); c = math.degrees(math.atan2(np.sin(np.radians(a)).sum(), np.cos(np.radians(a)).sum()))
                o.append((name, c % 360, float(np.abs((a - c + 180) % 360 - 180).max())))
        _det[i] = o
    return [(a, w) for name, a, w in _det[i] if name in names]
def aim(i, x, z):
    m = V.L[i]; return math.degrees(math.atan2(x - m['x'], m['z'] - z)) % 360, math.hypot(x - m['x'], z - m['z'])
turn = lambda a, b: (a - b + 180) % 360 - 180
def cross(obs, x, z):
    """Least-squares meeting point of the bearings [(photo, bearing)], its rms distance from them, the number of camera places and the widest angle between two bearings."""
    A, b = [], []
    for i, a in obs:
        m = V.L[i]; n = (math.cos(math.radians(a)), math.sin(math.radians(a))); A.append(n); b.append(n[0] * m['x'] + n[1] * m['z'])
    places = []
    for i, a in obs:
        m = V.L[i]
        if all(math.hypot(m['x'] - p[0], m['z'] - p[1]) > 1.5 for p in places): places.append((m['x'], m['z']))
    wide = max([abs(turn(a, c)) % 180 for _, a in obs for _, c in obs] + [0]); wide = min(wide, 180 - wide) if wide > 90 else wide
    if len(places) < 2 or wide < 8: return None
    A, b = np.array(A), np.array(b); p = np.linalg.lstsq(A, b, rcond=None)[0]
    return float(p[0]), float(p[1]), float(np.sqrt(np.mean((A @ p - b) ** 2))), len(places), wide
key = lambda e: f"{e['k']}:{e['x']:.1f}:{e['z']:.1f}"
def seen():
    o = {}
    p = ROOT + '/tools/part-seen.txt'
    if os.path.exists(p):
        for row in open(p):
            f = row.split('#')[0].split()
            if not f: continue
            o[f[0]] = [q.split('/') for q in f[1:]]     # photo prefix / bearing, or - for "looked, not there"
    return o
def detected(e, use):
    out = []
    names = CLASS.get(e['k'])
    if not names: return out
    for i in PANOS:
        if not use(i): continue
        a, d = aim(i, e['x'], e['z'])
        if not 2 < d < 13: continue
        tol = math.degrees(math.atan(.7 / d)) + 2
        near = sorted((abs(turn(b, a)), b) for b, w in bearings(i, names) if abs(turn(b, a)) < tol + min(w, 3))
        if near: out.append((i, near[0][1]))
    return out
def full(pre):
    return next(i for i in V.L if i.startswith(pre))
SH = json.load(open(ROOT + '/src/part.json'))['shore']
PROM = json.load(open(ROOT + '/src/part.json'))['prom']
def V_shore(z):
    i = 1
    while i < len(SH) - 1 and z > SH[i][1]: i += 1
    a, b = SH[i - 1], SH[i]; return a[0] + (b[0] - a[0]) * max(0, min(1, (z - a[1]) / ((b[1] - a[1]) or 1)))
def evidence():
    S, out = seen(), []
    for e in RAW['things']:
        obs = [(e['from'], e['az'])] + [tuple(q) for q in e.get('also', [])]
        read = S.get(key(e), [])
        obs += [(full(p), float(a)) for p, a in read if a != '-']
        no = sum(a == '-' for p, a in read)
        det = [] if -640 <= e['z'] < -530 and len(obs) > 1 else detected(e, lambda i: not held(i))  # a section read again: its sightings are not mixed with a neighbour's detections
        obs += sorted(det, key=lambda o: aim(o[0], e['x'], e['z'])[1])[:6]
        obs = list(dict((i, (i, a)) for i, a in obs).values())
        c = cross(obs, e['x'], e['z'])
        while c and c[2] > .8 and len(obs) > 2:       # drop the bearing that fits worst: a neighbour was taken for the thing
            worst = max(obs[1:], key=lambda o: abs(math.sin(math.radians(turn(o[1], aim(o[0], c[0], c[1])[0])))) * aim(o[0], c[0], c[1])[1]); obs.remove(worst); c = cross(obs, e['x'], e['z'])
        x, z = e['x'], e['z']
        if e.get('fixed') or e['k'] in ('t', 'st') and -640 <= z < -330 and len(obs) > 1:   # a trunk of tools/part-trunks.py is placed already: a neighbour's detection must not move it
            out.append({'key': key(e), 'k': e['k'], 'x': x, 'z': z, 'how': 'one photo' if e.get('sh') and not e.get('also') else 'crossed', 'photos': [[i, round(a, 1)] for i, a in [(e['from'], e['az'])] + [tuple(q) for q in e.get('also', [])]], 'res': None, 'date': max(V.L[i]['date'] for i, a in obs), 'thing': e}); continue
        good = c and c[2] <= .8 and math.hypot(c[0] - x, c[1] - z) < 1.5 + .15 * e['d']
        if good: x, z, how = c[0], c[1], 'crossed'
        else:
            obs = obs[:1]
            how = 'one photo' if e['d'] <= 12 else 'none'
            if read and no == len(read): how = 'not found'
        if how == 'none' and V_shore(z) - x < 1: how = 'not found'       # one far sight that puts it in the Danube: a wrong reading of the distance
        out.append({'key': key(e), 'k': e['k'], 'x': round(x, 1), 'z': round(z, 1), 'how': how, 'photos': [[i, round(a, 1)] for i, a in obs], 'res': round(c[2], 2) if good else None,
                    'date': max(V.L[i]['date'] for i, a in obs), 'thing': e})
    return out
def crops(out, z0, z1):
    E = [q for q in evidence() if q['how'] != 'crossed' and z0 <= q['z'] < z1 and q['key'] not in seen()]
    rows, names = [], []
    for n, q in enumerate(sorted(E, key=lambda q: q['z'])):
        x, z = q['thing']['x'], q['thing']['z']; used = [(V.L[q['thing']['from']]['x'], V.L[q['thing']['from']]['z'])]; T = []
        cand = sorted((i for i in V.HAVE if 2.5 < aim(i, x, z)[1] < 13 and i != q['thing']['from']), key=lambda i: (abs(aim(i, x, z)[1] - 6) - (2 if V.L[i]['date'] > '2026-11' else 0)))
        for i in cand:
            m = V.L[i]
            if any(math.hypot(m['x'] - p[0], m['z'] - p[1]) < 3 for p in used): continue
            used.append((m['x'], m['z'])); a, d = aim(i, x, z); pitch = math.degrees(math.atan2(1.0 - V.CAM, d))
            o = V.view(i, a, pitch, 40, 320, 300); cv2.line(o, (160, 0), (160, 24), (0, 255, 255), 1); cv2.line(o, (160, 276), (160, 300), (0, 255, 255), 1)
            for dx in range(-150, 151, 30): cv2.line(o, (160 + dx, 296), (160 + dx, 300), (0, 255, 255), 1)
            V.text(o, f"{i[:6]} {d:.0f}m", 36); T.append((o, i, a))
            if len(T) == 3: break
        while len(T) < 3: T.append((np.zeros((300, 320, 3), np.uint8), None, 0))
        V.text(T[0][0], f"#{n} {q['k']}", 18)
        rows.append(np.hstack([t[0] for t in T])); names.append({'n': n, 'key': q['key'], 'shots': [[t[1][:6], round(t[2], 1)] for t in T if t[1]]})
    for k in range(0, len(rows), 6):
        r = rows[k:k + 6]; cv2.imwrite(f'{out}{k // 6}.jpg', np.vstack([np.vstack([x, np.full((4, 960, 3), 255, np.uint8)]) for x in r]), [1, 78])
    json.dump(names, open(out + '.json', 'w')); print(len(rows), 'things,', (len(rows) + 5) // 6, 'sheets')
def holdout():
    E = [q for q in evidence() if q['how'] != 'none' and q['how'] != 'not found']; res = {}
    for q in E:
        if q['k'] not in CLASS: continue
        r = res.setdefault(q['k'], [0, 0, []])
        for i in PANOS:
            if not held(i): continue
            a, d = aim(i, q['x'], q['z'])
            if not 2 < d < 10: continue
            off = [abs(turn(b, a)) for b, w in bearings(i, CLASS[q['k']])]; m = min(off) if off else 999
            if m < math.degrees(math.atan(.7 / d)) + 2: r[0] += 1; r[2].append(d * math.tan(math.radians(m)))
            else: r[1] += 1
    for k, (h, m, err) in sorted(res.items()): print(k, 'hits', h, 'misses', m, 'median sideways error %.2f m' % np.median(err) if err else '-')
if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == 'crops': crops(sys.argv[2], float(sys.argv[3]), float(sys.argv[4]))
    elif len(sys.argv) > 1 and sys.argv[1] == 'holdout': holdout()
    else:
        E = evidence()
        json.dump([{k: v for k, v in q.items() if k != 'thing'} for q in E], open(ROOT + '/tools/part-evidence.json', 'w'), separators=(',', ':'))
        E2 = [q for q in E if not (-640 <= q["z"] < -430) or q['how'] == 'crossed']  # section read again: one sighting is not enough
        # a bush one has not seen is not drawn on the bank: between the walk and the water a sighting from over 12 m ('none') is left out (they stood as round yellow bushes no photograph has)
        def strip(q): P = [p for i, p in enumerate(PROM) if i == 0 or p[1] > PROM[i - 1][1]]; i = next((k for k in range(1, len(P)) if q['z'] <= P[k][1]), len(P) - 1); a, b = P[i - 1], P[i]; return a[0] + (b[0] - a[0]) * max(0, min(1, (q['z'] - a[1]) / ((b[1] - a[1]) or 1))) < q['x'] < V_shore(q['z']) + 1
        E2 = [q for q in E2 if not (q['thing']['k'] in ('bs', 'bw') and q['how'] == 'none' and strip(q))]
        keep = [{**{k: v for k, v in q['thing'].items() if k not in ('from', 'az', 'also')}, 'x': q['x'], 'z': q['z'], 'e': q['how']} for q in E2 if q['how'] != 'not found']   # 'none': one photo from over 12 m, not yet looked for in others: stays until its section is audited
        json.dump({'things': keep, 'lines': RAW['lines']}, open(ROOT + '/src/part-things.json', 'w'), separators=(',', ':'))
        import collections
        c = collections.Counter((q['k'], q['how']) for q in E); print(collections.Counter(q['how'] for q in E)); print(sorted(c.items()))
