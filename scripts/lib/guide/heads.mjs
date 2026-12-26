/* The guide's headings, read from the source of the guide or of one of
   its parts, as this build shows them (shared by src/_data/faqIndex.js,
   which reads the whole guide, and src/_data/guideWiki.js, which reads
   each part for the article it becomes).

   A heading only one build shows ({% if site.accounts.enabled %} ... {% else %}
   ... {% endif %}, or {% if not site.accounts.enabled %}) is taken in the
   form this build shows. So is one only the build with Ask the guide
   shows ({% if site.help.on %}, or {% if not site.help.on %}; the
   same for Your room ({% if site.quarters.on %}) and for the Front page
   setting ({% if frontPage.on %}, src/_data/frontPage.js); the
   switch in src/_data/site.js). Every other tag is taken out, and other
   {% if %} blocks are kept whole. */

import { helpOn, QUARTERS_SHOWN, FRONT_ON } from "../help-switch.mjs";

export const accountsOn = () => process.env.GT_ACCOUNTS === "1";

/* The id auto-toc.js and the Markdown build give a heading by its words. */
export const slugify = (s) => String(s || "").toLowerCase().replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-");

/* `exact` reads a tag that ends "-%}" as the tag it is ({% if site.accounts.enabled -%}).
   Without it such a tag is not seen as one about accounts and its block
   is kept whole: src/_data/faqIndex.js has always read it so, and what it
   lists (the contact page's suggestions) must not change under it. */
export function forThisBuild(md, accounts = accountsOn(), exact = false) {
  const out = [];
  const stack = [];   // per open {% if %}: null for one that is not about accounts, else { on }
  const shown = () => stack.every((f) => !f || f.on);
  const re = /\{%-?\s*(if|elif|else|endif)\b([^%]*)-?%\}|\{#[\s\S]*?#\}|\{%[\s\S]*?%\}/g;
  let at = 0;
  for (let m; (m = re.exec(md));) {
    if (shown()) out.push(md.slice(at, m.index));
    at = re.lastIndex;
    const [, kw] = m;
    const rest = exact ? (m[2] || "").replace(/-\s*$/, "") : (m[2] || "");
    if (kw === "if") {
      const c = rest.trim();
      if (/^site\.accounts\.enabled$/.test(c)) stack.push({ on: accounts });
      else if (/^not\s+site\.accounts\.enabled$/.test(c)) stack.push({ on: !accounts });
      else if (/^site\.help\.on$/.test(c)) stack.push({ on: helpOn(accounts) });
      else if (/^not\s+site\.help\.on$/.test(c)) stack.push({ on: !helpOn(accounts) });
      else if (/^site\.quarters\.on$/.test(c)) stack.push({ on: QUARTERS_SHOWN });   // site.quarters.shown, put away on December 20, 2026
      else if (/^not\s+site\.quarters\.on$/.test(c)) stack.push({ on: !QUARTERS_SHOWN });
      else if (/^frontPage\.on$/.test(c)) stack.push({ on: FRONT_ON });   // src/_data/frontPage.js
      else stack.push(null);
    } else if (kw === "else") {
      const f = stack[stack.length - 1];
      if (f) f.on = !f.on;
    } else if (kw === "endif") stack.pop();
  }
  if (shown()) out.push(md.slice(at));
  return out.join("");
}

/* The h2 and h3 of a source, in order: { q, anchor, level }. A heading
   is a line "## words" or "### words", or a line that begins
   <h2 id="..."> or <h3 id="...">. */
export function headingsOf(md) {
  const heads = [];
  for (const line of md.split("\n")) {
    let m = /^(#{2,3}) (.+)$/.exec(line);
    if (m) { heads.push({ q: m[2].trim(), anchor: slugify(m[2]), level: m[1].length }); continue; }
    m = /^<h([23]) id="([^"]+)">(.+?)<\/h\1>/.exec(line);
    if (m) heads.push({ q: m[3].trim(), anchor: m[2], level: Number(m[1]) });
  }
  return heads;
}
