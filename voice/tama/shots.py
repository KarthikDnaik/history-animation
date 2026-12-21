import json,re
d=json.load(open('/home/claude/shorts/src/videos/tama/words.json')); W=d['words']
n=lambda s: re.sub('[^a-z0-9]','',s.lower())
def at(l,w):
    for o in W:
        if o['line']>=l and n(o['w'])==n(w): return o['s']
    raise Exception((l,w))
ls=lambda i: next(o['s'] for o in W if o['line']==i)
T=[0,at(0,'stray'),ls(1),at(1,'six'),ls(2),ls(3),at(3,'a'),ls(4),ls(5),at(5,'pulled'),ls(6),at(6,'calico'),at(6,'one'),ls(7),ls(8),at(8,'jumped'),ls(9),at(9,'watch'),ls(10),ls(11),ls(12),at(12,'first'),ls(13),at(13,"cat's"),ls(14),ls(15),at(15,'shinto'),ls(16),at(16,'goddess'),ls(17),at(17,'it')]
TOT=round(d['duration']*30)
A=[0]+[round((t-0.12)*30) for t in T[1:]]
B=A[1:]+[TOT]
if __name__=='__main__':
    for i,(a,b) in enumerate(zip(A,B)): print(i+1,a,b,b-a)
    print('TOTAL',TOT); print(','.join(str((a+b)//2) for a,b in zip(A,B)))
