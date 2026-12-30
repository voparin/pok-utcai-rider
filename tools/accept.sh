#!/bin/bash
# Takes over a finished stretch before its release: bash tools/accept.sh <worktree folder> <port> <way> [s0 s1]
# Merges main into it, runs every rule on it, and makes the photo | game sheets for the eye, in summer and in winter. Says only what matters; the full outputs stay in its tests/out/.
[ -z "$AWAKE" ] && command -v caffeinate >/dev/null && AWAKE=1 exec caffeinate -i bash "$0" "$@"
cd "$1" || exit 1; P=$2; W=$3; shift 3; O=tests/out; mkdir -p $O; PY=${PY:-$HOME/.cache/pok-utcai-venv/bin/python}; bad=0
[ -z "$(git status --porcelain)" ] || { echo "STOP: not everything is committed here"; git status --short | head -5; exit 1; }
git merge --no-edit main > $O/merge.txt 2>&1 || { echo "STOP: merge"; grep CONFLICT $O/merge.txt; exit 1; }
if grep -rlE "^(<<<<<<< |>>>>>>> )" docs src tools tests --include=*.md --include=*.js --include=*.json --include=*.mjs; then echo "STOP: conflict marks left"; exit 1; fi
echo "$(git log --oneline -1) | $(git diff --shortstat main...HEAD)"; git diff --name-only main...HEAD | grep -v "^docs/" | tr '\n' ' '; echo
git diff --quiet main...HEAD -- tests tools || echo "LOOK: it changes tests or tools: git -C $PWD diff main...HEAD -- tests tools"
bash tools/street-setup.sh $P | tail -1; export PORT=$P
run() { node tests/$1.mjs > $O/a_$1.txt 2>&1; r=$?; if [ $r = 0 ]; then echo "ok    $1  $(grep -E '^joins|^\{"doors|closed ways wrong' $O/a_$1.txt | cut -c1-110 | head -1)"; else echo "WRONG $1 (exit $r)"; grep -v "^{\|^ *at \|^$" $O/a_$1.txt | tail -6 | cut -c1-220; fi; return $r; }
run physical & a=$!; run closed & b=$!; wait $a || bad=1; wait $b || bad=1
run joins & a=$!; run doors & b=$!; wait $a || bad=1; wait $b || bad=1
run part || bad=1; run startup || bad=1   # startup measures frames: alone
SEASON=summer $PY tools/pairs.py $W "$@" || bad=1; SEASON=winter $PY tools/pairs.py $W "$@" || bad=1
bash tools/street-setup.sh $P stop | tail -1; [ $bad = 0 ] && echo "ACCEPT: rules passed; now look at every sheet above" || echo "NOT READY"; exit $bad
