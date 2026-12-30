#!/bin/bash
# The whole release: bash tools/release.sh "<message>" [branch to merge]. Merge, build, restart the server, the tests that do not depend on each other side by side, then tools/ship.sh (gate, push, live check).
[ -z "$AWAKE" ] && command -v caffeinate >/dev/null && AWAKE=1 exec caffeinate -i bash "$0" "$@" # the computer fell asleep in the middle of a comparison: it stays awake while this runs, no longer
if [ -z "$INNER" ]; then L="$(cd "$(dirname "$0")/.." && pwd)/tests/out/ship.log"; mkdir -p "$(dirname "$L")"; INNER=1 bash "$0" "$@" > "$L" 2>&1; r=$?; grep -E "STOP|CONFLICT|^[a-z]+ exit [1-9]|agrees|^joins|^\{\"doors|^speed|live size|^ship exit" "$L" | cut -c1-170; [ $r = 0 ] || tail -5 "$L" | cut -c1-200; exit $r; fi # the caller sees about ten lines, all of it is in tests/out/ship.log
cd "$(dirname "$0")/.." || exit 1; O=tests/out; mkdir -p $O; export PY=${PY:-$HOME/.cache/pok-utcai-venv/bin/python}
"$PY" -c 'import numpy, scipy, cv2' || { echo "no Python with numpy, scipy and OpenCV at $PY"; exit 1; }
[ -n "$2" ] && { git merge --no-edit "$2" || { echo "STOP: merge failed"; exit 1; }; }
npm run build || { echo "STOP: build failed"; exit 1; }
bash tools/dev.sh stop; bash tools/dev.sh || exit 1; rm -f $O/failed
for t in outside tracks orbit bank closed; do (node tests/$t.mjs > $O/r_$t.log 2>&1; r=$?; echo "$t exit $r"; [ $r = 0 ] || touch $O/failed) & done; wait
[ -e $O/failed ] && { echo "STOP: a test failed, nothing shipped"; exit 1; }
bash tools/ship.sh "$1"; r=$?; echo "ship exit $r"; exit $r
