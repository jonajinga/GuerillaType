#!/bin/bash
# usage: gates.sh <off|on> <tag> gate1 gate2 ...   (run in /home/user/sweep-int)
set -u
B=$1; TAG=$2; shift 2
cd /home/user/sweep-int
L=/tmp/claude-0/int-logs/$TAG-$B; rm -rf $L; mkdir -p $L
export PLAYWRIGHT_BROWSERS_PATH=/home/user/pw-browsers
pkill -f "http.server 8700" ; rm -rf _site
if [ $B = on ]; then flock /tmp/gt-build.lock env OG_SKIP=1 GT_ACCOUNTS=1 GT_API_ORIGIN=http://localhost:8701 npm run build > $L/build.log 2>&1 || { echo BUILD FAILED; exit 1; }; export GT_ACCOUNTS=1
else flock /tmp/gt-build.lock env OG_SKIP=1 npm run build > $L/build.log 2>&1 || { echo BUILD FAILED; exit 1; }; fi
python3 -m http.server 8700 -d _site >/dev/null 2>&1 & SRV=$!
sleep 2
export BASE_URL=http://localhost:8700
for g in "$@"; do
  case $g in
    calm|typing-perf) cmd="flock /tmp/gt-calm.lock timeout 1200 npm run $g";;
    account-card|public-profile|sync-e2e|social|leaderboards) cmd="flock /tmp/gt-account.lock npm run $g";;
    *) cmd="npm run $g";;
  esac
  PORT=8702 $cmd > $L/$g.log 2>&1; rc=$?
  if [ $rc != 0 ]; then PORT=8702 $cmd > $L/$g.retry.log 2>&1; rc2=$?; fi
  echo "$g: rc=$rc${rc2:+ retry=$rc2} | $(grep -E 'passed|failed|PASS:|FAIL:' $L/$g.log | tail -1)"
  unset rc2
done
kill $SRV
