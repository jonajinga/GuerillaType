/* Fetches a batch's articles and sources into .cache/long-facts/, each address once however many facts share it, and
   writes the batch's record. A source this machine's importer cannot reach is taken from the page the batch's own
   reader opened, and is named. Run by batch.py make. */
import fs from "node:fs"; import crypto from "node:crypto";
import { fetchFact, cacheFile, readBatch } from "../../import-long-facts.mjs"; import { batchEvidence, evidenceFile } from "../../lib/long-facts-rules.mjs";
const name = process.argv[2], B = readBatch(name), h = (s) => crypto.createHash("sha1").update(s).digest("hex").slice(0, 20), wait = (n) => new Promise((r) => setTimeout(r, n));
fs.mkdirSync(`.cache/long-facts/${name}`, { recursive: true }); fs.mkdirSync(".cache/long-facts/shared", { recursive: true });
const own = new Set();
for (const f of B) for (const kind of ["article", "source"]) {
  const key = h(kind === "article" ? f.article.revision : f.source.url), at = cacheFile("shared", key, kind), other = cacheFile("shared", key, kind === "article" ? "source" : "article");
  // An abstract is short, and the copy the batch's reader opened is the one kept in the end, so the library is not asked twice.
  const kept = `.cache/long-facts/own/${key}.txt`;
  if (kind === "source" && !fs.existsSync(at) && f.source.url.startsWith("https://pubmed.") && fs.existsSync(kept)) { fs.copyFileSync(kept, at); own.add(f.source.url); }
  if (!fs.existsSync(at)) {
    fs.writeFileSync(other, "x\n");
    try { await fetchFact("shared", { ...f, id: key }); await wait(1200); }
    catch (e) { if (kind === "article") throw e; }
    fs.unlinkSync(other);
    if (kind === "source" && (!fs.existsSync(at) || fs.statSync(at).size < 1500)) { fs.copyFileSync(`.cache/long-facts/own/${key}.txt`, at); own.add(f.source.url); }
  }
  fs.copyFileSync(at, cacheFile(name, f.id, kind));
}
fs.writeFileSync(evidenceFile(name), JSON.stringify(batchEvidence(name, B, cacheFile), null, 1) + "\n");
console.log(`record written for ${B.length} facts${own.size ? "; from the reader's own copy: " + [...own].join(", ") : ""}`);
