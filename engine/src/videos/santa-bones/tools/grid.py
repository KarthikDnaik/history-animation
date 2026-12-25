# contact sheet of any pictures: grid.py out.jpg cols width files...
import sys,os
from PIL import Image,ImageDraw
o,c,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);F=[f for f in sys.argv[4:] if os.path.exists(f)];I=[Image.open(f).convert('RGB') for f in F];h=int(w*I[0].size[1]/I[0].size[0]);S=Image.new('RGB',(c*(w+4),-(-len(I)//c)*(h+4)))
for k,(f,i) in enumerate(zip(F,I)):
    i=i.resize((w,h),Image.LANCZOS);ImageDraw.Draw(i).text((4,4),os.path.basename(f)[:40],fill='#ff0');S.paste(i,(k%c*(w+4),k//c*(h+4)))
S.save(o,quality=90);print(S.size)
