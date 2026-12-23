import json
S=open('/home/claude/history-animation/engine/src/videos/red-ghost-camel/script.txt').read().split()
W=json.load(open('/tmp/w.json'))
# hoof prints = hoofprints
W2=[];i=0
while i<len(W):
    if W[i][0].lower()=='hoof': W2.append(('hoofprints',W[i][1],W[i+1][2]));i+=2;continue
    W2.append(tuple(W[i]));i+=1
assert len(S)==len(W2),(len(S),len(W2))
import re
n=lambda s:re.sub('[^a-z0-9]','',s.lower())
out=[];line=0
for s,(w,a,b) in zip(S,W2):
    if n(s)!=n(w): print('diff',s,w)
    out.append(dict(w=s,s=a,e=b,line=line))
    if s[-1] in '.?!' and s!='U.S.': line+=1
json.dump(dict(words=out,duration=78.4),open('/home/claude/history-animation/engine/src/videos/red-ghost-camel/words.json','w'),indent=0)
L={}
for o in out: L.setdefault(o['line'],[]).append(o)
for k,v in L.items(): print(k,v[0]['s'],v[-1]['e'],' '.join(x['w'] for x in v))
