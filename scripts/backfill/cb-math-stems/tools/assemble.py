# Merge OCR shards -> final NDJSON with deterministic post-fixes. usage: python3 assemble.py SP
import json,re,sys,glob,os
SP=sys.argv[1]
man={json.loads(l)['id']:json.loads(l) for l in open(f"{SP}/work/manifest.jsonl")}
order=list(man)
recs={}
for f in sorted(glob.glob(f"{SP}/out/chunk_*.ndjson")):   # chunk_084 (re-crops) sorts last -> overrides
    for l in open(f):
        if l.strip(): r=json.loads(l); recs[r['id']]=r
log={'multicolumn':[], 'wrapped_opts':0, 'answer_override':{}, 'type_flag':[]}
def fix_multicolumn(s):
    def rep(m):
        n=int(m.group(1)); body=m.group(3)
        log['multicolumn'].append(1); return body+(' & '*(n-1))
    return re.sub(r'\\multicolumn\{(\d+)\}\{([^{}]*)\}\{((?:[^{}]|\{[^{}]*\})*)\}',rep,s)
NUM=re.compile(r'^-?(\d{1,3}(,\d{3})+|\d+)?(\.\d+)?%?$')
def wrap_opt(v):
    v=v.strip()
    if '$' not in v and v and NUM.match(v) and any(c.isdigit() for c in v):
        log['wrapped_opts']+=1
        return '$'+v.replace(',','{,}').replace('%','\\%')+'$'
    return v
# letters for answer-image MCQs from the PDF text layer (deterministic); numeric ones from OCR
import pymupdf
D="docs/SAT Qeustions S.D/"
for q,m in man.items():
    if 'ans_png' not in m: continue
    doc=pymupdf.open(D+m['file']); i=m['page']
    t=doc[i].get_text()+"\n"+(doc[i+1].get_text() if i+1<len(doc) else '')
    s=t[t.find(q+" Answer"):][:400]
    mm=re.search(r"Correct Answer:\s*\n\s*([A-D])\s*\n",s) or re.search(r"Choice ([A-D]) is correct",s)
    if mm: log['answer_override'][q]=mm.group(1)
MANUAL={'40c09d66':'7/6, 1.166, 1.167'}   # read by hand from png/40c09d66_ans.png (rationale lists accepted forms)
out=[]
for q in order:
    if q not in recs: continue
    r=recs[q]
    r['stem']=fix_multicolumn(r['stem']).strip()
    if r.get('options'):
        r['options']={k:wrap_opt(fix_multicolumn(r['options'][k])) for k in 'ABCD'}
    if 'ans_png' in man[q]:
        a=log['answer_override'].get(q) or MANUAL.get(q) or (r.get('answer_ocr') or '').strip()
        r['answer_ocr']=a
    else:
        r.pop('answer_ocr',None)
    tl=man[q]['text_layer']
    has_choices=bool(re.search(r'(^|\n)\s*A\.\s',tl) and re.search(r'(^|\n)\s*D\.\s',tl))
    if has_choices != (r['item_type']=='MCQ'): log['type_flag'].append(q)
    out.append({k:r[k] for k in ('id','item_type','stem','options') } | ({'answer_ocr':r['answer_ocr']} if 'answer_ocr' in r else {}))
os.makedirs(f"{SP}/final",exist_ok=True)
with open(f"{SP}/final/cb_math_stems.ndjson","w") as f:
    for r in out: f.write(json.dumps(r,ensure_ascii=False)+"\n")
missing=[q for q in order if q not in recs]
figs=[r['id'] for r in out if '[FIGURE]' in r['stem'] or any('[FIGURE]' in v for v in (r['options'] or {}).values())]
print(json.dumps({'manifest':len(order),'written':len(out),'missing':missing,'multicolumn_fixed':len(log['multicolumn']),
  'bare_numeric_options_wrapped':log['wrapped_opts'],'answer_letters_from_text_layer':len(log['answer_override']),
  'answer_needed':sum('ans_png' in m for m in man.values()),'answer_empty':[r['id'] for r in out if r.get('answer_ocr','x')==''],
  'item_type_vs_textlayer_mismatch':log['type_flag'],'figures':len(figs)}))
json.dump(figs,open(f"{SP}/final/figures_needed.json","w"))
