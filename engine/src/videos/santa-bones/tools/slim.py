import gzip,json,glob
from multiprocessing import Pool
def f(p):
    o=[]
    for u,d in json.load(gzip.open(p)).items():
        if d.get('license') not in('by','cc0'):continue
        o.append((u,d['name'],d['license'],d['user']['displayName'],d.get('faceCount',0),d.get('likeCount',0),d.get('viewCount',0),' '.join(t['name'] for t in d.get('tags',[]))[:120],d.get('animationCount',0)))
    return o
if __name__=='__main__':
    with Pool(2) as p: R=[x for q in p.map(f,sorted(glob.glob('meta/*.gz'))) for x in q]
    json.dump(R,open('slim.json','w'));print(len(R))
