"""Draws the fifty live long facts that were read again (notes/fifty-live-facts.md). Prints them as JSON."""
import glob, json, os, random, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SEED, N = "fifty-live-2026-12-26", 50
B = {}
for p in sorted(glob.glob(R + "/scripts/lib/long-facts/*.json")):
    n = os.path.basename(p)[:-5]
    if not re.fullmatch(r"pages-[2-7]", n) and os.path.exists(f"{R}/notes/long-facts/{n}.md"): B[n] = sorted(json.load(open(p)), key=lambda f: f["id"])
T = sum(map(len, B.values())); assert T == 762, T
share = {n: N * len(f) // T for n, f in B.items()}
for n in sorted(B, key=lambda n: (-(N * len(B[n]) % T), n))[:N - sum(share.values())]: share[n] += 1
print(json.dumps([dict(f, batch=n) for n in B for f in random.Random(f"{SEED}:{n}").sample(B[n], share[n])], ensure_ascii=False, indent=1))
