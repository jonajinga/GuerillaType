/* check-identity: a plain build of this repository reports to no one and
   claims to be no one (plans/open-source.md, angle 7 and the risks table).

   Node only; reads the repository and, when there is one, the build in
   _site/.

   A. src/_data/site.js holds no analytics website id, no owner handle
      and no account service address as a default. The three are read
      from the build's environment (GT_UMAMI_ID, GT_OWNER_HANDLE,
      GT_API_ORIGIN), so the file is read as text and must hold no UUID,
      no "CrimsonCypress" and no "api.guerillatype.com".
   B. The site's own address, "guerillatype.com", is not written in any
      browser code under src/assets/js/ outside a comment, with one
      exception: a line that also names `location`, which is a fallback
      for where there is no page (a node test), such as
      `typeof location !== "undefined" ? location.origin : "https://guerillatype.com"`.
      A comment is any text after // or inside a block comment. The
      check reads the strings of the code, so an address in a string on
      any other line fails.
   C. With a build in _site/ (it is skipped when there is none), what
      the build was given is what it says. The build's environment is the
      checker's own: GT_UMAMI_ID, GT_API_ORIGIN.
        - Without GT_UMAMI_ID, no page carries data-website-id or loads
          the Umami script, and the privacy page says this copy runs no
          analytics.
        - With it, the home page carries exactly that id.
        - Without GT_API_ORIGIN, no page names an account service
          (data-messages-api, the gt-api tag), and the contact page has no
          form and says so.

   Usage: npm run identity
          GT_UMAMI_ID=<id> GT_API_ORIGIN=<origin> npm run identity   (against a build given them) */
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => {
  if (ok) pass++; else fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${!ok && detail ? `\n      ${detail}` : ""}`);
};

/* A. site.js, as text. Its comments may name what they replaced only
   if they do not hold the values, so the whole file is searched. */
const siteSrc = readFileSync(join(ROOT, "src", "_data", "site.js"), "utf8");
chk(!/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i.test(siteSrc), "A. site.js holds no analytics website id");
chk(!/CrimsonCypress/.test(siteSrc), "A. site.js holds no owner handle");
chk(!/api\.guerillatype\.com/.test(siteSrc), "A. site.js holds no account service address");
chk(/process\.env\.GT_UMAMI_ID/.test(siteSrc) && /process\.env\.GT_OWNER_HANDLE/.test(siteSrc) && /process\.env\.GT_API_ORIGIN/.test(siteSrc), "A. and reads all three from the build's environment");

/* B. The code of every file under src/assets/js/, comments taken out. */
function files(dir) {
  const out = [];
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) out.push(...files(p));
    else if (/\.(js|mjs)$/.test(n)) out.push(p);
  }
  return out;
}
/* The text with its comments blanked, line by line kept: a small scanner
   that knows quotes, template strings and the two kinds of comment. A
   slash that starts a regular expression is not told from a division,
   which is fine here: the only slashes that matter are doubled. */
function withoutComments(src) {
  let out = "", i = 0, q = null;
  while (i < src.length) {
    const c = src[i], d = src[i + 1];
    if (q) {
      /* A quote that is not a template ends with its line, so one stray
         apostrophe (in a regular expression) cannot hide what follows. */
      if (c === "\n" && q !== "`") q = null;
      out += c;
      if (c === "\\") { out += src[i + 1] || ""; i += 2; continue; }
      if (c === q) q = null;
      i++;
    } else if (c === "/" && d === "*") {
      const end = src.indexOf("*/", i + 2);
      const stop = end < 0 ? src.length : end + 2;
      out += src.slice(i, stop).replace(/[^\n]/g, " ");
      i = stop;
    } else if (c === "/" && d === "/" && src[i - 1] !== ":") {
      const end = src.indexOf("\n", i);
      const stop = end < 0 ? src.length : end;
      out += " ".repeat(stop - i);
      i = stop;
    } else {
      if (c === '"' || c === "'" || c === "`") q = c;
      out += c;
      i++;
    }
  }
  return out;
}
const bad = [];
let scanned = 0;
for (const f of files(join(ROOT, "src", "assets", "js"))) {
  scanned++;
  const lines = withoutComments(readFileSync(f, "utf8")).split("\n");
  lines.forEach((line, n) => {
    if (/guerillatype\.com/i.test(line) && !/\blocation\b/.test(line)) bad.push(`${relative(ROOT, f)}:${n + 1}  ${line.trim().slice(0, 120)}`);
  });
}
chk(scanned > 100, "B. the browser code was found", `${scanned} files`);
chk(bad.length === 0, "B. no browser code writes the site's address, except as a fallback where there is no location", bad.slice(0, 6).join("\n      "));

/* C. The build. */
const SITE = join(ROOT, "_site");
function pages(dir, out = []) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) { if (n !== "assets") pages(p, out); }
    else if (n.endsWith(".html")) out.push(p);
  }
  return out;
}
if (!existsSync(join(SITE, "index.html"))) {
  console.log("SKIP  C. there is no build in _site/");
} else {
  const id = (process.env.GT_UMAMI_ID || "").trim();
  const api = (process.env.GT_API_ORIGIN || "").trim();
  const all = pages(SITE);
  const read = (rel) => (existsSync(join(SITE, rel)) ? readFileSync(join(SITE, rel), "utf8") : "");
  const home = read("index.html");
  chk(all.length > 50, "C. the build's pages were found", `${all.length} pages`);
  if (!id) {
    const carry = all.filter((f) => /data-website-id|cloud\.umami\.is|id="?gt-umami/.test(readFileSync(f, "utf8"))).map((f) => relative(SITE, f));
    chk(carry.length === 0, "C. built without GT_UMAMI_ID, no page carries an analytics id or loads Umami", carry.slice(0, 5).join(", "));
    const priv = read("privacy/index.html");
    chk(/runs no analytics/.test(priv) && !/What Umami records/.test(priv), "C. and the privacy page says this copy runs no analytics");
    const settings = all.filter((f) => /pref-countVisits/.test(readFileSync(f, "utf8"))).map((f) => relative(SITE, f));
    const accounts = /name="?gt-api"?/.test(home);
    chk(accounts || settings.length === 0, "C. and Settings has no Count my visits row (unless accounts need it for the site totals)", settings.slice(0, 3).join(", "));
  } else {
    chk(home.includes(id) && /data-website-id/.test(home), "C. built with GT_UMAMI_ID, the home page carries that id", "");
    const others = all.filter((f) => /data-website-id=["']?[0-9a-f-]{36}/.test(readFileSync(f, "utf8")) && !readFileSync(f, "utf8").includes(id)).map((f) => relative(SITE, f));
    chk(others.length === 0, "C. and no page carries another", others.slice(0, 5).join(", "));
  }
  if (!api) {
    const carry = all.filter((f) => /data-messages-api="?https?:|name="?gt-api"?/.test(readFileSync(f, "utf8"))).map((f) => relative(SITE, f));
    chk(carry.length === 0, "C. built without GT_API_ORIGIN, no page names an account service", carry.slice(0, 5).join(", "));
    const contact = read("contact/index.html");
    chk(contact && !/<form[^>]*id="?contact-form/.test(contact) && /has no contact form/.test(contact), "C. and the contact page has no form and says so");
  } else {
    const contact = read("contact/index.html");
    chk(/<form[^>]*id="?contact-form/.test(contact), "C. built with GT_API_ORIGIN, the contact page has its form");
  }
}

console.log(`\n${pass} passed, ${fail} failed`);
if (fail) console.log("Fix the file named above. The site's identity comes from the build's environment (src/_data/site.js); the gates' made-up values are in scripts/lib/test-identity.mjs.");
process.exit(fail ? 1 : 0);
