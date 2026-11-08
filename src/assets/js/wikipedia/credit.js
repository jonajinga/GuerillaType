/* Wikipedia's attribution, one way everywhere an article is shown or
   shared (notes/reading-features-plan.md, A2): the reader, the practice
   page and the page of a shared run.

   What CC BY-SA 4.0 asks of a copy, and how this line gives it:
     credit        the article's title, linked to the very revision, and
                   "its contributors", linked to its history, which lists
                   them all
     the license   "CC BY-SA 4.0", linked to the license
     changes       what was left out, from what the cleaning took out of
                   this article (clean.js leftOutKinds), so the line is
                   true of each article
   The cleaned text is shared under the same license; the license page
   (src/license.md) says so. */

import { leftOutKinds } from "./clean.js";
import { revisionUrl, historyUrl, LICENSE_URL } from "./client.js";

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/* "November 3, 2026", in UTC, as Wikipedia dates its revisions. */
export function revisionDate(iso) {
  const t = Date.parse(iso || "");
  if (Number.isNaN(t)) return "";
  const d = new Date(t);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

/* "a, b and c" */
export function andList(xs) {
  if (xs.length < 2) return xs.join("");
  return `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`;
}

/* The sentence about what was left out, or "": "References, tables and
   pictures are left out, with the sections “See also” and “Notes”." */
export function leftOutSentence(left) {
  const kinds = leftOutKinds(left);
  const sections = (left && Array.isArray(left.sections) ? left.sections : []).filter((s, i, a) => a.indexOf(s) === i);
  const named = sections.slice(0, 6).map((s) => `“${s}”`);
  if (sections.length > 6) named.push("others like them");
  const secs = sections.length ? `the section${sections.length > 1 ? "s" : ""} ${andList(named)}` : "";
  if (!kinds.length) return secs ? `${secs[0].toUpperCase()}${secs.slice(1)} ${sections.length > 1 ? "are" : "is"} left out.` : "";
  const what = andList(kinds);
  return `${what[0].toUpperCase()}${what.slice(1)} ${kinds.length > 1 || /s$/.test(kinds[0]) ? "are" : "is"} left out${secs ? `, with ${secs}` : ""}.`;
}

/* The attribution as HTML: { line, picture } where `picture` credits the
   lead picture when one is shown. `a` is an article as the store keeps it. */
export function creditHtml(a, { picture = null } = {}) {
  if (!a) return { line: "", picture: "" };
  const date = revisionDate(a.modified);
  const title = `<a href="${esc(revisionUrl(a.lang, a.key, a.rev))}" rel="noopener">${esc(a.title)}</a>`;
  const version = date ? ` (the version of ${esc(date)})` : "";
  const out = leftOutSentence(a.left);
  const line = `From the Wikipedia article “${title}”${version}, by <a href="${esc(historyUrl(a.lang, a.key))}" rel="noopener">its contributors</a>. <a href="${LICENSE_URL}" rel="license noopener">CC BY-SA 4.0</a>.${out ? " " + esc(out) : ""}`;
  let pic = "";
  const p = picture || a.picture;
  if (p && p.license) {
    const who = p.artist ? `${esc(p.artist)}, ` : "";
    const lic = p.licenseUrl ? `<a href="${esc(p.licenseUrl)}" rel="license noopener">${esc(p.license)}</a>` : esc(p.license);
    const where = /^https:\/\/commons\.wikimedia\.org\//.test(p.page || "") ? "Wikimedia Commons" : "Wikipedia";
    const from = p.page ? `, from <a href="${esc(p.page)}" rel="noopener">${where}</a>` : "";
    pic = `Picture: ${who}${lic}${from}.`;
  }
  return { line, picture: pic };
}

/* The same as plain text, for a screen reader's summary or a print. */
export function creditText(a) {
  if (!a) return "";
  const date = revisionDate(a.modified);
  const out = leftOutSentence(a.left);
  return `From the Wikipedia article “${a.title}”${date ? ` (the version of ${date})` : ""}, by its contributors. CC BY-SA 4.0.${out ? " " + out : ""}`;
}
