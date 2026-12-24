# Repaint the "Low Poly Cat" atlas: Stubbs' buff-ginger coat with soft tabby marks, real cat eyes, no blush. Also writes the fur-length mask.
# usage: paint_cat.py <cat0.png> <outdir>
import sys,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G, zoom
S=2048; im=Image.open(sys.argv[1]).convert('RGB'); a=np.asarray(im.resize((S,S),Image.LANCZOS),float); O=sys.argv[2]
yy,xx=np.mgrid[0:S,0:S].astype(float); rg=np.random.default_rng(5)
pal=dict(fur=[(246,160,75),(236,155,72),(250,166,80)],dark=[(224,112,46)],cream=[(252,240,226),(255,246,232)],line=[(62,30,34)],pink=[(247,150,160),(240,150,150)],grey=[(128,128,128)])
D={k:np.min([((a-np.array(c))**2).sum(-1) for c in v],0) for k,v in pal.items()}; K=list(D); idx=np.argmin([D[k] for k in K],0); M={k:(idx==i).astype(float) for i,k in enumerate(K)}
big=lambda s:G(rg.standard_normal((S,S)),s); nz=lambda s:(lambda n:n/n.std())(big(s))
head=yy<1024; body=(xx>=1024)&(yy>=1536); tail=(xx>=1024)&(xx<1536)&(yy>=1280)&(yy<1536); lids=(xx>=1536)&(yy>=1280)&(yy<1536); legs=(xx<1024)&(yy>=1280)&(yy<1536); ears=(xx>=512)&(xx<1024)&(yy>=1792); cells=(xx<512)&(yy>=1920)
base=np.array([206,142,84.]); light=np.array([233,190,142.]); dark=np.array([168,100,52.]); cream=np.array([240,222,198.])
warp=12*nz(26); 
def soft(m,s): return np.clip(G(m,s),0,1)
stripe=soft(M['dark'],9)*(0.8+0.25*nz(5)); stripe=np.clip(stripe,0,1); cr=np.clip(soft(M['cream'],8)*1.15-0.05,0,1)
f=np.clip(0.55+0.09*nz(60)+0.07*nz(12),0,1)[...,None]; out=base*(1-f)+light*f
# lighter cheeks and flanks, darker crown: v runs from the chin (small y) to the back of the head
h=np.clip((yy-420)/420,0,1); out=np.where(head[...,None],out*(1.05-0.13*h[...,None]),out)
# faint broken tabby bands over crown and flanks
band=np.clip(np.sin((yy+22*nz(30))/27.)*1.5-0.55,0,1)*np.clip(0.55+0.5*nz(34),0,1); reg=np.where(head,np.clip((yy-640)/160,0,1)*np.clip(1-np.abs(xx-1024)/760,0,1),np.where(body,0.8,0)); out=out*(1-0.30*(band*reg)[...,None])+dark*0.30*(band*reg)[...,None]
out=out*(1-0.78*stripe[...,None])+dark*0.78*stripe[...,None]; out=out*(1-cr[...,None])+cream*cr[...,None]
st=(nz(1.2)*0.5+nz(3)*0.5); out*=1+0.05*st[...,None]
pk=np.array([206,138,120.]); 
p=M['pink']*(cells|ears); p=soft(p,3); out=out*(1-p[...,None])+pk*p[...,None]
if True: # nose cell: brick pink
    n=(xx<128)&(yy>=1920); out[n]=np.array([188,112,96.])
c=(xx>=128)&(xx<384)&(yy>=1920); out[c]=cream*0.97
c=(xx>=384)&(xx<512)&(yy>=1920); out[c]=a[c]*0.8
ln=soft(M['line']*(yy<700)*(np.abs(xx-1024)<60)*(yy<430),1.2); 
ll=soft(M['line']*lids,1.5); l=np.clip(ln+ll,0,1)[...,None]; out=out*(1-l)+np.array([70,38,28.])*l
# eyes
fur=np.ones((S,S)); 
for cx in (869,1179):
    ex,ey,rx,ry=xx-cx,yy-480,60,76; r=np.sqrt((ex/rx)**2+(ey/ry)**2); ed=lambda t,w=.03:1/(1+np.exp((r-t)/w*1.6))
    skin=np.clip(1-(r-1)/.16,0,1)*(r>1); out=out*(1-0.72*skin[...,None])+np.array([74,42,28.])*0.72*skin[...,None]
    m0=np.clip((1.5-r)/.12,0,1)[...,None]; out=out*(1-m0)+np.array([214,160,104.])*m0; skin=np.clip(1-(r-1)/.22,0,1)*(r>1); out=out*(1-0.8*skin[...,None])+np.array([84,48,30.])*0.8*skin[...,None]; k=ed(1.0,.02)[...,None]; out=out*(1-k)+np.array([20,12,9.])*k
    ang=np.arctan2(ey,ex); fib=0.5+0.5*np.sin(ang*46+3*np.sin(ang*7)); t=np.clip((r-.35)/.55,0,1); iris=(np.array([172,166,74.])*(1-t)[...,None]+np.array([196,140,44.])*t[...,None])*(0.82+0.24*fib[...,None])*(1.12-0.42*np.clip(ey/ry,-1,1)[...,None]); iris*= (1-0.5*np.clip((r-.78)/.14,0,1))[...,None]
    k=ed(.90,.025)[...,None]; out=out*(1-k)+iris*k
    pr=np.sqrt((ex/(rx*.44))**2+(ey/(ry*.70))**2); k=(1/(1+np.exp((pr-1)/.045)))[...,None]; out=out*(1-k)+np.array([7,5,5.])*k
    hx,hy=cx-20,480+30; k=np.clip(1.25-np.hypot((xx-hx)/15,(yy-hy)/19),0,1); k=np.clip(k*3,0,1)[...,None]; out=out*(1-k)+np.array([255,252,246.])*k
    hx,hy=cx+20,480-38; k=0.35*np.clip(1.2-np.hypot((xx-hx)/12,(yy-hy)/9),0,1)[...,None]; out=out*(1-k)+np.array([230,225,215.])*k
    fur=np.minimum(fur,np.clip((r-1.06)/.85,0,1))
Image.fromarray(np.clip(out,0,255).astype('uint8')).save(O+'/stubbs_d.jpg',quality=94)
# fur length: long on ruff and flanks, short on the muzzle and paws, none on eyes, nose, mouth, lids
mz=soft(M['cream']*head,10); fur=np.where(head,fur*(1-0.62*np.clip(mz*1.4,0,1)),fur); nb=np.clip(1-np.hypot((xx-1024)/60,(yy-330)/95),0,1)*head; fur*=1-np.clip(nb*3,0,1)*.9
fur=np.where(legs,np.where(yy<1385,.5,.85),fur); fur=np.where(tail,.7,fur); fur=np.where(ears,.34,fur); fur=np.where(ears&(soft(M['pink'],6)>.2),0.1,fur); fur=np.where(lids|cells,0,fur)
fur=np.where(head,fur*np.clip(0.75+0.35*np.clip(np.abs(xx-1024)/420,0,1),0,1),fur*0.62); fur=G(fur,5); fur=np.where(cells,0,np.where(lids,.30*(1-np.clip(G(ll,5)*3,0,1)),fur))
Image.fromarray((np.clip(fur,0,1)*255).astype('uint8')).resize((1024,1024),Image.LANCZOS).save(O+'/stubbs_fur.jpg',quality=92)
rough=np.full((S,S),.82); 
for cx in (869,1179): rough=np.where(np.hypot((xx-cx)/60,(yy-480)/76)<1,.08,rough)
rough=np.where((xx<128)&(yy>=1920),.35,rough)
Image.fromarray((rough*255).astype('uint8')).resize((1024,1024)).save(O+'/stubbs_r.jpg',quality=94)
