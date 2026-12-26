#!/bin/bash
# two workers take ranges from /tmp/queue.txt (tools/shots.mjs) and render picture frames into $1. run from engine/
OUT=$1; T=src/videos/jingle-bells-space/tools
work() { while :; do r=$(flock /tmp/q.lock bash -c 'head -1 /tmp/queue.txt; sed -i 1d /tmp/queue.txt'); [ -z "$r" ] && break; for try in 1 2 3; do node $T/frames.mjs $OUT $r >> /tmp/render.log 2>&1 && break; sleep 3; done; done; }
work & sleep 5; work & wait; echo DONE >> /tmp/render.log
