import json,re,sys
d=json.load(open('/home/claude/shorts/src/videos/gustav/words.json')); W=d['words']; FPS=30
n=lambda s:re.sub(r'[^a-z0-9]','',s.lower())
at=lambda l,w:next(o['s'] for o in W if o['line']>=l and n(o['w'])==n(w))
ls=lambda i:next(o['s'] for o in W if o['line']==i)
le=lambda i:[o for o in W if o['line']==i][-1]['e']
T=[0,at(0,'thirteen'),at(0,'four'),at(0,'get'),ls(1),at(1,'and'),ls(2),at(2,'every'),ls(3),at(3,'so'),at(3,'and'),ls(4),at(4,'it'),at(4,'and'),ls(5),ls(6),at(6,'smashing'),ls(7),at(7,'germany'),le(7)+0.1]
TOTAL=round(d['duration']*FPS)
A=[0]+[round((t-0.12)*FPS) for t in T[1:]]; B=A[1:]+[TOTAL]
if __name__=='__main__':
    for i,(a,b) in enumerate(zip(A,B)): print(i+1,a,b,b-a)
    print('TOTAL',TOTAL)
    print(','.join(str((a+b)//2) for a,b in zip(A,B)))
