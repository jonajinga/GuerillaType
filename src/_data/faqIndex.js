/* The guide's questions and sections, for the contact page: when
   somebody chooses "Ask a question", the page offers the three most like
   what they are typing (pages/contact-boot.js).

   Read from src/guide.md at build time, so the list can never drift from
   the page. The FAQ became the guide's "Questions and answers" on
   8 November 2026, and its other answers joined the sections they
   repeated, so every heading of the guide is a candidate: the questions
   first, then the sections in page order. A heading only one build shows
   ({% if site.accounts.enabled %} ... {% else %} ... {% endif %}, or
   {% if not site.accounts.enabled %}) is taken in the form this build
   shows. Each anchor is the heading's id where the guide gives one, and
   otherwise the one auto-toc.js gives it on the page (the same slug),
   so /guide/#<anchor> lands on it. `level` is 2 for a section and 3
   for a part of one; the site map lists the sections. */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const accounts = process.env.GT_ACCOUNTS === "1";

const slugify = (s) => String(s || "").toLowerCase().replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-");

/* The guide as this build shows it, as far as headings go: the branches
   of every {% if %} on site.accounts.enabled are kept or dropped, and
   every other tag is taken out. Other {% if %} blocks are kept whole. */
function forThisBuild(md) {
  const out = [];
  const stack = [];   // per open {% if %}: null for one that is not about accounts, else { want, on }
  const shown = () => stack.every((f) => !f || f.on);
  const re = /\{%-?\s*(if|elif|else|endif)\b([^%]*)-?%\}|\{#[\s\S]*?#\}|\{%[\s\S]*?%\}/g;
  let at = 0;
  for (let m; (m = re.exec(md));) {
    if (shown()) out.push(md.slice(at, m.index));
    at = re.lastIndex;
    const [, kw, rest = ""] = m;
    if (kw === "if") {
      const c = rest.trim();
      if (/^site\.accounts\.enabled$/.test(c)) stack.push({ on: accounts });
      else if (/^not\s+site\.accounts\.enabled$/.test(c)) stack.push({ on: !accounts });
      else stack.push(null);
    } else if (kw === "else") {
      const f = stack[stack.length - 1];
      if (f) f.on = !f.on;
    } else if (kw === "endif") stack.pop();
  }
  if (shown()) out.push(md.slice(at));
  return out.join("");
}

export default function () {
  const md = forThisBuild(readFileSync(resolve(here, "..", "guide.md"), "utf8"));
  const heads = [];
  for (const line of md.split("\n")) {
    let m = /^(#{2,3}) (.+)$/.exec(line);
    if (m) { heads.push({ q: m[2].trim(), anchor: slugify(m[2]), level: m[1].length }); continue; }
    m = /^<h([23]) id="([^"]+)">(.+?)<\/h\1>/.exec(line);
    if (m) heads.push({ q: m[3].trim(), anchor: m[2], level: Number(m[1]) });
  }
  const qa = heads.findIndex((h) => h.anchor === "faq");
  const end = heads.findIndex((h, i) => i > qa && /^Where to go next$/.test(h.q));
  const questions = qa === -1 ? [] : heads.slice(qa + 1, end === -1 ? undefined : end).filter((h) => /\?$/.test(h.q));
  const rest = heads.filter((h) => !questions.includes(h));
  return [...questions, ...rest];
}
