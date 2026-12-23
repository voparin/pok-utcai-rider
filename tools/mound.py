"""Fits a mound whose foot is a measured outline (the back of the parking bays, the pavements): height = H * product over the edges of smoothstep(0, width, distance inside the edge). Streets and bays round it stay level by construction.
python tools/mound.py <seed>. Edges: [x, z, inward nx, nz] are given below, free: the slope width of each edge, how far the free (west) edge lies, H. Fitted on half of the photo blocks (skyline.npz), scored on the other half. Result goes by hand into src/things.json, mounds."""
import sys, os; seed = sys.argv[1]; HERE = os.path.dirname(os.path.abspath(__file__)); src = open(HERE + '/hills.py').read().split('def one(v)')[0]
sys.argv = ['hills.py', 'iskola', '-140', '-98', '75', seed]; __file__ = HERE + '/hills.py'; exec(src)
def edge(a, b, off, inside):
    a, b = np.array(a, float), np.array(b, float); d = (b - a) / np.hypot(*(b - a)); n = np.array([-d[1], d[0]]); n = n if (np.array(inside) - a) @ n > 0 else -n; return np.r_[a + n * off, n]
IN = (-135, -100); N = edge((-190, -104), (-93, -150), 8.6, IN); S_ = edge((-187, -49), (-96, -93), 8.2, IN); E = edge((-96, -93), (-88, -152), 5, IN)
def shape(v):
    H, wn, ws, we, ww, west = v; W = np.r_[west, -70 - (west + 185) * -.45, .9, -.43]
    return lambda X, Z: H * np.prod([(lambda t: t * t * (3 - 2 * t))(np.clip(((X - q[0]) * q[2] + (Z - q[1]) * q[3]) / w, 0, 1)) for q, w in ((N, wn), (S_, ws), (E, we), (W, ww))], axis=0)
L = lambda q: np.minimum(np.abs(q), 6).mean(); tr, te = Set(near & ~test, 230), Set(near & test, 600); bd = [(0, 6), (3, 22), (3, 22), (4, 45), (4, 60), (-225, -150)]
r = DE(lambda v: L(tr.res(shape(v))[tr.hit]), bd, popsize=7, maxiter=300, tol=1e-6, seed=int(seed), callback=lambda *a, **k: time.time() - t0 > 60)
z = lambda X, Z: X * 0; e = lambda f: L(te.res(f)[te.hit]); old = json.load(open(R + 'src/things.json'))['hills'][0]
def bell(X, Z): x, y, a, b, t, h, p = old; c_, s_ = np.cos(t), np.sin(t); return h * np.exp(-((((X - x) * c_ + (Z - y) * s_) / a) ** 2 + ((-(X - x) * s_ + (Z - y) * c_) / b) ** 2) ** (p / 2))
print('seed', seed, 'H %.1f north %.0f south %.0f east %.0f west %.0f from x %.0f' % tuple(r.x), '| held-out error, degrees: flat %.3f, bell %.3f, outline %.3f' % (e(z), e(bell), e(shape(r.x))), 'train %.3f' % r.fun, 'photos', tr.n, te.n)
