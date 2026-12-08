# Signatures mirroring the prod SQL normalization exactly (see classify SQL).
import json,re,hashlib,sys
def md6(s): return hashlib.md5(s.encode()).hexdigest()[:6]
def prose(s):
    s=re.sub(r'\\begin\{array\}.*?\\end\{array\}',' ',s,flags=re.S)
    s=s.replace('\\$',' ')
    s=re.sub(r'\$[^$]*\$',' ',s)
    s=s.replace('[FIGURE]',' ')
    return re.sub(r'[^a-z]+','',s.lower())
def digs(s): return re.sub(r'[^0-9]+',' ',s).strip()
def onorm(x): return re.sub(r'[^a-z0-9.]+','',re.sub(r'\\(text|mathrm|left|right|dfrac)','',x.lower()))
def sig(r):
    o=r.get('options')
    if o:
        n=[onorm(o.get(k,'')) for k in 'ABCD']; seq=md6('|'.join(n)); srt=md6('|'.join(sorted(n)))
    else: seq=srt='-'
    return [r['id'],md6(prose(r['stem'])),md6(digs(r['stem'])),seq,srt,r['item_type']]
if __name__=='__main__':
    rows=[sig(json.loads(l)) for l in open(sys.argv[1])]
    print(",".join("('%s','%s','%s','%s','%s','%s')"%tuple(r) for r in rows))
