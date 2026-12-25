# santa-bones: medieval clothes out of modern robes. Positions are rasterised into texture space, so pockets, buttons and hems are found by where they sit on the body.
import json,numpy as np,cv2
S=2048
def load(n,k='body'): return cv2.imread(f'px/{n}_{k}.png')[...,::-1].astype(np.float32)/255
def raster(n,k='body',S=1024):
    j=json.load(open(f'px/{n}_{k}.json'));v=np.array(j['v'],np.float32);I=np.array(j['i']).reshape(-1,3);O=np.full((S,S,6),np.nan,np.float32)
    for t in I:
        q=v[t];p=(q[:,3:5]%1.00001)*S;x0,y0=np.floor(p.min(0)).astype(int)-1;x1,y1=np.ceil(p.max(0)).astype(int)+1;x0,y0=max(x0,0),max(y0,0);x1,y1=min(x1,S-1),min(y1,S-1)
        if x1<=x0 or y1<=y0:continue
        X,Y=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5);d=(p[1,1]-p[2,1])*(p[0,0]-p[2,0])+(p[2,0]-p[1,0])*(p[0,1]-p[2,1])
        if abs(d)<1e-6:continue
        a=((p[1,1]-p[2,1])*(X-p[2,0])+(p[2,0]-p[1,0])*(Y-p[2,1]))/d;b=((p[2,1]-p[0,1])*(X-p[2,0])+(p[0,0]-p[2,0])*(Y-p[2,1]))/d;c=1-a-b;m=(a>-.03)&(b>-.03)&(c>-.03)
        if not m.any():continue
        A=q[:,[0,1,2,5,6,7]];O[y0:y1+1,x0:x1+1][m]=(a[...,None]*A[0]+b[...,None]*A[1]+c[...,None]*A[2])[m]
    return O
up=lambda m:cv2.GaussianBlur(cv2.resize(m.astype(np.float32),(S,S),interpolation=cv2.INTER_LINEAR),(0,0),2.2)
def save(o,n,q=None): cv2.imwrite(f'px/{n}.png',(np.clip(o,0,1)*255).astype(np.uint8)[...,::-1])
lum=lambda a:a@np.array([.3,.59,.11],np.float32)
def cloth(n,out,front,hem=None,sole=None):
    a=load(n);P=raster(n);x,y,z,h,f,ar=[P[...,i] for i in range(6)];ok=~np.isnan(x);nz=lambda c:np.where(ok,c,False)
    A1=cv2.resize(a,(1024,1024));hand=nz((h>.35)&(A1[...,0]-A1[...,2]>.13)&(np.abs(x)>.5));hand=cv2.morphologyEx(hand.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((9,9)))>0;foot=nz((f>.45)&(y<.105))
    # pocket, placket, buttons: smooth them away in colour and in relief
    fr=up(cv2.dilate(nz(front(x,y,z,ar)).astype(np.float32),np.ones((9,9))));b=cv2.GaussianBlur(cv2.inpaint((a*255).astype(np.uint8),(fr>.5).astype(np.uint8),9,cv2.INPAINT_TELEA).astype(np.float32)/255,(0,0),3);a=a*(1-fr[...,None])+b*fr[...,None]
    nm=load(n,'body_n');nm=nm*(1-fr[...,None])+np.array([.5,.5,1])*fr[...,None];save(nm,f'out_{out}_n')
    H=up(hand);F=up(foot);cl=np.clip(1-H-F,0,1);l=lum(a);med=np.median(l[(cl>.9)&(l>.15)]);k=np.clip(l/med,.35,1.25);o=a*(1-cl[...,None])+np.repeat(k[...,None]*.80,3,2)*cl[...,None]
    o=o*(1-F[...,None])+np.array([.23,.145,.085])*np.clip(lum(a)/.25,.35,1.9)[...,None]*F[...,None] if sole else o
    save(o,f'out_{out}')
    # mask for dyeing: red = main cloth, green = legs, blue = woven border at hem, cuffs and neck
    leg=up(nz(hem(x,y,z,ar)[0]))*cl;bor=up(nz(hem(x,y,z,ar)[1]))*cl;M=np.dstack([np.clip(cl-leg-bor,0,1),leg,bor]);cv2.imwrite(f'px/out_{out}_m.png',(M*255).astype(np.uint8)[...,::-1]);print(out,'med',med)
R=raster('male-adult-15');np.save('px/r15.npy',R)
fr15=lambda x,y,z,ar:((np.abs(x)<.034)&(y>1.10)&(y<1.50)&(z>.03)&(ar<.3))|((x>.03)&(x<.175)&(y>1.14)&(y<1.38)&(z>.04)&(ar<.3))|((x<-.03)&(x>-.1)&(y>1.3)&(y<1.36)&(z>9))
cloth('male-adult-15','tunic',fr15,lambda x,y,z,ar:((y<.585),((y>.585)&(y<.64))|((ar>.9)&(np.abs(x)>.505)&(np.abs(x)<.56))|((y>1.485)&(ar<.4))))
fr21=lambda x,y,z,ar:((np.abs(x)<.036)&(y>1.08)&(y<1.50)&(z>.02)&(ar<.3))|((x>.03)&(x<.19)&(y>1.12)&(y<1.38)&(z>.03)&(ar<.3))
cloth('male-adult-21','robe',fr21,lambda x,y,z,ar:((y<-1),((y>.10)&(y<.175)&(ar<.2))|((ar>.9)&(np.abs(x)>.505)&(np.abs(x)<.56))|((y>1.49)&(ar<.4))))
cloth('female-adult-06','dress',lambda x,y,z,ar:(y>9),lambda x,y,z,ar:((y<.36),((y>.36)&(y<.405)&(ar<.2))|((ar>.9)&(np.abs(x)>.455)&(np.abs(x)<.51))))
# scientist: no name badge, no pens
a=load('medical-male-03');P=raster('medical-male-03');x,y,z=P[...,0],P[...,1],P[...,2];ok=~np.isnan(x);m=np.where(ok,(x>.04)&(x<.2)&(y>1.10)&(y<1.36)&(z>.02),False);m=up(cv2.dilate(m.astype(np.float32),np.ones((5,5))));A8=(a*255).astype(np.uint8);b=cv2.GaussianBlur(cv2.inpaint(A8,((m>.4)&((np.abs(a-a.mean(-1,keepdims=True)).max(-1)>.05)|(lum(a)<.62))).astype(np.uint8),9,cv2.INPAINT_TELEA).astype(np.float32)/255,(0,0),1)
a=a*(1-m[...,None])+b*m[...,None];a[int(.93*S):,int(.64*S):int(.78*S)]=[.80,.80,.78];save(a,'out_lab')
