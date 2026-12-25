"""Tree trunks on the full panoramas (docs/terv-adatok.md, phase 4). For every measured tree the nearest free photos (3-12 m) are turned towards it; an open-vocabulary detector
(OWLv2, google/owlv2-base-patch16-ensemble, run locally) boxes every "tree trunk"; the bottom middle of a box is the foot of a trunk, seen along one ray. The rays of all
photos are intersected on a quarter-metre grid within 4 m of the measured spot: the trunk is where most photos agree (across the ray within 0.4 m, and along it roughly as far as
the foot's angle below the horizon says). One photo in ten (exam(), by id) never takes part: it only checks the result.
Needs torch and transformers (not in the usual venv): python tools/trunkfind.py which [start count]   which: fate (trees moved or left out by a rule, scratch fate.json) or all
Appends to photos/trunks-found.jsonl: {i: index in src/trees.json, x, z: measured spot, fx, fz: found foot or null, n: photos that agree, m: photos asked, ex: exam photos that agree / asked}"""
import sys, os, json, math, hashlib; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, cv2, torch, crops as K, place as A
from transformers import Owlv2Processor, Owlv2ForObjectDetection
exam = lambda i: int(hashlib.md5(str(i).encode()).hexdigest(), 16) % 10 == 0
OUT = A.R + 'photos/trunks-found.jsonl'; W, H, FOV, AIM = 480, 384, 80, 1.3
def rays(i, x, z):
    """Every trunk foot the detector finds on photo i turned towards (x, z): [bearing (rad, game frame), distance from the foot angle, score]."""
    im, d = K.crop(i, x, z, AIM, FOV, (W, H)); v = K.V[i]; rgb = cv2.cvtColor(im, cv2.COLOR_BGR2RGB); inp = pr(text=[['a tree trunk']], images=rgb, return_tensors='pt').to(dev)
    with torch.no_grad(): o = md(**inp)
    S = max(W, H); r = pr.post_process_grounded_object_detection(o, threshold=.14, target_sizes=torch.tensor([[S, S]]))[0]; y = math.atan2(x - v[0], v[1] - z) - v[2]; p = math.atan2(AIM - A.CAM, d); f = W / 2 / math.tan(math.radians(FOV / 2)); out = []
    for b, sc in zip(r['boxes'].cpu().numpy(), r['scores'].cpu().numpy()):
        u, t = (b[0] + b[2]) / 2, min(b[3], H - 1); bw = (b[2] - b[0]) / f
        X, Y = (u - W / 2) / f, (t - H / 2) / f; c, s = math.cos(p), math.sin(p); fw, up = c + Y * s, s - Y * c; D0, D1 = math.sin(y) * fw + X * math.cos(y), math.cos(y) * fw - X * math.sin(y)
        hd = math.hypot(D0, D1); dist = A.CAM * hd / -up if up < -.02 and b[3] < H - 3 else None   # no distance when the foot is cut off by the frame or lies above the horizon
        if bw > .5 or (dist and bw * dist > 1.6): continue   # wider than a trunk: a hedge or a wall
        out.append((math.atan2(D0, D1) + v[2], dist, float(sc)))
    return out
def solve(x, z, R):
    """R: per photo (camera x, z, rays). The grid point that most photos see a trunk foot at."""
    g = np.arange(-4, 4.01, .25); GX, GZ = np.meshgrid(x + g, z + g); best = np.zeros_like(GX); agree = []
    for cx, cz, L in R:
        m = np.zeros_like(GX)
        for b, dist, sc in L:
            ex, ez = GX - cx, GZ - cz; along = ex * math.sin(b) - ez * math.cos(b); side = ex * math.cos(b) + ez * math.sin(b)
            m = np.maximum(m, sc * np.exp(-(side / .4) ** 2) * (along > 1) * (along < 15) * ((.4 + .6 * np.exp(-((along - dist) / (.6 * dist + 1)) ** 2)) if dist else .55))   # the bearing decides; the distance from the foot angle only helps (a box often ends on a shrub, not on the ground)
        agree.append(m); best += m
    k = np.unravel_index(best.argmax(), best.shape); return GX[k], GZ[k], sum(int(a[k] > .06) for a in agree), float(best[k])
if __name__ == '__main__':
    which = sys.argv[1]; a = int(sys.argv[2]) if len(sys.argv) > 2 else 0; n = int(sys.argv[3]) if len(sys.argv) > 3 else 10 ** 6
    T = json.load(open(A.R + 'src/trees.json'))
    if which == 'fate': J = sorted({f[3]: (f[3], f[1], f[2]) for f in json.load(open(os.environ['FATE']))['fate'] if f[0] in ('moved', 'no room')}.values())
    else: J = [(i, t[0], t[1]) for i, t in enumerate(T) if t[2] > 0 and -500 < t[0] < 460 and -420 < t[1] < 310]
    done = set()
    if os.path.exists(OUT): done = {json.loads(l)['i'] for l in open(OUT)}
    J = [j for j in J[a:a + n] if j[0] not in done]; print(len(J), 'trees to look at', flush=True)
    dev = 'mps' if torch.backends.mps.is_available() else 'cpu'; name = 'google/owlv2-base-patch16-ensemble'; pr = Owlv2Processor.from_pretrained(name); md = Owlv2ForObjectDetection.from_pretrained(name).to(dev).eval()
    with open(OUT, 'a') as fo:
        for c, (i, x, z) in enumerate(J):
            ph = K.nearest(x, z, lo=3, hi=12, want=6, n=6); B, E = [], []
            for p in ph:
                try: L = rays(p, x, z)
                except Exception: continue
                (E if exam(p) else B).append((K.V[p][0], K.V[p][1], L))
            fx, fz, k, s = solve(x, z, B) if B else (None, None, 0, 0)
            ok = k >= 3; ex = [sum(1 for cx, cz, L in E if any(abs((fx - cx) * math.cos(b) + (fz - cz) * math.sin(b)) < .5 for b, *_ in L)), len(E)] if ok and E else [0, len(E)]
            fo.write(json.dumps({'i': i, 'x': x, 'z': z, 'fx': round(float(fx), 2) if ok else None, 'fz': round(float(fz), 2) if ok else None, 'n': k, 'm': len(B), 's': round(s, 2), 'ex': ex}) + '\n'); fo.flush()
            if c % 50 == 0: print(c, flush=True)
