#!/usr/bin/env node
/* check-indexnow: the build's half of IndexNow (scripts/indexnow-pages.mjs,
   workers/api/src/indexnow.ts).

   What must hold, for the build in _site (or SITE):
   - The key file /<key>.txt holds the key from src/_data/indexnow.json and
     nothing else, and the key is one IndexNow accepts (8 to 128 letters,
     digits and dashes).
   - Every <url> in the sitemap has a lastmod that is a full UTC time.
   - /indexnow/pages.json names every address in the sitemap and no other,
     each with a hash and the same time as its lastmod, and carries the key.
   - The hash reads only what a reader sees: the same page with another
     build's ?v= and another script gives the same hash.
   Node only: it reads the built files, no browser. */
import { readFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { readerText, hashOf } from "./indexnow-pages.mjs";

const ROOT = process.cwd();
const SITE = resolve(process.env.SITE || join(ROOT, "_site"));
const SITE_URL = (process.env.SITE_URL || "https://guerillatype.com").replace(/\/$/, "");

let fails = 0;
const chk = (ok, label, detail = "") => {
  if (!ok) fails++;
  console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && detail ? `\n       ${detail}` : ""}`);
};

if (!existsSync(join(SITE, "sitemap.xml"))) {
  console.error(`check-indexnow: no built site in ${SITE}; run the build first.`);
  process.exit(1);
}

const { key } = JSON.parse(readFileSync(join(ROOT, "src", "_data", "indexnow.json"), "utf8"));
chk(/^[a-zA-Z0-9-]{8,128}$/.test(key || ""), "the key is one IndexNow accepts", key);
const keyFile = join(SITE, `${key}.txt`);
chk(existsSync(keyFile) && readFileSync(keyFile, "utf8") === key, `/${key}.txt holds the key and nothing else`);

const xml = readFileSync(join(SITE, "sitemap.xml"), "utf8");
const urls = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, inner]) => ({
  loc: (inner.match(/<loc>([^<]+)<\/loc>/) || [])[1] || "",
  lastmod: (inner.match(/<lastmod>([^<]+)<\/lastmod>/) || [])[1] || "",
}));
const badTime = urls.filter((u) => !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(u.lastmod));
chk(urls.length > 100 && badTime.length === 0, `every sitemap address has a full UTC lastmod (${urls.length} addresses)`, badTime.slice(0, 5).map((u) => `${u.loc} ${u.lastmod}`).join("\n       "));

const listPath = join(SITE, "indexnow", "pages.json");
chk(existsSync(listPath), "/indexnow/pages.json is built");
if (existsSync(listPath)) {
  const list = JSON.parse(readFileSync(listPath, "utf8"));
  chk(list.key === key, "the list carries the key");
  chk(typeof list.fresh === "boolean" && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(list.built || ""), "the list says when it was built and whether it is fresh");
  const paths = new Set(urls.map((u) => (u.loc.startsWith(SITE_URL) ? u.loc.slice(SITE_URL.length) || "/" : u.loc)));
  const listed = Object.keys(list.pages || {});
  const notListed = [...paths].filter((p) => !list.pages[p]);
  const extra = listed.filter((p) => !paths.has(p));
  chk(notListed.length === 0 && extra.length === 0, "the list names every sitemap address and no other", [...notListed.slice(0, 4), ...extra.slice(0, 4)].join(" "));
  const off = urls.filter((u) => {
    const p = u.loc.startsWith(SITE_URL) ? u.loc.slice(SITE_URL.length) || "/" : u.loc;
    const e = list.pages[p];
    return !e || e.m !== u.lastmod || !/^[0-9a-f]{16}$/.test(e.h);
  });
  chk(off.length === 0, "each address has a hash, and its time is its lastmod", off.slice(0, 5).map((u) => u.loc).join(" "));
  const missing = listed.filter((p) => list.pages[p].h === "missing");
  chk(missing.length === 0, "every sitemap address has a built page", missing.slice(0, 8).join(" "));
}

const page = (v, script) => `<html><head><title>A page</title><meta name="description" content="Words."><link rel="canonical" href="https://guerillatype.com/a/"><script src="/x.js?v=${v}"></script></head><body><main><h1>A page</h1><script>${script}</script><p>Text <a href="/b/?v=${v}">here</a>.</p></main><footer>Release ${v}</footer></body></html>`;
chk(hashOf(readerText(page("111", "a()"))) === hashOf(readerText(page("222", "b()"))), "a new build's ?v=, scripts and footer leave the hash alone");
chk(hashOf(readerText(page("111", "a()"))) !== hashOf(readerText(page("111", "a()").replace("Text", "Other text"))), "a change to the words changes the hash");
const mini = (d, c) => `<html><head><title>A page</title><meta content="${d}" name=description><link href=${c} rel=canonical></head><body><main><p>Text</p></main></body></html>`;
chk(hashOf(readerText(mini("Words.", "https://guerillatype.com/a/"))) !== hashOf(readerText(mini("Other words.", "https://guerillatype.com/a/"))), "a minified page's description is read");
chk(hashOf(readerText(mini("Words.", "https://guerillatype.com/a/"))) !== hashOf(readerText(mini("Words.", "https://guerillatype.com/b/"))), "a minified page's canonical address is read");

console.log(fails ? `\ncheck-indexnow: ${fails} failed` : "\ncheck-indexnow: all passed");
process.exit(fails ? 1 : 0);
