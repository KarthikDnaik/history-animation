#!/bin/bash
# low-size motion check without Remotion: seq.sh <step> <scale> <outdir> [from] [to]; two workers over ranges that stay in one set, then contact sheets
cd /home/claude/history-animation/engine; D=src/videos/stubbs/tools; STEP=$1; S=$2; O=$3; A=${4:-0}; B=${5:-1950}; mkdir -p $O; rm -f $O/q_* $O/sheet*; node $D/shots.mjs > $O/ranges.txt
work() { while :; do r=$(flock $O/lock bash -c "head -1 $O/ranges.txt; sed -i 1d $O/ranges.txt"); [ -z "$r" ] && break; a=${r%-*}; e=${r#*-}; [ $e -lt $A ] && continue; [ $a -gt $B ] && continue; [ $a -lt $A ] && a=$A; [ $e -gt $B ] && e=$B; a=$(( (a+STEP-1)/STEP*STEP )); [ $a -gt $e ] && continue; node $D/lab.mjs $D/t-film.ts $O/q_ $S $(seq -s, $a $STEP $e) 2>&1 | grep -E "ERR|FAIL"; done; }
work & sleep 5; work & wait
python3 - $O <<'P'
import sys,glob,re
from PIL import Image,ImageDraw
O=sys.argv[1];F=sorted(glob.glob(O+'/q_*.jpg'),key=lambda f:int(re.findall(r'(\d+)\.jpg',f)[0]));w=200;n=40
for k in range(0,len(F),n):
    L=F[k:k+n];h=int(w*16/9);W=Image.new('RGB',(10*(w+2),4*(h+2)));d=ImageDraw.Draw(W)
    for i,f in enumerate(L): W.paste(Image.open(f).resize((w,h),Image.LANCZOS),(i%10*(w+2),i//10*(h+2)));d.text((i%10*(w+2)+4,i//10*(h+2)+3),re.findall(r'(\d+)\.jpg',f)[0],fill='yellow',stroke_width=2,stroke_fill='black')
    W.save(f'{O}/sheet{k//n}.jpg',quality=88)
print(len(F),'frames')
P
