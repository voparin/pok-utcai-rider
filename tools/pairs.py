"""Photo and game from the same place, side by side, along a stretch in both directions: the review of a finished stretch.
  PORT=5274 $PY tools/pairs.py <way> [s0 s1] [step, 25 m]     sheets tests/out/pairs/<way>-1.jpg ... with four pairs each (photo left, game right); SEASON=autumn, winter ... default summer
The game stands on the built way beside the photo's place, which may be metres off along the way too: a shift of the whole picture is not a fault, a missing or extra thing is. Without a token (street worktree) it takes the nearest photo already downloaded; "no photo near s" names the gaps."""
import sys, os, json, math, subprocess; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, cv2, crops as C
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'; a = sys.argv[1:]; w = int(a[0]); P = np.array(json.load(open(R + 'src/map.json'))['roads'][w]['p'], float).reshape(-1, 2); L = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]
s0, s1 = (float(a[1]), min(float(a[2]), L[-1])) if len(a) > 2 else (0, L[-1]); step = float(a[3]) if len(a) > 3 else 25; at = lambda s: np.array([np.interp(s, L, P[:, 0]), np.interp(s, L, P[:, 1])]); ids = [i for i in C.V if C.F.TOKEN or all(os.path.exists(C.F.META + i + e) for e in ('.json', '.jpg'))]; XY = np.array([C.V[i][:2] for i in ids]); T = []; none = []
for s in np.linspace(s0, s1, max(2, round((s1 - s0) / step) + 1)):
    e = at(min(s + 4, L[-1])) - at(max(s - 4, 0)); az = math.degrees(math.atan2(e[0], -e[1])); d = np.hypot(*(XY - at(s)).T); k = int(d.argmin())
    if d[k] > 9: none.append(round(s)); continue
    for t, g in ((az, '+'), (az + 180, '-')): T.append((ids[k], *XY[k], t % 360, f's {s:.0f}{g}'))
O = R + 'tests/out/pairs/'; os.makedirs(O, exist_ok=True); H = 380; made = []
for n in range(0, len(T), 4):
    q = T[n:n + 4]; f = f'{O}game.jpg'; subprocess.run(['node', 'tests/views.mjs', f, *[f'~{x:.1f},{z:.1f},{t:.0f}' for _, x, z, t, _ in q]], cwd=R, check=True, stdout=subprocess.DEVNULL, env={**os.environ, 'SEASON': os.environ.get('SEASON', 'summer')}); G = cv2.imread(f); cw = G.shape[1] // min(3, len(q)); ch = G.shape[0] // math.ceil(len(q) / 3); rows = []
    for k, (i, x, z, t, lab) in enumerate(q):
        r = math.radians(t); wd = round(H * cw / ch); ph = C.crop(i, x + 12 * math.sin(r), z - 12 * math.cos(r), 1.3, 90, (wd, H))[0].copy(); gm = cv2.resize(G[k // 3 * ch:(k // 3 + 1) * ch, k % 3 * cw:(k % 3 + 1) * cw], (wd, H)); cv2.putText(ph, f'{lab} {i} at {x:.0f},{z:.0f} az {t:.0f}', (6, 18), 0, .5, (0, 255, 255), 1); rows.append(np.hstack([ph, gm]))
    m = f"{O}{w}-{os.environ.get('SEASON', 'summer')}-{n // 4 + 1}.jpg"; cv2.imwrite(m, np.vstack(rows)); made.append(m)
print('\n'.join(made)); none and print('no photo near s', none)
