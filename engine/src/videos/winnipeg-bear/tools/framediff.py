import os,re,sys,numpy as np
from PIL import Image
S=[(m[0],int(m[1]),int(m[2])) for m in re.findall(r"\d+ (\w+) (\d+)-(\d+)",open('/home/claude/winnie/shots.txt').read())]
cuts={a for _,a,_ in S};D='/home/claude/seq/all/';prev=None;d={}
name=lambda f:next(n for n,a,b in S if a<=f<b)
for f in range(1764):
  p=D+f'{f:04d}.jpg'
  if not os.path.exists(p): prev=None;continue
  # middle band without header and captions
  a=np.asarray(Image.open(p).convert('RGB').resize((135,240))).astype(np.float32)[42:172]
  if prev is not None:d[f]=float(np.abs(a-prev).mean())
  prev=a
for n,a,b in S:
  v=[(d[f],f) for f in range(a+1,b) if f in d]
  if not v:continue
  m=np.median([x[0] for x in v]);o=[(f,round(x,1)) for x,f in v if x>max(3*m,m+2.5)];z=[f for x,f in v if x<.12]
  print(f'{n:8s} median {m:5.2f} max {max(v)[0]:5.2f}@{max(v)[1]} outliers {o[:14]} frozen {len(z)}')
print('cuts under 5:',[(c,round(d[c],1)) for c in sorted(cuts) if c in d and d[c]<5],'missing',1764-len(os.listdir(D)))
