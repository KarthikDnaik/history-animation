#!/bin/bash
# two workers take ranges from /tmp/queue.txt and render them from one ready bundle into $1
cd /home/claude/shorts; export TEMP=/home/claude/remotion-tmp TMP=/home/claude/remotion-tmp; OUT=$1; mkdir -p $OUT $TEMP; B=/home/claude/work/bundle-santa
if [ -z "$KEEP" ]; then rm -rf $B; npx remotion bundle src/entry-santa.tsx --out-dir=$B > /tmp/bundle.log 2>&1 || exit 1; fi
work() { while :; do r=$(flock /tmp/q.lock bash -c 'head -1 /tmp/queue.txt; sed -i 1d /tmp/queue.txt'); [ -z "$r" ] && break; s=$(date +%s); T=$OUT/t$r; rm -rf $T; npx remotion render $B Santa $T --sequence --image-format=jpeg --jpeg-quality=97 --frames=$r --gl=angle-egl --browser-executable=/usr/bin/google-chrome --concurrency=1 --timeout=300000 > /tmp/r_$r.log 2>&1; n=0; for f in $T/*.jpeg; do [ -f "$f" ] || continue; k=$(basename $f .jpeg | grep -o '[0-9]*$'); mv $f $OUT/f$(printf %05d $((10#$k))).jpg; n=$((n+1)); done; rm -rf $T; echo "$r $n frames $(( $(date +%s)-s ))s" >> /tmp/render.log; done; }
work & sleep 8; work & wait; echo DONE >> /tmp/render.log
