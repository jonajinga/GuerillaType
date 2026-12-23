import json,re,os,hashlib,time,urllib.request,urllib.error,sys
UA="GuerillaTypeFactCheck/1.0 (reads one page once for a checked fact)"
P=lambda pm:"pages/"+hashlib.sha1(f"https://www.ncbi.nlm.nih.gov/research/bionlp/RESTful/pubmed.cgi/BioC_json/{pm}/unicode".encode()).hexdigest()[:20]
ids=[]
for d in json.load(open("can.json")):
    for c in d.get("can",[]):
        m=re.search(r"pubmed\.cgi/BioC_json/(\d+)/",c[1])
        if m and c[0] and not (os.path.exists(P(m[1])) and os.path.getsize(P(m[1]))>0) and m[1] not in ids: ids.append(m[1])
print(len(ids),flush=True); got=0
for i in range(0,len(ids),50):
    b=ids[i:i+50]
    for k in range(6):
        try:
            r=urllib.request.urlopen(urllib.request.Request("https://www.ncbi.nlm.nih.gov/research/pubtator3-api/publications/export/biocjson?pmids="+",".join(b),headers={"User-Agent":UA}),timeout=60).read().decode("utf8"); break
        except urllib.error.HTTPError as e:
            print(e.code,flush=True); time.sleep(int(e.headers.get("Retry-After") or 20)); r=""
    if not r: continue
    for part in ([json.loads(r)] if r.lstrip()[0]=="{" else map(json.loads,r.splitlines())):
        for doc in part.get("PubTator3",[part]):
            pm=str(doc.get("pmid") or doc.get("id","")).split("|")[0]; t=" ¶ ".join(p.get("text","") for p in doc.get("passages",[]) if p.get("text"))
            if pm in b and len(t)>250: open(P(pm),"w").write(t); got+=1
    print(i+len(b),got,flush=True); time.sleep(3)
