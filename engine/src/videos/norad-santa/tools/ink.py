# trace the side view of the real sleigh and galloping deer (tools/t-ink.ts) into pencil strokes; the driver, sack and reins are drawn by hand here
import cv2,numpy as np,json,sys
im=cv2.imread(sys.argv[1])[...,::-1].astype(int);H,W,_=im.shape;S=[]
def mask(c): return (np.abs(im-np.array(c)).sum(-1)<90).astype('uint8')
def add(c,p): S.append({'c':c,'p':[[round(float(x),1),round(float(y),1)] for x,y in p]})
def cont(m,c,eps,hole=True,minl=24):
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((3,3),'uint8'));cs,_=cv2.findContours(m,cv2.RETR_CCOMP if hole else cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    for q in sorted(cs,key=lambda q:-cv2.arcLength(q,True)):
        if cv2.arcLength(q,True)<minl: continue
        a=cv2.approxPolyDP(q,eps,True)[:,0,:].astype(float);k=max(3,len(a)//40);add(c,list(a)+list(a[:2]))
r=mask((208,0,0));ys,xs=np.nonzero(r);x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max();w=x1-x0
cont(r,1,1.2)
P=lambda u,v:(x0+u*w,y0+v*(y1-y0))
arc=lambda cx,cy,rx,ry,a,b,n=26:[(cx+rx*np.cos(t),cy+ry*np.sin(t)) for t in np.linspace(a,b,n)]
hx,hy=P(.40,-.22);k=w*.062
# sack, back, belly, arm, beard, face, hat, ball
add(0,arc(*P(.13,-.06),k*2.1,k*1.9,2.6,6.6)); add(0,[P(.13+.10*np.cos(t),-.36+.05*np.sin(t)) for t in np.linspace(0,6.3,12)])
add(0,[(hx-k*.9,hy+k*.7),(hx-k*1.9,hy+k*2.0),(hx-k*2.0,hy+k*3.6)]); add(0,[(hx+k*.7,hy+k*1.2),(hx+k*1.8,hy+k*2.3),(hx+k*1.7,hy+k*3.6)]); add(0,[(hx-k*.2,hy+k*1.9),(hx+k*1.6,hy+k*2.3),(hx+k*3.3,hy+k*1.7)])
add(0,arc(hx,hy,k*.95,k*.95,-.4,3.6)); add(0,[(hx+k*.95,hy+k*.1),(hx+k*1.35,hy+k*1.0),(hx+k*.75,hy+k*1.75),(hx-k*.1,hy+k*1.45),(hx-k*.55,hy+k*.75)])
add(1,[(hx-k*1.05,hy-k*.45),(hx-k*.6,hy-k*1.5),(hx-k*1.5,hy-k*2.0),(hx-k*2.3,hy-k*1.2)]); add(1,[(hx-k*.6,hy-k*1.5),(hx+k*.5,hy-k*1.5),(hx+k*1.0,hy-k*.45)]); add(0,[(hx-k*1.2,hy-k*.4),(hx+k*1.1,hy-k*.4)]); add(0,arc(hx-k*2.4,hy-k*1.0,k*.36,k*.36,0,6.3,14))
cols=[(32,64,128),(32,96,64),(96,64,128)];nk=[]
for c in cols:
    m=mask(c);cont(m,0,1.0);yy,xx=np.nonzero(m);a,b,cx,d=xx.min(),xx.max(),yy.min(),yy.max();nk.append((a+(b-a)*.60,cx+(d-cx)*.56))
    add(0,[(a+(b-a)*.62,cx+(d-cx)*.40),(a+(b-a)*.66,cx+(d-cx)*.60),(a+(b-a)*.60,cx+(d-cx)*.72)])
pt=(hx+k*3.3,hy+k*1.7)
for i,q in enumerate(nk): p=pt if i==0 else nk[i-1]; add(0,[(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t+7*np.sin(np.pi*t)) for t in np.linspace(0,1,12)])
A=np.concatenate([np.array(s['p']) for s in S]);mn=A.min(0)-8;mx=A.max(0)+8
for s in S: s['p']=[[round(x-mn[0],1),round(y-mn[1],1)] for x,y in s['p']]
T=sum(np.hypot(*np.diff(np.array(s['p']),axis=0).T).sum() for s in S)
json.dump({'w':float(mx[0]-mn[0]),'h':float(mx[1]-mn[1]),'T':float(T),'S':S},open('src/videos/norad-santa/sleigh-ink.json','w'));print(len(S),T,mx-mn)
