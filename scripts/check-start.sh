#!/bin/sh
# Runs our route tests against the commit we started from (944f7cc: the Expo
# blank-typescript template, no map or routing) and against the current commit.
# Expected: the starting commit fails (no src/routing.ts), the current one passes.
# Usage, from the repo root:  sh scripts/check-start.sh | tee docs/check-start.log
START=$(git rev-parse --short --verify -q start || echo 944f7cc)   # the 'start' tag
DIR=$(mktemp -d)
git archive "$START" | tar -x -C "$DIR"
ln -s "$PWD/node_modules" "$DIR/node_modules"
mkdir -p "$DIR/src" && cp src/routing.test.ts "$DIR/src/"
echo "== starting commit $START =="
(cd "$DIR" && npx jest src/routing.test.ts 2>&1); echo "exit code: $?"
echo
echo "== current commit $(git rev-parse --short HEAD) =="
npx jest src/routing.test.ts 2>&1; echo "exit code: $?"
