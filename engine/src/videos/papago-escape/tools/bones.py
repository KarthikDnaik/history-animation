# how much does each joint shake?  python3 bones.py <dir>   mm; hf = distance from its own 9-frame average; path = total travel per second
import json,sys,glob,numpy as np
N="Pelvis Spine2 Head L_Hand R_Hand L_Foot R_Foot L_Knee R_Knee".split()
for l in open('/tmp/shots.txt'):
    n,r=l.split()[1:3]
    fs=glob.glob(f'{sys.argv[1]}/{r}.json')
    if not fs:continue
    d=json.load(open(fs[0]));print(n,r)
    for w in d[0]:
        if w=='cam':continue
        P=np.array([x[w] for x in d if w in x])*1000;k=np.ones(9)/9
        S=np.apply_along_axis(lambda v:np.convolve(v,k,'valid'),0,P);H=np.linalg.norm(P[4:-4]-S,axis=2)
        A=np.linalg.norm(np.diff(P,2,axis=0),axis=2);V=np.linalg.norm(np.diff(P,axis=0),axis=2)
        print('  %-6s'%w,'hf',' '.join('%5.1f'%x for x in np.sqrt((H**2).mean(0))),'| mm/s',' '.join('%4.0f'%x for x in V.mean(0)*30),'| maxjerk %.0f %s'%(A.max(),N[A.max(0).argmax()]))
