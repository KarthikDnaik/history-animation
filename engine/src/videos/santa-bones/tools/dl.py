import json,gzip,sys,urllib.request,os
P=json.load(gzip.open('paths.json.gz'))
from concurrent.futures import ThreadPoolExecutor as T
def g(a):
    n,u=a.split('=');o=f'glb/{n}.glb'
    if os.path.exists(o):return
    try:
        d=urllib.request.urlopen('https://huggingface.co/datasets/allenai/objaverse/resolve/main/'+P[u],timeout=300).read();open(o,'wb').write(d);print(n,len(d)//1024,'K',flush=True)
    except Exception as e:print('FAIL',n,e)
os.makedirs('glb',exist_ok=True)
with T(6) as p:list(p.map(g,sys.argv[1:]))
