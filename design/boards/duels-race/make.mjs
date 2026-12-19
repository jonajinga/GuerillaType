#!/usr/bin/env node
/* The duels and race board (December 19, 2026): sets each drawing in
   fragments/ inside the built Duels page (_site/d/index.html, so the
   header, the tab bar and every stylesheet are the site's own), writes it
   to _site/board/<name>/, photographs it at 390 by 844 and 1440 by 900 in
   both themes, and measures it with the calm gate's own measureInPage.

   Needs the accounts build in _site (GT_ACCOUNTS=1 OG_SKIP=1 npm run build)
   served on BOARD_PORT (default 8941): python3 -m http.server 8941 -d _site
   Then: GT_CHROMIUM_PATH=/opt/pw-browsers/chromium node design/boards/duels-race/make.mjs
   Output: design/boards/duels-race/shots/after-*.jpg and calm-after.json.

   Drawings only. Nothing here is linked from the site, and _site/board/ is
   rebuilt away by the next build. */
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..", "..", "..");
const SITE = join(ROOT, "_site");
const OUT = join(SITE, "board");
const SHOTS = join(HERE, "shots");
const PORT = process.env.BOARD_PORT || "8941";
const BASE = `http://localhost:${PORT}`;
const ICONS = join(ROOT, "src", "assets", "img", "icons");

const icon = (name) => readFileSync(join(ICONS, `${name}.svg`), "utf8")
  .replace(/<!--[\s\S]*?-->/g, "")
  .replace(/class="[^"]*"/, `class="icon icon--${name}" aria-hidden="true" focusable="false"`)
  .replace(/\s+/g, " ").trim();
const fill = (html) => html.replace(/\{\{i:([a-z0-9-]+)\}\}/g, (_, n) => icon(n));

/* Each drawing: its fragments, in order, and how it is shown. */
const DRAWINGS = [
  { name: "finish", parts: ["finish"], signed: true, tab: "compete" },
  { name: "finish-group", parts: ["finish-group"], signed: true, tab: "compete" },
  { name: "person-sheet", parts: ["finish-group", "person-sheet"], signed: true, tab: "compete" },
  { name: "replay", parts: ["replay"], signed: true, tab: "compete", dock: true },
  { name: "duels-in", parts: ["duels-in"], signed: true, tab: "compete" },
  { name: "help-sheet", parts: ["duels-in", "help-sheet"], signed: true, tab: "compete" },
  { name: "duels-empty", parts: ["duels-empty"], signed: true, tab: "compete" },
  { name: "duels-out", parts: ["duels-out"], signed: false, tab: "compete" },
];

const FILL_JS = `import { discNode } from "/assets/js/social/person.js";
import { setCodename } from "/assets/js/social/rank-tag.js";
for (const el of document.querySelectorAll("[data-cn]")) { if (el.dataset.rank) setCodename(el, el.dataset.cn, Number(el.dataset.rank)); else { el.textContent = el.dataset.cn; el.translate = false; } }
for (const el of document.querySelectorAll(".disc[data-h]")) {
  const extra = el.className.replace(/\\bdisc\\b/, "").trim();
  el.replaceWith(discNode(el.dataset.h, extra, el.dataset.pic || null, Number(el.dataset.r) || undefined, { patch: true }));
}
if (document.body.dataset.dock) { const bar = document.querySelector("[data-tab-bar]"); if (bar) bar.dataset.hide = "replay"; }
document.documentElement.dataset.boardReady = "1";
`;

function page(shell, d) {
  const body = d.parts.map((p) => fill(readFileSync(join(HERE, "fragments", `${p}.html`), "utf8"))).join("\n");
  let html = shell.replace(/(<main class=site-main id=main>)[\s\S]*?(<\/main>)/, `$1${body}$2`);
  html = html.replace(/<script type=module src="\/assets\/js\/pages\/open-duel-page\.js[^"]*"><\/script>/, "");
  /* The build leaves out optional tags (no </head>), so the board's two
     files go just before <body>. */
  html = html.replace(/<body([^>]*)>/, (_, a) => `<link rel=stylesheet href="/board/board.css"><script type=module src="/board/fill.js"></script><body${a}${d.dock ? " data-dock=1" : ""}>`);
  html = html.replace(/<title>[^<]*<\/title>/, `<title>Board: ${d.name}</title>`);
  return html;
}

async function main() {
  const shell = readFileSync(join(SITE, "d", "index.html"), "utf8");
  if (!/<main class=site-main id=main>/.test(shell)) throw new Error("_site/d/index.html has no main: build with GT_ACCOUNTS=1");
  mkdirSync(OUT, { recursive: true });
  mkdirSync(SHOTS, { recursive: true });
  copyFileSync(join(HERE, "board.css"), join(OUT, "board.css"));
  writeFileSync(join(OUT, "fill.js"), FILL_JS);
  for (const d of DRAWINGS) {
    mkdirSync(join(OUT, d.name), { recursive: true });
    writeFileSync(join(OUT, d.name, "index.html"), page(shell, d));
  }

  const { chromium } = await import(join(ROOT, "scripts", "lib", "gate-browser.mjs"));
  const { measureInPage, CARD_RULES, BROWSER_ARGS } = await import(join(ROOT, "scripts", "lib", "calm", "measure.mjs"));
  const { CONTENT, BAR } = await import(join(ROOT, "scripts", "lib", "calm", "pages.mjs"));
  const browser = await chromium.launch({ args: BROWSER_ARGS });
  const calm = {};
  const only = process.env.BOARD_ONLY ? process.env.BOARD_ONLY.split(",") : null;
  for (const d of DRAWINGS) {
    if (only && !only.includes(d.name)) continue;
    calm[d.name] = {};
    for (const [w, h] of [[390, 844], [1440, 900]]) {
      for (const theme of ["light", "dark"]) {
        const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: w < 768, isMobile: w < 768, serviceWorkers: "block", reducedMotion: "reduce", colorScheme: theme });
        await ctx.addInitScript(({ signed, theme }) => {
          try {
            localStorage.setItem("tt:theme", theme);
            if (signed) localStorage.setItem("tt:session.v1", JSON.stringify({ v: 1, user: { handle: "BoardViewer000" } }));
          } catch {}
        }, { signed: d.signed, theme });
        const p = await ctx.newPage();
        await p.goto(`${BASE}/board/${d.name}/`, { waitUntil: "load" });
        await p.waitForFunction(() => document.documentElement.dataset.boardReady === "1", null, { timeout: 15000 });
        await p.waitForTimeout(600);
        const tag = `${d.name}-${w}-${theme}`;
        await p.screenshot({ path: join(SHOTS, `after-${tag}.jpg`), type: "jpeg", quality: 82, fullPage: !d.parts.some((x) => x.endsWith("-sheet")) });
        if (theme === "light") {
          await p.screenshot({ path: join(SHOTS, `after-${d.name}-${w}-screen.jpg`), type: "jpeg", quality: 82 });
          const m = await p.evaluate(measureInPage, { content: CONTENT, cardRules: CARD_RULES, bar: BAR, keep: 6 });
          calm[d.name][w] = m.error ? { error: m.error } : { sideways: m.sideways, small: m.small, tiny: m.tiny, words: m.words, first: m.first, screens: m.screens, wrapped: m.wrapped, worst: m.worst };
        }
        await ctx.close();
      }
    }
    console.log(d.name, JSON.stringify({ 390: strip(calm[d.name][390]), 1440: strip(calm[d.name][1440]) }));
  }
  await browser.close();
  const file = join(HERE, "calm-after.json");
  let old = {};
  try { old = JSON.parse(readFileSync(file, "utf8")); } catch {}
  writeFileSync(file, JSON.stringify({ ...old, ...calm }, null, 1) + "\n");
}
const strip = (m) => (m && !m.error ? { small: m.small, tiny: m.tiny, words: m.words, first: m.first, screens: m.screens } : m);

main().catch((e) => { console.error(e); process.exit(1); });
