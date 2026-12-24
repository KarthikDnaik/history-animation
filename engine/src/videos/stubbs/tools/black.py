# list frames that are missing, black, blank or without a picture: black.py <framedir> <a> <b>
import sys,numpy as np
from PIL import Image
D,a,b=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);bad=[]
for i in range(a,b+1):
    try: im=Image.open(f'{D}/f{i:05d}.jpg');im.draft('L',(270,480));x=np.asarray(im.convert('L').resize((90,160)),float)[25:95]
    except Exception: bad.append(i);continue
    if x.std()<6 or x.mean()<6 or x.mean()>235: bad.append(i)
R=[]
for i in bad:
    if R and i==R[-1][1]+1: R[-1][1]=i
    else: R.append([i,i])
print('bad:',R)
