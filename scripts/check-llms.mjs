#!/usr/bin/env node
/* check-llms: /llms.txt, the plain map of the site for AI tools
   (src/llms.11ty.js).

   What must hold, for the build in _site (or SITE), run with the same
   GT_ACCOUNTS as the build:
   - It is in the llms.txt format: "# GuerillaType", then a "> " summary
     that is the About page's own description, then sections of links.
   - Every link is to this site and leads to a page the build made; no
     address is listed twice.
   - Every guide topic and every section page the build made is listed.
   - No long dash in its own words.
   - Without accounts, it says nothing of accounts or what they open
     (sign-in, leaderboards, friends, duels, Compete); with accounts, it
     has its Accounts section.
   Node only: it reads the built files, no browser. */
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = process.cwd();
const SITE = resolve(process.env.SITE || join(ROOT, "_site"));
const SITE_URL = (process.env.SITE_URL || "https://guerillatype.com").replace(/\/$/, "");
const ACCOUNTS = process.env.GT_ACCOUNTS === "1";

let fails = 0;
const chk = (ok, label, detail = "") => {
  if (!ok) fails++;
  console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && detail ? `\n       ${detail}` : ""}`);
};

const file = join(SITE, "llms.txt");
if (!existsSync(join(SITE, "index.html"))) {
  console.error(`check-llms: no built site in ${SITE}; run the build first.`);
  process.exit(1);
}
chk(existsSync(file), "/llms.txt is built");
if (!existsSync(file)) process.exit(1);
const text = readFileSync(file, "utf8");

const aboutHtml = readFileSync(join(SITE, "about", "index.html"), "utf8");
/* The built pages are minified: attributes in any order, quoted or not. */
const metaAttrs = [...aboutHtml.matchAll(/<meta\b([^>]*)>/gi)].map(([, raw]) => {
  const a = {};
  for (const [, k, v1, v2, v3] of raw.matchAll(/([\w:-]+)(?:=(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) a[k.toLowerCase()] ??= v1 ?? v2 ?? v3 ?? "";
  return a;
});
const aboutDesc = metaAttrs.find((m) => m.name === "description")?.content || "";
const unescape = (s) => s.replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
const lines = text.split("\n");
chk(lines[0] === "# GuerillaType" && lines[1] === "", 'it opens with "# GuerillaType"');
chk(lines[2] === `> ${unescape(aboutDesc)}`, "its summary is the About page's own description", lines[2]);
chk(/^## /m.test(text), "it has sections");

const links = [...text.matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1]);
chk(links.length > 50, `it lists the site's places (${links.length} links)`);
const foreign = links.filter((u) => !u.startsWith(SITE_URL + "/"));
chk(foreign.length === 0, "every link is to this site", foreign.slice(0, 5).join(" "));
const pathOf = (u) => decodeURI(u.slice(SITE_URL.length).split(/[?#]/)[0]);
const built = (p) => (p.endsWith("/") ? existsSync(join(SITE, p, "index.html")) : existsSync(join(SITE, p)) || existsSync(join(SITE, p, "index.html")));
const dead = links.filter((u) => !built(pathOf(u)));
chk(dead.length === 0, "every link leads to a page the build made", dead.slice(0, 8).join("\n       "));
const twice = links.filter((u, i) => links.indexOf(u) !== i);
chk(twice.length === 0, "no address is listed twice", twice.slice(0, 5).join(" "));

const listed = new Set(links.map(pathOf));
const topics = existsSync(join(SITE, "guide", "topics")) ? readdirSync(join(SITE, "guide", "topics"), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => `/guide/topics/${d.name}/`) : [];
const lostTopics = topics.filter((p) => !listed.has(p));
chk(topics.length > 0 && lostTopics.length === 0, `every guide topic is listed (${topics.length})`, lostTopics.join(" "));
const menus = existsSync(join(SITE, "menu")) ? readdirSync(join(SITE, "menu"), { withFileTypes: true }).filter((d) => d.isDirectory() && existsSync(join(SITE, "menu", d.name, "index.html"))).map((d) => `/menu/${d.name}/`) : [];
const lostMenus = menus.filter((p) => !listed.has(p));
chk(lostMenus.length === 0, `every section page is listed (${menus.length})`, lostMenus.join(" "));
chk(!/[–—]/.test(text), "no long dash");

if (ACCOUNTS) {
  chk(/^## Accounts$/m.test(text), "with accounts, it has its Accounts section");
} else {
  const words = /\b(accounts?|sign(?:ed|s)? in|sign-in|leaderboards?|friends?|duels?|compete section|## compete)\b/i;
  const said = lines.filter((l, i) => i !== 2 && words.test(l));
  chk(said.length === 0, "without accounts, it says nothing of accounts or what they open", said.slice(0, 6).join("\n       "));
}

console.log(fails ? `\ncheck-llms: ${fails} failed` : "\ncheck-llms: all passed");
process.exit(fails ? 1 : 0);
