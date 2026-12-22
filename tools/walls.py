"""Straight-on sheets of every long wall in the estate, with a metre ruler, for reading off windows, balconies, garages and doors.
Resumable. Usage: python walls.py [seconds]. Writes photos/walls/<building>_<edge>.jpg and photos/walls/index.json"""
import sys, os, json, time, concurrent.futures as cf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, cv2, facades as F
O = F.R + os.environ.get('SHEETS', 'photos/walls/'); os.makedirs(O, exist_ok=True); end = time.time() + float(sys.argv[1] if len(sys.argv) > 1 else 60)
jobs = []
for i, b in enumerate(F.MAP['b']):
    c = F.POLY[i].mean(0)
    if not (-510 < c[0] < 470 and -440 < c[1] < 320) or b['a'] < 120: continue
    block = b['c'] == 1 or b['l'] >= 3 or b['k'] in ('apartments', 'school', 'kindergarten')
    if not block: continue
    H = 33 if b['l'] >= 10 else 18 if b['c'] else 14
    for e in range(len(F.POLY[i])):
        if F.wall(i, e)[2] >= 9: jobs.append((i, e, H))
jobs.sort(key=lambda j: (0 if j[0] in (47, 48, 50, 84, 121, 55, 57, 58, 59, 61, 62, 63, 79, 56, 60) else 1, -F.MAP['b'][j[0]]['a']))
def one(j):
    i, e, H = j; f = f'{O}{i}_{e}.jpg'
    if os.path.exists(f) or os.path.exists(f + '.none') or time.time() > end: return None
    try:
        rows = []; L = F.wall(i, e)[2]; ppm = min(24, 1500 / L); c = F.candidates(i, e, H, 14, 4, 34 if H < 20 else 48)
        with_pose = [(F.pose(F.meta(m['id'])), m) for m in c]
        # re-rank with the corrected camera spots: well-aligned clouds first, then spread along the wall
        a, _, _, u, nn = F.wall(i, e); q = []
        for (C, t, fit), m in with_pose:
            d = (C - a) @ nn; s = (C - a) @ u
            if d < 3 or s < -d or s > L + d: continue
            q.append((-(2 if fit > .3 else 1 if fit > .25 else 0), abs(d - max(9, H * .8)), s, m, fit))
        q.sort(key=lambda r: r[:2]); got = []
        for r in q:
            if len(got) < (4 if L > 22 else 3) and all(abs(r[2] - g[2]) > max(2.5, L / 7) for g in got): got.append(r)
        for r in got:
            p = F.project(r[3], i, e, H, ppm)
            if p is None: continue
            im = p[0]
            for x in range(0, int(L) + 1, 5): cv2.line(im, (int(x * ppm), 0), (int(x * ppm), 9 if x % 10 else 18), (0, 0, 255), 2)
            cv2.putText(im, f"{i}_{e} {r[3]['date']} fit {r[4]}", (6, 34), 0, .6, (0, 0, 255), 2); rows.append(im)
        if rows: cv2.imwrite(f, np.vstack(rows), [1, 82])
        else: open(f + '.none', 'w').close()
        return bool(rows)
    except Exception as x: return repr(x)[:120]
if __name__ == '__main__':
    st = {}
    with cf.ThreadPoolExecutor(8) as ex:
        for r in ex.map(one, jobs): st[str(r)] = st.get(str(r), 0) + 1
    print(len(jobs), 'walls', st, 'done', len([f for f in os.listdir(O) if f.endswith('.jpg')]))
