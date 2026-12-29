#!/bin/bash
# Gate before every release: impossible things must be gone and the likeness to the photos must not fall. Needs the dev server on 5199, photos/ and a Python with numpy, scipy and OpenCV ($PY).
cd "$(dirname "$0")/.."; PY=${PY:-python3}; O=tests/out; mkdir -p $O; rm -f $O/physical.txt $O/photo.txt photos/gaps.json
node tools/unowned.mjs > $O/unowned.txt || { tail -2 $O/unowned.txt; echo 'STOP: more ways that nobody measured than before'; exit 1; }; head -1 $O/unowned.txt
node tests/physical.mjs > $O/physical.txt 2>&1 & A=$!
(node tests/photo.mjs 1 && $PY tools/compare.py) > $O/photo.txt 2>&1 & B=$!
wait $A; a=$?; wait $B; b=$?
node tests/doors.mjs > $O/doors.txt 2>&1; c=$?; head -1 $O/doors.txt | cut -c1-200; [ $c = 0 ] || { echo 'STOP: more doors without a way to the street than before'; exit 1; }
node tests/joins.mjs > $O/joins.log 2>&1 || { head -12 $O/joins.log; echo 'STOP: more meetings of ways without paving between them than before'; exit 1; }; head -1 $O/joins.log
cat $O/physical.txt; grep agrees $O/photo.txt; [ $b = 0 ] || { tail -3 $O/photo.txt; echo "STOP: comparison failed"; exit 1; }
$PY - "$a" <<'P'
import json, sys
now = json.load(open('photos/gaps.json'))['score']; base = json.load(open('tools/baseline.json')); low = {k: (base[k], now[k]) for k in base if now[k] < base[k] - .3}
if low: print('STOP: less like the photos than before (was, now):', low)
if sys.argv[1] != '0': print('STOP: physical faults left')
sys.exit(bool(low) or sys.argv[1] != '0')
P
