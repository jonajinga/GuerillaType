/* The trial page of the games in moving tiles: the site's own header, title
   row, bar, and styles, taken from a served build, with the trial's tiles.
     BASE_URL=http://127.0.0.1:8765 node notes/boards/games-moving/build.mjs
   The pictures come from scripts/record-games.mjs and encode-games.mjs, and
   the page goes to .cache/games-moving/page. Nothing of it is in the site. */
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { chromium } from "../../../scripts/lib/gate-browser.mjs";
const HERE = fileURLToPath(new URL(".", import.meta.url)), ROOT = join(HERE, "../../.."), OUT = join(ROOT, ".cache/games-moving/page"), MEDIA = join(ROOT, ".cache/games-moving/out"), B = process.env.BASE_URL || "http://127.0.0.1:8765";
const TILES = [
  { id: "catch", title: "Catch the Word", url: "/practice/game/", best: "8,708", place: "1st this week, Classic" },
  { id: "race", title: "Typing Race", url: "/practice/race/", best: "82 wpm", place: "2nd this week, 80\u00a0wpm" },
  { id: "boss", title: "Boss Battle", url: "/practice/boss/", best: "3,140" },
  { id: "storm", title: "Punctuation Storm", url: "/practice/storm/", best: "2,265" },
  { id: "stars", title: "Star Shooter", url: "/practice/star-shooter/" },
  { id: "golf", title: "Typing Golf", url: "/practice/typing-golf/" },
  { id: "skyline", title: "Skyline Guard", url: "/practice/guard/", best: "4,920" },
  { id: "ciphers", title: "Ciphers", url: "/practice/ciphers/" },
  { id: "fireworks", title: "Fireworks", url: "/practice/fireworks/", best: "21,480" },
  { id: "fire", title: "Keep the Fire", url: "/practice/keep-the-fire/", best: "12,360", place: "4th this week, Short\u00a0night" },
  { id: "starbystar", title: "Star by Star", url: "/practice/star-by-star/" },
  { id: "worldbyworld", title: "World by World", url: "/practice/world-by-world/" },
  { id: "crew", title: "All Hands", url: "/practice/all-hands/", best: "1,850" },
  { id: "comingtolight", title: "Coming to Light", url: "/practice/coming-to-light/" },
  { id: "two", title: "A race of two", url: "/games/race-of-two/" },
  { id: "together", title: "Play together", url: "/games/together/" },
];
const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: "light", serviceWorkers: "block" })).newPage();
await p.goto(`${B}/games/`); await p.waitForTimeout(700);
const parts = await p.evaluate(async () => {
  const sheets = new Map();
  for (const u of document.querySelectorAll(".site-header use, .tab-bar use, .page-title use")) {
    const [file, id] = u.getAttribute("href").split("#"); if (!file) continue;
    if (!sheets.has(file)) sheets.set(file, new DOMParser().parseFromString(await (await fetch(file)).text(), "image/svg+xml"));
    const s = sheets.get(file).getElementById(id); if (!s) continue; const svg = u.closest("svg"); if (s.getAttribute("viewBox")) svg.setAttribute("viewBox", s.getAttribute("viewBox")); u.outerHTML = s.innerHTML;
  }
  const out = {};
  for (const [name, q] of [["header", ".site-header"], ["bar", ".tab-bar"], ["title", ".page-title"]]) {
    const e = document.querySelector(q).cloneNode(true);
    for (const x of e.querySelectorAll("script,[id^=section-panel],.section-panel,dialog,[role=dialog]")) x.remove();
    for (const x of e.querySelectorAll("a[href^='/']")) { x.href = "https://guerillatype.com" + x.getAttribute("href"); x.target = "_blank"; x.rel = "noopener"; }
    /* What the page around it does with these is not in the trial. */
    for (const x of e.querySelectorAll("button")) { x.type = "button"; x.removeAttribute("aria-controls"); x.removeAttribute("aria-expanded"); x.removeAttribute("aria-haspopup"); }
    for (const x of e.querySelectorAll("img")) x.setAttribute("src", x.getAttribute("src").startsWith("data:") ? x.getAttribute("src") : "site/" + x.getAttribute("src").split("/").pop().split("?")[0]);
    out[name] = e.outerHTML;
  }
  out.root = [...document.documentElement.attributes].filter((a) => /^data-(pointer|you|cursor|whitespace)$/.test(a.name)).map((a) => `${a.name}="${a.value}"`).join(" ");
  out.imgs = [...document.querySelectorAll(".site-header img")].map((x) => x.getAttribute("src")).filter((s) => !s.startsWith("data:"));
  return out;
});
await b.close();
rmSync(OUT, { recursive: true, force: true }); mkdirSync(join(OUT, "site"), { recursive: true }); mkdirSync(join(OUT, "media"));
mkdirSync(join(OUT, "square"));
for (const f of readdirSync(MEDIA)) if (/^[a-z]+\.(webp|mp4)$/.test(f)) cpSync(join(MEDIA, f), join(OUT, "media", f));
for (const f of readdirSync(join(ROOT, ".cache/games-square/out"))) if (/^[a-z]+\.(webp|mp4)$/.test(f)) cpSync(join(ROOT, ".cache/games-square/out", f), join(OUT, "square", f));
for (const s of parts.imgs) cpSync(join(ROOT, "_site", s.split("?")[0]), join(OUT, "site", s.split("/").pop().split("?")[0]));
const css = (f) => readFileSync(join(ROOT, "_site/assets/css", f), "utf8");
cpSync(join(ROOT, "_site/assets/img/brand-mark-96-light.png"), join(OUT, "site/brand-mark-96-light.png"));
/* Only the letters the page has: Latin, in the site's own Inter. */
const faces = (css("fonts.css").match(/@font-face\s*\{[^}]*\}/g) || []).filter((f) => /Inter GT/.test(f) && /inter-latin-\d+-normal/.test(f)).map((f) => f.replace(/url\(["']?\/assets\/fonts\/site\/([\w.-]+)[^)]*\)/g, (_, n) => { cpSync(join(ROOT, "_site/assets/fonts/site", n), join(OUT, "site", n)); return `url(${n})`; }));
const clean = (t) => t.replace(/@import[^;]+;/g, "").replace(/url\((["']?)\/[^)]*\)/g, "none");
writeFileSync(join(OUT, "site/site.css"), faces.join("\n") + "\n" + ["global.css", "page-games.css"].map((f) => clean(css(f))).join("\n"));
cpSync(join(HERE, "trial.css"), join(OUT, "trial.css")); cpSync(join(HERE, "trial.js"), join(OUT, "trial.js"));
const pick = (k, name, ...o) => `<fieldset><legend>${name}</legend>${o.map(([v, t]) => `<button type="button" id="${k}-${v}" data-set="${k}" value="${v}" aria-pressed="false">${t}</button>`).join("")}</fieldset>`;
writeFileSync(join(OUT, "index.html"), `<!DOCTYPE html>
<html lang="en" ${parts.root}>
<head>
<meta charset="utf-8">
<title>Games in moving tiles</title>
<meta name="claude:search" content="A trial of the GuerillaType games page with a picture on each of sixteen tiles. Each tile plays a short silent loop of real play when pointed at, or when scrolled to the middle of a phone. Layouts can be compared: an even grid, one large tile over smaller ones, and two columns on a phone, in a light and a dark theme.">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="site/site.css">
<link rel="stylesheet" href="trial.css">
</head>
<body data-page="games">
<div class="trial">
${pick("layout", "Layout", ["a", "All one size"], ["b", "One large"], ["c", "Two columns"])}
${pick("theme", "Theme", ["light", "Light"], ["dark", "Dark"])}
${pick("motion", "Motion", ["on", "Motion on"], ["off", "Off"])}
<p>Point at a tile to play it. On a phone, scroll it to the middle; where two stand side by side, they take turns. Press any tile to open its game. The bests and places are examples.</p>
</div>
${parts.header}
<main class="site-main" id="main"><div class="games-page moving" data-layout="a">
${parts.title}
<div class="game-grid"></div>
</div></main>
${parts.bar}
<script type="application/json" id="tiles">${JSON.stringify(TILES)}</script>
<script src="trial.js"></script>
</body>
</html>
`);
console.log("page:", OUT);
