"""dossier.py items.json wikidir outdir : for each {id,text,art}, the article's passages nearest the claim, the sources cited there, and the nearest passages of the first source that opens."""
import sys,json,re,os,math,time,html,hashlib,subprocess,threading,urllib.request,urllib.parse,urllib.error,urllib.robotparser
from concurrent.futures import ThreadPoolExecutor
from collections import defaultdict,Counter
from wiki import fn
UA="GuerillaTypeFactCheck/1.0 (reads one page once for a checked fact)"
STOP=set("the a an of in on at to and or for with by from that this is was were are be been it its as his her their he she they not but which who had has have after before when than into one two first only during between about while".split())
W=lambda s:[w for w in re.findall(r"[a-z0-9]+",s.lower().replace(",","")) if w not in STOP and len(w)>1]
def plain(s):
    s=re.sub(r"<!--.*?-->","",s,flags=re.S)
    def cv(m):
        a=m.group(1).split("|"); return " ".join(a[1:3]) if a[0].strip().lower() in("convert","cvt") else (a[-1] if a[0].strip().lower() in("lang","langx","nowrap","transl","ship","abbr","frac","circa","c.","nbsp") else "")
    for _ in range(4): s=re.sub(r"\{\{([^{}]*)\}\}",cv,s)
    s=re.sub(r"\[\[(?:File|Image|Category):(?:[^\[\]]|\[\[[^\]]*\]\])*\]\]","",s)
    s=re.sub(r"\[\[[^\]|]*\|([^\]]*)\]\]",r"\1",s); s=re.sub(r"\[\[([^\]]*)\]\]",r"\1",s)
    s=re.sub(r"</?[a-z][^>]*>"," ",s); s=s.replace("'''","").replace("''","")
    return html.unescape(re.sub(r"\s+"," ",s)).strip()
def refs_of(t):
    named={}
    def grab(m):
        a,b=m.group(1) or "",m.group(2)
        n=re.search(r"name\s*=\s*[\"']?([^\"'/>]+)",a)
        if n and b: named[n.group(1).strip()]=b
        return ""
    R=re.compile(r"<ref\b([^>/]*(?:/(?!>)[^>/]*)*)>(.*?)</ref>",re.S)
    for m in R.finditer(t): grab(m)
    L=[]
    def sub(m):
        a=m.group(1) or ""; n=re.search(r"name\s*=\s*[\"']?([^\"'/>]+)",a)
        L.append(m.group(2)); return f" ⟦{len(L)-1}⟧"
    t=R.sub(sub,t)
    def sub2(m):
        n=m.group(1).strip().strip("\"'"); 
        if n in named: L.append(named[n]); return f" ⟦{len(L)-1}⟧"
        return ""
    t=re.sub(r"<ref\s+name\s*=\s*([^/>]+?)\s*/\s*>",sub2,t); t=re.sub(r"\{\{(?:r|rp)\|([^|}]+)[^}]*\}\}",sub2,t)
    return t,L
def cite(r):
    g=lambda k:(re.search(r"\|\s*"+k+r"\s*=\s*([^|}]+)",r) or [None,""])[1].strip()
    u=g("url") or (re.search(r"\[?(https?://[^\s\]|}<]+)",r) or [None,""])[1]
    doi=g("doi")
    if not u and doi: u="https://doi.org/"+doi
    pm=g("pmid"); alt=[f"https://www.ncbi.nlm.nih.gov/research/bionlp/RESTful/pubmed.cgi/BioC_json/{pm}/unicode"] if pm.isdigit() else []
    if g("pmc"): alt.insert(0,"https://www.ncbi.nlm.nih.gov/research/bionlp/RESTful/pmcoa.cgi/BioC_json/PMC"+re.sub(r"\D","",g("pmc"))+"/unicode")
    a=[x for x in ([reach(u)] if u else []) if x]+alt
    return dict(reach=a,title=plain(g("title"))or plain(r)[:120],pub=plain(g("publisher") or g("website") or g("work") or g("newspaper") or g("journal") or g("magazine")),url=u,arch=g("archive-url") or g("archiveurl"),dead="dead" in g("url-status"),date=g("date") or g("year"))
def near(claim,sents,k,ctx=0):
    c=set(W(claim)); df=Counter()
    ws=[set(W(s)) for s in sents]
    for w in ws: df.update(w&c)
    sc=[sum(1/math.sqrt(df[x]) * (1.5 if x.isdigit() else 1) for x in w&c)/(1+len(w)/60) for w in ws]
    top=sorted(range(len(sents)),key=lambda i:-sc[i])[:k]; keep=set()
    for i in top:
        if sc[i]>0: keep|=set(range(max(0,i-ctx),min(len(sents),i+ctx+1)))
    return top,sorted(keep)
SP=lambda t:[s for s in re.split(r"(?<=[.!?])(?:\s*(?:⟦\d+⟧))*\s+(?=[A-Z\"“'(\d])",t)]
def SPr(t):
    out=[];last=0
    for m in re.finditer(r"[.!?][\"”]?((?:\s*⟦\d+⟧)*)\s+(?=[A-Z\"“'(\d])",t): out.append(t[last:m.end()].strip()); last=m.end()
    out.append(t[last:]); return [x for x in out if len(x)>15]
hl=defaultdict(threading.Lock); robots={}; hlast={}
ALLOW="www.gutenberg.org gutenberg.pglaf.org standardebooks.org en.wikisource.org science.nasa.gov www.nasa.gov www.jpl.nasa.gov ssd.jpl.nasa.gov www.esa.int nlmpubs.nlm.nih.gov www.nlm.nih.gov www.cdc.gov www.itis.gov plants.usda.gov mrdata.usgs.gov www.usgs.gov sti.nasa.gov fisheries.noaa.gov www.fisheries.noaa.gov oceanservice.noaa.gov nationalzoo.si.edu nps.gov www.nps.gov loc.gov www.loc.gov archives.gov www.archives.gov www.genome.gov medlineplus.gov nigms.nih.gov www.cancer.gov www.ncbi.nlm.nih.gov openstax.org archive.org tile.loc.gov npgallery.nps.gov photolib.noaa.gov www.fws.gov www.artic.edu www.metmuseum.org www.britishmuseum.org www.british-history.ac.uk catalog.archives.gov whc.unesco.org nla.gov.au www.history.navy.mil www.english-heritage.org.uk www.getty.edu collections.vam.ac.uk historicengland.org.uk chroniclingamerica.loc.gov history.army.mil www.tate.org.uk www.awm.gov.au www.nga.gov americanart.si.edu".split()
ALLOW=set(ALLOW)
def reach(u):
    """An address this session may open, or None. The same work at PubMed or the Archive's own text page counts."""
    p=urllib.parse.urlsplit(u); h=p.netloc.lower()
    if h.startswith("www.archive"): h="archive.org"
    if h not in ALLOW: return None
    if p.path in("","/"): return None
    if h=="archive.org":
        m=re.match(r"/(?:details|stream)/([^/]+)",p.path); return f"https://archive.org/stream/{m.group(1)}/{m.group(1)}_djvu.txt" if m else None
    return "https://"+u.split("://",1)[1]
def fetch(u):
    """(text, note). A refusal is final."""
    p=urllib.parse.urlsplit(u); h=p.netloc.lower()
    if p.scheme=="http": u="https"+u[4:]
    C="pages/"+hashlib.sha1(u.encode()).hexdigest()[:20]
    if os.path.exists(C): t=open(C).read(); return (t or None),"cached"
    if os.environ.get("CACHED"): return None,"not yet"
    def save(t,n):
        open(C,"w").write(t or ""); open("fetch.log","a").write(f"{n}\t{u}\n"); return t,n
    if re.search(r"books\.google|worldcat|jstor|newspapers\.com|youtube|twitter|facebook|wikipedia\.org",h): return save(None,"unread host")
    with hl[h]:
        try:
            if h not in robots:
                rp=urllib.robotparser.RobotFileParser(); 
                try:
                    r=urllib.request.urlopen(urllib.request.Request(f"https://{h}/robots.txt",headers={"User-Agent":UA}),timeout=12); raw=r.read(300000).decode("utf8","ignore"); rp.parse(raw.splitlines()); rp.ai_input=bool(re.search(r"(?i)content-signal:.*ai-input=yes",raw))
                except urllib.error.HTTPError as e:
                    if e.code in(401,403): rp.disallow_all=True
                    else: rp.allow_all=True
                robots[h]=rp
            if not robots[h].can_fetch(UA,u): return save(None,"robots")
            # The reader works for an AI, so a site that turns AI readers away by name is not read, whatever this
            # program calls itself; one whose Content-Signal allows AI input is.
            if not getattr(robots[h],"ai_input",False) and not all(robots[h].can_fetch(a,u) for a in("ClaudeBot","anthropic-ai","Claude-User")): return save(None,"robots, AI readers")
            time.sleep(max(0,hlast.get(h,0)+2-time.time()))
            q=urllib.parse.quote(u,safe="%/:=&?~#+!$,;'@()*[]")
            r=urllib.request.urlopen(urllib.request.Request(q,headers={"User-Agent":UA,"Accept":"text/html,application/pdf,*/*"}),timeout=20)
            b=r.read(6000000); hlast[h]=time.time(); ct=r.headers.get("Content-Type","")
        except urllib.error.HTTPError as e: hlast[h]=time.time()+(int(e.headers.get('Retry-After') or 15) if e.code==429 else 0); return (None,"HTTP 429") if e.code==429 else save(None,f"HTTP {e.code}")
        except Exception as e: return save(None,"no answer "+type(e).__name__+" "+str(e)[:60])
    if "pdf" in ct or b[:4]==b"%PDF":
        try: t=subprocess.run(["pdftotext","-l","60","-","-"],input=b,capture_output=True,timeout=40).stdout.decode("utf8","ignore")
        except Exception: t=""
    else:
        t=b.decode("utf8","ignore")
        if "BioC_json" in u:
            t=" ¶ ".join(json.loads('"'+m+'"') for m in re.findall(r'"text"\s*:\s*"((?:[^"\\]|\\.)*)"',t))
        t=re.sub(r"<(script|style|noscript|nav|header|footer)\b.*?</\1>"," ",t,flags=re.S|re.I)
        t=re.sub(r"</(p|div|li|h\d|tr|td)>|<br[^>]*>"," ¶ ",t,flags=re.I); t=html.unescape(re.sub(r"<[^>]+>"," ",t))
    t=re.sub(r"\s+"," ",re.sub(r"(\s*¶\s*)+"," ¶ ",t)).strip()
    if len(t)<400 or re.search(r"generative AI offerings|not be used in the training of large language",t) or re.search(r"enable javascript|are you a robot|access denied|just a moment",t[:600],re.I): return save(None,"no text")
    return save(t,"ok")
def one(x):
    f=f"{WD}/{fn(x['art'])}"
    d=dict(id=x["id"],topic=x.get("topic"),old=x["text"],when=x.get("when"),article=x["art"])
    if not os.path.exists(f): d["note"]="no article fetched"; return d
    a=json.load(open(f))
    if a.get("missing"): d["note"]="article gone"; return d
    d["file"]=f; d["title"]=a["title"]; d["rev"]=a["rev"]
    t,L=refs_of(a["text"]); t=re.sub(r"\n(?:\*|#|=+)","\n",t); t=plain(t)
    S=SPr(t); top,keep=near(x["text"],S,3,1)
    d["said"]=" ".join(re.sub(r"\s*⟦\d+⟧","",S[i])+(" […]" if i+1 not in keep else "") for i in keep)[:2200]
    lead=re.sub(r"\s*⟦\d+⟧","",t)[:500]; d["lead"]=lead if lead[:80] not in d["said"] else ""
    order=[]
    for i in top:
        for j in range(i,min(i+3,len(S))):
            for n in re.findall(r"⟦(\d+)⟧",S[j]):
                if n not in order: order.append(n)
            if re.search(r"⟦\d+⟧",S[j]): break
    d["cites"]=[];seen=set()
    more=[str(n) for n in range(len(L)) if str(n) not in order]
    best=None; tries=0
    d["near"]=[]
    for n in order[:6]:
        c=cite(L[int(n)]); d["near"].append(dict(title=c["title"],pub=c["pub"],date=c["date"],url=c["url"],reach=bool(c["reach"])))
    for n in order+more:
        c=cite(L[int(n)])
        for u in c["reach"][:2]:
            if u in seen or tries>=(8 if HUM else 4) or (n not in order and not HUM and ('ncbi' in u or 'archive.org' in u)): continue
            seen.add(u); tries+=1
            if NOFETCH: d["can"]=d.get("can",[])+[[n in order,u]]; continue
            txt,note=fetch(u)
            if not txt: d["cites"].append(dict(url=u,note=note)); continue
            ss=[s.strip() for s in re.split(r"¶|(?<=[.!?])\s+(?=[A-Z\"“])",txt) if len(s.strip())>25]
            _,k=near(x["text"]+" "+d["said"][:600],ss,7,2)
            pas=" ".join(ss[i]+(" […]" if i+1 not in k else "") for i in k)[:LIM]
            cw=set(W(x["text"])); cov=len(cw&set(W(pas)))/max(1,len(cw))
            c2=dict(c,page=('pages/'+hashlib.sha1(u.encode()).hexdigest()[:20]),note=note,used=u,cover=round(cov,2),passage=pas)
            if not best or cov>best["cover"]+.05: best=c2
        if best and best["cover"]>=.75: break
    if best: d["source"]=best
    return d
def safe(x):
    d=one(x)
    if d.get('source'): open('found.jsonl','a').write(json.dumps(d,ensure_ascii=False)+'\n')
    return d
HUM=bool(os.environ.get("HUM"))
NOFETCH=bool(os.environ.get('NOFETCH'))
if __name__=="__main__":
    items=json.load(open(sys.argv[1])); WD=sys.argv[2]; out=sys.argv[3]; LIM=int(sys.argv[4]) if len(sys.argv)>4 else 3000
    os.makedirs("pages",exist_ok=True)
    import socket; socket.setdefaulttimeout(20)
    with ThreadPoolExecutor(96) as ex: D=list(ex.map(safe,items))
    json.dump(D,open(out,"w"),ensure_ascii=False,indent=1)
    print(len(D),"with source",sum("source" in d for d in D),"cover>=.5",sum(d.get("source",{}).get("cover",0)>=.5 for d in D),Counter(d.get("note") for d in D))
