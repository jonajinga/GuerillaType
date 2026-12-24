/* check-themes: every theme in src/_data/themes.js is complete,
   readable and accounted for.

   Runs without a build or a browser: it imports the data file, expands
   every row the way the CSS generator does, and checks the expanded
   tokens with its own contrast arithmetic (a copy, not an import, so a
   bug in the generator's repair step cannot vouch for itself).

   What it insists on, and why:
   - every theme defines every token in TOKEN_NAMES, as a 6-digit hex,
     because a half-defined theme inherits the light defaults for the
     missing tokens and looks broken in exactly one place;
   - the typing surface stays readable: typed text (fg-0) and untyped
     text (fg-2) reach 4.5:1 on the paper (bg-0), and the wrong-key
     colour (bad), the caret (accent), good, warn, focus and the rule
     reach 3:1. These are the ratios the original eleven themes met;
   - the focus ring reaches 3:1 on every ground it is drawn on, not only
     the paper: the panels, and the header's row and the phone bar's plate, which are tints of the ink. The tints are
     read out of navigation.css, so a new one is measured too;
   - a ring drawn in the accent stands on a ground named here (ACCENT_RINGS),
     and the accent reaches 3:1 on it in every theme. A rule that is not
     named fails: draw its ring in --focus, or name the ground it is on;
   - ids are unique and kebab-case, since they become attribute values
     and localStorage entries;
   - the eleven ids that existed before M7a still exist, because they
     are saved in profiles;
   - every third-party row has a THIRD-PARTY-NOTICES.md row naming its
     source URL, because a palette keeps its own licence beside the
     site's CC0 code and may be adopted only with that licence recorded;
   - the site's own rows (no source) are readable in every part of the
     page, not only on the paper: typed, secondary and untyped text reach
     4.5:1 on the panel (bg-1) and the inset (bg-2) too, and the cursor
     and the wrong-key color 3:1 on the panel. The upstream palettes
     promise only the paper, so they are held to the paper;
   - names are unique, since the grid in Settings shows them side by
     side, and there are about 190 themes, a fair share of each kind
     (plans/options.md, section 5);
   - global.css holds only Light and Dark, and every other theme is a
     small file of its own that the pre-paint script loads as a
     render-blocking stylesheet, so 188 palettes no longer weigh on
     every page (check-theme-grid measures the built global.css and
     watches the first frame). */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { pageSource } from "./lib/page-source.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const themesData = (await import(path.resolve(root, "src/_data/themes.js").replace(/\\/g, "/").replace(/^([A-Za-z]):/, "file:///$1:"))).default;
const { rows: themes, expand, TOKEN_NAMES } = themesData;

let pass = 0, fail = 0;
const ok = (cond, msg) => { if (cond) pass++; else { fail++; console.log("  FAIL " + msg); } };

function lum(hex) {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); };
  return 0.2126 * ch((n >> 16) & 255) + 0.7152 * ch((n >> 8) & 255) + 0.0722 * ch(n & 255);
}
function ratio(a, b) { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }

const LEGACY_IDS = ["light", "dark", "solarized-dark", "solarized-light", "dracula", "nord", "gruvbox-dark", "one-dark", "tokyo-night", "catppuccin", "rose-pine", "github-dark", "github-light"];
const TEXT = [["fg-0", 4.5], ["fg-2", 4.5], ["fg-1", 4.5]];
const UI = [["bad", 3], ["accent", 3], ["good", 3], ["warn", 3], ["focus", 3], ["rule", 3], ["secondary", 3]];

/* The ink in each tinted ground, as the stylesheet has it: --tint, and
   --key-plate in light and in dark. */
const navCss = fs.readFileSync(path.join(root, "src/assets/css/partials/navigation.css"), "utf8");
const inkIn = (part) => [...((navCss.match(part) || [""])[0]).matchAll(/var\(--fg-0\) (\d+)%/g)].map((m) => Number(m[1]) / 100);
const TINTS = [["the header's row", inkIn(/--tint:[^;}]*/)], ["the phone bar's plate", inkIn(/--key-plate:color-mix[^;}]*/)]];
function over(bg, fg, k) { const at = (h, s) => (parseInt(h.slice(1), 16) >> s) & 255; return "#" + [16, 8, 0].map((s) => Math.round(at(bg, s) + (at(fg, s) - at(bg, s)) * k).toString(16).padStart(2, "0")).join(""); }

/* The rings drawn in --accent, and the ground each is drawn on. */
const ACCENT_RINGS = {
  ".live-kb__knob": "bg-0", ".live-kb__svg[data-shaping]": "bg-0", ".chart-table__scroll": "bg-0", ".wb-try": "bg-0", ".wb-depth__glass": "bg-0", ".results-pointer": "bg-0",
  ".tt-flags__btn": "bg-0", ".missed-d3__scroll": "bg-0", ".game-stats__scroll": "bg-0", ".item-cover__open": "bg-0", ".pv__close": "bg-0", ".myth-pic__open": "bg-0",
  /* The chosen picture in Settings: the ring stands off the picture, on the page. */
  '.bg-grid__pictures .bg-card__pick[aria-pressed="true"] .bg-card__frame': "bg-0",
};
{
  const dir = path.join(root, "src/assets/css/partials"), found = [];
  for (const f of fs.readdirSync(dir, { recursive: true })) if (String(f).endsWith(".css")) for (const m of fs.readFileSync(path.join(dir, String(f)), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]+)\{[^{}]*outline(?:-color)?:[^;{}]*var\(--accent\)/g)) for (const s of m[1].split(",")) found.push(s.trim().replace(/:focus-(visible|within)$/, ""));
  ok(found.length > 0, "the stylesheets' accent rings were read");
  for (const s of found) ok(s in ACCENT_RINGS, `${s} draws its ring in --accent on a ground check-themes does not know`);
  for (const s of Object.keys(ACCENT_RINGS)) ok(found.includes(s), `${s} is named in ACCENT_RINGS and no longer draws its ring in --accent`);
}

const notices = fs.readFileSync(path.join(root, "THIRD-PARTY-NOTICES.md"), "utf8");
/* The copyright lines themselves ship with the site (MIT asks for the
   notice to accompany the work); see THIRD-PARTY-NOTICES.md. */
const shippedNotices = fs.readFileSync(path.join(root, "src/assets/vendor/licenses/colour-themes-LICENSES.txt"), "utf8");
const seen = new Set();
console.log(`themes: ${themes.length} rows`);
ok(themes.length >= 180, `at least 180 themes (have ${themes.length})`);
for (const [what, ks] of TINTS) ok(ks.length === 1, `navigation.css says how much ink is in ${what} (found ${ks.length})`);
const names = new Set();
for (const t of themes) {
  const where = `theme ${t.id}`;
  ok(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(t.id), `${where}: kebab-case id`);
  ok(!seen.has(t.id), `${where}: duplicate id`);
  seen.add(t.id);
  ok(t.mode === "light" || t.mode === "dark", `${where}: mode is light or dark`);
  ok(typeof t.name === "string" && t.name.length > 0, `${where}: has a name`);
  ok(!names.has(String(t.name).toLowerCase()), `${where}: the name ${t.name} is used once`);
  names.add(String(t.name).toLowerCase());
  const tok = expand(t);
  for (const k of TOKEN_NAMES) ok(/^#[0-9a-fA-F]{6}$/.test(tok[k] || ""), `${where}: token --${k} is a 6-digit hex (got ${tok[k]})`);
  const bg = tok["bg-0"];
  const isLight = lum(bg) > 0.4;
  ok((t.mode === "light") === isLight, `${where}: mode ${t.mode} matches paper luminance ${lum(bg).toFixed(2)}`);
  for (const [k, min] of TEXT) ok(ratio(tok[k], bg) >= min, `${where}: --${k} ${tok[k]} on ${bg} is ${ratio(tok[k], bg).toFixed(2)}, needs ${min}`);
  for (const [k, min] of UI) ok(ratio(tok[k], bg) >= min, `${where}: --${k} ${tok[k]} on ${bg} is ${ratio(tok[k], bg).toFixed(2)}, needs ${min}`);
  // The inset surfaces must stay readable too: typed text on bg-2 (code, kbd).
  ok(ratio(tok["fg-0"], tok["bg-2"]) >= 4.5, `${where}: --fg-0 on --bg-2 is ${ratio(tok["fg-0"], tok["bg-2"]).toFixed(2)}`);
  for (const surface of ["bg-1", "bg-2", "bg-3"]) ok(ratio(tok.focus, tok[surface]) >= 3, `${where}: --focus on --${surface} is ${ratio(tok.focus, tok[surface]).toFixed(2)}, needs 3`);
  for (const [what, ks] of TINTS) for (const k of ks) { const r = ratio(tok.focus, over(bg, tok["fg-0"], k)); ok(r >= 3, `${where}: --focus on ${what} is ${r.toFixed(2)}, needs 3`); }
  for (const g of new Set(Object.values(ACCENT_RINGS))) ok(ratio(tok.accent, tok[g]) >= 3, `${where}: --accent, as a ring, on --${g} is ${ratio(tok.accent, tok[g]).toFixed(2)}, needs 3`);
  if (!t.source) {
    for (const surface of ["bg-1", "bg-2"]) {
      for (const [k, min] of TEXT) ok(ratio(tok[k], tok[surface]) >= min, `${where}: --${k} on --${surface} is ${ratio(tok[k], tok[surface]).toFixed(2)}, needs ${min}`);
    }
    for (const k of ["accent", "bad"]) ok(ratio(tok[k], tok["bg-1"]) >= 3, `${where}: --${k} on --bg-1 is ${ratio(tok[k], tok["bg-1"]).toFixed(2)}, needs 3`);
  }
  if (t.source) {
    ok(typeof t.licence === "string" && /MIT|Apache|BSD|ISC|CC0|Unlicense|X11/i.test(t.licence), `${where}: permissive licence (${t.licence})`);
    ok(notices.includes(t.source), `${where}: THIRD-PARTY-NOTICES.md has a row for ${t.source}`);
    ok(shippedNotices.includes("Source:  " + t.source), `${where}: colour-themes-LICENSES.txt carries the notice for ${t.source}`);
  }
}
for (const id of LEGACY_IDS) ok(seen.has(id), `legacy id ${id} still exists`);
const light = themes.filter((t) => t.mode === "light").length;
const dark = themes.length - light;
ok(light >= 60 && dark >= 60, `at least 60 light and 60 dark themes (have ${light} and ${dark})`);

// The generated CSS. global.css holds Light and Dark only, in their
// kinds' shared blocks; every other theme is a file of its own, loaded
// only while it is in use (themes.js, DEFAULT_THEMES), with its tokens,
// its color-scheme, the header toggle's icons, and, for a third-party
// palette, the pointer to its notice on the first line.
{
  const css = themesData.themesCss();
  const files = themesData.themeFiles();
  const defaults = themesData.DEFAULT_THEMES || [];
  ok(JSON.stringify(defaults) === JSON.stringify(["light", "dark"]), "Light and Dark are the defaults kept in global.css", JSON.stringify(defaults));
  const strays = themes.filter((t) => !defaults.includes(t.id) && css.includes(`"${t.id}"`)).map((t) => t.id);
  ok(strays.length === 0, "global.css carries no theme but the defaults", strays.slice(0, 5).join(", "));
  for (const id of defaults) {
    const t = themes.find((x) => x.id === id);
    ok(css.includes(`[data-theme="${id}"]{--bg-0:`) && new RegExp(`\\[data-theme="${id}"\\][^{]*\\{color-scheme:${t.mode};`).test(css), `global.css has ${id}'s tokens and color-scheme`);
  }
  const want = themes.filter((t) => !defaults.includes(t.id));
  ok(Object.keys(files).length === want.length, "every other theme has a file of its own", `${Object.keys(files).length} files, ${want.length} themes`);
  const bad = [];
  for (const t of want) {
    const f = files[t.id] || "";
    const sel = `:root[data-theme="${t.id}"]`;
    const sun = t.mode === "dark" ? "block" : "none";
    const good = f.includes(`${sel}{color-scheme:${t.mode};--bg-0:${expand(t)["bg-0"]};`)
      && f.includes(`${sel} .theme-toggle__sun{display:${sun}}`)
      && !/--shadow-[12]:/.test(f)
      && f.startsWith(themesData.notice) === !!t.source;
    if (!good) bad.push(t.id);
  }
  ok(bad.length === 0, "each file holds its theme's tokens and icons under :root[data-theme], no --shadow-1/2, and a third-party palette's opens with its notice", bad.slice(0, 5).join(", "));
  const biggest = Math.max(...Object.values(files).map((f) => f.length));
  ok(biggest < 1400, "each theme's file is small", `largest ${biggest} bytes`);
}

// The pickers and the generator must agree with the data file.
const header = fs.readFileSync(path.join(root, "src/_includes/partials/nav/header.njk"), "utf8");
const pictureMenu = fs.readFileSync(path.join(root, "src/_includes/partials/nav/picture-menu.njk"), "utf8");
/* The themes are chosen in Settings (decision 8 of 31 October); since
   release 200 the light and dark choice is Theme in the Settings window
   of your picture's menu (Light, Dark, System), and neither it nor the
   header has a list of themes. */
ok(['data-pm-theme="light"', 'data-pm-theme="dark"', 'data-pm-theme="system"'].every((x) => pictureMenu.includes(x)) && !header.includes("{% set themes = [") && !header.includes("theme-picker") && !pictureMenu.includes("{% set themes = [") && !pictureMenu.includes("theme-picker"), "your picture's menu has Theme as Light, Dark and System, and neither it nor the header has a theme list of its own");
const settings = pageSource("src/settings.njk");
/* Since 16 November 2026 the page carries one row of data a theme and
   settings-themes.js draws the cards from it (Settings loaded slowly);
   theme-grid checks the drawn swatches in a browser. */
ok(settings.includes('id="theme-grid"') && settings.includes('id="theme-grid-data"') && settings.includes("{% for t in themes %}") && settings.includes("t.tokens['bg-0']") && !settings.includes('data-theme="{{ t.id }}"') && !settings.includes('id="pref-themePreset"'),
  "the theme grid in Settings is generated from the data file, a row of colors per theme, in place of the old select");
const base = fs.readFileSync(path.join(root, "src/_includes/layouts/base.njk"), "utf8");
const prePaint = base.indexOf("document.write('<link rel=\"stylesheet\" href=\"/assets/css/themes/'");
ok(prePaint > 0 && prePaint < base.indexOf('href="/assets/css/global.css'), "the pre-paint script writes the theme's file as a parser-inserted stylesheet, ahead of global.css");
const themeJson = fs.readFileSync(path.join(root, "src/themes-data.njk"), "utf8");
ok(themeJson.includes("permalink: /data/themes.json") && themeJson.includes("{% for t in themes %}"), "the list the random theme picks from is generated from the data file");
const tokensCss = fs.readFileSync(path.join(root, "src/assets/css/partials/tokens.css"), "utf8");
ok(!/\[data-theme="(dracula|nord|solarized-dark)"\]/.test(tokensCss), "tokens.css carries no hand-written presets");

ok(/Apache License\s+Version 2\.0/.test(shippedNotices) && /Permission is hereby granted/.test(shippedNotices), "colour-themes-LICENSES.txt carries the MIT and Apache-2.0 texts");
ok(/^\/\*! .*\/assets\/vendor\/licenses\/colour-themes-LICENSES\.txt \*\/$/.test(themesData.notice || "")
  && fs.readFileSync(path.join(root, "eleventy.config.js"), "utf8").includes("themesData.themeFiles()"), "the theme files are written at build, a third-party palette's with a pointer to the shipped notices");
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
