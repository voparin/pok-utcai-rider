"""Places trunks seen on several panoramas: named readings (pano: {name: azimuth}), least squares on the positions with each panorama's heading free (prior 4 degrees).
  python tools/part-cross.py readings.json"""
import sys, os, math, json, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import partview as V
J = json.load(open(sys.argv[1])); obs, X0 = J['obs'], J['start']
K = list(obs); N = list(X0); M = {q: V.L[next(i for i in V.HAVE if i.startswith(q))] for q in K}
def res(p):
    r = []
    for k, q in enumerate(K):
        m = M[q]
        for n, a in obs[q].items():
            j = N.index(n); x, z = p[2 * j], p[2 * j + 1]; r.append(((math.degrees(math.atan2(x - m['x'], m['z'] - z)) - a - p[2 * len(N) + k] + 180) % 360 - 180) / 2)
        r.append(p[2 * len(N) + k] / 4)
    return np.array(r + list((p[:2 * len(N)] - np.array([v for n in N for v in X0[n]])) / 6))
p = np.array([v for n in N for v in X0[n]] + [0] * len(K), float)
for it in range(120):
    r = res(p); D = np.array([(res(p + e * 1e-4) - r) / 1e-4 for e in np.eye(len(p))]).T; p -= .5 * np.linalg.lstsq(D.T @ D + .01 * np.eye(len(p)), D.T @ r, rcond=None)[0]
for j, n in enumerate(N):
    x, z = p[2 * j], p[2 * j + 1]; off = [(q[:8], round((math.degrees(math.atan2(x - M[q]['x'], M[q]['z'] - z)) - obs[q][n] - p[2 * len(N) + K.index(q)] + 180) % 360 - 180, 1)) for q in K if n in obs[q]]
    print(n, round(float(x), 1), round(float(z), 1), off)
print('headings', {q: round(float(p[2 * len(N) + k]), 1) for k, q in enumerate(K)})
