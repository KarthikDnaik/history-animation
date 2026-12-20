import re,json
s=open('/home/claude/shorts/src/videos/nils/story.ts').read();W=json.load(open('/home/claude/shorts/src/videos/nils/words.json'));w=W['words']
n=lambda x:re.sub('[^a-z0-9]','',x.lower())
def at(l,x): return next(a['s'] for a in w if a['line']>=l and n(a['w'])==n(x))
D=s[s.index('const DEF:'):s.index('];\nexport const SHOTS')].split('\n')[1:]
A=[]
for r in D:
    m=re.search(r'\(\) => (.*?)\],\s*//',r)
    if not m: continue
    e=m[1]; m2=re.match(r'lineStart\((\d+)\)',e); m3=re.match(r'at\((\d+), "(\w+)"\)',e)
    m4=re.match(r'atN\((\d+), "(\w+)", (\d+)\)',e)
    t=0 if e=='0' else (next(a['s'] for a in w if a['line']==int(m2[1])) if m2 else at(int(m3[1]),m3[2]) if m3 else [a['s'] for a in w if a['line']>=int(m4[1]) and n(a['w'])==n(m4[2])][int(m4[3])])
    A.append(0 if e=='0' else round((t-.12)*30))
T=round(W['duration']*30); A.append(T)
json.dump(A,open('/home/claude/nils/shots.json','w')); print(T,[(i+1,a,round((A[i+1]-a)/30,1)) for i,a in enumerate(A[:-1])])
