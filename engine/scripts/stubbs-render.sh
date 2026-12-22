#!/bin/bash
# usage: scripts/chips-render.sh <out.mp4> <from> <to>   (CONC env, default 1)
cd /home/claude/shorts
export TEMP=/home/claude/remotion-tmp TMP=/home/claude/remotion-tmp
npx remotion render src/entry-stubbs.tsx StubbsShort "$1" --codec h264 --crf 16 --frames=$2-$3 --gl=angle-egl --browser-executable=/usr/bin/google-chrome --concurrency=${CONC:-1} --timeout=300000 --muted 2>&1 | grep -E "Rendered [0-9]+0/|Encoded|rror" | tail -20
