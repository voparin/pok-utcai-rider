"""Hands the placed panoramas (place.py) to carve.py and contacts.py: photos/spots/<n>.npz, masks turned to true north, doubtful photos left out."""
import sys, os, glob; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, place as A, facades as F
z = np.load(A.R + 'photos/placed.npz'); V = {i: v for i, v in zip(z['ids'], z['v'])}; O = A.R + 'photos/spots/'; os.makedirs(O, exist_ok=True); [os.remove(f) for f in glob.glob(O + '*.npz')]
G = [q for q in A.load() if q[0] in V and V[q[0]][3] > .8 and V[q[0]][4] > .02]
for n in range(0, len(G), 100):
    B = G[n:n + 100]; M = []
    for q in B: m = q[5].copy(); m[m > 7] = 0; M.append(np.roll(m, int(round(np.degrees(V[q[0]][2]))), 1))
    np.savez_compressed(f'{O}{n // 100}.npz', ids=np.array([q[0] for q in B]), spot=np.array([[*V[q[0]][:3], min(1, V[q[0]][3] / 2)] for q in B], np.float32), m=np.array(M))
print(len(G), 'photos kept of', len(V))
