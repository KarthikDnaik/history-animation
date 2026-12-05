import json,re,sys
d=json.load(open('/home/claude/shorts/src/videos/tsavo/words.json')); W=d['words']; FPS=30
n=lambda s:re.sub(r'[^a-z0-9]','',s.lower())
at=lambda l,w:next(o['s'] for o in W if o['line']>=l and n(o['w'])==n(w))
ls=lambda i:next(o['s'] for o in W if o['line']==i)
le=lambda i:[o for o in W if o['line']==i][-1]['e']
T=[0,at(0,'while'),at(0,'at'),ls(1),at(1,'two'),ls(2),at(2,'dragged'),ls(3),at(3,'stopped'),at(3,'fled'),at(4,'stopped'),ls(5),at(5,'built'),ls(6),at(6,'other'),
   ls(7),at(7,'a'),ls(8),at(8,'forgot'),ls(9),at(9,'point'),ls(10),at(10,'and'),ls(11),ls(12),at(12,'stalked'),at(12,'for'),ls(13),at(13,'back'),ls(14),ls(15),
   at(15,'made'),ls(16),at(16,'hundred'),ls(17),at(17,'bones'),ls(18),le(18)+0.12]
TOTAL=round(d['duration']*FPS)
A=[0]+[round((t-0.12)*FPS) for t in T[1:]]; B=A[1:]+[TOTAL]
if __name__=='__main__':
    for i,(a,b) in enumerate(zip(A,B)): print(i+1,a,b,b-a)
    print('TOTAL',TOTAL)
    print(','.join(str((a+b)//2) for a,b in zip(A,B)))
