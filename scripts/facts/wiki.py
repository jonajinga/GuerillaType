"""Slow, single-threaded reader of Wikipedia's own API. Honors Retry-After. usage: wiki.py titles.txt outdir"""
import sys,json,time,urllib.request,urllib.parse,urllib.error,os,hashlib
UA="GuerillaTypeFactCheck/1.0 (reads one page once for a checked fact)"
def api(p,tries=12):
    p=dict(p,format="json",formatversion="2",maxlag="5")
    for k in range(tries):
        try:
            r=urllib.request.urlopen(urllib.request.Request("https://en.wikipedia.org/w/api.php",data=urllib.parse.urlencode(p).encode(),headers={"User-Agent":UA}),timeout=60)
            j=json.load(r)
            if j.get("error",{}).get("code")=="maxlag": time.sleep(10); continue
            time.sleep(3); return j
        except urllib.error.HTTPError as e:
            if e.code in(429,503): w=int(e.headers.get("Retry-After") or 30)+2; print("wait",w,flush=True); time.sleep(w); continue
            raise
        except Exception as e: print(e,flush=True); time.sleep(10)
    raise SystemExit("gave up")
fn=lambda t:hashlib.sha1(t.encode()).hexdigest()[:16]+".json"
def main(tf,od,size=50):
    os.makedirs(od,exist_ok=True)
    T=[t for t in dict.fromkeys(open(tf).read().split("\n")) if t and not os.path.exists(f"{od}/{fn(t)}")]
    for i in range(0,len(T),size):
        c=T[i:i+size]; todo=set(c); cont={}
        got={}
        while True:
            j=api(dict(action="query",prop="revisions|pageprops",rvprop="ids|content|timestamp",rvslots="main",redirects="1",titles="|".join(c),**cont))
            q=j.get("query",{})
            m={}
            for x in q.get("normalized",[])+q.get("redirects",[]): m[x["from"]]=x["to"]
            P={p["title"]:p for p in q.get("pages",[])}
            for t in c:
                u=t
                for _ in range(4):
                    if u in m: u=m[u]
                p=P.get(u)
                if p and p.get("revisions"): got[t]=dict(asked=t,title=p["title"],rev=p["revisions"][0]["revid"],at=p["revisions"][0]["timestamp"],text=p["revisions"][0]["slots"]["main"]["content"])
                elif p and p.get("missing"): got[t]=dict(asked=t,missing=True)
            if "continue" in j: cont=j["continue"]
            else: break
        for t,g in got.items(): json.dump(g,open(f"{od}/{fn(t)}","w"))
        print(i+len(c),"of",len(T),"got",len(got),flush=True)
if __name__=="__main__": main(*sys.argv[1:3])
