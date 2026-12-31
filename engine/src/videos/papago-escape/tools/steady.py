# takes the shimmer out of drawn frames: each picture is compared with its neighbours, moved to fit, and only what jumps and jumps back is calmed. python3 steady.py <in> <out> <a-b shot> [...]
import cv2,numpy as np,sys,os
cv2.setNumThreads(2);I,O=sys.argv[1:3];os.makedirs(O,exist_ok=True)
rd=lambda i:cv2.imread(f'{I}/f{i:05d}.jpg')
H,W=1920,1080;gx,gy=np.meshgrid(np.arange(W,dtype='f4'),np.arange(H,dtype='f4'))
D=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_FAST)
sm=lambda g:cv2.GaussianBlur(cv2.resize(g,(540,960),interpolation=cv2.INTER_AREA),(0,0),1.6)
for r in sys.argv[3:]:
    a,b=map(int,r.split('-'));F={};G={}
    def get(i):
        if i not in F:F[i]=rd(i);G[i]=sm(cv2.cvtColor(F[i],cv2.COLOR_BGR2GRAY))
        return F[i]
    for i in range(a,b+1):
        c=get(i);cb=cv2.GaussianBlur(c,(0,0),3).astype('f4');acc=c.astype('f4');w=np.ones((H,W,1),'f4')
        for k in(-3,-2,-1,1,2,3):
            j=i+k
            if j<a or j>b:continue
            n=get(j);f=cv2.resize(D.calc(G[i],G[j],None),(W,H),interpolation=cv2.INTER_LINEAR)*2
            n=cv2.remap(n,gx+f[...,0],gy+f[...,1],cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
            e=np.abs(cv2.GaussianBlur(n,(0,0),3).astype('f4')-cb).max(2) # large-scale mismatch: the flow is wrong there, leave it alone
            m=np.exp(-(e/7)**2)*(0.9 if abs(k)==1 else .7 if abs(k)==2 else .45);acc+=n*m[...,None];w+=m[...,None]
        cv2.imwrite(f'{O}/f{i:05d}.jpg',np.clip(acc/w+.5,0,255).astype('u1'),[1,97])
        for q in [q for q in F if q<i-3]:F.pop(q);G.pop(q)
    print(r,flush=True)
