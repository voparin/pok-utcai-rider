"""Downloads the well-placed panoramas along streets that are not here yet, so that street worktrees (which have no token) can use them. Main folder only.
python tools/fetch-street.py list | "Street name" ...     list: how many are missing per street"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import json, time, numpy as np, concurrent.futures as cf, crops as C, facades as F
if os.path.islink(C.A.R + 'photos'): sys.exit('photos/ is shared here: only the main folder may write it')
ids = [i for i in C.V if C.V[i][3] >= .8]; P = np.array([C.V[i][:2] for i in ids]); roads = json.load(open(C.A.R + 'src/map.json'))['roads']
def near(name, far=14):
    hit = np.zeros(len(P), bool)
    for r in roads:
        if r.get('n') != name: continue
        q = np.array(r['p']).reshape(-1, 2)
        for a, b in zip(q[:-1], q[1:]):
            e = b - a; t = np.clip((P - a) @ e / max(e @ e, 1e-9), 0, 1); hit |= np.hypot(*(P - a - t[:, None] * e).T) < far
    return [ids[k] for k in np.flatnonzero(hit)]
have = lambda i: os.path.exists(F.META + i + '.jpg')
if sys.argv[1] == 'list':
    for n in sorted({r['n'] for r in roads if r.get('n')}):
        g = near(n); m = sum(not have(i) for i in g)
        if g: print(f'{n:28} {len(g):5} missing {m}')
    sys.exit()
todo = [i for i in dict.fromkeys(i for n in sys.argv[1:] for i in near(n)) if not have(i)]; end = time.time() + 540
def one(i):
    if time.time() > end: return 'later'
    try: return 'ok' if F.image(i) is not None else 'bad'
    except Exception as e: return type(e).__name__
with cf.ThreadPoolExecutor(8) as ex: R = list(ex.map(one, todo))
print(len(todo), {k: R.count(k) for k in set(R)})
