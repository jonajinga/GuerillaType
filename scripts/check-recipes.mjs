#!/usr/bin/env node
/* check-recipes: Recipes (release 263; scripts/import-recipes.mjs, a kind
   of puzzles/kinds.js run by pages/puzzle-run.js, listed at /recipes/ by
   partials/corpus/list.njk).

   Node:
     A. The files are what the script makes from the book's text, and the
        counts are the files' own.
     B. Every recipe is typeable: each character of its title, its
        ingredients and its method has a key, by the plain keys of a
        library text (engine/plain-keys.js), and no printed fraction,
        Gutenberg mark or table rule is left.
     C. The book's words are untouched: the letters of every line are
        found, in order, in the book's text; a fraction is written with a
        slash, as the site writes one everywhere a text is typed.
     D. Every recipe has a title, ingredients and a method; ids are
        unique and name their chapter; the chapters are the book's.
     E. The site's source: the kind, the library modes, Every mode, the
        mode bar's panel, the Library menu, the list page and its i box,
        the link-preview card, the guide, and the files a deployment gains.
   Browser (BASE_URL; Chromium through scripts/lib/gate-browser.mjs):
     F. A recipe in the typing test: its blocks, the ingredients drawn
        close, typed to its end with fractions as 1/2, the card naming its
        chapter and the book, and the list marked.
     G. /recipes/: a row for each recipe, the chapter filter, and a row
        opening its recipe.

   Usage: node scripts/check-recipes.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-recipes.mjs */

import fs from "node:fs";
import path from "node:path";
import { buildRecipes, parseRecipes, typedLine, typeable, FRACTIONS, SOURCE_FILE, OUT_DIR } from "./import-recipes.mjs";
import { typedOk } from "./lib/typeset.mjs";
import { KINDS, recipeRound, recipeChapter } from "../src/assets/js/puzzles/kinds.js";
import { LIBRARY_MODES, keyFor } from "../src/assets/js/engine/plain-keys.js";
import { pageSource } from "./lib/page-source.mjs";
import { counter, openBrowser, ready, card, typeRun } from "./lib/puzzle-gate.mjs";

const B = process.env.BASE_URL || "";
const { chk, done } = counter();
const read = (f) => fs.readFileSync(f, "utf8");
const json = (f) => JSON.parse(read(f));
const DASH = /[–—]/;

const BOOK = read(SOURCE_FILE);
const INDEX = json(path.join(OUT_DIR, "index.json"));
const CHAPTERS = INDEX.chapters.map((c) => ({ ...c, file: json(path.join(OUT_DIR, `${c.n}.json`)) }));
const RECIPES = CHAPTERS.flatMap((c) => c.file.recipes.map((r) => ({ ...r, chapter: c.n })));
const linesOf = (r) => [r.title, ...r.ingredients, ...r.method];

console.log("\n## A. The files");
{
  const { files } = buildRecipes(BOOK);
  const have = fs.readdirSync(OUT_DIR).filter((f) => f.endsWith(".json")).sort();
  chk(JSON.stringify(have) === JSON.stringify(Object.keys(files).sort()) && have.every((f) => read(path.join(OUT_DIR, f)) === files[f]), "src/data/recipes/ is what its script makes (node scripts/import-recipes.mjs)");
  chk(INDEX.count === RECIPES.length && CHAPTERS.every((c) => c.count === c.file.recipes.length && c.file.n === c.n && c.file.title === c.title), `the counts are the files' own: ${RECIPES.length} recipes in ${CHAPTERS.length} chapters`);
  chk(INDEX.source && INDEX.source.title === "The Boston Cooking-School Cook Book" && INDEX.source.by === "Fannie Merritt Farmer" && INDEX.source.first === 1896 && /1910/.test(INDEX.source.printed) && /public domain/.test(INDEX.source.rights) && /gutenberg\.org\/ebooks\/65061$/.test(INDEX.source.url), "the source is credited: the book, its author, 1896, the edition of 1910, and where it was typed from");
}

console.log("\n## B. Every recipe is typeable");
{
  const bad = [];
  for (const r of RECIPES) for (const l of linesOf(r)) {
    const keys = [...l].map((ch) => keyFor(ch, true));
    if (!typeable(l) || !typedOk(l) || keys.some((k) => k.length !== 1 || k < " " || k > "~")) bad.push(`${r.id}: ${l.slice(0, 50)}`);
  }
  chk(!bad.length, "every character of every recipe has a key, by a library text's plain keys", bad.slice(0, 3).join(" | "));
  const marks = RECIPES.filter((r) => linesOf(r).some((l) => /[½¼¾⅓⅔⅛⅜⅝⅞°│─☸™_]|=\w/.test(l) || /\s{2}/.test(l) || l !== l.trim()));
  chk(!marks.length, "no printed fraction, degree sign, table rule, italics or bold mark, or doubled space is left", marks.slice(0, 3).map((r) => r.id).join(" "));
  chk(LIBRARY_MODES.has("recipe") && keyFor("é", LIBRARY_MODES.has("recipe")) === "e", "a recipe is a library text, so an accented letter is typed with its plain letter (purée)");
  const { left } = parseRecipes(BOOK);
  chk(left.untypeable.length > 0 && left.untypeable.every((x) => /^\d+: /.test(x)), `a recipe with a sign no key types is left out: ${left.untypeable.length} of them, such as ${left.untypeable[0]}`);
}

console.log("\n## C. The book's words are untouched");
{
  chk(typedLine("1½ teaspoons salt") === "1 1/2 teaspoons salt" && typedLine("¼  yeast cake") === "1/4 yeast cake" && typedLine("4⅔ cups flour") === "4 2/3 cups flour" && typedLine("⅛ teaspoon mace") === "1/8 teaspoon mace", "a fraction is written with a slash: 1½ is 1 1/2, ¼ is 1/4");
  chk(typedLine("_Thea_, the shrub") === "Thea, the shrub" && typedLine("=Aerated bread= is") === "Aerated bread is" && typedLine("1 cup = 1/2 pint") === "1 cup = 1/2 pint", "the marks for italics and bold go, and an equals sign stays");
  const printed = new Set([...BOOK].filter((ch) => /[¼-¾⅐-⅞]/.test(ch)));
  chk([...printed].every((f) => FRACTIONS[f]), "every fraction the book prints has its typed form", [...printed].join(""));
  const letters = (s) => s.toLowerCase().normalize("NFD").replace(/[^a-z]/g, "");
  const book = letters(BOOK);
  const lost = [];
  let at = 0;
  for (const r of RECIPES) {
    for (const l of linesOf(r)) {
      const w = letters(l);
      if (!w) continue;
      const i = book.indexOf(w, at);
      if (i < 0) { lost.push(`${r.id}: ${l.slice(0, 40)}`); continue; }
      at = i;
    }
  }
  chk(!lost.length, "the letters of every title, ingredient and paragraph are the book's, in the book's order", lost.slice(0, 3).join(" | "));
}

console.log("\n## D. Titles, ingredients and methods");
{
  const thin = RECIPES.filter((r) => !r.title || !r.ingredients.length || !r.method.length);
  chk(!thin.length, "every recipe has a title, ingredients and a method", thin.slice(0, 3).map((r) => r.id).join(" "));
  const ids = RECIPES.map((r) => r.id);
  chk(new Set(ids).size === ids.length && RECIPES.every((r) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(r.id) && recipeChapter(r.id) === r.chapter && r.id.length <= 80), "ids are unique, plain, and begin with their chapter's number");
  const figures = RECIPES.filter((r) => r.ingredients.filter((l) => /^\d/.test(l)).length * 2 >= r.ingredients.length).length;
  chk(figures === RECIPES.length, "most of every recipe's ingredients begin with a figure: no time table or menu is taken for a recipe");
  const toc = [...BOOK.replace(/\r/g, "").matchAll(/^ +([IVXL]+)\. \S.*? {2,}\d+$/gm)].map((m) => m[1]);
  chk(CHAPTERS.every((c) => toc.includes(c.roman)), "the chapters are the book's, by its table of contents", CHAPTERS.map((c) => c.roman).join(" "));
  const r = RECIPES.find((x) => x.id === "31-quick-cake");
  const round = recipeRound(r, CHAPTERS.find((c) => c.n === 31), INDEX.source);
  chk(round && round.text.length === 1 + r.ingredients.length + r.method.length && round.text.joins.filter(Boolean).length === r.ingredients.length - 1 && !round.text.joins[0] && round.text.joins.slice(1, r.ingredients.length).every(Boolean) && !round.text.joins[r.ingredients.length] && round.reveal[0] === "From chapter XXXI, Cake.", "a test: the title apart, each ingredient but the last drawn close to the next, a blank line before the method, and the card's chapter");
}

console.log("\n## E. The site's source");
{
  const k = KINDS.recipe;
  chk(k && k.literary && !k.hides && !k.assists && k.badges === false && k.data === "/data/recipes/index.json" && JSON.stringify(k.keep) === '["chapter"]', "a kind of its own: shown, a library text, the rules your own, no achievements of its own yet");
  const groups = (await import("../src/_data/modeGroups.js")).default;
  const row = groups.find((g) => g.id === "numbers").rows.find((x) => x.id === "recipe");
  chk(row && row.name === "Recipes" && row.count === RECIPES.length && row.icon === "chef-hat" && /lucide/.test(read("src/assets/img/icons/chef-hat.svg")), "Every mode: a row in Numbers, its count from the data, a Lucide icon");
  const panel = (await import("../src/_data/modePanel.js")).default;
  chk(panel.groups.find((g) => g.id === "numbers").rows.some((x) => x.id === "recipe" && x.href === "/practice/?mode=recipe"), "the mode bar's panel, in Numbers");
  const nav = (await import("../src/_data/navigation.js")).default;
  const words = nav.sections.find((s) => s.id === "library").groups.find((g) => g.id === "words");
  chk(words.items.some((i) => i.label === "Recipes" && i.href === "/recipes/") && /recipes/.test(words.line), "the Library menu's Words and facts, and so search");
  const page = read("src/recipes.njk");
  chk(/kind: "recipe"/.test(page) && /partials\/corpus\/list\.njk/.test(page) && /guide: "recipes-mode"/.test(page) && /ogImage: "\/og\/recipes\.png"/.test(page) && /src\.first/.test(page) && !DASH.test(page.replace(/\{#[\s\S]*?#\}/g, "")), "the list page: the proverbs' list, its i box with the credit, its card, no dash");
  const list = read("src/_includes/partials/corpus/list.njk");
  chk(/lib\.kind == "recipe" %\}\{% set items = recipes\.items/.test(list) && /key: "chapter", label: "Chapter", all: "Every chapter"/.test(list) && /data-f-chapter="\{\{ it\.chapter \}\}"/.test(list), "the list: a row for each recipe and a Chapter filter, in the book's order");
  chk(/recipes: \(\) => import\("\.\/pages\/corpus-boot\.js"/.test(read("src/assets/js/main.js")) && /recipe: \["recipe", "recipes"\]/.test(read("src/assets/js/pages/corpus-boot.js")) && /\|recipes\|/.test(read("src/assets/js/nav-current.js")), "the list runs on the corpus lists' script, under the Library's tab");
  chk(/kind\.id === "recipe"\) && round\.id/.test(read("src/assets/js/pages/puzzle-run.js")) && /from === "recipe"/.test(read("src/assets/js/pages/practice-boot.js")), "a recipe typed is marked on the list, and the page leads back to it");
  chk(/from === "recipe"/.test(pageSource("src/_includes/partials/practice/typing-shell.njk")) && /myth\|recipe\|correspondence/.test(pageSource("src/_includes/partials/practice/early-data.njk")), "the first paint knows the mode: a recipe is a long text with Read, and its way back is drawn");
  const { KIND_CARDS } = await import("./lib/og-cards.mjs");
  const { resolveSrcNode } = await import("./lib/og-node.mjs");
  const cardSrc = KIND_CARDS.find((c) => c.out === "og/recipes.png");
  const piece = cardSrc ? await resolveSrcNode(cardSrc.src) : null;
  chk(piece && piece.kind === "recipe" && piece.title === "Quick Cake" && piece.lines.length > 3 && piece.author === "Fannie Merritt Farmer", "a link-preview card for the recipes, drawn from a recipe's own file", JSON.stringify(piece && { title: piece.title, n: piece.lines.length }));
  const guide = read("src/_includes/partials/guide/more-modes.md");
  const part = guide.slice(guide.indexOf('<h3 id="recipes-mode">'), guide.indexOf('<h3 id="capitals-mode">'));
  chk(part.length > 100 && /puzzleModes\.counts\.recipe/.test(part) && /1910/.test(part) && /1896/.test(part) && /slash/.test(part) && !DASH.test(part), "the guide: a section, its count from the data, the edition, the slash, no dash");
  /* The files a deployment gains (scripts/check-standard-ebooks.mjs,
     FILE_BUDGET): the recipes' files, the list page and its card. */
  const added = fs.readdirSync(OUT_DIR).length + 2;
  chk(added <= 40, `the deployment gains ${added} files for the recipes, not a page a recipe`);
}

if (B) {
  const { browser, errors, page } = await openBrowser();
  console.log("\n## F. A recipe in the typing test");
  {
    const { ctx, p } = await page({ width: 1280, height: 900 });
    const r = RECIPES.find((x) => x.id === "31-quick-cake");
    await p.goto(B + "/practice/?mode=recipe&pz=31-quick-cake&from=recipe", { waitUntil: "load" });
    await ready(p);
    const st = await p.evaluate(() => ({ target: window.__tt.target, paras: [...document.querySelectorAll("#tt-text .tt-paragraph")].length, joined: document.querySelectorAll("#tt-text .tt-paragraph--joined").length }));
    chk(st.target === linesOf(r).join(" ") && st.paras === linesOf(r).length && st.joined === r.ingredients.length - 1, "the recipe's blocks: its title, each ingredient, drawn close, and its method", JSON.stringify({ paras: st.paras, joined: st.joined }));
    await typeRun(p, { pace: 50 });
    const c = await card(p);
    chk(c.kind === "recipe" && c.title === "Quick Cake" && c.notes[0] === "From chapter XXXI, Cake." && /The Boston Cooking-School Cook Book/.test(c.credit) && /Fannie Merritt Farmer/.test(c.credit), "the card names the recipe, its chapter and the book", JSON.stringify(c));
    const mark = await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); return Object.keys(((m.getActive().corpusProgress || {}).recipe) || {}); });
    chk(mark.includes("31-quick-cake"), "typed to its end, it is marked on the list", JSON.stringify(mark));
    await ctx.close();
  }
  console.log("\n## G. /recipes/");
  {
    const { ctx, p } = await page({ width: 1280, height: 900 });
    await p.goto(B + "/recipes/", { waitUntil: "load" });
    const rows = await p.evaluate(() => [...document.querySelectorAll("#corpus-list .lib-item")].length);
    chk(rows === RECIPES.length, "a row for each recipe", `${rows} of ${RECIPES.length}`);
    const href = await p.evaluate(() => document.querySelector("#corpus-list .lib-item .lib-item__title").getAttribute("href"));
    chk(href === `/practice/?mode=recipe&pz=${RECIPES[0].id}&from=recipe`, "a row opens its recipe in the typing test", href);
    const opts = await p.evaluate(() => [...document.querySelectorAll('[data-lc="recipe"] select[data-lc-filter="chapter"] option')].map((o) => o.value).filter(Boolean));
    chk(JSON.stringify(opts) === JSON.stringify(CHAPTERS.map((c) => String(c.n))), "the Chapter filter holds the book's chapters, in order", opts.join(","));
    await p.goto(B + "/recipes/?chapter=31", { waitUntil: "load" });
    await p.waitForTimeout(800);
    const shown = await p.evaluate(() => [...document.querySelectorAll("#corpus-list .lib-item")].filter((n) => !n.hidden && n.offsetParent !== null).map((n) => n.dataset.id));
    chk(shown.length === CHAPTERS.find((c) => c.n === 31).count && shown.every((id) => id.startsWith("31-")), "?chapter=31 shows the chapter's recipes alone", String(shown.length));
    await ctx.close();
  }
  chk(!errors.length, "no script error on any page", errors.slice(0, 3).join(" | "));
  await browser.close();
} else console.log("\n(BASE_URL not set: the browser checks F and G are skipped)");

done();
