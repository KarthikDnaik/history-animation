import sys
from PIL import Image,ImageDraw
D,step,cols,w,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5];a=int(sys.argv[6]);b=int(sys.argv[7])
names={}
for l in open('/tmp/shots-simpson-donkey.txt'):
    _,n,r,_2=l.split();p,q=map(int,r.split('-'));names.update({i:n for i in range(p,q+1)})
F=list(range(a,b,step));h=w*16//9;R=(len(F)+cols-1)//cols;im=Image.new('RGB',(cols*(w+3),R*(h+3)))
for k,i in enumerate(F):
    f=Image.open(f'{D}/f{i:05d}.jpg').convert('RGB').resize((w,h));d=ImageDraw.Draw(f);d.text((4,4),f'{i} {names[i]}',fill='#ff0');im.paste(f,((k%cols)*(w+3),(k//cols)*(h+3)))
im.save(out,quality=88)
