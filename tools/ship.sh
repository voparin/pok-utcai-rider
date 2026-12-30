#!/bin/bash
# Release: PY=<python with numpy, scipy, OpenCV> bash tools/ship.sh "<message>". Run `npm run build` and tools/dev.sh first. Gate, token scan, commit, push, wait for the deploy, test the live site.
cd "$(dirname "$0")/.." || exit 1
bash tools/release-check.sh || exit 1
git add -A
python3 -I - "$PWD/" <<'P' || exit 1
import subprocess, sys
R = sys.argv[1]
raw = [l for l in open(R + '.env').read().splitlines() if l.startswith('MAPILLARY_TOKEN=')][0].split('=', 1)[1].strip().strip('"\''); parts = [p.encode() for p in raw.split('|') if len(p) > 8]
fs = [f for f in subprocess.check_output(['git', '-C', R, 'diff', '--cached', '--name-only', '--diff-filter=d', '-z']).decode().split('\0') if f]; bad = [f for f in fs if any(p in open(R + f, 'rb').read() for p in parts)]; print(len(fs), 'files, token in', bad); sys.exit(bool(bad))
P
git commit -q -m "$1" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"; git push 2>&1 | tail -1
export GH_HOST=github.com; H=$(git rev-parse HEAD); for i in $(seq 12); do sleep 3; ID=$(gh run list -R voparin/pok-utcai-rider -c $H --json databaseId --jq '.[0].databaseId'); [ -n "$ID" ] && break; done
timeout 80 gh run watch $ID -R voparin/pok-utcai-rider --exit-status --interval 5 >/dev/null 2>&1; echo "deploy exit $?"
for i in 1 2 3 4 5 6; do L=$(curl -s "https://voparin.github.io/pok-utcai-rider/?v=$RANDOM" | wc -c | tr -d ' '); M=$(wc -c < dist/index.html | tr -d ' '); [ "$L" = "$M" ] && break; sleep 5; done; echo "live size $L, local $M"; [ "$L" = "$M" ] || { echo "STOP: the live page is not this build"; exit 1; }
# the page is out by now; a start that times out on a busy computer gets one more try, a second failure is reported as one
timeout 60 node tests/live.mjs || timeout 90 node tests/live.mjs || { echo "STOP: published, but the live page did not start"; exit 1; }
