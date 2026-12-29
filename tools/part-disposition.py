# tools/part-disposition.json: every candidate of the detector between z -230 and -30 (photos/part/candidates.json) with what became of it.  Each was looked at on a crop
# (tools/part-crops.py); "built" = a thing of the game stands within 2 m, the rest carries the reason read on the crop.   python3 tools/part-disposition.py /path/to/candidates.json
import json, math, os, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
C = json.load(open(sys.argv[1])); T = json.load(open(ROOT + '/src/part-things.json'))['things']
# what src/part.js lane() builds by hand, by detector class
HAND = {'pole': [(722.6, -220.6), (719.65, -214.2), (717.2, -194.3), (713.6, -189.1), (714.7, -148.2), (701.2, -155.6), (702.5, -155.6), (703.9, -155.6), (705.1, -155.6), (695.4, -195.5), (722, -198.3), (724, -193.4), (728.3, -199.5), (729.5, -194.5),
                 (712.6, -180), (715.5, -176), (712.8, -177.4), (708.4, -202.2), (710.6, -200), (700.6, -201.6), (704, -200.7), (699.5, -193.8), (712.1, -195.2), (707, -196.4), (716.2, -175.4)],
        'sign': [(722.6, -219.9), (721, -212), (710.7, -201.1), (714.4, -176.4), (706.6, -185.8), (711.4, -185.2), (717.2, -194.3), (712, -175.9), (700.6, -201.6), (704, -200.7), (699.5, -193.8), (720, -224.5), (722.5, -224)],
        'bin': [(712.9, -227.7), (711.4, -227.9), (710.2, -214.4), (710.3, -216.1), (700.6, -201.6), (704, -200.7), (699.5, -193.8), (714.7, -148.2), (692.2, -203)], 'bench': [(734.4, -219.4)], 'box': [(713.45, -189.35)]}
UNIT = {'pole': 'ul fp u', 'sign': 'i', 'bin': 'n', 'bench': 'b pb k', 'box': 'bx', 'hydrant': 'x'}
# z -130 .. -30: built by hand (lane()), and a reason of its own for each rejected spot, read on its crop
for k, v in {'pole': [(712.2, -116), (708.6, -88), (698.5, -99.2), (705.8, -63.1), (702.3, -39.8), (702.4, -36.7), (691.9, -68.1), (687.9, -35.6)], 'bin': [(705.3, -63.6)], 'box': [(705.9, -63.1)], 'hydrant': [(708.4, -62.7)],
             'bench': [(697.6, -85.6), (700.9, -84.3), (700.3, -88.3), (699.4, -93.6), (699.6, -98.2)], 'sign': [(702.3, -39.8), (702.4, -36.7), (705.8, -63.1)]}.items(): HAND[k] = HAND.get(k, []) + v
OWN = {(705.07, -108.11): 'the lawn and the blocks behind a thicket; the upright on the crop is a shrub stem', (709.89, -85.03): 'bare stems of the thicket; the pole of the bank stands 3 m away (built)',
       (694.02, -70.54): 'the pole at the yard wall (built at 691.9,-68.1) seen again, ranged 3 m short', (708.11, -62.98): 'the pole at the slipway seen again, ranged 2 m long', (706.1, -60.78): 'the same slipway pole, ranged 2 m long',
       (707.72, -60.23): 'the same slipway pole, a third time', (702.84, -60.11): 'gravel of the walk at the spot; the ray runs on to the slipway pole', (703.93, -59.68): 'gravel of the walk at the spot; no pole on the crop',
       (691.08, -51.7): 'no bin at the spot on the pictures of 13 and 27 October and 4 December; the bin of 17 November by the gate is in docs/hianyzik.md', (700.44, -41.62): 'the camera mast (built 2.6 m on) seen from the side'}
# z -30 .. 80
for k, v in {'pole': [(696.0, 5.8), (692.0, 61.6), (692.2, 60.4), (691.8, 60.3), (692.0, 62.2), (696.2, 33.4), (695.8, 5.3), (684.4, -6.9), (686.0, 34.4), (681, 10.3), (697.7, 40.8), (697.7, 41.8), (697.4, 37.0), (683, 30), (683, 33), (687.9, 1.55), (689.6, 78.0),
             (687.6, -21.1), (686.1, -14.3), (685.6, -13.6), (688.0, 1.7), (701.6, -15.6), (701.6, -16.4), (675.0, 76.0)],
             'bin': [(696.3, 6.15), (696.0, 33.1), (695.8, 40.7)], 'sign': [(697.7, 41.3), (697.4, 37.0), (686.45, -14.0), (701.6, -15.6), (702.6, -18.6)],
             'hydrant': [(684.3, -20.4)], 'manhole': [(693.9, -1.17)], 'box': [(687.6, -21.1), (701.6, -16.4)]}.items(): HAND[k] = HAND.get(k, []) + v
OWN2 = {(684.21, -20.67): 'the standpipe at the wall corner read as a sign (the standpipe is built)', (684.15, -20.22): 'the standpipe seen as a pole (built)', (686.54, -19.24): 'the concrete pole of the north corner ranged 2 m long (built at 687.6,-21.1)', (689.83, -18.76): 'the same concrete pole ranged 3 m wrong (built)', (698.41, -17.54): 'walk gravel at the spot; the ray runs on to the yard board (built)', (660.86, -16.77): "a pole far up Aelia Sabina koz, west of x 690: the later agent's street", (685.97, -16.57): 'the south corner poles (built at 686.1,-14.3) ranged long', (704.3, -15.57): 'a stem in the thicket behind the yard board', (696.69, -15.47): 'a dark trunk in the bushes at the walk edge, no pole', (690.02, -13.85): 'the south corner poles ranged 4 m short', (696.38, -12.37): 'walk gravel, nothing of the class', (693.16, -1.86): 'walk gravel; the dark square there is the manhole (built)', (685.52, 0.86): "the hut's porch post and oven pipe (built)", (691.82, 3.98): 'walk gravel; the ray runs on to the hut', (696.15, 10.26): 'a bank tree stem (shaped trunks built)', (688.14, 29.59): 'the near post of the goal frame (built at 683,30) ranged 5 m short', (693.93, 30.51): 'the wooden pole with its bin (built at 696.2,33) ranged short', (692.2, 30.66): 'the same pole ranged short', (684.82, 31.88): 'the goal frame (built)', (692.92, 33.97): 'the river-sign frame (built) seen from afar, ranged short', (682.98, 35.16): 'the ivy-clad trunk in the meadow, no pole', (700.19, 42.77): 'the river-sign frame (built at 697.7,41) ranged 2 m long', (691.57, 50.78): 'walk and leaves, nothing of the class', (709.44, 61.49): 'the pole with bin and root heap of 30 m north, ranged long', (686.93, 70.3): 'walk and leaves, nothing of the class'}
def why(q):
    x, z, k = q['x'], q['z'], q['k']
    if z >= -30: return 'rejected', OWN2.get((round(x, 2), round(z, 2)), '?')
    if z >= -130: return 'rejected', OWN[(round(x, 2), round(z, 2))]
    if k == 'bench': return 'rejected', 'the terrace railing and a lamp at the spot, no bench (crop, 12-04)'
    if k == 'pole':
        if 733 < x and -232 < z < -206: return 'rejected', 'a stem of the bank trees or a bar of the terrace railing'
        if x < 700 and -202 < z < -186: return 'rejected', 'parked car or tree stem in the car park'
        if x > 716 and -204 < z < -188: return 'rejected', 'a post of the deck railing or a white post of the deck (the deck and its posts are built)'
        if 706 < x < 716 and -186 < z < -170: return 'rejected', 'wall, corner or porch post of the herringbone kiosk (built)'
        if z > -156 and x > 709: return 'rejected', 'stem of a shrub or tree of the thicket'
        if x < 700 and z > -166: return 'rejected', 'lawn before the apartment blocks, no pole on the crop'
        return 'rejected', 'no separate pole on the crop: a tree stem, a fence post, a house corner or bare ground'
    if k == 'sign':
        if 701 > x: return 'rejected', 'the car park: the round signs are built at the post bins, the rest parked cars and the villa'
        return 'rejected', 'a house wall, window board or an earlier sign seen again'
    return 'rejected', 'nothing of the class on the crop'
out = []
for n, q in enumerate(sorted((c for c in C if -230 <= c['z'] < 80 and 640 < c['x'] < 780), key=lambda c: (c['z'], c['x']))):
    near = [(t['x'], t['z']) for t in T if t['k'] in UNIT.get(q['k'], '').split()] + HAND.get(q['k'], [])
    d = min((math.hypot(q['x'] - a, q['z'] - b) for a, b in near), default=99)
    res, note = ('built', '%.1f m from the thing built' % d) if d <= 2 else why(q)
    out.append({'id': '%s-%03d' % (q['k'], n), 'x': q['x'], 'z': q['z'], 'result': res, 'note': note})
try: old = json.load(open(ROOT + '/tools/part-disposition.json'))
except OSError: old = {}
json.dump(dict(old, candidates=out), open(ROOT + '/tools/part-disposition.json', 'w'), indent=0)
import collections; print(len(out), dict(collections.Counter((o['id'].split('-')[0], o['result']) for o in out)))
