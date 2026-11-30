#!/bin/bash
# final = new renders for re-staged shots + original renders elsewhere, cut on exact frames
set -e
cd /home/claude/shorts/out/jack
mkdir -p seg2; : > seg2/list.txt; i=0
old() { # old chunk start, first frame, last frame (global)
  local c=$1 a=$2 b=$3; ffmpeg -v error -y -i old/chunk_$(printf %04d $c).mp4 -vf "trim=start_frame=$((a-c)):end_frame=$((b-c+1)),setpts=PTS-STARTPTS" -c:v libx264 -crf 12 -pix_fmt yuvj420p -an seg2/p$(printf %02d $i).mp4; echo "file 'p$(printf %02d $i).mp4'" >> seg2/list.txt; i=$((i+1)); }
new() { local a=$1 b=$2; ffmpeg -v error -y -i final/chunk_$(printf %04d $a).mp4 -frames:v $((b-a+1)) -c:v libx264 -crf 12 -pix_fmt yuvj420p -an seg2/p$(printf %02d $i).mp4; echo "file 'p$(printf %02d $i).mp4'" >> seg2/list.txt; i=$((i+1)); }
new 0 88; old 0 89 278; new 279 635; old 416 636 831; old 832 832 924; new 925 1221; old 832 1222 1247; old 1248 1248 1447; new 1448 1663
for f in seg2/p*.mp4; do echo "$f $(ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames -of csv=p=0 $f)"; done
ffmpeg -v error -y -f concat -safe 0 -i seg2/list.txt -i /home/claude/jack/audio/mix.wav -map 0:v -map 1:a \
  -vf "scale=in_range=pc:out_range=tv,format=yuv420p" -c:v libx264 -preset slow -crf 20 -r 30 -c:a aac -b:a 256k -movflags +faststart -shortest jack_final.mp4
ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames -of csv=p=0 jack_final.mp4
