"""Picks the photos the game is compared with: the best placed panorama of every 9 m cell. Writes photos/ref.json: [id, x, z, turn, date, 90 x 360 class mask in base64]."""
import sys, os, json, base64; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, place as A, facades as F
z = np.load(A.R + 'photos/placed.npz'); V = {i: v for i, v in zip(z['ids'], z['v'])}; DATE = {m['id']: m['date'] for m in F.POOL}; best = {}
for q in A.load():
    v = V.get(q[0])
    if v is None or v[3] < 1.1 or not (-480 < v[0] < 440 and -400 < v[1] < 300) or DATE[q[0]][5:7] not in ('05', '06', '07', '08', '09', '10'): continue
    k = int(v[0] // 9), int(v[1] // 9); s = v[3] + (DATE[q[0]] > '2025') * .8
    if k not in best or s > best[k][0]: best[k] = s, [q[0], round(float(v[0]), 2), round(float(v[1]), 2), round(float(v[2]), 4), DATE[q[0]], base64.b64encode(np.asarray(q[5], np.uint8).tobytes()).decode()]
L = [b[1] for b in best.values()]; json.dump(L, open(A.R + 'photos/ref.json', 'w')); print(len(L), 'reference photos')
