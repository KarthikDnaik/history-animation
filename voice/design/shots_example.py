import json,re,sys
W=json.load(open('/home/claude/shorts/src/videos/coffee/words.json'))
words=W['words']; FPS=30
norm=lambda s: re.sub(r'[^a-z0-9]','',s.lower())
def at(l,w): return next(o['s'] for o in words if o['line']>=l and norm(o['w'])==norm(w))
def ls(i): return next(o['s'] for o in words if o['line']==i)
D=[0,at(0,'coffee'),ls(1),at(1,'on'),ls(2),at(2,'one'),at(2,'the'),ls(3),ls(4),ls(5),at(5,'assassinated')+0.4,ls(6),ls(7),at(7,'because')]
TOTAL=round(W['duration']*FPS)
cut=lambda t: round((t-0.12)*FPS)
A=[0]+[cut(t) for t in D[1:]]; B=A[1:]+[TOTAL]
for i,(a,b) in enumerate(zip(A,B)): print(i+1,a,b)
if len(sys.argv)>1: print(" ".join(str((a+b)//2) for a,b in zip(A,B)))
