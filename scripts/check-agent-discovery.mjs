#!/usr/bin/env node
/* check-agent-discovery: how an agent finds what the site says about
   itself (the owner, December 16, 2026).

   What must hold, for the build in _site (or SITE):
   A. _site/_headers has a rule for the exact path "/" whose Link headers
      carry the three registered relations: api-catalog to
      /.well-known/api-catalog, service-doc to /guide/, and describedby to
      /llms.txt with type="text/plain" (RFC 8288; RFC 9727, section 3).
   B. /.well-known/api-catalog is built, is valid JSON with a "linkset"
      array whose one entry is anchored at the site's address, and
      _headers serves it as application/linkset+json.
   C. Every target named in A and B is a page or file this build made.
   Node only: it reads the built files, no browser. */
import { readFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";

const SITE = resolve(process.env.SITE || join(process.cwd(), "_site"));
const SITE_URL = (process.env.SITE_URL || "https://guerillatype.com").replace(/\/$/, "");

let fails = 0;
const chk = (ok, label, detail = "") => {
  if (!ok) fails++;
  console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && detail ? `\n       ${detail}` : ""}`);
};

if (!existsSync(join(SITE, "index.html"))) {
  console.error(`check-agent-discovery: no built site in ${SITE}; run the build first.`);
  process.exit(1);
}

/* _headers as rules: a path line, then its indented "Name: value" lines. */
const rules = new Map();
let current = null;
for (const line of (existsSync(join(SITE, "_headers")) ? readFileSync(join(SITE, "_headers"), "utf8") : "").split("\n")) {
  if (!line.trim() || line.trim().startsWith("#")) continue;
  if (!/^\s/.test(line)) { current = line.trim(); if (!rules.has(current)) rules.set(current, []); continue; }
  const m = /^\s+([\w-]+):\s*(.*)$/.exec(line);
  if (m && current) rules.get(current).push([m[1].toLowerCase(), m[2].trim()]);
}

console.log("A. the home page's Link headers");
const links = (rules.get("/") || []).filter(([k]) => k === "link").map(([, v]) => v);
const rel = (name) => links.map((v) => /^<([^>]+)>(.*)$/.exec(v)).filter((m) => m && new RegExp(`;\\s*rel="${name}"`).test(m[2]));
const catalog = rel("api-catalog"), doc = rel("service-doc"), desc = rel("describedby");
chk(rules.has("/"), 'a rule for the exact path "/"');
chk(catalog.length === 1 && catalog[0][1] === "/.well-known/api-catalog", 'rel="api-catalog" names /.well-known/api-catalog', links.join(" | "));
chk(doc.length === 1 && doc[0][1] === "/guide/", 'rel="service-doc" names /guide/', links.join(" | "));
chk(desc.length === 1 && desc[0][1] === "/llms.txt" && /;\s*type="text\/plain"/.test(desc[0][2]), 'rel="describedby" names /llms.txt, type="text/plain"', links.join(" | "));

console.log("\nB. the API catalog");
const file = join(SITE, ".well-known", "api-catalog");
let set = null;
chk(existsSync(file), "/.well-known/api-catalog is built");
try { set = JSON.parse(readFileSync(file, "utf8")); } catch (e) { chk(false, "it is valid JSON", e.message); }
if (set) {
  chk(Array.isArray(set.linkset) && set.linkset.length === 2, 'it holds a "linkset" array: the site, and its search for agents');
  const search = (set.linkset || [])[1] || {};
  chk(search.anchor === `${SITE_URL}/.well-known/search` && search["service-doc"]?.[0]?.href === `${SITE_URL}/llms.txt`, "the second entry is the search, documented in /llms.txt", search.anchor);
  const entry = (set.linkset || [])[0] || {};
  chk(entry.anchor === SITE_URL, "its anchor is the site's address", entry.anchor);
  chk(entry["service-doc"]?.[0]?.href === `${SITE_URL}/guide/` && entry.describedby?.[0]?.href === `${SITE_URL}/llms.txt`, "it names the guide as service-doc and /llms.txt as describedby");
  chk(!entry["service-desc"], "it claims no machine-readable description the site does not have");
}
const type = (rules.get("/.well-known/api-catalog") || []).find(([k]) => k === "content-type")?.[1] || "";
chk(/^application\/linkset\+json\b/.test(type), "_headers serves it as application/linkset+json", type);

console.log("\nC. every target is built");
/* The search is a function, not a built file, so its own address is not
   looked for in _site; check-agent-search runs it. */
const targets = [...new Set([...links.map((v) => (/^<([^>]+)>/.exec(v) || [])[1]), ...((set?.linkset || []).flatMap((e) => Object.values(e).filter(Array.isArray).flat().map((l) => l.href.replace(SITE_URL, ""))))].filter(Boolean))];
const built = (p) => (p.endsWith("/") ? existsSync(join(SITE, p, "index.html")) : existsSync(join(SITE, p)));
const missing = targets.filter((p) => !built(p));
chk(targets.length >= 3 && missing.length === 0, `each target is built (${targets.join(", ")})`, missing.join(" "));

console.log(fails ? `\ncheck-agent-discovery: ${fails} failed` : "\ncheck-agent-discovery: all passed");
process.exit(fails ? 1 : 0);
