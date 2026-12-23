"""How wide each parked car looks from each photo: 4 m seen from the side, 1.8 m seen from its nose. Writes photos/carwidth.npy: x, z of the near edge, viewing direction, width, distance."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, math, place as A
z = np.load(A.R + 'photos/placed.npz'); V = {i: v for i, v in zip(z['ids'], z['v'])}; o = []
for q in A.load():
    v = V.get(q[0])
    if v is None or v[3] < .8: continue
    for name, az, wd, lo, hi in q[6]:
        if name == 'object--vehicle--car' and lo < -7 and hi > -12 and wd < 95:
            d = A.CAM / math.tan(math.radians(-lo)); a = math.radians(az) + v[2]; o.append((v[0] + math.sin(a) * d, v[1] - math.cos(a) * d, a, 2 * d * math.tan(math.radians(wd / 2)), d))
np.save(A.R + 'photos/carwidth.npy', np.array(o, np.float32)); print(len(o))
