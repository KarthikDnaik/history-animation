# turn a render of our own camel and rider into a wood-engraving picture for the newspaper prop
import numpy as np
from PIL import Image, ImageFilter
im=Image.open('/tmp/en_run_0.55_270_10.6_1.75_0.62.jpg').convert('L');W,H=im.size;im=im.crop((0,int(H*.16),W,int(H*.86)))
im=im.resize((1024,int(1024*im.size[1]/W)));a=np.asarray(im.filter(ImageFilter.GaussianBlur(1.2)),float)/255
ys,xs=np.where(a<.93);y0,y1=max(0,ys.min()-60),min(a.shape[0],ys.max()+70);a=a[y0:y1];h,w=a.shape
bg=a>.955;Y,X=np.mgrid[0:h,0:w]
g=(a-a[~bg].min())/(np.percentile(a[~bg],97)-a[~bg].min());g=np.clip(g,0,1)**.7
hz=int(h*.80)
sky=np.sin((Y+3*np.sin(X/60))*2*np.pi/9)*.5+.5; skyk=.22+.33*(Y/h)
# far mesa
mesa=hz-90*np.clip(np.minimum((X-60)/50,(420-X)/60),0,1)-150*np.clip(np.minimum((X-640)/40,(930-X)/50),0,1)
paper=np.where(Y>hz,(np.sin((Y+4*np.sin(X/40+Y/30))*2*np.pi/11)*.5+.5>.42)*1., np.where(Y>mesa,(np.sin((X+Y*.5)*2*np.pi/8)*.5+.5>.55)*1.,(sky>skyk)*1.))
hatch=np.sin((Y+.55*X+6*np.sin(X/35))*2*np.pi/7)*.5+.5;h2=np.sin((X*.9-.5*Y)*2*np.pi/7)*.5+.5
ink=np.where(g>hatch*.75+.12,1.,0.)*np.where(g<.30,(h2>.78)*1.,1.)
o=np.where(bg,paper,ink)
e=np.asarray(Image.fromarray((~bg*255).astype('uint8')).filter(ImageFilter.MaxFilter(7)),float)>0;o=np.where(e&bg,1.,o)
b=6;o[:b]=0;o[-b:]=0;o[:,:b]=0;o[:,-b:]=0
c=np.stack([30+o*(203-30),23+o*(186-23),17+o*(146-17)],-1)
r=Image.fromarray(c.astype('uint8')).filter(ImageFilter.GaussianBlur(.7));r.save('public/redghost/tex/engraving.jpg',quality=90);print(r.size)
