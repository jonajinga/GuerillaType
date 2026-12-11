#!/bin/sh
# Warm loads, measured in one tab so the browser's cache is used (notes/audit-2026-12-11.md). sh warm.sh SCRATCH DEVICE
S=$1; D=$2; K=$S/key-pages.json; O=$S/out/warm
run() { node run.mjs --pages=$K --device=$D --out=$O --visits=2 "$@" >> $S/out/warm-$D.log 2>&1; }
run --base=https://localhost:8810 --tag=off-ret-warm --state=$S/states/off-ret.json
run --base=https://localhost:8820 --tag=off-ret-stale --state=$S/states/off-ret.json
run --base=https://localhost:8810 --tag=off-bg-dark-warm --state=$S/states/off-bg-dark.json --keep
run --base=https://localhost:8810 --tag=off-custom-warm --state=$S/states/off-custom.json --keep
run --base=https://localhost:8810 --tag=off-prefs-warm --state=$S/states/off-prefs.json --keep
run --base=https://localhost:8811 --tag=on-in-warm --state=$S/states/on-in.json --keep
run --base=https://localhost:8811 --tag=on-in-bg-dark-warm --state=$S/states/on-in-bg-dark.json --keep
echo warm $D done >> $S/out/warm-$D.log
