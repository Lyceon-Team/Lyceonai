import json,glob,re,difflib
P={json.loads(l)['id']:json.loads(l) for l in open('final/cb_math_stems.ndjson')}
A={}
for f in glob.glob('audit/out/*.ndjson'):
    for l in open(f):
        if l.strip(): r=json.loads(l); A[r['id']]=r
def n(s):
    s=s or ''; s=re.sub(r'\\(text|mathrm|left|right|,|;|!|quad)','',s); s=s.replace('{,}',',').replace('\\%','%').replace('\\$','$')
    s=s.replace('dfrac','frac')
    return re.sub(r'[\s${}\\]+','',s).lower()
res=[]
for q,a in sorted(A.items()):
    p=P[q]
    parts=[('stem',p['stem'],a['stem'])]+[(k,(p['options'] or {}).get(k),(a.get('options') or {}).get(k)) for k in 'ABCD']
    bad=[(k,x,y) for k,x,y in parts if n(x)!=n(y)]
    t='MATCH' if not bad else 'DIFF'
    if p['item_type']!=a['item_type']: t='TYPE_DIFF'
    res.append((q,t,bad))
from collections import Counter
print(len(A), Counter(t for _,t,_ in res))
for q,t,bad in res:
    if t!='MATCH':
        for k,x,y in bad:
            r=difflib.SequenceMatcher(None,n(x),n(y)).ratio()
            print(f"{q} {t} {k} ratio={r:.2f}\n  P: {(x or '')[:300]}\n  A: {(y or '')[:300]}")
