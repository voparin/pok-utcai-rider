"""Turns tools/part-marks.txt (feet marked on unrolled panoramas) into src/part-things.json: a ray from the camera (1.8 m over the ground where it stood) through the mark, down to the
ground of src/terrain.js. Marks farther than 24 m are dropped (a pixel there is over a metre); of the same thing seen twice the nearer sight counts."""
import json, math, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
L = {m['id']: m for m in json.load(open(ROOT + '/photos/part/list.json'))}
PART = json.load(open(ROOT + '/src/part.json'))
import numpy as np, cv2
DET = {}
for l in open(ROOT + '/photos/part/detections.jsonl'):
    try: d = json.loads(l)
    except Exception: continue
    DET[d['id']] = d
# the pictures are levelled by their solved rotation (partview.uv), so az/elevation on the strip are world angles already
def shoreX(z):
    P = PART['shore']; i = 1
    while i < len(P) - 1 and z > P[i][1]: i += 1
    a, b = P[i - 1], P[i]; return a[0] + (b[0] - a[0]) * max(0, min(1, (z - a[1]) / ((b[1] - a[1]) or 1)))
PROF = [[-12, -4.6], [2, -2.55], [13, -1.9], [20, 0]]
def drop(x, z):
    d = shoreX(z) - x
    if d >= PROF[-1][0]: return 0
    for a, b in zip(PROF, PROF[1:]):
        if d <= b[0]: t = max(0, (d - a[0]) / (b[0] - a[0])); return a[1] + (b[1] - a[1]) * t
    return 0
def foot(cam, az, el):
    y0 = drop(*cam) + 1.8; s, c = math.sin(math.radians(az)), math.cos(math.radians(az)); t = math.tan(math.radians(el)); d = .5
    while d < 40:
        x, z = cam[0] + s * d, cam[1] - c * d
        if y0 + d * t <= drop(x, z): return x, z, d
        d += .1
    return None
# a section that was read again (tools/part-section.txt, tools/part-vetted.json): from the older marks only its trunks and scrub are kept
AGAIN = (-640, -530)
inside = lambda z: AGAIN[0] <= z < AGAIN[1]
pts, lines, fixed = [], [], []
def cross(obs):  # where the bearings (panorama, azimuth) cross, least squares
    A = np.array([[math.cos(math.radians(a)), math.sin(math.radians(a))] for i, a in obs]); b = np.array([A[n] @ (L[i]['x'], L[i]['z']) for n, (i, a) in enumerate(obs)])
    return [float(v) for v in np.linalg.lstsq(A, b, rcond=None)[0]]
full = lambda pid: next(q for q in L if q.startswith(pid) and os.path.exists(ROOT + '/photos/part/pano/' + q + '.jpg'))
def point(kind, x, z, face, obs):
    i, a = obs[0]
    return {'k': kind, 'x': round(x, 1), 'z': round(z, 1), 'd': round(math.hypot(x - L[i]['x'], z - L[i]['z']), 1), 'face': face, 'from': i, 'az': a, **({'also': [list(o) for o in obs[1:]]} if len(obs) > 1 else {})}
FACE = {'i': 270, 'pi': 270, 'pg': 0, 'fl': 90, 'u': 90, 'ab': 100, 'vb': 180, 'g': 270, 'dr': 180, 'hb': 175, 'fb': 140, 'ps': 100, 'fs': 260, 'mc': 120, 'nb': 270, 'n': 90, 'b': 90, 'cm': 270, 'bk': 90, 'pp': 0, 't': 270}
for v in json.load(open(ROOT + '/tools/part-vetted.json')):
    if v['decision'] != 'real' or not v['kind']: continue
    obs = [[i, round(math.degrees(math.atan2(v['x'] - L[i]['x'], L[i]['z'] - v['z'])) % 360, 1)] for i in v['photos']]
    fixed.append(point(v['kind'], v['x'], v['z'], FACE[v['kind']], obs))
rows = [(False, r) for r in open(ROOT + '/tools/part-marks.txt')] + [(True, r) for r in open(ROOT + '/tools/part-section.txt')]
for new, row in rows:
    row = row.strip()
    if not row or row[0] == '#': continue
    if row[0] == '@':
        head, body = row[1:].split('|'); kind, face = head.split(); obs = [[full(t.split(':')[0]), float(t.split(':')[1])] for t in body.split()]
        x, z = cross(obs); fixed.append(point(kind, x, z, int(face), obs)); continue
    head, body = row.split('|'); k, pid, side = head.split()
    i = next(q for q in L if q.startswith(pid) and os.path.exists(ROOT + '/photos/part/pano/' + q + '.jpg')); m = L[i]; cam = (m['x'], m['z'])
    a0, off = (0, 0) if side == 'E' else (180, 306); off += 612 * int(k)
    ang = lambda x, y: (a0 + x / 10, 8 - (y - off) / 10)
    for tok in body.split():
        f = tok.split(',')
        if f[0] == 'L':
            q = []
            for p in f[2:]:
                x, y = map(float, p.split('/')); r = foot(cam, *ang(x, y))
                if r and r[2] < 26: q.append([round(r[0], 1), round(r[1], 1)])
                elif len(q) > 1: lines.append({'k': f[1], 'p': q, 'from': pid}); q = []
                else: q = []
            if len(q) > 1: lines.append({'k': f[1], 'p': q, 'from': pid})
            continue
        kind, x, y, w = f[0], float(f[1]), float(f[2]), float(f[3]); az, el = ang(x, y)
        if not -30 < el < 8: sys.exit(f'mark off its row: {pid} {side} {tok}')
        r = foot(cam, az, el)
        if not r or r[2] > 24: continue
        if not new and inside(r[1]) and kind not in ('t', 'p', 'v', 'c', 'bs'): continue  # read again
        e = {'k': kind, 'x': round(r[0], 1), 'z': round(r[1], 1), 'd': round(r[2], 1), 'face': round((az + 180) % 360), 'from': i, 'az': round(az % 360, 1)}
        if w: e['w'] = round(2 * r[2] * math.tan(math.radians(w / 20)), 2)
        pts.append(e)
# one thing seen from two places
group = lambda k: 'tree' if k in 'tpvc' else k
out = []
for e in sorted(pts, key=lambda e: e['d']):
    tol = {'tree': 1.4 + e['d'] * .08, 'bs': 2.2, 'u': 2 + e['d'] * .1, 'k': 2.2, 'fp': 1.2, 'l': 1.6}.get(group(e['k']), 1.8 + e['d'] * .08)
    same = next((o for o in out if group(o['k']) == group(e['k']) and math.hypot(o['x'] - e['x'], o['z'] - e['z']) < tol), None)
    if same: same.setdefault('also', []).append([e['from'], e['az']]); continue
    out.append(e)
out += fixed
lines += json.load(open(ROOT + '/tools/part-fences.json'))
# trunks crossed from at least two places (tools/part-trunks.py) replace every older trunk mark in their stretch; height and crown from tools/part-tops.txt
TRUNKS = (-640, -330)
out = [e for e in out if not (e['k'] in ('t', 'p', 'c') and TRUNKS[0] <= e['z'] < TRUNKS[1] or e['k'] == 'v' and -640 <= e['z'] < -430)]
TOPS = [r.split() for r in open(ROOT + '/tools/part-tops.txt') if r[0] != '#']
for t in json.load(open(ROOT + '/tools/part-trunks.json')):
    if not TRUNKS[0] <= t['z'] < TRUNKS[1]: continue
    obs = t['obs']; top = next((r for r in TOPS if math.hypot(float(r[0]) - t['x'], float(r[1]) - t['z']) < .7), None)
    cut = 'stump' in t['form'] or bool(top and 'stump' in top)
    e = point('st' if cut else 't', t['x'], t['z'], 0, obs); e['w'] = t['w']
    if top: e.update(h=float(top[3]), r=float(top[4]))
    if 'birch' in t['form']: e['white'] = 1
    if 'lean' in t['form']: e['lean'] = 12          # towards the river or the walk, both east: the angle is an estimate from the pictures
    out.append(e)
# clumps of bare scrub on the bank, each read as a from-to span from two places: (two bearings to its middle, radius m, height m)
for obs, r, h in (((('16115093', 131), ('19211864', 158)), 2.8, 4.0), ((('15102933', 62), ('15396052', 95)), 1.6, 4.2), ((('10415549', 113), ('46210349', 62)), 1.8, 2.4)):
    o = [[full(p), a] for p, a in obs]; x, z = cross(o); e = point('sc', x, z, 0, o); e.update(r=r, h=h)
    out = [q for q in out if not (q['k'] == 'bs' and math.hypot(q['x'] - x, q['z'] - z) < 3)] + [e]
# one pole, one board and one lamp stood 0.7-1.2 m beside their object on the overlays: (kind, old place, two bearings)
for k, (X, Z), obs in (('u', (757.1, -539.5), (('16115093', 152), ('11445877', 81.6))), ('nb', (755.1, -537.5), (('16115093', 162.2), ('11445877', 92))), ('l', (748.1, -484.9), (('16570336', 153.8), ('16899331', 46.6)))):
    o = [[full(p), a] for p, a in obs]; x, z = cross(o)
    for e in out:
        if e['k'] == k and math.hypot(e['x'] - X, e['z'] - Z) < .8: e.update(x=round(x, 1), z=round(z, 1), d=round(math.hypot(x - L[o[0][0]]['x'], z - L[o[0][0]]['z']), 1), **{'from': o[0][0], 'az': o[0][1], 'also': o[1:]})
# the swings' bar runs north-south (seen face on at az 90 from the walk); the nearer pair is brown wood with red end discs
for e in out:
    if e['k'] == 'sw' and math.hypot(e['x'] - 754.7, e['z'] + 524) < 8: e['face'] = 90; e['wood'] = 1 if e['z'] > -525 else 0
# (742.6,-553.3) crosses cleanly (four places) but lies 0.9 m inside a footway of the map: left out until one of the two is checked; (755.1,-484) is 3 cm inside the wall margin: 0.1 m east
out = [e for e in out if not (e['k'] == 't' and (math.hypot(e['x'] - 742.6, e['z'] + 553.3) < .3 or math.hypot(e['x'] - 747.5, e['z'] + 592.3) < .5))]  # the second lies on the paved path of the north grove likewise
for e in out:
    if e['k'] == 't' and math.hypot(e['x'] - 755.05, e['z'] + 484) < .3: e['x'] = 755.2
# white poplars among them, as the panoramas of 4 December show the bark
for e in out:
    if e['k'] == 't' and 745 < e['x'] < 764 and -600 < e['z'] < -582 and e['w'] < 1.0 and not (e['x'] < 752 and e['z'] > -590): e['white'] = 1; e['lean'] = 12   # the leaning pale grove
# the thin tree that carries the heart sign (ts, 768.2,-594.3), crossed from the two panoramas that show it
e = point('t', 768.2, -594.4, 0, [[full('29345915'), 143.7], [full('14460728'), 33.1]]); e['w'] = .2; out.append(e)
# The Lido garden (panoramas of 4 and 8 December; positions good to about 1.5 m): every round stone planter with the tree that stands in it - one is empty on the pictures -,
# the two planes behind the thujas, the two dark cypresses and three flagpoles of the yard (each flagpole crossed from three places).
out = [e for e in out if not (e['k'] == 'pl' and 735 < e['x'] < 746 and -420 < e['z'] < -395)]
def seen(k, x, z, face, src, **more):
    e = point(k, x, z, face, [[full(p), a] for p, a in src]); e.update(more, fixed=1)
    if k == 't': e['x'], e['z'] = round(x, 2), round(z, 2)  # stems of one foot are centimetres apart
    out.append(e)
# (ring centres from their ground points on 16347742, 15045362 and 26592971, the camera's tilt taken off with the far waterline)
for x, z, lean, w, src in [(741.3, -412.4, 0, .36, [('16347742', 238)]), (743.6, -408.3, 10, .42, [('15045362', 253), ('26592971', 312)]), (743.6, -405.8, 0, .38, [('26592971', 265)]), (744.1, -410.4, 10, .4, [('15045362', 300)])]:
    seen('pl', x, z, 0, src); seen('td', x, z, 0, src, w=w, h=14, r=3, lean=lean)
# The bank trees of z -415..-328, several of them many stems from one foot (tools/part-stems.json: each stem with its width, lean and height, read on one panorama with the
# distance from the depression of the foot, +-2 m). The sightings they replace were single thin poles, some ten metres too far out.
out = [e for e in out if not (e['k'] in ('t', 'st') and (753 < e['x'] < 762 and -415 < e['z'] < -403 or 746 < e['x'] < 757.5 and -371.5 < e['z'] < -353))]
for t in json.load(open(ROOT + '/tools/part-stems.json')):
    seen('t', t['x'], t['z'], 0, [(t['pano'], t['az'])], w=t['w'], ls=t['ls'], h=t['h'], r=t['r'])
# the birch and the two big bare trees left of the boathouse, each crossed from 741.7,-328.9 and 740.4,-332.6
for k, x, z, h, r, w in [('p', 733.7, -330.1, 12, 3.6, .34), ('t', 725.8, -319.7, 17, 4.5, .7), ('t', 719.2, -330.4, 15, 5, .65)]:
    seen(k, x, z, 0, [(pid, round(math.degrees(math.atan2(x - cx, cz - z)) % 360, 1)) for pid, cx, cz in (('19133817', 741.7, -328.9), ('24867995', 740.4, -332.6))], h=h, r=r, w=w)
# z -330 .. -230 as the panoramas of 8 and 4 December show it (docs/naplo.md 61): the poles with their green bins, the gazebos and planters of the terrace, the conifers behind the
# padel club's fence, the young planes before it, the benches.  Marks of the old reading that these replace are dropped first.
out = [e for e in out if not (-326 < e['z'] < -227 and 690 < e['x'] < 775 and (e['k'] in ('u', 'k', 'pk', 'Sesem', 'Skalacs')))]
# marks from one photo over 16 m away that the near panoramas of December do not bear out: two bins, two stems, a board in the padel yard
GONE = [('n', 746.8, -310.0), ('t', 751.8, -292.1), ('t', 747.3, -268.5), ('Spadel', 710.7, -268.3), ('n', 743.1, -254.2)]
out = [e for e in out if not any(e['k'] == k and math.hypot(e['x'] - x, e['z'] - z) < 1 for k, x, z in GONE)]
def at_(k, x, z, pids, face=0, **more):
    seen(k, x, z, face, [(pid, round(math.degrees(math.atan2(x - cx, cz - z)) % 360, 1)) for pid, cx, cz in pids], **more)
W329, W319, W310, W301, W291, W282, W273, W264, W256, W249, W237 = [('19133817', 741.7, -328.9)], [('18302879', 740.2, -319.4)], [('17273039', 738.6, -310.2)], [('13558656', 737.4, -300.9)], [('20315016', 732.4, -290.8)], [('17519147', 731, -282.1)], [('27376100', 730, -272.8)], [('10315156', 728.8, -263.9)], [('17897249', 728.8, -253.9)], [('17095098', 725.2, -249.5)], [('17818028', 727.5, -237.5)]
for x, z, src in [(742.9, -318, W319 + W329), (742.6, -305, W301 + W310), (736.6, -290, W291 + W282), (733.2, -262.2, W264 + W256), (731.5, -245.5, W249 + W237)]: at_('u', x, z, src)
for x, z, src in [(742.6, -318.2, W319), (736.5, -290.3, W291), (733.1, -262.5, W264)]: at_('n', x, z, src)
for z, x, src in [(-252.5, 734.3, W256 + W249), (-244, 734.3, W249 + W237), (-236.3, 733.8, W237)]: at_('k', x, z, src, face=270)   # gables to the walk, benches on the north and south side (728,-244 az 80; 724,-244 az 110)
for x, z, src in [(729.8, -254, W249), (730.9, -251, W249), (730.8, -247.9, W249), (730.3, -245, W249)]: at_('pk', x, z, src)
for x, z, src in [(715, -296, W291 + W301), (713.5, -289, W291 + W282), (712.5, -282, W282 + W273), (715.5, -276, W273 + W282), (713, -267, W273 + W264), (708, -254, W256 + W249), (711, -240.5, W249 + W237)]: at_('tc', x, z, src, h=16)
for x, z, src in [(724.6, -292, W291), (724.5, -282, W282), (723.4, -272.5, W273), (721.2, -260.4, W264), (720.3, -249, W249 + W256), (717.5, -236.5, W237)]:
    out = [e for e in out if not (e['k'] == 't' and math.hypot(e['x'] - x, e['z'] - z) < 2.5)]; at_('t', x, z, src, h=11, r=3, w=.3)
for x, z, src in [(722.6, -290, W291), (717.8, -262.5, W256)]:
    if not any(e['k'] == 'b' and math.hypot(e['x'] - x, e['z'] - z) < 2.5 for e in out): at_('b', x, z, src, face=90)
# bent and forked trunks, drawn through their points (tools/part-shapes.txt -> src/part-shapes.json); they replace the straight poles read at the same feet
SHAPES = json.load(open(ROOT + '/src/part-shapes.json'))
out = [e for e in out if not (e['k'] in ('t', 'st') and any(math.hypot(e['x'] - t['x'], e['z'] - t['z']) < 1.3 for t in SHAPES))]
out = [e for e in out if not (e['k'] in ('t', 'st') and math.hypot(e['x'] - 748.4, e['z'] + 377.4) < .5)]
for t in SHAPES: seen('t', t['x'], t['z'], 0, t['obs'], w=t['w'], h=t['h'], r=t['r'], sh=t['n'], **({'white': 1} if t['n'] == 'b2pop' else {}))   # the white-stemmed poplar at (668,188)
# the willow before the boathouse, the landmark of the place: one dark trunk leaning south under a wide hanging crown (crossed from 743.5,-358, 742,-348 and 745,-367); it replaces two sightings of it
out = [e for e in out if not (e['k'] == 'v' and 725 < e['x'] < 736 and -367 < e['z'] < -356)]
seen('vh', 732.6, -360.8, 0, [('18351605', 288.75), ('29240487', 318.75), ('31412811', 253.75)], w=.75, h=10.5, r=5.6, ls=15)
seen('pl', 744.0, -401.8, 0, [('15045362', 210)])
for x, z, src in [(736.6, -423.1, [('16249394', 263), ('16347742', 323)]), (736.6, -425.4, [('16249394', 281), ('16347742', 330)])]: seen('c', x, z, 0, src)
for x, z, src in [(727.7, -417.8, [('16249394', 247.8), ('16347742', 278.8), ('11784232', 221.9)]), (732.7, -422.4, [('16249394', 258.4), ('16347742', 300.6), ('11784232', 221.9)]), (734.6, -425.1, [('16249394', 273.4), ('16347742', 312.2), ('11784232', 225)])]: seen('fp', x, z, 0, src)
# the thin scrub at the foot of the trunks seen from 745,-367 (31412811), one clump
e = point('sc', 750.2, -368.6, 0, [[full('31412811'), 74], [full('15545505'), 140]]); e.update(r=1.4, h=1.7); out.append(e)
# the two benches and the board at 748,-448 as the panorama from 743,-447.5 shows them: backs to the walk, the board edge-on
for e in out:
    if e['k'] == 'b' and -451 < e['z'] < -445: e['face'] = 100
    if e['k'] == 'i' and -450 < e['z'] < -446: e['face'] = 352
# z -430..-330, looked at on two panoramas and not to be seen there: a bench at 725,-414 and a bin at 751,-392
out = [e for e in out if not any(e['k'] == k and math.hypot(e['x'] - x, e['z'] - z) < .8 for k, x, z in (('b', 725.1, -413.8), ('n', 751.4, -391.9), ('n', 741.9, -382.5) # the wheeled bins: part.js
))]
# poles, lamps and boards read again on 15 cm ticks from two or three panoramas (tools/part-fixed.json: kind, old place, bearings): placed there, and not crossed again by part-evidence.py
for k, X, Z, o in json.load(open(ROOT + '/tools/part-fixed.json')):
    x, z = cross(o); near = [e for e in out if e['k'] == k and math.hypot(e['x'] - X, e['z'] - Z) < 1.6]
    if near:
        e = min(near, key=lambda e: math.hypot(e['x'] - X, e['z'] - Z))
        e.update(x=round(float(x), 1), z=round(float(z), 1), fixed=1, d=round(math.hypot(x - L[o[0][0]]['x'], z - L[o[0][0]]['z']), 1), **{'from': o[0][0], 'az': o[0][1], 'also': o[1:]})
    else: print('fixed: not found', k, X, Z)
# the count of z -430..-330, each line on two pictures: a bush where a tall tree stood by the old marks;
# the board and the book column, which src/part.js draws itself, and the second entries of a bench, a pallet seat and the forked tree with the notice
e = point('sc', 747.3, -373.1, 0, [[full('18921815'), 14]]); e.update(r=1.2, h=2.5)
out = [e for e in out if not any(e['k'] == k and math.hypot(e['x'] - x, e['z'] - z) < r for k, x, z, r in [('i', 739.9, -427.4, 1.2), ('i', 751.0, -419.0, 1.6), ('b', 731.7, -400.2, .5), ('pb', 731.4, -361.5, .5), ('t', 747.3, -373.1, .5), ('t', 763.6, -426.0, .4)])] + [e]
# z -230 .. -130 (docs/naplo.md 61): each old mark of one photo from far away looked at on a crop of its own; lamps, the terrace rail and the flagpoles as the near panoramas show them
def near_(e, k, x, z, r=1.0): return e['k'] == k and math.hypot(e['x'] - x, e['z'] - z) < r
NOT_THERE = [('um', 704.9, -211.3), ('t', 732.0, -208.9), ('fp', 733.5, -191.8), ('l', 708.9, -195.3), ('u', 714.0, -190.2), ('u', 716.4, -148.6), ('bs', 699.7, -152.0), ('fp', 694.7, -163.7), ('fp', 697.3, -163.4), ('fp', 699.9, -163.3),
             ('fp', 702.1, -163.2), ('t', 714.0, -161.1), ('fp', 697.2, -150.8), ('fp', 699.2, -149.9), ('n', 726.2, -148.8), ('t', 694.5, -143.1), ('bs', 694.8, -134.3),
             # z -130..-30: no crop shows them (tools/part-disposition.json 'removed'); the thickets between -115 and -75 are now drawn from the measured shrubs
             ('t', 725.9, -123.9), ('t', 721.5, -107.1), ('t', 715.5, -79.1), ('t', 700.5, -79.8), ('t', 713.9, -32.5), ('t', 710.9, -30.5), ('bs', 729.5, -115.5), ('bs', 723.9, -111.7), ('bs', 712.1, -107.1),
             ('bs', 718.5, -100.1), ('bs', 719.4, -93.6), ('bs', 717.9, -86.5), ('bs', 714.3, -84.7), ('bs', 722.4, -78.2), ('n', 706.9, -68.0), ('p', 697.2, -72.6),
             # z -30..80: the bank's lone bush sightings are now the measured thickets (part-shapes.txt), the straight poles the shaped trunks; 698.9,7 is the wooden pole, 674.3,76.1 a utility pole
             ('bs', 697.1, -2.7), ('bs', 701.6, -2.6), ('bs', 705.6, 0.1), ('bs', 705.1, 14.9), ('bs', 704.2, 24.4), ('bs', 707.1, 30.8), ('bs', 709.3, 43.3), ('bs', 703.9, 51.9), ('bs', 701.7, 50.4), ('bs', 702.7, 64.8), ('bs', 701.2, 71.3), ('bs', 702.5, 77.5),
             ('t', 705.4, 6.0), ('t', 711.0, -23.8), ('t', 710.5, 26.2), ('t', 701.3, 57.0), ('t', 701.3, 73.2), ('p', 697.7, 2.3), ('u', 698.9, 7.0), ('u', 699.0, 57.2), ('t', 674.3, 76.1), ('n', 708.6, 24.3),
             ('v', 676.6, 83.5), ('Smotor', 707.0, -15.0), ('n', 707.9, -17.2), ('i', 707.9, -20.2), ('i', 708.9, 37.8), ('bs', 684.5, 31.1),   # no weeping tree there on 30534069: a bare bush and the long house's gate
             # replaced by what stands there (src/part.js lane()): the green park benches are beer sets; the pole, bin and hydrant at the slipway measured again
             ('b', 700.8, -93.0), ('b', 700.2, -96.1), ('b', 701.0, -87.8), ('u', 717.3, -112.8), ('u', 707.5, -60.2), ('n', 707.0, -61.6), ('x', 712.3, -59.4), ('u', 691.9, -68.1), ('n', 691.0, -51.7), ('bs', 703.5, -89.5), ('bs', 703.3, -85.5), ('u', 703.6, -38.6),
             ('bt', 700.6, -29.7),   # a boat on its trailer stood here on 8 December only (17 November: none, nor on any other date)
             # the west side's one-picture trunks: each is now a tree of the belt, placed by crossed bearings
             ('t', 678.4, 65.3), ('t', 677.4, 67.6), ('t', 676.5, 70.3), ('t', 683.4, 42.0), ('t', 688.4, 8.9), ('t', 684.0, 25.8), ('t', 703.1, 22.9),
             # z 80..180 (tools/part-walk.json): the grey concrete poles were wooden ones (src/part.js), one of them built twice; duplicates and displaced sightings of trees crossed there
             ('u', 676.6, 88.1), ('u', 685.5, 121.5), ('u', 669.7, 142.8), ('u', 673.6, 172.8), ('p', 674.8, 161.8), ('p', 675.6, 164.8), ('t', 668.8, 127.1), ('t', 675.4, 123.3), ('c', 671.9, 118.8), ('t', 689.7, 138.5), ('t', 693.8, 107.4)]   # a boat on its trailer stood here on 8 December only (17 November: none, nor on any other date)
out = [e for e in out if not any(near_(e, *g) for g in NOT_THERE) and not (e['k'] == 'l' and -232 < e['z'] < -200 and e['x'] > 725)]
# the yard's board on the bank at the mouth of Aelia Sabina koz with its bin and the small white plate (14720086, 8 December: three rays agree at 701.6,-16; the earlier one-photo reading was 6 m too far out)
for k, x, z, face, a in (('Smotor', 701.6, -15.6, 274, 92), ('n', 701.5, -16.9, 263, 101), ('i', 702.6, -18.6, 250, 112)): seen(k, x, z, face, [('14720086', a)])
# the west side's belt (tools/part-belt.py crosses the trunk readings; heights read off the panoramas): kind, place, trunk width, height, crown radius, the bearings
BELT = [('t', 687.2, 6.2, 1.3, 27, 6.5, [('14428849', 346.0), ('14720086', 201.4), ('15724387', 351.6)]),
        ('v', 677.0, 9.0, .5, 8.5, 4.5, [('46103817', 289.0), ('14428849', 315.0)]),
        ('t', 686.0, 20.6, .55, 24, 6.0, [('46103817', 228.0), ('14428849', 292.0), ('26227836', 251.4)]),
        ('t', 682.3, 42.6, 1.07, 27, 7.0, [('24111201', 307.6), ('27682343', 235.3), ('23347905', 340.8)]),
        ('t', 663.5, 33.0, .7, 12, 2.5, [('14428849', 250.7), ('19764586', 328.6), ('30534069', 334.0), ('11829753', 280.4)]),
        ('t', 683.5, 18.8, .15, 7, 1.8, [('14428849', 299.9), ('40732178', 304.1), ('26227836', 262.3)]),
        ('t', 682.5, 27.1, .41, 9, 3.0, [('40732178', 252.6), ('14428849', 247.8), ('45040652', 265.1)]),
        ('t', 680.1, 32.4, .33, 11, 3.2, [('15724387', 257.6), ('27682343', 290.3), ('14428849', 231.3)]),
        ('t', 664.2, 21.6, .48, 18, 4.5, [('46103817', 255.7), ('30236652', 244.3), ('22223801', 239.7)]),
        ('t', 670.4, 40.1, .6, 18, 4.5, [('11829753', 268.2), ('23347905', 318.4), ('26227836', 225.9)]),
        ('t', 700.0, 23.4, .4, 13, 3.0, [('14428849', 94.0), ('46103817', 140.0), ('15724387', 50.0), ('18731874', 114.5)]),   # the bank at z 21-26: the topped stub (src/part.js), the straight tree and the curved one, tools/part-cross.py
        ('t', 700.2, 26.2, .5, 12, 3.2, [('14428849', 111.0), ('46103817', 146.0), ('15724387', 64.0), ('18731874', 130.5)]),
        ('tl', 681.8, -12.3, .6, 27, 2.5, [('14720086', 256.0), ('22223801', 327.0), ('30236652', 331.3)]),
        ('tl', 670.8, 10.9, .7, 17, 2.0, [('11829753', 320.0), ('19764586', 345.0), ('30534069', 347.7)]),
        ('tl', 669.5, 14.8, .7, 18, 2.0, [('11829753', 314.3), ('19764586', 343.0), ('30534069', 345.7)]),
        ('tl', 677.9, 64.7, .58, 23, 2.3, [('19764586', 305.4), ('30534069', 331.6), ('14787347', 334.6)]),
        ('tl', 678.3, 67.4, .58, 24, 2.3, [('19764586', 294.3), ('23347905', 232.3), ('30534069', 326.8)]),
        ('tl', 677.8, 69.6, .69, 24, 2.3, [('19764586', 280.1), ('30534069', 319.1), ('23347905', 226.5)]),
        ('tl', 678.9, 71.4, .55, 22, 2.3, [('19764586', 267.9), ('14787347', 324.3), ('23347905', 218.3)]),
        ('tl', 679.4, 73.0, .52, 22, 2.3, [('19764586', 256.1), ('30534069', 311.3), ('23347905', 212.6)]),
        ('tl', 680.2, 75.3, .54, 22, 2.3, [('19764586', 238.3), ('30534069', 300.2), ('11829753', 201.4)])]
for k, x, z, w, h, r, obs in BELT: seen(k, x, z, 0, obs, w=w, h=h, r=r, sh=None)
# z 80..180: trunks crossed on the 8 December panoramas (tools/part-walk.json, part-cross.py): k x z width height crown, the panoramas
W = json.load(open(ROOT + '/tools/part-walk.json'))
for n, k, x, z, w, h, r, white in [('P1', 't', 689.7, 94.9, .4, 11, 3, 0), ('E1', 't', 689.3, 123.5, .25, 9, 2.5, 0),
        ('E4', 't', 689.6, 136.2, .3, 9, 2.8, 0), ('E3', 't', 694.4, 133.5, .3, 8, 2.8, 0), ('E5', 't', 680.5, 144.4, .25, 8, 2.2, 0), 
        ('T1', 't', 667.7, 123.9, .4, 12, 4, 0), ('T2', 't', 668.3, 119.7, .4, 12, 4, 0)]:
    obs = [(q, v[n]) for q, v in W['obs'].items() if n in v]
    seen(k, x, z, 0, obs, w=w, h=h, r=r, sh=None, **({'white': 1} if white else {}))
out = [e for e in out if not (e['k'] == 'u' and 660 < e['x'] < 690 and 80 < e['z'] < 180)]   # every pole of this stretch is drawn in src/part.js, as the wooden pole it is
# z 180..282: the trees and poles of the water's side are outlined one by one (part-shapes.txt, src/part.js); the old marks there, half of them with no evidence, are gone
W_WALK = [(180, 668.2), (200, 666.2), (225, 660.6), (240, 657.5), (255, 655.2), (270, 651.4), (282, 649.8)]
def walk_x(z): return next(x0 + (x1 - x0) * (z - a) / (b - a) for (a, x0), (b, x1) in zip(W_WALK, W_WALK[1:]) if z <= b)
out = [e for e in out if e.get('sh') or not (e['k'] in ('t', 'p', 'u', 'bs') and 180 < e['z'] <= 282 and e['x'] > walk_x(e['z']) + .5)]
for e in out:   # seen bare on the December panoramas (the colours are November's): drawn as a bare thicket (710,-125.8 az 270; 704.5,-82 az 90; 699.9,-54.8 az 90)
    if e['k'] == 'bs' and any(math.hypot(e['x'] - x, e['z'] - z) < .6 for x, z in [(703.8, -123.8), (706.3, -117.7), (711.6, -85.6), (717.4, -65.9)]): e['k'] = 'bw'
lines = [l for l in lines if not (l['k'] == 'R' and all(-232 < q[1] < -205 and q[0] > 725 for q in l['p']))]
for x, z in [(730.6, -228.0), (732.5, -226.9), (733.6, -224.9), (734.4, -223.0), (734.4, -219.3), (730.4, -210.7)]: seen('l', x, z, 270, [('24257267', round(math.degrees(math.atan2(x - 727.6, -227.1 - z)) % 360, 1))])
for x, z, pid, cx, cz in [(725.3, -208.9, '14761418', 724.8, -212.1), (732.5, -233.4, '24257267', 727.6, -227.1)]: seen('u', x, z, 0, [(pid, round(math.degrees(math.atan2(x - cx, cz - z)) % 360, 1))])
seen('k', 732.8, -229.6, 270, [('24257267', 62.0)]); seen('tc', 679.6, -136.4, 0, [('11680181', 262.0), ('16689051', 249.0)], h=12)
for x, z, az in [(687.0, -41.3, 240.0), (687.0, -46.7, 262.0)]: seen('c', x, z, 0, [('18413801', az)])   # the two dark conifers behind the yard's wall (699.5,-48.5 az 252)
# the yard's gate stands in the wall itself, over the driveway (699.9,-54.8 az 270: opening from az 252 to 288, 10 m off); the wall was marked straight across it
for l in lines:
    if l['k'] == 'G' and 50 < l['p'][0][1] < 62: l['k'] = 'Gi'   # the rusty gate with its blue-grey lower sheet (23347905)
lines = [l for l in lines if not (l['k'] == 'G' and -62 < l['p'][0][1] < -50 and 685 < l['p'][0][0] < 690)]
for l in [l for l in lines if l['k'] == 'W' and l.get('from') == '14482440']:
    lines.remove(l); lines += [{'k': 'W', 'p': [[688.6, -49.6], [688.9, -51.6]]}, {'k': 'G', 'p': [[688.9, -51.6], [689.6, -58.8]]}, {'k': 'W', 'p': [[689.6, -58.8]] + l['p'][2:]}]
# the hedge west of the paved path z 325..372: drawn in src/west.js from the 4 November panoramas; the earlier two lines ran across the path
lines = [l for l in lines if not (l['k'] == 'H' and all(628 < q[0] < 648 and 320 < q[1] < 375 for q in l['p']))]
for l in lines:   # the yacht yard's wall is lower than the one south of the stream: top at 1.35 m (702.8,-72.4 az 268)
    if l['k'] == 'W' and all(-90 < q[1] < -20 for q in l['p']): l['k'] = 'Y'
json.dump({'things': out, 'lines': lines}, open(ROOT + '/tools/part-raw.json', 'w'))
import collections
c = collections.Counter(e['k'] for e in out); print(len(pts), 'marks ->', len(out), 'things', dict(c), '| lines', len(lines), round(sum(math.dist(a, b) for l in lines for a, b in zip(l['p'], l['p'][1:]))), 'm')
w = sorted(e['w'] for e in out if e['k'] in 'tpv' and 'w' in e); print('trunk widths', w[0], w[len(w) // 2], w[-1])
