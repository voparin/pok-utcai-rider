"""Which stretch comes next, and everything already written down about it. ($PY = Python with numpy and OpenCV)
  $PY tools/next.py            the ten most urgent stretches: ways nobody has worked on by hand, cut into pieces of at most 150 m, by photos per metre; beside a playground or pitch, or with a name, counts more
  $PY tools/next.py 317 0 150  the job sheet of one stretch: line, meetings, street files that reach it, the entries of docs/hianyzik.md within 25 m"""
import sys, json, math, re, glob, os, subprocess, numpy as np
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'; M = json.load(open(R + 'src/map.json')); W = M['roads']; pts = lambda p: np.array(p, float).reshape(-1, 2)
def along(P, s0=0, s1=1e9, step=3):
    L = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; s = np.arange(max(0, s0), min(L[-1], s1) + .01, step); return np.c_[np.interp(s, L, P[:, 0]), np.interp(s, L, P[:, 1])], L[-1]
gap = lambda A, B: np.hypot(A[:, None, 0] - B[None, :, 0], A[:, None, 1] - B[None, :, 1])
if len(sys.argv) < 2:
    V = np.load(R + 'photos/placed.npz')['v'][:, :2]; play = np.vstack([pts(a['p']) for a in M['areas'] if a['k'] in ('play', 'pitch')]); out = []
    un = [int(l.split()[0]) for l in subprocess.run(['node', 'tools/unowned.mjs', 'all'], cwd=R, capture_output=True, text=True).stdout.split('\n')[1:] if l.split() and l.split()[0].isdigit()]
    for w in un:
        P = pts(W[w]['p']); n = max(1, math.ceil(along(P)[1] / 150)); l = along(P)[1] / n
        if l < 12: continue   # stubs go with the way they belong to
        for k in range(n):
            q = along(P, k * l, (k + 1) * l)[0]; ph = int((gap(V, q).min(1) < 6).sum()); near = gap(q, play).min() < 40; out.append((min(3, ph / l) * (1.6 if near else 1) * (1.3 if W[w]['n'] else 1) * min(1, l / 60), w, k * l, (k + 1) * l, ph, near, q[0], q[-1]))
    print('way  s0-s1  photos  from -> to')
    for o in sorted(out, key=lambda o: -o[0])[:10]: print(f"{o[1]} {o[2]:.0f} {o[3]:.0f}  {o[4]} photos  ({o[6][0]:.0f},{o[6][1]:.0f}) -> ({o[7][0]:.0f},{o[7][1]:.0f})  {W[o[1]]['k']} {W[o[1]]['n']}{'  beside a playground or pitch' if o[5] else ''}")
    sys.exit()
w = int(sys.argv[1]); P = pts(W[w]['p']); a, b = (float(sys.argv[2]), float(sys.argv[3])) if len(sys.argv) > 3 else (0, 1e9); q, l = along(P, a, b)
print(f"way {w} {W[w]['n']} {W[w]['k']}, map width {W[w]['w']} m, whole length {l:.0f} m, this stretch s {a:.0f}..{min(b, l):.0f}: ({q[0][0]:.0f},{q[0][1]:.0f}) -> ({q[-1][0]:.0f},{q[-1][1]:.0f})")
meet = [f"{i} {r['n'] or r['k']}" for i, r in enumerate(W) if i != w and gap(along(pts(r['p']), step=1)[0], q).min() < 2.5]; print('meets ways:', '; '.join(meet))
for i, r in enumerate(M['areas']):
    if r['k'] in ('play', 'pitch') and gap(pts(r['p']), q).min() < 40: print('beside:', r['k'], 'round', pts(r['p']).mean(0).round().astype(int).tolist())
nums = [int(m.split()[0]) for m in meet] + [w]; files = []
for f in sorted(glob.glob(R + 'src/streets/*.js')):
    s = open(f).read(); head = ' '.join(s.split('\n')[:3])
    def touches(n):   # names it in its first lines, uses its grid, or gives it a line whose first point is really there
        return re.search(rf'\bways? [\d, and-]*\b{n}\b', head) or re.search(rf'\b(?:on|at)\({n},|way: {n}\b', s) or any(gap(np.array([[float(x), float(z)]]), along(pts(W[n]['p']))[0]).min() < 15 for x, z in re.findall(rf'\[{n}, (-?[\d.]+), (-?[\d.]+)', s))
    if any(touches(n) for n in nums): files.append(os.path.basename(f))
print('street files that reach it:', ', '.join(files) or 'none'); print('docs/hianyzik.md within 25 m:'); n = 0; box = [q.min(0) - 25, q.max(0) + 25]
num = r'(-?\d{1,3}(?:[.,]\d)?)'
for k, t in enumerate(open(R + 'docs/hianyzik.md'), 1):
    if not t.lstrip().startswith('-'): continue
    c = [(float(x.replace(',', '.')), float(z.replace(',', '.'))) for x, z in re.findall(r'(?<![\d.…-])' + num + r'(?:…-?\d+)?[,;]\s*' + num + r'(?![\d%])', t)]
    if c and gap(np.array(c), q).min() < 25: n += 1; print(f'  line {k}: {t.strip()[:260]}')
print(' ', n, 'entries; those without a position are not found here')
