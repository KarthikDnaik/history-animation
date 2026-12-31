# usage: fetch_ph.py m:name ... t:name ... h:name:res ...   (Poly Haven, CC0) -> /home/claude/ph
import json,urllib.request,os,sys,concurrent.futures as cf
O='/home/claude/ph/';os.makedirs(O+'tex',exist_ok=True);os.makedirs(O+'hdr',exist_ok=True)
def get(u): return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=90).read()
def model(n):
    if os.path.exists(O+n+'/'+n+'.gltf'): return n
    f=json.loads(get(f'https://api.polyhaven.com/files/{n}'))['gltf'];r='1k' if '1k' in f else sorted(f)[0];g=f[r]['gltf'];d=O+n+'/';os.makedirs(d,exist_ok=True)
    for p,x in g['include'].items(): os.makedirs(os.path.dirname(d+p) or d,exist_ok=True);open(d+p,'wb').write(get(x['url']))
    open(d+n+'.gltf','wb').write(get(g['url']));return n
def tex(n):
    f=json.loads(get(f'https://api.polyhaven.com/files/{n}'));out=[]
    for k,names in (('d',('Diffuse','diff','Color','col_1','coll1','col_01','col1')),('n',('nor_gl',)),('r',('Rough','rough'))):
        for q in names:
            if q in f: open(O+f'tex/{n}_{k}.jpg','wb').write(get(f[q]['1k']['jpg']['url']));out.append(k);break
    return n+':'+''.join(out)+('' if len(out)==3 else ' KEYS '+','.join(f))
def hdr(x): n,r=(x.split(':')+['1k'])[:2];f=json.loads(get(f'https://api.polyhaven.com/files/{n}'));open(O+f'hdr/{n}.hdr','wb').write(get(f['hdri'][r]['hdr']['url']));return n
def safe(a):
    k,n=a.split(':',1);x=''
    for i in range(3):
        try:return dict(m=model,t=tex,h=hdr)[k](n)
        except Exception as e:x=e
    return f'FAIL {n} {x}'
with cf.ThreadPoolExecutor(8) as p:
    for r in p.map(safe,sys.argv[1:]):print(r,end=' ',flush=True)
