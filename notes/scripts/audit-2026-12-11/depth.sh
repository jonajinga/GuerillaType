#!/bin/sh
# The depth runs: the key pages in every state (notes/audit-2026-12-11.md). sh depth.sh SCRATCH DEVICE
S=$1; D=$2; OFF=https://localhost:8810; ON=https://localhost:8811; K=$S/key-pages.json; O=$S/out/depth
N=0
run() { N=$((N+1)); if [ -n "$PART" ] && [ $((N % 2)) -ne "$PART" ]; then return; fi; node run.mjs --pages=$K --device=$D --out=$O "$@" >> $S/out/depth-$D-$PART.log 2>&1; }
run --base=$OFF --tag=off-ret-cold --state=$S/states/off-ret.json
run --base=$OFF --tag=off-ret-warm --state=$S/states/off-ret.json --visits=2
run --base=$OFF --tag=off-ret-sw --state=$S/states/off-ret.json --visits=2 --sw
run --base=$OFF --tag=off-fresh-sw --visits=2 --sw
run --base=$OFF --tag=off-fresh-sysdark --scheme=dark
for t in dark nord solarized-light custom bg bg-dark prefs; do run --base=$OFF --tag=off-$t-cold --state=$S/states/off-$t.json --keep; done
run --base=$OFF --tag=off-bg-dark-warm --state=$S/states/off-bg-dark.json --visits=2 --keep
run --base=$OFF --tag=off-bg-dark-sw --state=$S/states/off-bg-dark.json --visits=2 --sw --keep
run --base=$OFF --tag=off-custom-warm --state=$S/states/off-custom.json --visits=2 --keep
run --base=$ON --tag=on-fresh-cold
run --base=$ON --tag=on-in-cold --state=$S/states/on-in.json --keep
run --base=$ON --tag=on-in-warm --state=$S/states/on-in.json --visits=2 --keep
run --base=$ON --tag=on-in-sw --state=$S/states/on-in.json --visits=2 --sw
run --base=$ON --tag=on-in-bg-dark-cold --state=$S/states/on-in-bg-dark.json --keep
run --base=$ON --tag=on-in-bg-dark-warm --state=$S/states/on-in-bg-dark.json --visits=2
run --base=$OFF --tag=off-ret-reduced --state=$S/states/off-ret.json --motion=reduce
echo depth $D done >> $S/out/depth-$D-$PART.log
