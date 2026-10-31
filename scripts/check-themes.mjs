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
   - ids are unique and kebab-case, since they become attribute values
     and localStorage entries;
   - the eleven ids that existed before M7a still exist, because they
     are saved in profiles;
   - every third-party row has a THIRD-PARTY-NOTICES.md row naming its
     source URL, because the site is proprietary and a palette may be
     adopted only with its licence recorded. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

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

const notices = fs.readFileSync(path.join(root, "THIRD-PARTY-NOTICES.md"), "utf8");
/* The copyright lines themselves ship with the site (MIT asks for the
   notice to accompany the work); see THIRD-PARTY-NOTICES.md. */
const shippedNotices = fs.readFileSync(path.join(root, "src/assets/vendor/licenses/colour-themes-LICENSES.txt"), "utf8");
const seen = new Set();
console.log(`themes: ${themes.length} rows`);
ok(themes.length >= 50, `at least 50 themes (have ${themes.length})`);
for (const t of themes) {
  const where = `theme ${t.id}`;
  ok(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(t.id), `${where}: kebab-case id`);
  ok(!seen.has(t.id), `${where}: duplicate id`);
  seen.add(t.id);
  ok(t.mode === "light" || t.mode === "dark", `${where}: mode is light or dark`);
  ok(typeof t.name === "string" && t.name.length > 0, `${where}: has a name`);
  const tok = expand(t);
  for (const k of TOKEN_NAMES) ok(/^#[0-9a-fA-F]{6}$/.test(tok[k] || ""), `${where}: token --${k} is a 6-digit hex (got ${tok[k]})`);
  const bg = tok["bg-0"];
  const isLight = lum(bg) > 0.4;
  ok((t.mode === "light") === isLight, `${where}: mode ${t.mode} matches paper luminance ${lum(bg).toFixed(2)}`);
  for (const [k, min] of TEXT) ok(ratio(tok[k], bg) >= min, `${where}: --${k} ${tok[k]} on ${bg} is ${ratio(tok[k], bg).toFixed(2)}, needs ${min}`);
  for (const [k, min] of UI) ok(ratio(tok[k], bg) >= min, `${where}: --${k} ${tok[k]} on ${bg} is ${ratio(tok[k], bg).toFixed(2)}, needs ${min}`);
  // The inset surfaces must stay readable too: typed text on bg-2 (code, kbd).
  ok(ratio(tok["fg-0"], tok["bg-2"]) >= 4.5, `${where}: --fg-0 on --bg-2 is ${ratio(tok["fg-0"], tok["bg-2"]).toFixed(2)}`);
  if (t.source) {
    ok(typeof t.licence === "string" && /MIT|Apache|BSD|ISC|CC0|Unlicense|X11/i.test(t.licence), `${where}: permissive licence (${t.licence})`);
    ok(notices.includes(t.source), `${where}: THIRD-PARTY-NOTICES.md has a row for ${t.source}`);
    ok(shippedNotices.includes("Source:  " + t.source), `${where}: colour-themes-LICENSES.txt carries the notice for ${t.source}`);
  }
}
for (const id of LEGACY_IDS) ok(seen.has(id), `legacy id ${id} still exists`);
const light = themes.filter((t) => t.mode === "light").length;
ok(light >= 12, `at least 12 light themes (have ${light})`);

// The pickers and the generator must agree with the data file.
const header = fs.readFileSync(path.join(root, "src/_includes/partials/nav/header.njk"), "utf8");
/* The sixty themes are chosen in Settings (decision 8 of 31 October); the
   header keeps only the light and dark switch, and no list of its own. */
ok(header.includes('id="header-theme"') && !header.includes("{% set themes = [") && !header.includes("theme-picker"), "the header has the light and dark switch and no theme list of its own");
const settings = fs.readFileSync(path.join(root, "src/settings.njk"), "utf8");
ok(settings.includes('<select id="pref-themePreset">') && settings.includes("{% for t in themes %}"), "settings preset select is generated from the data file");
const tokensCss = fs.readFileSync(path.join(root, "src/assets/css/partials/tokens.css"), "utf8");
ok(!/\[data-theme="(dracula|nord|solarized-dark)"\]/.test(tokensCss), "tokens.css carries no hand-written presets");

ok(/Apache License\s+Version 2\.0/.test(shippedNotices) && /Permission is hereby granted/.test(shippedNotices), "colour-themes-LICENSES.txt carries the MIT and Apache-2.0 texts");
ok(/^\/\*! .*\/assets\/vendor\/licenses\/colour-themes-LICENSES\.txt \*\/$/.test(themesData.notice || "")
  && fs.readFileSync(path.join(root, "eleventy.config.js"), "utf8").includes("themesData.notice"), "global.css opens with a pointer to the shipped notices");console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
