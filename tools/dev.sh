#!/bin/bash
# (Re)starts the dev server of the main folder on 5199; `tools/dev.sh stop` ends it. Restart after every change in src/ and before the tests, or they report 0 doors.
cd "$(dirname "$0")/.." || exit 1; mkdir -p tests/out; F=tests/out/dev.pid
[ -f $F ] && kill "$(cat $F)" 2>/dev/null; rm -f $F; [ "$1" = stop ] && exit 0; sleep .5
if lsof -ti tcp:5199 -sTCP:LISTEN >/dev/null; then echo "5199 is used by another program"; exit 1; fi
nohup node node_modules/vite/bin/vite.js --port 5199 --strictPort > tests/out/dev.log 2>&1 & echo $! > $F; sleep 2
