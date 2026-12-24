# repaint Rocketbox bodies by class of triangle (hand, foot, height) : cream and navy roll-necks, overalls, greatcoat, reefer jacket, wife's coat
import json,numpy as np
from PIL import Image,ImageDraw,ImageFilter
hx=lambda h:np.array([int(h[i:i+2],16) for i in (1,3,5)])/255
def L(n): return np.asarray(Image.open(f'px/{n}_body.png').convert('RGB'),float)/255
lum=lambda a:a@np.array([.3,.59,.11])
def cls(n,f,S=2048):
    j=json.load(open(f'px/{n}_body.json'));v=np.array(j['v']);I=np.array(j['i']).reshape(-1,3);im=Image.new('L',(S,S));d=ImageDraw.Draw(im)
    for t in I:
        q=v[t]
        if f(q): 
            p=[(float(a%1.0001)*S,float(b%1.0001)*S) for a,b in q[:,3:5]];d.polygon(p,fill=255,outline=255)
    return np.asarray(im.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1)),float)/255
hand=lambda q:q[:,5].mean()>.45 and q[:,4].mean()>.838
foot=lambda q:q[:,6].mean()>.45
def recol(a,m,col,contrast=1.0,med=None,lo=.35,hi=1.7):
    l=lum(a);mm=np.median(l[(m>.6)&(l>.06)]) if med is None else med;k=np.clip(l/max(mm,1e-3),lo,hi)**contrast;c=hx(col)*k[...,None];return a*(1-m[...,None])+c*m[...,None]
yy,xx=np.mgrid[0:2048,0:2048]/2048
def save(o,n): Image.fromarray((np.clip(o,0,1)*255).astype('uint8')).save(f'px/out_{n}.png')
def knit(o,m,k=.10): 
    r=.5+.5*np.sin(xx*2*np.pi*230);r2=.5+.5*np.sin(yy*2*np.pi*300+np.pi*(np.floor(xx*460)%2));return o*(1-m[...,None]*k*(1-(r*.7+r2*.3))[...,None])
A=lambda n,f:cls(n,f)
# --- roll-neck jerseys
a=L('male-adult-02');n='male-adult-02';ha=cls(n,hand);fo=cls(n,foot);leg=((yy<.44)&((xx<.32)|(xx>.68))).astype(float);sho=((yy>.68)&(yy<.99)&((xx>.21)&(xx<.79))&~((xx>.32)&(xx<.68)&(yy<.85))).astype(float);sho=np.maximum(sho*(ha<.5),fo);cl=np.clip(1-ha-leg-sho,0,1)
sk=(ha>.3)
for name,c,t in(('white','#cfc7b4','#1c222e'),('navy','#212c40','#20242c')):
    o=recol(a,cl,c,.95);o=knit(o,cl,.16 if name=='white' else .3);o=recol(o,leg,t,.8);o=recol(o,np.clip(sho-ha,0,1),'#15130f',.7);save(o,'sweater_'+name)
# --- overalls
n='construction-male-05';a=L(n);ha=cls(n,hand);fo=cls(n,foot);sho=fo;coll=((yy>.38)&(yy<.52)&(xx>.42)&(xx<.58)).astype(float)
b=np.clip(1-ha-sho,0,1);v=a.max(-1);aa=np.dstack([v]*3);o=recol(aa,b,'#2c3a4d',1.0);o=a*(ha[...,None])+o*(1-ha[...,None]);o=recol(o,sho,'#15130f',.7)
sh=((yy>.70)&(yy<.82)&(xx>.32)&(xx<.68)).astype(float);o=recol(o,sh,'#2a3546',.6);save(o,'overall')
# --- greatcoat
n='male-adult-21';a=L(n);ha=cls(n,hand);fo=cls(n,foot);b=np.clip(1-ha-fo,0,1)
o=recol(a,b,'#2b313c',1.25,lo=.2,hi=1.5);rs=np.random.default_rng(3);nz=np.asarray(Image.fromarray((rs.random((2048,2048))*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.2)),float)/255;o=o*(1+b[...,None]*(nz[...,None]-.5)*.55)
g=a.copy();g=np.clip(g*np.array([1.12,1.10,1.12]),0,1);o=o*(1-ha[...,None])+g*ha[...,None];o=recol(o,fo,'#14120f',.6);save(o,'coat')
# --- captain: only a little lift so the black cloth keeps its folds
n='pilot-male-01';a=L(n);ha=cls(n,hand);l=lum(a);blk=((l<.25).astype(float))*(1-ha);o=a*(1-blk[...,None])+(np.clip(a*1.25,0,1)*np.array([.80,.92,1.35]))*blk[...,None];px=(np.hypot(xx-.648,yy-.461)<.022);o[px]=o[(yy>.50)&(yy<.52)&(xx>.60)&(xx<.62)].mean(0);save(o,'captain')
# --- wife: a wool coat in dark red
n='business-female-03';a=L(n);ha=cls(n,lambda q:q[:,5].mean()>.75);cl=(((a.max(-1)-a.min(-1))<.17)&(yy>.02)).astype(float)
cl=np.asarray(Image.fromarray((cl*255).astype('uint8')).filter(ImageFilter.MedianFilter(9)).filter(ImageFilter.GaussianBlur(2)),float)/255;cl*=(1-ha);cl*=1-((yy>.88)&(xx>.55)&(xx<.7)).astype(float)
o=recol(a,cl,'#54201f',1.0);lg=((yy>.715)&((xx<.31)|(xx>.69))).astype(float);sh=((yy<.17)&(xx>.17)&(xx<.83)&~((xx>.40)&(xx<.62))).astype(float)*0;o=recol(o,lg,'#2b1e17',.35);o=recol(o,cls(n,foot),'#2b1e17',.35);save(o,'wife')

# --- cap: no badge, no gold strap
im=np.asarray(Image.open('px/pilot-male-01_head.png').convert('RGB'),float)/255;o=im.copy();reg=(yy>.72)&(xx>.44);gold=reg&((im[...,0]-im[...,2])>.10);gold=np.asarray(Image.fromarray((gold*255).astype('uint8')).filter(ImageFilter.MaxFilter(9)),float)/255
o=o*(1-gold[...,None])+np.array([.045,.05,.07])*gold[...,None];o[reg]=np.clip(o[reg]*np.array([.9,1.05,1.5])*1.2,0,1);save(o,'caphead')
