# tools/part-shapes.txt -> src/part-shapes.json: every bent or forked bank trunk in metres. The distance of a foot is where its sight line meets the bank (the camera's tilt taken off with the far waterline);
# the other points stand at that distance, so their place and height come from the picture alone. Good to about +-2 m in distance, and the shape scales with it.
import sys, math, json, os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); sys.path.insert(0, ROOT + '/tools'); import partview as V
P = json.load(open(ROOT + '/src/part.json')); sh = sorted((z, x) for x, z in P['shore'])
def shx(z):
    for (a, x0), (b, x1) in zip(sh, sh[1:]):
        if a <= z <= b: return x0 + (x1 - x0) * (z - a) / (b - a)
    return sh[-1][1]
def ground(x, z):
    d = shx(z) - x; pr = [[-12, -4.6], [2, -2.55], [13, -1.9], [20, 0]]
    if d >= 20: return 0
    for (a, y0), (b, y1) in zip(pr, pr[1:]):
        if a <= d <= b: return y0 + (y1 - y0) * (d - a) / (b - a)
    return -4.6
def cross(cx, cz, baz, second):   # the distance along the first ray where the second one cuts it
    j, az2 = second; n = V.L[j]; a, b = math.radians(baz), math.radians(az2); u, v = (math.sin(a), -math.cos(a)), (math.sin(b), -math.cos(b))
    return ((n['x'] - cx) * v[1] - (n['z'] - cz) * v[0]) / (u[0] * v[1] - u[1] * v[0])
F = 500 / math.tan(math.radians(50)); c10, s10 = math.cos(math.radians(10)), math.sin(math.radians(10))
def ray(u, v, az):   # -> compass bearing, tangent of the elevation
    r, up = u - 500, 375 - v; h = F * c10 - up * s10; return az + math.degrees(math.atan2(r, h)), (F * s10 + up * c10) / math.hypot(h, r)
trees = []; shrubs = []; view = None; hedges = []
for line in open(ROOT + '/tools/part-shapes.txt'):
    s = line.split()
    if not s or s[0] == '#': continue
    if s[0] == 'V':
        i = next(q for q in V.HAVE if q.startswith(s[1])); az = float(s[2]); off = math.degrees(math.atan(ray(500, float(s[3]), az)[1])) + .7; view = (V.L[i]['x'], V.L[i]['z'], az, off, s[1])
    elif s[0] == 'X':   # the second bearing to the foot of the item above (tools/part-match.py)
        j = next(q for q in V.HAVE if q.startswith(s[1])); seen2 = (j, float(s[2]))
        if last == 'T': trees[-1]['X'] = seen2
        else: shrubs[-1] = shrubs[-1][:4] + (seen2,)
    elif s[0] == 'M': trees[-1]['M'] = tuple(map(float, s[1].split(',')))   # the foot's place from more panoramas than two
    elif s[0] == 'H': hedges.append(([tuple(map(float, q.split(','))) for q in s[1:3]], float(s[3]), s[4:]))
    elif s[0] == 'T': last = 'T'; trees.append({'n': s[1], 'view': view, 'paths': [], 'D': float(s[2]) if len(s) > 2 else None})
    elif s[0] == 'S': last = 'S'; shrubs.append((s[1], view, tuple(map(float, s[2].split(','))), float(s[3]) if len(s) > 3 else None, None))
    else: trees[-1]['paths'].append((s[0] == 'B', [tuple(map(float, q.split(','))) for q in s[1:]]))
out = []
for t in trees:
    cx, cz, az, off, pano = t['view']; el = lambda ta: math.tan(math.atan(ta) - math.radians(off))
    u, v, _ = t['paths'][0][1][0]; baz, ta = ray(u, v, az); tf = el(ta); d = 2.5
    while d < 25:
        X, Z = cx + d * math.sin(math.radians(baz)), cz - d * math.cos(math.radians(baz))
        if 1.6 + d * tf <= ground(X, Z): break
        d += .05
    if t.get('X'): t['D'] = cross(cx, cz, baz, t['X'])
    if t['D']: d = t['D']; X, Z = cx + d * math.sin(math.radians(baz)), cz - d * math.cos(math.radians(baz))
    foot = t.get('M', (X, Z))
    paths = []
    for base, pts in t['paths']:
        q = []
        for u, v, w in pts:
            a, ta = ray(u, v, az); h = d / math.cos(math.radians(a - baz)); x, z = cx + h * math.sin(math.radians(a)), cz - h * math.cos(math.radians(a))
            q.append([round(x - X, 2), round(h * (el(ta)) - d * tf, 2), round(z - Z, 2), round(w * h / math.hypot(F, u - 500, 375 - v), 2)])
        if not base and pts[-1][1] < 40:   # runs out of the top of the picture: carried on for 3.5 m, thinning
            a, b = q[-2], q[-1]; l = math.dist(a[:3], b[:3]) or 1; q.append([round(b[i] + (b[i] - a[i]) / l * 3.5, 2) for i in range(3)] + [round(b[3] * .45, 2)])
        paths.append({'base': base, 'p': q} if base else {'p': q})
    tips = [p['p'][-1] for p in paths if not p.get('base')]; top = max(q[1] for q in tips); c = [sum(q[i] for q in tips) / len(tips) for i in (0, 2)]
    out.append({'n': t['n'], 'h': round(top + 1.5, 1), 'r': round(max(2, min(6, sum(math.dist((q[0], q[2]), c) for q in tips) / len(tips) + 1.5)), 1), 'c': [round(c[0], 2), round(c[1], 2)], 'w': round(paths[0]['p'][0][3], 2), 'x': round(foot[0], 2), 'z': round(foot[1], 2), 'd': round(d, 1), 'pano': pano, 'date': next(V.L[q]['date'] for q in V.HAVE if q.startswith(pano)), 'az': round(baz, 1), 'paths': paths, 'obs': [[pano, round(baz, 1)]] + ([[t['X'][0][:8], t['X'][1]]] if t.get('X') else [])})
json.dump(out, open(ROOT + '/src/part-shapes.json', 'w'), separators=(',', ':'))
for t in out:
    print(t['n'], t['x'], t['z'], 'd', t['d'], 'az', t['az'], 'h', t['h'], 'r', t['r'], 'foot width', t['w'])
sh_out = []
for kind, (cx, cz, az, off, pano), (u, v, w, vt), D, second in shrubs:
    el = lambda ta: math.tan(math.atan(ta) - math.radians(off)); baz, ta = ray(u, v, az); tf = el(ta); d = 2.5
    while d < 14:
        X, Z = cx + d * math.sin(math.radians(baz)), cz - d * math.cos(math.radians(baz))
        if 1.6 + d * tf <= ground(X, Z): break
        d += .05
    if second: D = cross(cx, cz, baz, second)
    if D: d = D; X, Z = cx + d * math.sin(math.radians(baz)), cz - d * math.cos(math.radians(baz))
    h = d * (el(ray(u, vt, az)[1]) - tf)
    sh_out.append({'k': kind, 'x': round(X, 2), 'z': round(Z, 2), 'w': round(min(4, w * d / math.hypot(F, u - 500, 375 - v)), 2), 'h': round(max(.5, min(7 if kind == 'bare' else 4.5, h)), 2), 'pano': pano})
    # crossed, or one photo: then the clump stands somewhere along the ray, 5 to 12 m out - its stretch
    q = sh_out[-1]; q['obs'] = [[pano, round(baz, 1)]] + ([[second[0][:8], second[1]]] if second else []); q['e'] = 'crossed' if second else 'one photo'
    if not second: zz = [cz - r * math.cos(math.radians(baz)) for r in (5, 12)]; q['stretch'] = [round(min(zz), 1), round(max(zz), 1)]
for (a, b), h, panos in hedges:   # a thicket seen as one continuous band: clumps along its line, each one marked with the stretch it stands for
    L = math.dist(a, b); n = max(1, round(L / 1.3))
    for k in range(n):
        t = (k + .5) / n; sh_out.append({'k': 'bare', 'x': round(a[0] + (b[0] - a[0]) * t, 2), 'z': round(a[1] + (b[1] - a[1]) * t, 2), 'w': 1.7, 'h': h, 'pano': panos[0], 'e': 'stretch', 'stretch': [a, b], 'seen': panos})
json.dump(sh_out, open(ROOT + '/src/part-shrubs.json', 'w'), separators=(',', ':'))
for q in sh_out: print(q['k'], q['x'], q['z'], 'w', q['w'], 'h', q['h'])
