"""One tool for a batch of facts from good pages (plans/facts.md, "The next batch"; the brief is notes/facts-helper.md).
Run it from a working folder of the batch's own, outside the repository:

  python3 <repo>/scripts/facts/pages/batch.py open               pages.json -> p00.txt and on, each page trimmed; says which are refused, used, or short
  python3 <repo>/scripts/facts/pages/batch.py have WORDS...      what the site already tells of a subject
  python3 <repo>/scripts/facts/pages/batch.py articles           facts.json -> r00.txt and on: each fact beside its own article
  python3 <repo>/scripts/facts/pages/batch.py final              facts.json and verdict.json -> final.json, and mends.txt to read
  python3 <repo>/scripts/facts/pages/batch.py make NAME          final.json -> the batch in the repository, its record, and the gate

pages.json: [{"url","title","publisher"}]. facts.json: [{"id":"p00-1","page":0,"topic","text","article":"title of the encyclopedia article on the fact's own subject","year"?}].
verdict.json: [{"id","verdict":"OK|MEND|DROP","kind","fault","text"?,"year"?}]."""
import sys,os,re,json,glob,hashlib,subprocess,datetime
R=os.path.abspath(os.path.dirname(__file__)+"/../../.."); sys.path.insert(0,R+"/scripts/facts")
import dossier as D
from wiki import fn
J=lambda p:json.load(open(p))
page=lambda u:"pages/"+hashlib.sha1((D.reach(u) or u).encode()).hexdigest()[:20]
near=lambda t,S,k:sorted(D.near(t,S,k,0)[0])
def old(): return [f for p in glob.glob(R+"/scripts/lib/long-facts/*.json") for f in J(p)]+J(R+"/scripts/lib/facts.json")["facts"]
def split(t): return [z.strip() for z in re.split(r"\n|(?<=[.!?])\s+(?=[A-Z\"“])",t) if len(z.strip())>25]
def lint(f): return subprocess.run(["node",R+"/scripts/facts/pages/lint.mjs",os.path.abspath(f)]).returncode
def cmd_open():
    used="\n".join(json.dumps(f.get("source","")) for f in old())
    os.makedirs("pages",exist_ok=True); bad=0
    for n,p in enumerate(J("pages.json")):
        u=p["url"]; r=D.reach(u)
        if not r: print(f"p{n:02d} REFUSED: not a site this work may open",u); bad+=1; continue
        t,why=D.fetch(r)
        if not t: print(f"p{n:02d} REFUSED or empty ({why})",u); bad+=1; continue
        L=[x.strip() for x in t.split("¶")]
        if "whc.unesco.org" in u:
            i=next((k for k,x in enumerate(L) if len(x)>150),0); j=[k for k,x in enumerate(L) if x.startswith("Outstanding Universal Value")]; e=next((k for k,x in enumerate(L) if x.startswith("Protection and management")),len(L)); L=[L[i]]+(L[j[0]:e] if j else L[i+1:])
        L=list(dict.fromkeys(x for x in L if len(x)>44 and not re.search(r"cookie|javascript|\.gov website|Skip to|newsletter|subscribe|All rights reserved",x,re.I)))
        s="\n".join(L)[:13000]; open(f"p{n:02d}.txt","w").write(s+"\n")
        print(f"p{n:02d} {len(s)} characters{' USED ALREADY' if u.rstrip('/') in used else ''}{' TOO SHORT' if len(s)<2200 and 'pubmed' not in u else ''}",u)
    print("clean" if not bad else f"{bad} to replace")
def cmd_have(*w):
    k=re.compile("|".join(w),re.I); m=[f for f in old() if k.search(f["text"])]
    for f in m[:40]: print(f["id"],f["text"][:150])
    print(len(m),"on the site")
def cmd_articles():
    F=J("facts.json"); T=sorted({f["article"] for f in F}); open("titles.txt","w").write("\n".join(T)); subprocess.run([sys.executable,R+"/scripts/facts/wiki.py","titles.txt","wiki"],check=True)
    C={}; lost=set()
    for a in T:
        w=J("wiki/"+fn(a)) if os.path.exists("wiki/"+fn(a)) else {}
        if not w.get("text"): lost.add(a); continue
        C[a]=[s for s in D.SPr(re.sub(r"\s*⟦\d+⟧","",D.plain(re.sub(r"\n(?:\*|#|=+)","\n",D.refs_of(w["text"])[0])))) if 30<len(s)<600]
    if lost: sys.exit("no such article, name another: "+"; ".join(sorted(lost)))
    for n in sorted({f["page"] for f in F}):
        with open(f"r{n:02d}.txt","w") as o:
            for f in [f for f in F if f["page"]==n]:
                S=C[f["article"]]; o.write(f"{f['id']}: {f['text']}\nARTICLE ({f['article']}): "+" / ".join(S[i][:330] for i in near(f["text"],S,4))+"\n\n")
    print(len(F),"facts beside",len(T),"articles")
def cmd_final():
    F={f["id"]:f for f in J("facts.json")}; V=J("verdict.json"); K=[]; o=open("mends.txt","w")
    if {v["id"] for v in V}!=set(F): sys.exit("the verdicts and the facts do not name the same ids")
    for v in V:
        f=dict(F[v["id"]])
        if v["verdict"]=="DROP": continue
        if v["verdict"]=="MEND":
            f["text"]=v["text"]; y=v.get("year")
            if y: f["year"]=y
            S=split(open(f"p{f['page']:02d}.txt").read()); ks=set()
            for q in re.split(r"(?<=[.!?])\s+",f["text"]): ks|=set(near(q,S,2))
            o.write(f"{f['id']} ({v.get('kind')}: {v.get('fault')})\nWAS: {F[v['id']]['text']}\nNOW: {f['text']}\nPAGE: {' / '.join(S[i][:300] for i in sorted(ks))}\n\n")
        if f.get("year") and str(f["year"]) not in f["text"]: f.pop("year")
        K.append(f)
    json.dump(K,open("final.json","w"),indent=1,ensure_ascii=False); from collections import Counter
    print(Counter((v["verdict"],v.get("kind") if v["verdict"]!="OK" else "") for v in V),len(K),"kept; read mends.txt"); lint("final.json")
def cmd_make(name):
    if not re.fullmatch(r"[a-z]+(-[a-z]+)*-\d+",name): sys.exit("a name such as pages-2")
    out=f"{R}/scripts/lib/long-facts/{name}.json"; P=J("pages.json"); F=J("final.json"); mx={}
    if lint("final.json"): sys.exit("mend the lint first")
    if os.path.exists(f"{R}/notes/long-facts/{name}.md"): sys.exit("this batch is signed; it is not made again")
    for p in glob.glob(R+"/scripts/lib/long-facts/*.json"):
        if p==out: continue
        for x in J(p):
            m=re.fullmatch(r"lf-(.+)-(\d+)",x["id"]); mx[m[1]]=max(mx.get(m[1],0),int(m[2]))
    rows=[];ids={}
    for f in F:
        w=J("wiki/"+fn(f["article"])); t=f["topic"]; mx[t]=mx.get(t,0)+1; n=len(f["text"]); p=P[f["page"]]; i=f"lf-{t}-{mx[t]:04d}"; ids[f["id"]]=i
        x=dict(id=i,topic=t,**({"shelf":f["shelf"]} if f.get("shelf") else {}),band="short" if n<300 else "medium" if n<425 else "long",text=f["text"],article=dict(title=w["title"],revision=str(w["rev"])),source=dict(title=p["title"],publisher=p["publisher"],url=p["url"]),checked=str(datetime.date.today()))
        if f.get("year"): x["year"]=int(f["year"])
        rows.append(x)
        c=f"{R}/.cache/long-facts/own"; os.makedirs(c,exist_ok=True); h=hashlib.sha1(p["url"].encode()).hexdigest()[:20]
        open(f"{c}/{h}.txt","w").write(re.sub(r"\s+"," ",open(page(p["url"])).read().replace("¶"," ")).strip()+"\n")
    rows.sort(key=lambda x:x["id"]); open(out,"w").write("[\n"+",\n".join("  "+json.dumps(x,ensure_ascii=False) for x in rows)+"\n]\n"); json.dump(ids,open("ids.json","w"),indent=0)
    subprocess.run(["node",R+"/scripts/facts/pages/record.mjs",name],cwd=R,check=True)
    g=subprocess.run(["node","scripts/check-long-facts.mjs"],cwd=R,capture_output=True,text=True).stdout
    print("\n".join(l for l in g.split("\n") if ("FAIL" in l and "_site" not in l) or name in l or "passed" in l))
if __name__=="__main__":
    a=sys.argv[1:]; g=globals().get("cmd_"+(a[0] if a else ""))
    if not g: sys.exit(__doc__)
    g(*a[1:])
