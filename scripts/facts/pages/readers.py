"""Writes r00.txt to r19.txt: each page's facts with the encyclopedia's nearest sentences. Run from a working folder that holds wiki.py and dossier.py, a folder h/ with facts.json, the pages, and wiki/, and h/pages.py, whose list P pairs each page's address with its article titles, joined by |."""
import sys,json,re,os; sys.path[:0]=[".","h"]
from pages import P; from wiki import fn; import dossier as D
F=json.load(open("h/facts.json")); C={}
def art(a):
    if a not in C:
        w=json.load(open("h/wiki/"+fn(a))); t=re.sub(r"\s*⟦\d+⟧","",D.plain(re.sub(r"\n(?:\*|#|=+)","\n",D.refs_of(w["text"])[0]))); C[a]=[s for s in D.SPr(t) if 30<len(s)<600]
    return C[a]
best={}
for n in range(20):
    out=""
    for f in [f for f in F if f["page"]==n]:
        S=[(a,s) for a in P[n][1].split("|") for s in art(a)]; top,_=D.near(f["text"],[s for _,s in S],4,0)
        best[f["id"]]=S[top[0]][0]; out+=f"{f['id']}: {f['text']}\nARTICLE: "+" / ".join(S[i][1][:330] for i in sorted(top))+"\n\n"
    open(f"h/r{n:02d}.txt","w").write(out)
json.dump(best,open("art100.json","w")); print(len(F),sum(os.path.getsize(f"h/r{n:02d}.txt") for n in range(20)))
