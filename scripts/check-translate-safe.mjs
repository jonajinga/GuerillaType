#!/usr/bin/env node
/* A browser's own translator must leave alone what a person types and
   what names a key (plans/languages.md, section 6.0; the owner,
   December 11, 2026). A translated word could not be typed as the
   engine expects it, and a key called by another name is not on the
   keyboard.

   Held here:
     A. The build's rule (eleventy.config.js, keepUntranslated): every
        <kbd>, <code>, <pre> and <samp> says translate="no"; a tag
        inside a script or a style is left as it is; a tag that already
        says so is not marked twice.
     B. The source: the places that draw the text to type, the
        keyboards, the games' field, a word list's words and a codename
        each say translate="no".
     C. The built site, when there is one: no page holds a <kbd>,
        <code>, <pre> or <samp> without it, and the typing page's text
        box says it from its first paint.

   Run: node scripts/check-translate-safe.mjs   (npm run translate-safe)
   Node only; part C reads _site when it is there. */
import fs from "node:fs";
import path from "node:path";
import { keepUntranslated } from "../eleventy.config.js";

let pass = 0, fail = 0;
const chk = (ok, what, more = "") => {
  if (ok) pass++; else fail++;
  console.log(`${ok ? "ok  " : "FAIL"} ${what}${!ok && more ? `\n       ${more}` : ""}`);
};
const read = (f) => fs.readFileSync(f, "utf8");

console.log("## A. The build's rule");
const out = keepUntranslated('<p><kbd>Tab</kbd> <code class="x">a</code> <pre>b</pre> <samp>c</samp></p><script>var s="<kbd>";</script><style>kbd{}</style><kbd translate="no">Esc</kbd><kbdx>');
chk(out.includes('<kbd translate="no">Tab</kbd>') && out.includes('<code translate="no" class="x">') && out.includes('<pre translate="no">') && out.includes('<samp translate="no">'), "kbd, code, pre and samp are marked", out);
chk(out.includes('var s="<kbd>";') && out.includes("<style>kbd{}</style>"), "a script and a style are left as they are", out);
chk(out.includes('<kbd translate="no">Esc</kbd>') && !/translate="no"[^>]*translate=/.test(out), "a tag that says so already is not marked twice", out);
chk(out.endsWith("<kbdx>"), "a longer tag name is not taken for one of the four", out);

console.log("\n## B. The source");
const NO = /translate="no"|setAttribute\("translate", "no"\)/;
const near = (file, anchor, what) => {
  const s = read(file);
  const at = s.indexOf(anchor);
  chk(at >= 0 && NO.test(s.slice(Math.max(0, at - 200), at + 400)), what, `${file}: ${at < 0 ? "anchor not found: " + anchor : "no translate mark near " + anchor}`);
};
near("src/_includes/partials/practice/typing-shell.njk", 'id="tt-text"', "the typing page's text");
near("src/assets/js/engine/renderer.js", "this.container = container;", "every text the renderer draws (the test, a replay, a share card)");
near("src/_includes/partials/practice/shell/endless.njk", 'id="tt-endless-lines"', "the lines of an endless run");
near("src/_includes/partials/practice/shell/prompt.njk", 'id="tt-puzzle-prompt"', "a puzzle's prompt");
near("src/_includes/partials/practice/shell/prompt.njk", 'id="tt-quiz-area"', "a quiz's answer");
near("src/_includes/partials/practice/live-keyboard.njk", 'id="tt-live-keyboard-svg"', "the keyboard under the text");
near("src/_includes/partials/practice/live-keyboard.njk", 'id="tt-hands-svg"', "the hand guide");
near("src/assets/js/engine/virtual-keyboard.js", 'host.id = "tt-vkbd";', "the typing keyboard on a touch screen");
near("src/assets/js/keyboards/draw.js", "el.innerHTML = unique(keyboardMarkup(", "a drawn keyboard");
near("src/_includes/partials/game-shell.njk", 'id="gx-stage"', "a game's field");
near("src/_includes/partials/game-shell.njk", 'id="gx-typed"', "what is typed in a game");
near("src/wordlist-detail.njk", 'id="wordlist-words"', "a word list's words");
near("src/assets/js/social/rank-tag.js", 'name.className = "codename";', "a codename");

console.log("\n## C. The built site");
const SITE = path.resolve("_site");
if (!fs.existsSync(path.join(SITE, "index.html"))) {
  console.log("skip  no _site: build first to check the pages");
} else {
  const pages = [];
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) { if (!/^(assets|data|og)$/.test(path.relative(SITE, p))) walk(p); }
      else if (e.name.endsWith(".html")) pages.push(p);
    }
  };
  walk(SITE);
  const bare = [];
  let marked = 0;
  for (const p of pages) {
    const html = read(p).replace(/<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>/gi, "");
    for (const m of html.matchAll(/<(kbd|code|pre|samp)(?=[\s>])([^>]*)>/gi)) {
      if (/\btranslate="?no"?/.test(m[2])) marked++; else if (bare.length < 8) bare.push(`${path.relative(SITE, p)}: ${m[0]}`);
    }
  }
  chk(pages.length > 100 && marked > 100, `the pages were read (${pages.length} pages, ${marked} marked tags)`);
  chk(bare.length === 0, "no kbd, code, pre or samp is left for a translator to change", bare.join("\n       "));
  for (const page of ["index.html", "practice/index.html"]) {
    const f = path.join(SITE, page);
    if (!fs.existsSync(f)) continue;
    chk(/<div[^>]*\bid="?tt-text"?[^>]*\btranslate="?no"?|<div[^>]*\btranslate="?no"?[^>]*\bid="?tt-text"?/.test(read(f)), `/${page.replace(/index\.html$/, "")} has the text box marked from its first paint`);
  }
}

console.log(`\ntranslate-safe: ${fail ? "FAIL" : "PASS"}, ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
