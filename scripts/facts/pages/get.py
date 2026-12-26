"""Opens each address in a list once and says how long its page is, and whether a fact on the site already names it."""
import sys,re,hashlib,json,glob; sys.path.insert(0,"."); import dossier as D
from concurrent.futures import ThreadPoolExecutor
from collections import defaultdict
used="\n".join(open(p).read() for p in glob.glob("scripts/lib/long-facts/*.json"))
g=defaultdict(list)
for u in open(sys.argv[1]).read().split(): g[u.split("/")[2]].append(u)
def run(h):
    o=[]
    for u in g[h]:
        r=D.reach(u); 
        if not r: o.append((u,"not allowed",0)); continue
        t,n=D.fetch(r); o.append((u,n,len(t or "")))
    return o
with ThreadPoolExecutor(20) as ex:
    for o in ex.map(run,g):
        for u,n,l in o: print(l,n,"USED" if u.rstrip("/") in used else "",u)
