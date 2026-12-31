# plain English labels for the tins (the originals carry Russian ones): labels.py, run in engine/
import json,struct,io,random
from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageChops
def rd(p):
    d=open(p,'rb').read();n=struct.unpack('<I',d[12:16])[0];return json.loads(d[20:20+n]),d[20+n+8:]
def img(j,b,i):
    v=j['bufferViews'][j['images'][i]['bufferView']];o=v.get('byteOffset',0);return Image.open(io.BytesIO(b[o:o+v['byteLength']])).convert('RGB')
def wr(p,j,b,i,im):
    q=io.BytesIO();im.save(q,'JPEG',quality=92);d=q.getvalue();n0=j['buffers'][0]['byteLength'];b=bytearray(b[:n0])
    while len(b)%4:b+=b'\0'
    j['bufferViews'].append({'buffer':0,'byteOffset':len(b),'byteLength':len(d)});j['images'][i]={'mimeType':'image/jpeg','bufferView':len(j['bufferViews'])-1};b+=d
    while len(b)%4:b+=b'\0'
    j['buffers'][0]['byteLength']=len(b);s=json.dumps(j,separators=(',',':')).encode()
    while len(s)%4:s+=b' '
    open(p,'wb').write(b'glTF'+struct.pack('<II',2,28+len(s)+len(b))+struct.pack('<I4s',len(s),b'JSON')+s+struct.pack('<I4s',len(b),b'BIN\0')+bytes(b))
F=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',s)
def worn(im,box,seed):
    random.seed(seed);x0,y0,x1,y1=box;c=im.crop(box);n=Image.effect_noise(c.size,26).filter(ImageFilter.GaussianBlur(1.2)).convert('RGB');im.paste(ImageChops.multiply(c,n.point(lambda v:min(255,int(v*.5+178)))),(x0,y0))
def ctr(d,x,y,t,s,f):d.text((x,y),t,font=F(s),fill=f,anchor='mm')
# corned beef: the label lies on its side and mirrored in the texture
j,b=rd('public/stubbs/props/can.glb');im=img(j,b,0);W,H=im.size;x0,x1=int(.645*W),int(.950*W);w,h=H,x1-x0
L=Image.new('RGB',(w,h),'#a8382c');d=ImageDraw.Draw(L);d.rectangle([0,int(h*.27),w,int(h*.73)],fill='#e9dcb0');d.rectangle([0,int(h*.23),w,int(h*.25)],fill='#e9dcb0');d.rectangle([0,int(h*.75),w,int(h*.77)],fill='#e9dcb0')
for k in range(3):ctr(d,int(w*(k+.5)/3),int(h*.44),'CORNED BEEF',int(h*.115),'#4a1c16');ctr(d,int(w*(k+.5)/3),int(h*.62),'NET WT. 12 OZ.',int(h*.075),'#4a1c16')
worn(L,(0,0,w,h),3);L=L.rotate(-90,expand=True).transpose(Image.FLIP_LEFT_RIGHT);im.paste(L,(x0,0));wr('public/drop/props/tin.glb',j,b,0,im);im.save('/tmp/w/l1.jpg')
# salt, condensed milk, sardines
import subprocess,os
if not os.path.exists('/tmp/w/cans0.glb'):open('/tmp/w/cans0.glb','wb').write(subprocess.check_output(['git','show','HEAD:engine/public/drop/props/cans.glb']))
j,b=rd('/tmp/w/cans0.glb');im=img(j,b,1);d=ImageDraw.Draw(im);P='#a9a39b'
for q in ([10,130,160,466],[168,130,284,460],[320,12,498,448],[502,12,640,448],[18,478,152,578]):d.rectangle(q,fill=P)
for q,s in (([8,240,160,340],44),([302,150,498,280],58),([502,150,640,280],44),([168,240,284,340],36)):d.rectangle(q,fill='#3f6a86');ctr(d,(q[0]+q[2])//2,(q[1]+q[3])//2,'SALT',s,'#e8e4da')
worn(im,(8,12,640,578),5)
d.rectangle([0,604,1024,880],fill='#dfe4e2');d.rectangle([0,622,1024,640],fill='#2c5c94');d.rectangle([0,846,1024,864],fill='#2c5c94')
for k in range(3):
    x=int(1024*(k+.5)/3);ctr(d,x,700,'EVAPORATED',38,'#2c5c94');ctr(d,x,762,'MILK',66,'#a8382c');ctr(d,x,816,'14 FL. OZ.',22,'#2c5c94')
worn(im,(0,604,1024,880),6)
d.rectangle([0,908,1024,1012],fill='#6e4034');d.rectangle([0,918,1024,924],fill='#e2d6b4');d.rectangle([0,996,1024,1002],fill='#e2d6b4')
for k in range(3):ctr(d,int(1024*(k+.5)/3),960,'SARDINES',46,'#e2d6b4')
worn(im,(0,908,1024,1012),7);wr('public/drop/props/cans.glb',j,b,1,im);im.save('/tmp/w/l2.jpg')
