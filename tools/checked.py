"""Street objects checked one by one on their own photo (crops.py sheets, 23 Dec 2026). Numbers are rows of the sheets; the outcome is kept in tools/checked.json."""
import json, os, math
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'; O = json.load(open(R + 'photos/objects.json')); IN = lambda q: q[2] >= 3 and -500 < q[0] < 460 and -420 < q[1] < 320
B, M, X = ([q for q in O[k] if IN(q)] for k in ('bench', 'mail', 'box')); N, Y = (json.load(open(R + f'photos/check-{k}.json')) for k in ('bin', 'hydrant'))
W = lambda s: [int(v) for v in s.split()]; out = {}
bench = {'orange': W('0 1 3 7 8 9 10 11 12 15 19 20 21 22 23 26 28 31 33 35 37 45 50 55 68 69 70 79 87 93 94 111 112 116 117 119 126 127 131'), 'iron': W('4 5 6 16 25 39 40 43 46 47 49 59 60 61 67 73 86 100 105 107 114 115'), 'plain': W('30 44'), 'white': W('32 34 56 88 90 123'), 'painted': W('13 27 42 80 108'), 'blue': W('24 53 64'), 'long': W('2 66 89 120')}
out['benches'] = [[B[i][0], B[i][1], k] for k, L in bench.items() for i in L]; out['tables'] = [[B[i][0], B[i][1]] for i in (14, 18)]
out['mail'] = [M[11][:2], M[18][:2]]
street = W('1 7 41 43 50 53 54 59 60 65 76 83 93 95 96 100 101 102 105 114 118 121 136 140 142 166 167 168 171 172 176 185 191 196 208 211 225 237 239 240 241 258 259 271 275 289 297 300 318 322 323 327'); lime = W('0 2 4 5 12 20 22 24 31 32 34 37 39 49 56 64 66 72 77 80 88 111 157 160 195 217 270 281 325'); post = W('16 30 45 48 57 63 89 92 110 117 120 151 162 174 204 209 218 234 253 255 262 304 313 321 326'); orange = W('154 236 294'); green = W('3 8 10 33 58 78 123 132 134 135 188 189 247'); tub = W('104 112 226'); glass = [6]
no = W('35 36 55 81 91 131 161 173 190 194 205 213 219 220 228 242 244 257 260 264 266 268 269 273 276 280 282 292 302 305 306 307 310 314 324'); kind = {i: k for k, L in (('street', street), ('lime', lime), ('post', post), ('orange', orange), ('green', green), ('tub', tub), ('glass', glass)) for i in L}; L = []
for i, k in [(0, 'orange'), (1, 'orange'), (3, 'post'), (4, 'post'), (5, 'orange'), (6, 'orange'), (7, 'street'), (8, 'post'), (9, 'post'), (15, 'orange'), (16, 'orange'), (17, 'orange'), (19, 'post'), (20, 'orange'), (23, 'post')]: L.append([*M[i][:2], k, 1])
for i, q in enumerate(N):
    if i in no: continue
    k = kind.get(i, 'wheelie')
    if all(math.hypot(q[0] - o[0], q[1] - o[1]) > (1.4 if k in ('wheelie', 'green') else 2) for o in L): L.append([q[0], q[1], k, max(1, min(3, round(q[7] / .62))) if k in ('wheelie', 'green') else 1])
out['bins'] = L; size = {'big': W('0 5 6 14 16 19 40 47 54'), 'small': W('1 2 8 9 11 13 18 22 28 31 32 33 52 53 55 56'), 'triple': [4], 'station': W('12 20 27 34'), 'shaft': W('25 48 50 58'), 'toilet': [10]}
out['boxes'] = [[X[i][0], X[i][1], k] for k, V in size.items() for i in V]; bad = W('7 21 30 31 33 34 42 45 49 50 53 55 59 61 63'); out['hydrants'] = [q[:2] for i, q in enumerate(Y[:64]) if i not in bad]; out['racks'] = [q[:2] for q in O['rack'] if IN(q)]
A = json.load(open(R + 'tools/checked-add.json'))   # second round (25 Dec): detections the game lacked, seen on their photos; listed places the photos put elsewhere are dropped
for k, v in A['add'].items(): out[k] = [q for q in out.get(k, []) if q not in A['drop'].get(k, [])] + v
json.dump(out, open(R + 'tools/checked.json', 'w'), separators=(',', ':')); print({k: len(v) for k, v in out.items()})
import collections; print(collections.Counter(q[2] for q in L))
