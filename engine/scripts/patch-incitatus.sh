#!/bin/bash
# usage: patch.sh <chunk.mp4> <offset> <badlist file> <out seg>
set -e
cd /home/claude/shorts/out/incitatus
d=$(mktemp -d -p /home/claude/shorts/out/incitatus pf.XXXX)
ffmpeg -v error -i "$1" -start_number "$2" "$d/%05d.png"
for f in $(tr ',' ' ' < "$3"); do ffmpeg -v error -y -i fix/f$f.jpg "$d/$(printf %05d $f).png"; done
ffmpeg -v error -y -framerate 30 -start_number "$2" -i "$d/%05d.png" -c:v libx264 -preset medium -crf 12 -pix_fmt yuvj420p "$4"
rm -rf "$d"
