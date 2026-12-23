#!/bin/bash
# low-size motion check: seq.sh <step> <scale> <outdir> ; two processes
cd /home/claude/history-animation/engine; D=src/videos/red-ghost-camel; mkdir -p $3; rm -f $3/*
half() { for a in $(seq $1 156 2357); do node $D/tools/lab.mjs $D/tools/t-film.ts $3/q_ $2 $(seq -s, $a $STEP $((a+77<2357?a+77:2357))) 2>&1 | grep -v tris; done; }
export STEP=$1; half 0 $2 $3 & half 78 $2 $3 & wait
