import sys,numpy as np
from PIL import Image
D=sys.argv[1];N=2184;cuts={}
for l in open('/tmp/shots-simpson-donkey.txt'):
    _,n,r,_2=l.split();cuts[int(r.split('-')[0])]=n
P=None;df=[];br=[];miss=[]
for i in range(N):
    try:a=np.asarray(Image.open(f'{D}/f{i:05d}.jpg').convert('RGB').resize((135,240),Image.BILINEAR),float)
    except Exception:miss.append(i);P=None;df.append(0);br.append(0);continue
    br.append(np.median(a));df.append(0 if P is None else np.abs(a-P).mean());P=a
df=np.array(df);br=np.array(br);print('missing',miss,'black',[i for i in range(N) if br[i]<4 and i not in miss])
med=np.array([np.median(df[max(0,i-9):i+10]) for i in range(N)])
nm=lambda i:[cuts[c] for c in sorted(cuts) if c<=i][-1]
print('jumps:',[(i,nm(i),round(df[i],1),round(med[i],1)) for i in range(1,N) if i not in cuts and df[i]>max(3.5,2.4*med[i])])
print('frozen',[i for i in range(1,N) if df[i]<.1][:30]);S=sorted(cuts);print('median:',' '.join(f"{cuts[a]}:{np.median(br[a:b]):.0f}" for a,b in zip(S,S[1:]+[N])))
