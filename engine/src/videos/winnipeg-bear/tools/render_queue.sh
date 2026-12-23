#!/bin/bash
# worker.sh <name>: take ranges from queue.txt until it is empty; what is already rendered is kept, only the rest is redone
cd /home/claude/seq
harvest(){ python3 - "$1" "$2" <<'P'
import sys,os,glob,re,shutil
a=int(sys.argv[1]);d=sys.argv[2]
f=sorted(glob.glob(d+'/*.jp*g'),key=lambda p:int(re.findall(r'(\d+)\.',p)[-1]))
if f:
    z=int(re.findall(r'(\d+)\.',f[0])[-1])
    for p in f:
        k=int(re.findall(r'(\d+)\.',p)[-1])-z
        if os.path.getsize(p)>20000: shutil.move(p,f'/home/claude/seq/all/{a+k:04d}.jpg')
P
rm -rf "$2"; }
while true; do
  r=$( (flock 9; head -1 queue.txt; sed -i 1d queue.txt) 9>q.lock ); [ -z "$r" ] && break
  a=${r%-*}; b=${r#*-}
  for k in 1 2 3 4 5 6; do
    m=$a; if [ $k -gt 1 ]; then while [ $m -le $b ] && [ -f all/$(printf %04d $m).jpg ]; do m=$((m+1)); done; else for i in $(seq $a $b); do rm -f all/$(printf %04d $i).jpg; done; fi
    [ $m -gt $b ] && break; [ $k -gt 1 ] && echo "resume $r at $m $(date +%T)" >> events.log
    TAIL=100000 /home/claude/shorts/scripts/winnie-seq.sh $m-$b /home/claude/seq/r_$1 > r_$1.log 2>&1; harvest $m /home/claude/seq/r_$1
  done
  echo "done $r $(date +%T)" >> events.log
done
echo "worker $1 finished" >> events.log
