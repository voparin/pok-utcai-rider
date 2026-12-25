"""Panoramas unrolled round the horizon, to mark where trunks, posts and benches stand: 10 px per degree, two rows of 180 degrees (north to south over east, then south to north over west),
elevation +8 (top) to -22 degrees. A foot at row y lies (y - 80) / 10 degrees below the camera's level.
  python tools/partstrip.py out.jpg id [id ...]"""
import sys, numpy as np, cv2
import partview as V
def strip(i, a0):
    W, H = 1800, 300; az = np.radians(a0 + (np.arange(W) + .5) / 10); el = np.radians(8 - (np.arange(H) + .5) / 10); A, E = np.meshgrid(az, el)
    D = np.stack([np.sin(A) * np.cos(E), np.cos(A) * np.cos(E), np.sin(E)], -1); im = V.image(i); h, w = im.shape[:2]; u, v = V.uv(i, D, w, h)
    o = cv2.remap(im, u.astype(np.float32), v.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)
    for k in range(0, 1800, 100): cv2.line(o, (k, 0), (k, 10), (0, 255, 255), 2); cv2.putText(o, str(k), (k + 2, 22), 0, .45, (0, 255, 255), 1)
    for y in (80, 130, 180, 230, 280): cv2.line(o, (0, y), (12, y), (0, 255, 255), 1); cv2.putText(o, str(y), (14, y + 4), 0, .35, (0, 255, 255), 1)
    return o
if __name__ == '__main__':
    rows = []
    for n, s in enumerate(sys.argv[2:]):
        i = next(k for k in V.HAVE if k.startswith(s)); m = V.L[i]
        for a0, t in ((0, 'E'), (180, 'W')):
            o = strip(i, a0); V.text(o[30:], f"#{n} {t}  {m['x']:.0f},{m['z']:.0f}  {i[:6]}"); rows.append(o); rows.append(np.full((6, 1800, 3), 255 if a0 else 128, np.uint8))
    cv2.imwrite(sys.argv[1], np.vstack(rows), [1, 82])
