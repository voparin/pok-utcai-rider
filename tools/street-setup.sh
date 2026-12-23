#!/bin/bash
# Makes a git worktree ready for one street: bash tools/street-setup.sh <port> [stop]. Links the photos and modules of the main folder and starts (or stops) this folder's own game server.
cd "$(dirname "$0")/.."; M=$(cd "$(git rev-parse --git-common-dir)/.." && pwd); P=$1; mkdir -p tests/out
if [ "$2" = stop ]; then [ -f tests/out/srv.pid ] && kill $(cat tests/out/srv.pid) && rm tests/out/srv.pid && echo stopped; exit; fi
[ "$M" = "$PWD" ] && { echo "this is the main folder"; exit 1; }
for d in photos node_modules; do [ -e $d ] || ln -s "$M/$d" $d; done
[ -f tests/out/srv.pid ] && kill $(cat tests/out/srv.pid) 2>/dev/null; sleep .5
nohup node node_modules/vite/bin/vite.js --port $P --strictPort --host localhost > tests/out/vite.log 2>&1 & echo $! > tests/out/srv.pid; sleep 3
kill -0 $(cat tests/out/srv.pid) 2>/dev/null && curl -s -o /dev/null "http://localhost:$P/" && echo "server on $P" || { cat tests/out/vite.log; exit 1; }
