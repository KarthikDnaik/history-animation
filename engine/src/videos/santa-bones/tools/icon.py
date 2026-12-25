# the painted saint on the wall: our own Nicholas, flattened into a panel painting on gold (icon.jpg) and the damage of seven hundred years (icon_age.jpg)
import cv2,numpy as np
S=cv2.imread('/home/claude/work/icon_src.jpg').astype(np.float32);h,w=S.shape[:2];bg=S[5,5];d=np.abs(S-bg).max(-1);m=(d>16).astype(np.uint8)
n,l,st,_=cv2.connectedComponentsWithStats(m);k=1+np.argmax(st[1:,4]);m=(l==k).astype(np.uint8);inv=1-m;n,l,st,_=cv2.connectedComponentsWithStats(inv);keep=np.zeros_like(m)
for i in range(1,n):
    if st[i,4]>800:keep[l==i]=1
m=1-keep;m=cv2.GaussianBlur(m.astype(np.float32),(0,0),1.2)
W,H=1024,1448;sc=1.2;M=np.float32([[sc,0,W/2-w/2*sc],[0,sc,95]]);im=cv2.warpAffine(S,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);m=cv2.warpAffine(m,M,(W,H))
f=im.astype(np.uint8)
for _ in range(5): f=cv2.bilateralFilter(f,9,34,9)
g=f.astype(np.float32)/255;q=np.round(g*9)/9;g=.45*g+.55*cv2.GaussianBlur(q,(0,0),1.1);gy=cv2.cvtColor(f,cv2.COLOR_BGR2GRAY).astype(np.float32);e=cv2.GaussianBlur(gy,(0,0),1.2)-cv2.GaussianBlur(gy,(0,0),4.5);ln=np.clip(-e/14,0,1)[...,None];g=g*(1-.62*ln)+np.array([.05,.09,.2])*.62*ln
ov=np.clip(e/16,0,1)[...,None];g=g+ov*.12;g=np.clip(g*np.array([.80,.95,1.05])*.95,0,1)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);r=np.random.default_rng(3);nz=cv2.GaussianBlur(r.random((H,W)).astype(np.float32),(0,0),14);nz=(nz-nz.min())/np.ptp(nz);fine=cv2.GaussianBlur(r.random((H,W)).astype(np.float32),(0,0),1);gold=np.array([.20,.55,.80])*(.82+.30*nz+.5*(fine-.5))[...,None]
cx,cy=W/2,H*.395;R=np.hypot(xx-cx,yy-cy);hal=355;gold=np.where((R<hal)[...,None],gold*1.12,gold)
for rr,t in((hal,7),(hal-26,3)): gold=np.where((np.abs(R-rr)<t)[...,None],np.array([.10,.18,.42]),gold)
a=np.arctan2(yy-cy,xx-cx);dots=(np.abs(R-(hal-13))<5)&(np.abs(((a*48/np.pi)%1)-.5)<.22);gold=np.where(dots[...,None],np.array([.12,.2,.5]),gold)
o=gold*(1-m[...,None])+g*m[...,None];ed=np.abs(cv2.GaussianBlur(m,(0,0),2)-.5)<.22;o=np.where(ed[...,None],o*.45+np.array([.03,.05,.12])*.5,o)
b=np.minimum(np.minimum(xx,W-xx),np.minimum(yy,H-yy));o=np.where((b<58)[...,None],np.array([.10,.12,.45])*(.8+.4*nz[...,None]),o);o=np.where((np.abs(b-58)<5)[...,None],np.array([.25,.62,.85]),o)
cv2.imwrite('/home/claude/shorts/public/xmas/tex/icon.jpg',(np.clip(o,0,1)*255).astype(np.uint8),[1,92])
# damage: a net of cracks and flakes (red = cracks, green = lost paint, blue = soot)
P=r.random((420,2))*[W,H];best=np.full((H,W),1e9,np.float32);sec=best.copy();wx=xx+18*(cv2.GaussianBlur(r.random((H,W)).astype(np.float32),(0,0),9)-.5)*8;wy=yy+18*(cv2.GaussianBlur(r.random((H,W)).astype(np.float32),(0,0),9)-.5)*8
for p in P:
    q=np.hypot(wx-p[0],(wy-p[1])*1.15);n1=q<best;sec=np.where(n1,best,np.minimum(sec,q));best=np.where(n1,q,best)
cr=np.clip(1-(sec-best)/3.2,0,1);nb=cv2.GaussianBlur(r.random((H,W)).astype(np.float32),(0,0),30);nb=(nb-nb.min())/np.ptp(nb);fl=np.clip((nb+.25*(1-(sec-best)/40).clip(0,1)-.78)*9,0,1);so=np.clip(cv2.GaussianBlur(r.random((H,W)).astype(np.float32),(0,0),70),0,1);so=(so-so.min())/np.ptp(so)
cv2.imwrite('/home/claude/shorts/public/xmas/tex/icon_age.jpg',(np.dstack([so,fl,cr])*255).astype(np.uint8),[1,90])
