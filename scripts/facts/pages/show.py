"""Prints a verdict, the fact as it now stands, and the page's nearest sentences, for the planning session's reading. Run as readers.py is."""
import sys,json,re; sys.path[:0]=[".","h"]
import dossier as D
F={f["id"]:f for f in json.load(open("h/facts.json"))}; V=json.load(open("h/verdict.json"))
def near(n,t,k):
    ss=[z.strip() for z in re.split(r"\n|(?<=[.!?])\s+(?=[A-Z\"“])",open(f"h/p{n:02d}.txt").read()) if len(z.strip())>25]; ks=set()
    for q in re.split(r"(?<=[.!?])\s+",t): ks|=set(D.near(q,ss,k,0)[0])
    return " / ".join(ss[i][:300] for i in sorted(ks))
def go(L,k=2):
    for v in L:
        f=F[v["id"]]; t=v.get("text") if v["verdict"]=="MEND" else f["text"]
        print(f"## {v['id']} {v['verdict']} {v.get('kind') or ''}: {v.get('fault') or ''}\nT: {t}\nP: {near(f['page'],t,k)}\n")
if __name__=="__main__":
    M=[v for v in V if v["verdict"]!="OK"]; a,b=map(int,sys.argv[1:3]); go(M[a:b])
