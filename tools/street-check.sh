#!/bin/bash
# The checks of one street's worktree: bash tools/street-check.sh <port>. About a minute; every line but the counts must be empty.
cd "$(dirname "$0")/.."; export PORT=$1; O=tests/out
for f in src/*.js src/streets/*.js; do node --check --input-type=module < $f 2>&1 | grep -m1 Error | sed "s|^|$f |"; done
timeout 100 node tests/physical.mjs > $O/physical.txt 2>&1 & timeout 110 node tests/doors.mjs > $O/doors.txt 2>&1 & wait
echo "== physical"; cut -c1-300 $O/physical.txt; echo "== doors"; cut -c1-200 $O/doors.txt; echo "== reach"; timeout 60 node tests/reach.mjs 2>&1 | tail -2 | cut -c1-200
echo "== joins"; timeout 100 node tests/joins.mjs > $O/joins.log 2>&1 || echo "FAIL joins"; head -1 $O/joins.log
