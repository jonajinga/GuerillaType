/* The site's release number (release 617): the newest numbered entry of
   What's new that this build shows, so it is never typed. The footer of
   every page names it and links that entry, and the contact form sends it
   with a message.

   Newest means the highest `order`. An entry with a letter (587a), or with
   no number (small-fixes), is passed over. An entry about accounts alone
   counts only in the build with accounts, and one about the picture
   library (`library: true`) only in a build with a data host, as on
   /changelog/.

   Templates write MARK where the number goes, and withRelease() puts the
   number in once the page is minified (eleventy.config.js). Written into
   the page by the template, the number would change every page's text at
   every release, and no page would be found in the minifier's cache
   (scripts/lib/html-min-cache.mjs). */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

export const MARK = "__SITE_RELEASE__";

/* texts: the entries' files. Answers { number }, or null for none. */
export function newestRelease(texts, accounts, library = false) {
  let best = null;
  for (const text of texts) {
    const front = (/^---\r?\n([\s\S]*?)\r?\n---/.exec(text) || [])[1];
    if (!front) continue;
    const field = (name) => ((new RegExp(`^${name}:[ \\t]*(.*?)[ \\t]*$`, "m").exec(front) || [])[1] || "").replace(/^(["'])(.*)\1$/, "$2");
    const number = field("release"), order = Number(field("order"));
    if (!/^\d+$/.test(number) || !Number.isFinite(order)) continue;
    if (field("accounts") === "true" && !accounts) continue;
    if (field("library") === "true" && !library) continue;
    if (!best || order > best.order) best = { number: Number(number), order };
  }
  return best && { number: best.number };
}

export function readRelease(dir, accounts, library) {
  return newestRelease(readdirSync(dir).filter((f) => f.endsWith(".md")).map((f) => readFileSync(join(dir, f), "utf8")), accounts, library);
}

export const withRelease = (html, release) => (release ? html.split(MARK).join(String(release.number)) : html);
