/* The guide's media as shortcodes (plans/guide-wiki.md, 2.5 and 3), for
   pages written in Markdown. Every one writes its block HTML on lines of
   its own, with a blank line before and after, so it survives Nunjucks
   and then markdown-it; where the inside of a tab is Markdown, blank
   lines keep it so.

     {% guideChart "Title", rows, "unit", "First column" %}
     {% guideFlow "Label" %} id: Words | More [strong]  a -> b  a => b  - A step. {% endguideFlow %}
     {% guideTabs "Label" %}{% guideTab "Name" %} ... {% endguideTab %}...{% endguideTabs %}
     {% guideShot "name", "phone" | "computer", "Alt text", "Caption" %}
     {% siteShot "name", "Alt text" %}

   siteShot is for a page outside the guide (the About page): one
   figure holding the phone's picture and the computer's, each in both
   theme kinds; the page's stylesheet shows the one that fits the
   window and the theme, and the others are never fetched.

   A page that holds a shortcode in a branch only one build shows
   ({% if site.accounts.enabled %}) is resolved by Nunjucks before the
   shortcode sees its text. */
import { existsSync } from "node:fs";
import { join } from "node:path";
import { flow, parseFlow } from "./flow.mjs";
import { bars } from "./chart.mjs";
import { readLock, keyOf, SHOT_DIR, SHOT_URL, THEMES } from "./lock.mjs";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]));
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const block = (html) => `\n\n${html}\n\n`;

export function register(eleventyConfig) {
  const counters = new Map();      // page -> label slug -> times used
  eleventyConfig.on("eleventy.before", () => counters.clear());
  const pageKey = (ctx) => (ctx && ctx.page && (ctx.page.url || ctx.page.inputPath)) || "";

  /* Rows may be written as [[label, value], ...] or taken from data with
     {{ list | chartRows("name", "value") }}. */
  eleventyConfig.addFilter("chartRows", (list, labelKey, valueKey) => {
    if (!Array.isArray(list)) throw new Error("chartRows: not a list");
    return list.map((r) => [r[labelKey], r[valueKey]]);
  });

  /* A rest between groups of parts on /guide/all/ (W8). Nunjucks runs a
     page's includes one inside the next on the stack when nothing waits,
     and with more than about two hundred parts the whole guide ran out
     of stack. A shortcode that waits a turn writes nothing and lets the
     next group of parts start on a fresh stack. src/guide.md has one
     after every twenty parts (scripts/guide-all-page.mjs writes them). */
  eleventyConfig.addShortcode("guideRest", async () => { await new Promise((r) => setImmediate(r)); return ""; });

  eleventyConfig.addShortcode("guideChart", (title, rows, unit, firstHeader) => block(bars(title, rows, unit, firstHeader || "Item")));

  eleventyConfig.addPairedShortcode("guideFlow", (body, label) => {
    const { nodes, edges, steps } = parseFlow(body);
    return block(flow({ nodes, edges, label, uid: slug(label) }))
      + `<details class="gw-alt"><summary>Read this chart as steps</summary><ol>${steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol></details>\n\n`;
  });

  eleventyConfig.addPairedShortcode("guideTab", (body, name) =>
    `\n\n<section class="gw-tabs__panel" data-gw-tab="${esc(name)}">\n<p class="gw-tabs__name">${esc(name)}</p>\n\n${body.trim()}\n\n</section>\n`);

  eleventyConfig.addPairedShortcode("guideTabs", function (body, label) {
    const re = /<section class="gw-tabs__panel" data-gw-tab="([^"]*)">/g;
    const names = [...body.matchAll(re)].map((m) => m[1]);
    if (names.length < 2 || names.length > 5) throw new Error(`guideTabs "${label}": has ${names.length} tabs; use two to five`);
    const per = counters.get(pageKey(this)) || new Map();
    counters.set(pageKey(this), per);
    const n = (per.get(slug(label)) || 0) + 1;
    per.set(slug(label), n);
    const base = `${slug(label)}${n > 1 ? "-" + n : ""}`;
    const ids = names.map((name) => `${base}-${slug(name)}`);
    if (new Set(ids).size !== ids.length) throw new Error(`guideTabs "${label}": two tabs have the same name`);
    let i = 0;
    const panels = body.replace(re, (m, name) => {
      const id = ids[i++];
      return `<section class="gw-tabs__panel" data-gw-tab="${name}" role="tabpanel" id="gw-panel-${id}" aria-labelledby="gw-tab-${id}" tabindex="0">`;
    });
    const list = names.map((name, k) => `<button type="button" class="seg__opt" role="tab" id="gw-tab-${ids[k]}" aria-controls="gw-panel-${ids[k]}" aria-selected="${k === 0 ? "true" : "false"}">${name}</button>`).join("");
    return `\n\n<div class="gw-tabs" data-gw-tabs>\n<div class="seg gw-tabs__list" role="tablist" aria-label="${esc(label)}">${list}</div>\n${panels.trim()}\n</div>\n\n`;
  });

  let lockCache = null;
  const lock = () => (lockCache && lockCache.at > Date.now() - 2000 ? lockCache.lock : (lockCache = { at: Date.now(), lock: readLock() }).lock);

  eleventyConfig.addShortcode("guideShot", (name, size, alt, caption) => {
    if (size !== "phone" && size !== "computer") throw new Error(`guideShot "${name}": the size is "phone" or "computer", not "${size}"`);
    const accounts = process.env.GT_ACCOUNTS === "1";
    const imgs = THEMES.map((theme) => {
      const e = lock()[keyOf(name, size, theme)];
      if (!e) {
        if (process.env.GUIDE_SHOTS_BOOTSTRAP === "1") return "";
        throw new Error(`guideShot: no picture "${keyOf(name, size, theme)}" in scripts/lib/guide/shots.lock.json; run npm run guide-shots`);
      }
      const useOn = accounts && e.onFile;
      const file = useOn ? e.onFile : e.file, sha = useOn ? e.onSha : e.sha, width = useOn ? e.onWidth : e.width, height = useOn ? e.onHeight : e.height;
      if (!existsSync(join(SHOT_DIR, file))) throw new Error(`guideShot: ${file} is not in src/assets/guide/shots/; run npm run guide-shots`);
      return `<img class="gw-shot__img gw-shot__img--${theme}" src="${SHOT_URL}${file}?v=${String(sha).slice(0, 8)}" width="${width}" height="${height}" loading="lazy" decoding="async" alt="${esc(alt)}">`;
    }).join("");
    return block(`<figure class="gw-shot gw-shot--${size}"><div class="gw-shot__frame">${imgs}</div><figcaption>${esc(caption)}</figcaption></figure>`);
  });

  eleventyConfig.addShortcode("siteShot", (name, alt) => {
    const accounts = process.env.GT_ACCOUNTS === "1";
    const imgs = ["phone", "computer"].map((size) => THEMES.map((theme) => {
      const e = lock()[keyOf(name, size, theme)];
      if (!e) {
        if (process.env.GUIDE_SHOTS_BOOTSTRAP === "1") return "";
        throw new Error(`siteShot: no picture "${keyOf(name, size, theme)}" in scripts/lib/guide/shots.lock.json; run npm run guide-shots`);
      }
      const useOn = accounts && e.onFile;
      const file = useOn ? e.onFile : e.file, sha = useOn ? e.onSha : e.sha, width = useOn ? e.onWidth : e.width, height = useOn ? e.onHeight : e.height;
      return `<img class="gw-shot__img gw-shot__img--${theme} site-shot__img--${size}" src="${SHOT_URL}${file}?v=${String(sha).slice(0, 8)}" width="${width}" height="${height}" loading="lazy" decoding="async" alt="${esc(alt)}">`;
    }).join("")).join("");
    return `<figure class="site-shot"><div class="gw-shot__frame site-shot__frame">${imgs}</div></figure>`;
  });
}
