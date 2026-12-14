import json,re,sys
W=json.load(open('/home/claude/shorts/src/videos/christmas-truce/words.json'));D=W['duration'];W=W['words']
n=lambda s:re.sub(r'[^a-z0-9]','',s.lower())
at=lambda l,w:next(o['s'] for o in W if o['line']>=l and n(o['w'])==n(w))
atN=lambda l,w,k:[o['s'] for o in W if o['line']>=l and n(o['w'])==n(w)][k]
ls=lambda i:next(o['s'] for o in W if o['line']==i)
C=[0,at(0,"world"),ls(1),at(1,"kickabout"),ls(2),at(2,"lit"),at(2,"trees"),ls(3),at(3,"waited"),ls(4),ls(5),ls(6),atN(6,"come",1),ls(7),at(7,"shaking"),ls(8),at(8,"wine"),ls(9),at(9,"charged"),at(9,"haircut"),ls(10),ls(11),ls(12),at(12,"caps"),ls(13),at(13,"ordered"),ls(14),at(14,"raised"),ls(15),ls(16),at(16,"climbed"),at(16,"war")]
F=[0]+[round((t-0.12)*30) for t in C[1:]]+[round(D*30)]
if __name__=='__main__':
  print(F[-1]); print(','.join(str((F[i]+F[i+1])//2) for i in range(32)))
  print('lens',[round((F[i+1]-F[i])/30,1) for i in range(32)])
