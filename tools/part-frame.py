"""Fits a two-post frame to its readings on several panoramas: the bearing of each post, the distance of the feet from the dip angle, and each panorama's heading left
free (prior 5 degrees). The goal frame behind the walk at z 31 (6 views of 800x500, fov 50, pitch -6: view azimuth, column of the south and of the north post, row of the feet).
  python tools/part-frame.py"""
import sys, os, math, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import partview as V
f = 400 / math.tan(math.radians(25))
R = {'27682343': (335, 344, 451, 345), '11829753': (335, 435, 510, 333), '17859200': (310, 303, 492, 350), '15724387': (262, 304, 522, 345), '14428849': (222, 378, 441, 280), '45040652': (245, 371, 518, 370)}
obs = []
for q, (c, a, b, y) in R.items():
    m = V.L[next(k for k in V.HAVE if k.startswith(q))]; el = -6 - math.degrees(math.atan((y - 250) / f))
    obs.append((q, m['x'], m['z'], c + math.degrees(math.atan((a - 400) / f)), c + math.degrees(math.atan((b - 400) / f)), 1.8 / math.tan(math.radians(-el))))
def res(p):
    r = []
    for k, (q, x, z, a, b, d) in enumerate(obs):
        for j, az in ((0, a), (1, b)):
            px, pz = p[2 * j], p[2 * j + 1]; r.append(((math.degrees(math.atan2(px - x, z - pz)) - az - p[4 + k] + 180) % 360 - 180) / 2)
        cx, cz = (p[0] + p[2]) / 2, (p[1] + p[3]) / 2; r.append((math.hypot(cx - x, cz - z) - d) / (.2 * d)); r.append(p[4 + k] / 5)
    return np.array(r)
best = None
for start in ([685, 32, 685, 30], [684, 31, 686, 31], [683, 33, 683, 30], [687, 29, 687, 27]):
    p = np.array(start + [0] * len(obs), float)
    for it in range(60):
        r = res(p); J = np.array([(res(p + e * 1e-4) - r) / 1e-4 for e in np.eye(len(p))]).T; p -= .7 * np.linalg.lstsq(J.T @ J + .01 * np.eye(len(p)), J.T @ r, rcond=None)[0]
    s = float((res(p) ** 2).sum())
    if best is None or s < best[0]: best = (s, p)
s, p = best
print('south post %.2f %.2f, north post %.2f %.2f, width %.2f m' % (*p[:4], math.hypot(p[0] - p[2], p[1] - p[3])))
print('headings', {o[0]: round(float(p[4 + k]), 1) for k, o in enumerate(obs)}, 'rms', round(math.sqrt(s / len(res(p))), 2))
