# every finished frame: missing, black, brightness, frozen, and jumps that are not at a cut. usage: check.py <framedir>
import sys,subprocess,numpy as np
from PIL import Image
D=sys.argv[1];N=1951;cuts={};
for l in open('/tmp/stubbs-shots.txt'):
    _,n,r,_2=l.split();cuts[int(r.split('-')[0])]=n
P=None;df=[];br=[];miss=[]
for i in range(N):
    try: a=np.asarray(Image.open(f'{D}/f{i:05d}.jpg').convert('RGB').resize((135,240),Image.BILINEAR),float)
    except Exception: miss.append(i);P=None;df.append(0);br.append(0);continue
    b=a[45:175];br.append(np.median(b));df.append(0 if P is None else np.abs(b-P).mean());P=b
df=np.array(df);br=np.array(br);print('missing',miss,'black',[i for i in range(N) if br[i]<4 and i not in miss])
med=np.array([np.median(df[max(0,i-9):i+10]) for i in range(N)])
print('jumps not at a cut:',[(i,round(df[i],1),round(med[i],1)) for i in range(1,N) if i not in cuts and df[i]>max(6,3.2*med[i])])
print('frozen:',[i for i in range(1,N) if df[i]<.12][:40]);print('cuts with a small change:',[(c,cuts[c],round(df[c],1)) for c in cuts if c and df[c]<9])
S=sorted(cuts);print('median brightness per shot:',' '.join(f"{cuts[a]}:{np.median(br[a:b]):.0f}" for a,b in zip(S,S[1:]+[N])))
