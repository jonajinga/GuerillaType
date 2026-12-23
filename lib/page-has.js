/* What a page has that the page's own frame is styled by: a typing test, its
   bar, a table of contents. Written on <html> as data-page-has when the site
   is built, so a rule reads html[data-page-has~="stage"] and not
   html:has(#tt-stage). A :has() on the page's frame is looked at again
   whenever anything is added anywhere on the page, a key's letter too
   (src/assets/js/util/page-marks.js says what comes and goes). */
const HAS = [
  ["stage", /\sid=["']?tt-stage["'\s>]/],
  ["bar", /\sid=["']?tt-bar["'\s>]/],
  ["start-here", /\sid=["']?start-here["'\s>]/],
  ["section", /\sdata-section-page[=\s>]/],
  ["contents", "contents"],
  ["places", "section-page--places"],
  ["book", "book-header"],
  ["kind", "ap-kind"],
  ["hub", "settings-hub"],
];
const classRe = (name) => new RegExp(`\\sclass=(?:"(?:[^"]*\\s)?${name}(?:\\s[^"]*)?"|'(?:[^']*\\s)?${name}(?:\\s[^']*)?'|${name}[\\s>])`);
const TESTS = HAS.map(([id, t]) => [id, typeof t === "string" ? classRe(t) : t]);
export const PAGE_HAS = HAS.map(([id]) => id);

export function pageHas(html) {
  const seen = String(html).replace(/<!--[\s\S]*?-->/g, "").replace(/<(script|style|template)\b[\s\S]*?<\/\1>/gi, "");
  return TESTS.filter(([, re]) => re.test(seen)).map(([id]) => id);
}
export function markPageHas(html) {
  const has = pageHas(html);
  return has.length ? html.replace(/<html\b/, `<html data-page-has="${has.join(" ")}"`) : html;
}
