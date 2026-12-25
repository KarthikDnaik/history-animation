import json,sys,re
R=json.load(open('/home/claude/obja/slim.json'))
for q in sys.argv[1:]:
    print('##',q);L=[r for r in R if re.search(q,r[1],re.I)];L.sort(key=lambda r:-r[5])
    for r in L[:12]:print(' ',r[0],r[1][:46],'|',r[3][:18],r[4],'l',r[5])
