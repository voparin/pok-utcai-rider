"""The mound between the two outdoor gyms, fitted to the line its grass crest draws against what is behind it, traced by eye on 14 photos.
python tools/gymmound.py            fit on all photos, leave-one-photo-out and leave-one-walk-out scores (about 5 minutes); the result goes by hand into src/things.json, mounds
python tools/gymmound.py views out.jpg   the photos set level with the traced line on them
Each row: photo, heading, walk, lean of the camera (tools/plumb.py), points (px, py) of a level view 1000 x 400, focal length 500, horizon at row 150.
The crest only counts inside the grass plot: past its far edge grasses, hedges and paths begin. Camera height 1.8 m (assumed; 1.6 / 2.0 m give a top of 1.38 / 1.71 m)."""
import sys, os, json, math, multiprocessing as mp
import numpy as np
from scipy.optimize import differential_evolution as DE
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
T = [
    ('1040856145520593', 90, '811716', (0.0081, 0.0227), [(120, 206), (220, 190), (400, 167), (500, 160), (600, 158), (700, 159), (800, 169), (900, 182)]),
    ('903730672420593', 90, '811716', (0.0015, 0.0399), [(100, 232), (300, 216), (450, 203), (600, 196), (700, 195), (850, 197), (950, 199)]),
    ('1067148859583787', 110, '811716', (-0.0205, 0.0154), [(500, 224), (600, 209), (700, 197), (800, 186), (900, 180)]),
    ('2102177433820701', 270, '816235', (0.0153, 0.0422), [(100, 184), (200, 167), (300, 157), (400, 154), (500, 156), (600, 159), (700, 166), (790, 172)]),
    ('1245734181167516', 270, '816235', (0.0242, 0.0406), [(100, 176), (200, 173), (300, 176), (400, 179), (500, 186)]),
    ('4579894362331629', 270, '816235', (0.0131, 0.0341), [(200, 188), (300, 170), (400, 159), (500, 151), (600, 152), (700, 158), (800, 165), (900, 171)]),
    ('937044672825283', 285, '816235', (0.0072, 0.0358), [(200, 176), (300, 162), (400, 148), (500, 142), (600, 143), (700, 148), (800, 154), (900, 163)]),
    ('1523528989504852', 5, '865389', (-0.0063, 0.0135), [(280, 180), (340, 160), (400, 149), (450, 150), (500, 157), (560, 167)]),
    ('1106594315296995', 265, '963410', (0.0175, 0.0155), [(300, 170), (400, 155), (500, 152), (600, 154), (700, 159), (800, 164)]),
    ('1103427082268866', 260, '963410', (0.0204, 0.0226), [(50, 167), (150, 163), (250, 166), (350, 171), (450, 180)]),
    ('1742399920264322', 270, '877307', (0.0146, 0.0277), [(100, 183), (200, 165), (300, 152), (400, 148), (500, 148), (600, 154), (700, 161)]),
    ('1557307122555255', 345, '865389', (-0.0129, 0.0254), [(400, 140), (450, 139), (500, 146), (600, 160)]),
    ('1632499965097004', 315, '963410', (0.0193, 0.0186), [(300, 172), (400, 157), (500, 151), (600, 154)]),
    ('2295787774544171', 300, '963410', (0.0076, 0.0284), [(400, 146), (500, 141), (600, 144), (700, 158)]),
]
W, H, H0, F = 1000, 400, 150, 500
z = np.load(R + 'photos/placed.npz'); V = {str(i): v for i, v in zip(z['ids'], z['v'])}
c = json.load(open(R + 'src/things.json'))['terrain']; A = np.array(c['c']).reshape(c['m'], c['k'])
def base(X, Z):
    a = np.stack([np.cos(np.pi * j * np.clip((Z - c['z0']) / c['d'], 0, 1)) for j in range(c['m'])]); b = np.stack([np.cos(np.pi * j * np.clip((X - c['x0']) / c['w'], 0, 1)) for j in range(c['k'])]); return np.einsum('jk,j...,k...->...', A, a, b)
# the foot may not pass these lines: the west walk (4 m wide on the map), the walk through the grass beds and the corner of the red track, the walk from the junction to it, the black gym
IN = (6, -103)
LINES = [((-6.5, -81.8), (1.8, -147.6), 2.0), ((13.4, -93.6), (14.0, -112), 0.0), ((-3.2, -80.6), (15.3, -88.1), 1.3), ((5.4, -122.8), (21.6, -121.5), 0.3)]
def edge(a, b, off):
    a, b = np.array(a, float), np.array(b, float); d = (b - a) / np.hypot(*(b - a)); n = np.array([-d[1], d[0]]); n = n if (np.array(IN) - a) @ n > 0 else -n; return np.r_[a + n * off, n]
def params(v):   # height, slope width of the four edges, how far each foot lies inside its line
    return v[0], [(*edge(a, b, o + x), w) for (a, b, o), w, x in zip(LINES, v[1:5], v[5:9])]
def shape(v):
    top, E = params(v)
    def f(X, Z):
        h = top
        for x, y, nx, nz, w in E:
            t = np.clip(((X - x) * nx + (Z - y) * nz) / w, 0, 1); h = h * t * t * (3 - 2 * t)
        return h
    return f
flat = lambda X, Z: X * 0
ds = np.arange(1.5, 40, .4)
P = []
for i, hd, walk, lean, pts in T:
    v = V[i]; pts = np.array(pts, float); xs = np.arange(pts[0, 0], pts[-1, 0] + 1, 20.); X = (xs - W / 2) / F; az = math.radians(hd) + np.arctan(X)
    XX = v[0] + np.sin(az)[:, None] * ds; ZZ = v[1] - np.cos(az)[:, None] * ds; m = np.ones(XX.shape, bool)
    for a, b, o in LINES:
        x, y, nx, nz = edge(a, b, o); m &= ((XX - x) * nx + (ZZ - y) * nz) > -.5
    P.append(dict(id=i, walk=walk, at=v[:2], X=XX, Z=ZZ, m=m, g=base(XX, ZZ) - base(np.array(v[0]), np.array(v[1])), el=np.degrees(np.arctan((H0 - np.interp(xs, pts[:, 0], pts[:, 1])) / F / np.sqrt(1 + X * X)))))
def err(p, f, cam=1.8):
    e = np.where(p['m'], (p['g'] + f(p['X'], p['Z']) - f(*p['at']) - cam) / ds, -.3); return np.minimum(np.abs(p['el'] - np.degrees(np.arctan(e.max(1)))), 6).mean()
score = lambda Q, f: float(np.mean([err(p, f) for p in Q]))
BOUNDS = [(.3, 3), (1.5, 30), (1.5, 30), (1.5, 30), (1.5, 30), (0, 3), (0, .001), (0, 6), (0, 10)]
def fit(Q, seed=3): return DE(lambda v: score(Q, shape(v)), BOUNDS, seed=seed, popsize=20, maxiter=300, tol=1e-7).x
def job(a):
    kind, k = a
    if kind == 'all': return kind, k, fit(P, k), None
    te = [P[k]] if kind == 'photo' else [p for p in P if p['walk'] == k]; v = fit([p for p in P if p not in te] if kind == 'walk' else P[:k] + P[k + 1:]); return kind, k, v, (score(te, flat), score(te, shape(v)))
def views(out):
    import cv2; sys.path.insert(0, R + 'tools'); import facades as FC
    rows = []
    for i, hd, walk, lean, pts in T:
        v = V[i]; M = FC.meta(i); im = FC.image(i); Rm = cv2.Rodrigues(np.array(M['computed_rotation'], float))[0]; hh, ww = im.shape[:2]; az = math.radians(hd) - v[2]
        u = np.array([*lean, 1.]); u /= np.linalg.norm(u); a = np.array([math.sin(az), math.cos(az), 0]); a -= u * (a @ u); a /= np.linalg.norm(a); r = np.cross(a, u)
        X, Y = np.meshgrid((np.arange(W) - W / 2) / F, (np.arange(H) - H0) / F); Q = (a + X[..., None] * r - Y[..., None] * u) @ Rm.T
        o = cv2.remap(im, ((np.arctan2(Q[..., 0], Q[..., 2]) / 2 / np.pi + .5) * ww).astype(np.float32), ((np.arctan2(Q[..., 1], np.hypot(Q[..., 0], Q[..., 2])) / np.pi + .5) * hh).astype(np.float32), 1, borderMode=cv2.BORDER_WRAP)
        cv2.polylines(o, [np.int32(pts)], False, (0, 0, 255), 1); cv2.putText(o, f'{i} {v[0]:.1f},{v[1]:.1f} heading {hd}', (5, 14), 0, .45, (255, 255, 255), 1); rows.append(o)
    while len(rows) % 2: rows.append(rows[0] * 0)
    cv2.imwrite(out, np.vstack([np.hstack(rows[k:k + 2]) for k in range(0, len(rows), 2)]), [1, 85])
if __name__ == '__main__':
    if sys.argv[1:2] == ['views']: views(sys.argv[2]); sys.exit()
    J = [('all', s) for s in range(10, 16)] + [('photo', k) for k in range(len(P))] + [('walk', w) for w in sorted({p['walk'] for p in P})]
    with mp.get_context('fork').Pool(10) as pool: L = pool.map(job, J)
    best = min((r[2] for r in L if r[0] == 'all'), key=lambda v: score(P, shape(v)))
    for kind in ('photo', 'walk'):
        a = np.array([r[3] for r in L if r[0] == kind]); print('leave one', kind, 'out, degrees: flat %.2f, fitted %.2f' % tuple(a.mean(0)), '(better on %d of %d)' % ((a[:, 1] < a[:, 0]).sum(), len(a)))
    X, Z = np.meshgrid(np.arange(-10, 25, .25), np.arange(-135, -75, .25)); h = shape(best)(X, Z); i = np.unravel_index(h.argmax(), h.shape); top, E = params(best)
    print('all photos: flat %.2f, fitted %.2f; top %.2f m at %.0f, %.0f; %d m2 over 0.3 m' % (score(P, flat), score(P, shape(best)), h.max(), X[i], Z[i], (h > .3).sum() / 16))
    print(json.dumps({'h': round(float(top), 2), 'e': [[round(float(q), 3) for q in e] for e in E]}))
