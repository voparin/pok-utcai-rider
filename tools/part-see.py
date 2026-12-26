"""Everything the open-vocabulary detector (OWLv2, run locally) sees on the panoramas of the Romai part: trunks, which Mapillary does not outline, and all street and terrace objects.
Needs torch and transformers (the mlenv environment). Appends to photos/part/seen.jsonl one line per panorama: {id, s: [[query, bearing deg, distance from the foot or null, half width deg, top elevation deg, score], ...]}
  python tools/part-see.py [months, e.g. 2026-12,2026-11] [seconds]"""
import json, math, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, cv2, torch, partview as V
from concurrent.futures import ThreadPoolExecutor
from transformers import Owlv2Processor, Owlv2ForObjectDetection
Q = ['a tree trunk', 'a trash bin', 'a park bench', 'a picnic table', 'a sign board', 'a street lamp', 'a utility pole', 'a bicycle rack', 'a boat', 'a parasol', 'a fence post', 'a flower pot', 'a metal railing', 'a vending machine', 'a stairway', 'a dumpster', 'a bush', 'a tree stump', 'a water tap', 'a boat trailer']
OUT = V.P + 'seen.jsonl'; W = H = 960; FOV = 75; F = W / 2 / math.tan(math.radians(FOV / 2)); PITCH = 8
months = (sys.argv[1] if len(sys.argv) > 1 else '2026-12,2026-11,2026-10,2026-04').split(','); end = time.time() + float(sys.argv[2] if len(sys.argv) > 2 else 1e9)
done = {json.loads(l)['id'] for l in open(OUT)} if os.path.exists(OUT) else set()
J = [m['id'] for m in sorted(json.load(open(V.P + 'chosen.json'))['pano'], key=lambda m: m['date'], reverse=True) if m['date'][:7] in months and V.L[m['id']]['solved'] and m['id'] in V.DET]; J = [i for i in J if i not in done]
print(len(J), 'panoramas to look at', flush=True); dev = 'mps' if torch.backends.mps.is_available() else 'cpu'; name = 'google/owlv2-base-patch16-ensemble'
pr = Owlv2Processor.from_pretrained(name); md = Owlv2ForObjectDetection.from_pretrained(name).to(dev).eval(); tok = pr.tokenizer(Q, padding='max_length', max_length=16, return_tensors='pt')
MEAN, STD = np.array(pr.image_processor.image_mean, np.float32), np.array(pr.image_processor.image_std, np.float32)
def views(i):
    V._im.clear() if len(V._im) > 8 else None
    return i, [V.view(i, az, PITCH, FOV, W, H) for az in range(0, 360, 60)]
def world(az, u, t):
    p = math.radians(PITCH); a = math.radians(az); X, Y = (u - W / 2) / F, (t - H / 2) / F; fw, up = math.cos(p) + Y * math.sin(p), math.sin(p) - Y * math.cos(p); e, n = math.sin(a) * fw + X * math.cos(a), math.cos(a) * fw - X * math.sin(a); return math.degrees(math.atan2(e, n)) % 360, math.atan2(up, math.hypot(e, n))
t0 = time.time(); n = 0
with ThreadPoolExecutor(3) as ex, open(OUT, 'a') as fo, torch.no_grad():
    for k in range(0, len(J), 6):
        if time.time() > end: break
        for i, T in ex.map(views, J[k:k + 6]):
            px = torch.from_numpy(np.stack([((cv2.cvtColor(o, cv2.COLOR_BGR2RGB).astype(np.float32) / 255 - MEAN) / STD).transpose(2, 0, 1) for o in T])); s = []
            for g in (0, 3):
                o = md(pixel_values=px[g:g + 3].to(dev), input_ids=tok['input_ids'].repeat(3, 1).to(dev), attention_mask=tok['attention_mask'].repeat(3, 1).to(dev)); pb = o.logits.sigmoid().cpu().numpy(); bx = o.pred_boxes.cpu().numpy()
                for b in range(3):
                    q = pb[b].argmax(1); sc = pb[b].max(1); best = []
                    for j in np.argsort(-sc):
                        if sc[j] < .13: break
                        cx, cy, w, h = bx[b, j]; r = (cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2)
                        if any(q[j] == qq and max(0, min(r[2], z[2]) - max(r[0], z[0])) * max(0, min(r[3], z[3]) - max(r[1], z[1])) > .5 * min(w * h, (z[2] - z[0]) * (z[3] - z[1])) for qq, z in best): continue
                        best.append((q[j], r)); u = cx * W; az, lo = world((g + b) * 60, u, min(r[3], .999) * H); _, hi = world((g + b) * 60, u, r[1] * H); cut = r[3] > .992
                        s.append([int(q[j]), round(az, 1), round(V.CAM / math.tan(-lo), 1) if lo < -.035 and not cut else None, round(math.degrees(math.atan(w * W / 2 / F)), 1), round(math.degrees(hi), 1), round(float(sc[j]), 2)])
            fo.write(json.dumps({'id': i, 's': s}) + '\n'); fo.flush(); n += 1
print(n, 'done,', round((time.time() - t0) / max(n, 1), 2), 's each')
