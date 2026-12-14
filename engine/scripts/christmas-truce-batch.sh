#!/bin/bash
# render chunks "a-b a-b ..." sequentially, retry each once on failure
cd /home/claude/shorts
for rng in "$@"; do
  a=${rng%-*}; b=${rng#*-}; f=out/christmas-truce/final/chunk_$(printf %04d $a).mp4
  for try in 1 2; do
    [ -s "$f" ] && break
    s=$(date +%s); scripts/christmas-truce-render.sh "$f" "${SCALE:-1}" --frames=$a-$b > out/christmas-truce/final/log_$a.txt 2>&1
    echo "chunk $a-$b try $try: $(( $(date +%s) - s )) s, $( [ -s "$f" ] && echo ok || echo FAILED )"
  done
done
