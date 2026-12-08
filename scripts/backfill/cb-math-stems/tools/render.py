import pymupdf,re,os,json,sys
d="docs/SAT Qeustions S.D/"; SP=sys.argv[1]
fs=sorted(f for f in os.listdir(d) if "Reading" not in f)
out=[];seen=set()
def clip_png(page,y0,y1,path):
    r=pymupdf.Rect(0,y0,page.rect.width,y1)
    page.get_pixmap(dpi=150,clip=r).save(path)
for f in fs:
    doc=pymupdf.open(d+f)
    for i,p in enumerate(doc):
        t=p.get_text(); m=re.search(r"Question ID\s*([0-9a-f]{8})",t)
        if not m: continue
        qid=m.group(1)
        if qid in seen: continue
        seen.add(qid)
        # stem region: from below metadata table (ID: badge) to banner
        badge=p.search_for("ID: "+qid)
        y0=(badge[0].y0-4) if badge else 0
        imgs=[];texts=[];j=i;start=y0;banner=None;page=p
        while True:
            b=[r for r in page.search_for(f"ID: {qid} Answer")]
            if b:
                y1=b[0].y0-2; clip_png(page,start,y1,f"{SP}/png/{qid}_s{len(imgs)+1}.png")
                imgs.append(f"{qid}_s{len(imgs)+1}.png")
                texts.append(page.get_text(clip=pymupdf.Rect(0,start,page.rect.width,y1)))
                banner=(j,b[0].y0);break
            # whole page (exclude footer metadata table on first page? keep simple)
            clip_png(page,start,page.rect.height,f"{SP}/png/{qid}_s{len(imgs)+1}.png")
            imgs.append(f"{qid}_s{len(imgs)+1}.png")
            texts.append(page.get_text(clip=pymupdf.Rect(0,start,page.rect.width,page.rect.height)))
            j+=1
            if j>=len(doc) or len(imgs)>3: break
            page=doc[j]; start=0
        rec={"id":qid,"file":f,"page":i,"stem_pngs":imgs,"text_layer":"\n".join(texts)}
        if banner:
            bp=doc[banner[0]]; bt=bp.get_text()
            if not re.search(r"Correct Answer:\s*\n\s*\S",bt) or re.search(r"Correct Answer:\s*\n\s*(Rationale|Assessment)",bt):
                rat=bp.search_for("Rationale"); y1=(rat[0].y1+40) if rat else banner[1]+120
                clip_png(bp,banner[1],y1,f"{SP}/png/{qid}_ans.png"); rec["ans_png"]=f"{qid}_ans.png"
            else:
                rec["ca_text"]=re.search(r"Correct Answer:\s*\n\s*(.*)",bt).group(1).strip()
        else: rec["no_banner"]=True
        out.append(rec)
with open(f"{SP}/work/manifest.jsonl","w") as fh:
    for r in out: fh.write(json.dumps(r)+"\n")
import collections
print(len(out),sum('ans_png' in r for r in out),sum(r.get('no_banner',False) for r in out),collections.Counter(len(r['stem_pngs']) for r in out))
