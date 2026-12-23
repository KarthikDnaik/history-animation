#!/bin/bash
# image sequence, so one bad shot can be re-rendered on its own: winnie-seq.sh <a-b> <outdir>
cd /home/claude/shorts; mkdir -p /home/claude/remotion-tmp; export TEMP=/home/claude/remotion-tmp TMP=/home/claude/remotion-tmp
npx remotion render src/entry-winnie.tsx Winnie "$2" --sequence --image-format=jpeg --jpeg-quality=96 --frames="$1" --gl=angle-egl --browser-executable=/usr/bin/google-chrome --concurrency=1 --timeout=300000 2>&1 | grep -iE "Rendered [0-9]+0/|error|WINNIE" | tail -${TAIL:-5}
