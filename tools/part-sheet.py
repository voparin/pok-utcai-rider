"""The second half of tools/part-sheet.mjs: beside every game picture the view of the nearest panorama in the same direction."""
import sys, os, json, math, cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import partview as V
out = sys.argv[1]; rows = []
H = [i for i in V.HAVE if V.L[i]['pano']]
for f, x, z, az in json.load(open(out + '.d/shots.json')):
    near = lambda i: math.hypot(V.L[i]['x'] - x, V.L[i]['z'] - z) + (0 if V.L[i]['date'][5:7] in ('11', '12') else 4)
    i = min(H, key=near); g = cv2.resize(cv2.imread(f), (480, 360)); ph = V.view(i, az, 0, 90, 480, 360)
    V.text(g, f'game ({x:.0f},{z:.0f}) az {az:.0f}', 16); V.text(ph, f"{V.L[i]['date']} {math.hypot(V.L[i]['x'] - x, V.L[i]['z'] - z):.0f} m off", 16)
    rows.append(np.hstack([g, np.full((360, 6, 3), 255, np.uint8), ph]))
for k in range(0, len(rows), 4):
    cv2.imwrite(f'{out}{k // 4}.jpg', np.vstack([np.vstack([r, np.full((6, 966, 3), 255, np.uint8)]) for r in rows[k:k + 4]]), [1, 82])
print(len(rows), 'views in', (len(rows) + 3) // 4, 'sheets')
