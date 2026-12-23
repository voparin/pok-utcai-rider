"""Makes src/hand.json: a human right hand closed round a handlebar, a steering wheel rim, a bag's handles, or hanging relaxed.

    python3 -I tools/hand.py path/to/generic-hand/right.glb src/hand.json

The rigged hand is `generic-hand` from the npm package @webxr-input-profiles/assets 1.0.20 (MIT).
Frame of the result: the bar runs along x through the origin, fingers reach over it towards -z and curl down, the back of
the hand is +y, the thumb is on the -x side. Rows per vertex: position per pose, rest data shared by all poses."""
import base64, json, struct, sys
import numpy as np

raw = open(sys.argv[1], 'rb').read(); n = struct.unpack('<I', raw[12:16])[0]; J = json.loads(raw[20:20 + n]); blob = raw[28 + n:]
def acc(i):
    a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; t = {5126: np.float32, 5123: np.uint16, 5121: np.uint8}[a['componentType']]; k = {'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'SCALAR': 1, 'MAT4': 16}[a['type']]
    return np.frombuffer(blob, t, a['count'] * k, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k)
at = J['meshes'][0]['primitives'][0]['attributes']; P = acc(at['POSITION']).astype(float); Jn = acc(at['JOINTS_0']).astype(int); Wt = acc(at['WEIGHTS_0']).astype(float); F = acc(J['meshes'][0]['primitives'][0]['indices']).reshape(-1, 3).astype(int)
B = np.linalg.inv(acc(6).reshape(-1, 4, 4).transpose(0, 2, 1).astype(float)); names = [J['nodes'][j]['name'] for j in J['skins'][0]['joints']]; ID = {n: i for i, n in enumerate(names)}
# into the wrist joint's frame: -z to the fingers, +y back of the hand
W = np.eye(4); R0 = B[0][:3, :3] / np.linalg.norm(B[0][:3, :3], axis=0); W[:3, :3] = R0; W[:3, 3] = B[0][:3, 3]; Wi = np.linalg.inv(W)
P = P @ Wi[:3, :3].T + Wi[:3, 3]; B = Wi @ B; B[:, :3, :3] /= np.linalg.norm(B[:, :3, :3], axis=1, keepdims=True)
# weld the texture seams
key = np.round(P * 1e6).astype(int); _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); P, Jn, Wt, F = P[first], Jn[first], Wt[first], inv[F]; F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]
Wm = np.zeros((len(P), 25)); np.add.at(Wm, (np.arange(len(P))[:, None], Jn), Wt); Wm /= Wm.sum(1, keepdims=True)
def normals(P, F):
    c = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); N = np.zeros_like(P)
    for k in range(3): np.add.at(N, F[:, k], c)
    return N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-12)
N0 = normals(P, F)
FING = {f: [ID[f'{f}-finger-{s}'] for s in ('metacarpal', 'phalanx-proximal', 'phalanx-intermediate', 'phalanx-distal', 'tip')] for f in ('index', 'middle', 'ring', 'pinky')}
TH = [ID[f'thumb-{s}'] for s in ('metacarpal', 'phalanx-proximal', 'phalanx-distal', 'tip')]
def rot(x=0, y=0, z=0):
    cx, sx, cy, sy, cz, sz = np.cos(x), np.sin(x), np.cos(y), np.sin(y), np.cos(z), np.sin(z); M = np.eye(4)
    M[:3, :3] = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]) @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]]); return M
def chain(ids, rots, root=np.eye(4)): # world matrix of each joint after bending
    out, M = {}, root @ B[ids[0]] @ rots[0]; out[ids[0]] = M
    for a, b, r in zip(ids, ids[1:], rots[1:]): M = M @ np.linalg.inv(B[a]) @ B[b] @ r; out[b] = M
    return out
def grip(R, bar, thumb, spread=0, limit=(1.5, 1.75, 1.15), thick=(.0092, .0082, .0074)):
    """Close every finger until each bone's flesh touches the cylinder (radius R, along x, through bar = (y, z))."""
    M = {0: np.eye(4)}
    for i, (f, ids) in enumerate(FING.items()):
        a = [0, 0, 0]; sp = spread * (1.5 - i)
        mk = lambda: chain(ids, [np.eye(4), rot(-a[0], sp), rot(-a[1]), rot(-a[2]), np.eye(4)])
        for k in range(3):
            slim = thick[k] * (.86 if f == 'pinky' else 1)
            while a[k] < limit[k]:
                a[k] += .02; m = mk(); p, q = m[ids[k + 1]][1:3, 3], m[ids[k + 2]][1:3, 3]; c = np.array(bar); d = q - p; t = np.clip(((c - p) @ d) / (d @ d), 0, 1)
                if np.linalg.norm(p + d * t - c) < R + slim: a[k] -= .02; break
        M.update(mk())
    M.update(chain(TH, [rot(*r) for r in thumb])); return M
def wrap(R, bar, tip): # thumb angles that lay both its bones on the bar and bring the tip to `tip` (x, angle round the bar)
    r, best = np.random.default_rng(1), (1e9, None); lo, hi = np.array([-1.1, -.9, -.9, -1.0, -.25, -1.2]), np.array([.7, .9, .9, .25, .25, .15]); c = np.array(bar)
    def cost(a):
        m = chain(TH, [rot(a[0], a[1], a[2]), rot(a[3], a[4]), rot(a[5]), np.eye(4)]); q = [m[i][:3, 3] for i in TH]; e = 0
        for u, v, th, w in ((q[1], q[2], .0125, 1), (q[2], q[3], .0098, 1.6)):
            for t in (.0, .35, .7, 1.): p = u + (v - u) * t; d = np.linalg.norm(p[1:] - c) - R - th; e += w * (d * d * (14 if d < 0 else .8)) * 1e4
        g = c + (R + .0095) * np.array([np.sin(tip[1]), -np.cos(tip[1])]); e += ((q[3][0] - tip[0]) ** 2 + ((q[3][1:] - g) ** 2).sum()) * 1.2e4 + .012 * (a[:3] ** 2).sum() + .01 * a[4] ** 2
        nail_up = m[TH[2]][:3, 1]; out = np.r_[0, (q[3][1:] - c) / (np.linalg.norm(q[3][1:] - c) + 1e-9)]; return e + .35 * (1 - nail_up @ out)
    X = lo + (hi - lo) * r.random((2500, 6)); E = np.array([cost(x) for x in X]); 
    for x in X[E.argsort()[:12]]:
        e, sg = cost(x), .15
        for k in range(900):
            y = np.clip(x + r.normal(size=6) * sg, lo, hi); f = cost(y)
            if f < e: x, e = y, f
            else: sg = max(.004, sg * .994)
        if e < best[0]: best = (e, x)
    a = best[1]; print('thumb', round(best[0], 3), a.round(2).tolist()); return [(a[0], a[1], a[2]), (a[3], a[4], 0), (a[5], 0, 0), (0, 0, 0)]
def relaxed(c, thumb):
    M = {0: np.eye(4)}
    for i, ids in enumerate(FING.values()): k = c + i * .09; M.update(chain(ids, [np.eye(4), rot(-.55 * k, .03 * (1.5 - i)), rot(-.95 * k), rot(-.6 * k), np.eye(4)]))
    M.update(chain(TH, [rot(*r) for r in thumb])); return M
def skin(M): X = np.stack([M[i] @ np.linalg.inv(B[i]) for i in range(25)]); H = np.c_[P, np.ones(len(P))]; return np.einsum('vj,jab,vb->va', Wm, X[:, :3], H)
# cut the closed wrist open and carry on as a forearm, ring by ring
CUT = .012; keep = ~(P[F][:, :, 2] > CUT).any(1); F = F[keep]; edge = {(int(a), int(b)) for t in F for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0]))}
nxt = {a: b for a, b in edge if (b, a) not in edge}; s = next(iter(nxt)); loop = [s]
while nxt[loop[-1]] != s: loop.append(nxt[loop[-1]])
assert len(loop) == len(nxt); RINGS = [.012, .026, .042, .06, .08, .1, .125, .15]
def forearm(X): # rings follow the wrist outline and widen towards the elbow
    L = X[loop]; c = L.mean(0); out = []; z1 = X[loop][:, 2].max()
    for i, d in enumerate(RINGS):
        t = min(1, d / .1); q = L - c; ang = np.arctan2(q[:, 1], q[:, 0]); a, b = .0275 + .1 * d, .0205 + .13 * d; e = np.c_[a * np.cos(ang), b * np.sin(ang), 0 * ang]; m = q * [1, 1, 1 - t] * (1 - t) + e * t; out.append(m + [c[0] * (1 - t * .6), c[1] * (1 - t * .3), z1 * t + c[2] * (1 - t) + d])
    return np.concatenate(out)
nv, nl = len(P), len(loop); ext = []
prev = loop
for i in range(len(RINGS)):
    cur = [nv + i * nl + k for k in range(nl)]
    for k in range(nl): a, b = prev[k], prev[(k + 1) % nl]; c, d = cur[k], cur[(k + 1) % nl]; ext += [(b, a, c), (b, c, d)]
    prev = cur
FA = np.r_[F, np.array(ext)]
full = lambda X: np.r_[X, forearm(X)]
rest = full(P); used = np.zeros(len(rest), bool); used[FA.ravel()] = 1; remap = np.cumsum(used) - 1; FA = remap[FA]
# rest data: nail plate coordinates, distance to the nearest knuckle, warmth of the skin
nail = np.tile([4., -4., -1.], (len(P), 1)); joint = np.full(len(P), 1.8); warm = np.zeros(len(P)); dom = Wm.argmax(1)
for ids, half in [(FING[f], .0056 if f != 'pinky' else .0046) for f in FING] + [(TH, .0072)]:
    tip, dis = ids[-1], ids[-2]; I = np.linalg.inv(B[dis]); loc = np.c_[P, np.ones(len(P))] @ I.T; Nl = N0 @ B[dis][:3, :3]; sel = np.isin(dom, [tip, dis]); L = np.linalg.norm(B[tip][:3, 3] - B[dis][:3, 3]); end = -loc[sel][:, 2].min()
    mid = end - half * 1.35; nail[sel] = np.c_[loc[sel][:, 0] / half, (-loc[sel][:, 2] - mid) / (half * 1.3), Nl[sel][:, 1]]
    warm[sel] = np.clip((-loc[sel][:, 2] - end * .35) / (end * .65), 0, 1) * .8
    for j in ids[1:-1]:
        d = P - B[j][:3, 3]; ax = -B[j][:3, 2]; own = np.isin(dom, ids); a = np.where(own, d @ ax * 100, 9); joint = np.minimum(np.abs(a), joint); up = (N0 @ B[j][:3, 1]).clip(0, 1); warm = np.maximum(warm, np.where(own, np.exp(-(d @ ax / .008) ** 2) * up * .7, 0))
pad = lambda a, v: np.r_[a, np.full((len(rest) - len(P),) + a.shape[1:], v)]
nail, joint, warm = np.r_[nail, np.tile([4., -4., -1.], (len(rest) - len(P), 1))], pad(joint, 1.8), pad(warm, 0.); fore = np.clip((rest[:, 2] + .012) / .05, 0, 1); fore = fore * fore * (3 - 2 * fore)
def ao(X, F, bar): # share of open sky over each point, bar included
    N = normals(X, F); r = np.random.default_rng(3); D = r.normal(size=(56, 3)); D /= np.linalg.norm(D, axis=1, keepdims=True); A, E1, E2 = X[F[:, 0]], X[F[:, 1]] - X[F[:, 0]], X[F[:, 2]] - X[F[:, 0]]; hit, tot = np.zeros(len(X)), np.zeros(len(X)); O = X + N * .0009
    for d in D:
        c = N @ d; on = np.where(c > .05)[0]; h = np.cross(d, E2); det = (E1 * h).sum(1); ok = np.abs(det) > 1e-14; f = np.where(ok, 1 / np.where(ok, det, 1), 0)
        for part in np.array_split(on, 8):
            S = O[part][:, None] - A[None]; u = (S * h).sum(2) * f; q = np.cross(S, E1[None]); v = (q @ d) * f; t = (q * E2).sum(2) * f; b = ((u >= 0) & (v >= 0) & (u + v <= 1) & (t > 0) & (t < .05) & ok).any(1)
            if bar: # infinite cylinder along x, radius bar, through the origin
                o = O[part][:, 1:]; dd = d[1:] @ d[1:]; bb = o @ d[1:]; cc = (o * o).sum(1) - bar * bar; q2 = bb * bb - dd * cc; b |= (q2 > 0) & (-bb + np.sqrt(np.maximum(q2, 0)) > 0) & (bb < 0)
            hit[part] += b * c[part]; tot[part] += c[part]
    return 1 - hit / np.maximum(tot, 1e-9)
b64 = lambda a: base64.b64encode(a.tobytes()).decode()
POSES = {}
def pose(name, M, bar=(0, 0), R=0): X = full(skin(M))[used] - [0, *bar]; POSES[name] = dict(p=b64(np.round(X * 20000).astype('<i2')), ao=b64(np.round(ao(X, FA, R) * 255).astype(np.uint8)), w=[0, round(-bar[0], 4), round(-bar[1], 4)]); return X
H = {}
def held(name, R, z, thumb, **k): bar = (-.0235 - R, z); H[name] = pose(name, grip(R, bar, thumb, **k), bar, R)
held('bar', .0165, -.083, wrap(.0165, (-.04, -.083), (-.034, -.35)))
held('rim', .0145, -.083, wrap(.0145, (-.038, -.083), (-.058, .5)))
held('bag', .006, -.098, wrap(.006, (-.0295, -.098), (-.028, -.5)))
pose('loose', relaxed(.85, [(0, -.25, .2), (-.15, 0, 0), (-.25, 0, 0), (0, 0, 0)]))
i8 = lambda a, s: np.clip(np.round(a * s), -127, 127).astype(np.int8)
json.dump(dict(source='generic-hand from @webxr-input-profiles/assets 1.0.20, MIT License, Copyright (c) 2019 Amazon, posed by tools/hand.py', n=int(used.sum()), i=b64(FA.astype('<u2')), rest=b64(np.round(rest[used] * 10000).astype('<i2')), nail=b64(i8(nail[used], 31)), joint=b64(i8(joint[used], 60)), warm=b64((warm[used] * 255).astype(np.uint8)), fore=b64((fore[used] * 255).astype(np.uint8)), poses=POSES), open(sys.argv[2], 'w'), separators=(',', ':'))
print('verts', used.sum(), 'tris', len(FA), {k: [np.ptp(v, 0).round(3).tolist()] for k, v in H.items()})
