/* Writes art/icons/inventory.json: every icon, the places it stands for and
   the buttons and labels it is a sign on. Run from the repository root:
   node art/icons/inventory.mjs
   A "place" is a link to a destination (one per href); a "sign" is any other
   use. Both builds differ, so this reads the one with accounts. */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

process.env.GT_ACCOUNTS = "1";
process.env.GT_API_ORIGIN ||= "https://api.example.invalid";

const ROOT = process.cwd();
const ICON_DIR = "src/assets/img/icons";
const ICONS_JS = "src/assets/js/util/icons.js";
const OUT = "art/icons/inventory.json";
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const load = async (f) => import(pathToFileURL(path.join(ROOT, f)).href);
const data = async (n) => { const m = (await load(`src/_data/${n}.js`)).default; return typeof m === "function" ? m() : m; };
const walk = (d) => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`]))
  .sort();
const lineOf = (text, at) => text.slice(0, at).split("\n").length;

/* What each icon means on the site, written from reading its uses. */
const MEANINGS = {
  "a-arrow-down": "smaller text, not used",
  "a-arrow-up": "larger text, not used",
  "a-large-small": "accessibility and text size",
  "alarm-clock": "the Deadline boss",
  "arrow-big-up": "the Shift key",
  "arrow-big-up-dash": "Caps Lock",
  "arrow-down": "value went down",
  "arrow-down-to-line": "words falling to catch",
  "arrow-left-right": "exchange or switch over",
  "arrow-up": "up, or value rose",
  "atom": "the chemical elements",
  "award": "an honor earned",
  "badge-check": "verified or confirmed identity",
  "binary": "counting in binary",
  "blocks": "drills as building blocks",
  "bomb": "explosion, not used",
  "book": "a book or chapter",
  "book-open": "reading and reference",
  "book-open-check": "read to the end",
  "book-open-text": "open a text to read",
  "brain": "practice that adapts",
  "bug": "the Typo boss",
  "building-2": "a city of buildings",
  "calculator": "mental arithmetic",
  "car": "the typing race",
  "case-lower": "lowercase letters and spelling",
  "castle": "myths and legends",
  "chart-column": "your statistics",
  "check": "done or selected",
  "chef-hat": "recipes to type",
  "chevron-down": "opens or expands below",
  "chevron-left": "go back or previous",
  "chevron-right": "goes onward or next",
  "chevron-up": "move up",
  "chevrons-up": "rising powers or ranks",
  "circle-alert": "something went wrong",
  "circle-check": "it worked",
  "circle-help": "question or riddle",
  "circle-question-mark": "question mark, not used",
  "circle-user": "you and your account",
  "clipboard-list": "coaching findings",
  "clock": "time of day, recent",
  "cloud-lightning": "the punctuation storm",
  "coffee": "stocked for Stats only",
  "compass": "guidance and finding your way",
  "copy": "copy to the clipboard",
  "corner-down-left": "the Return key",
  "crosshair": "aim, accuracy, or rival",
  "crown": "a boss to beat",
  "delete": "the Backspace key",
  "diamond": "prime numbers",
  "door-open": "an open door, not used",
  "download": "save or export a file",
  "dumbbell": "training exercises",
  "ear": "listening to spoken text",
  "ellipsis": "more actions",
  "eraser": "clear marks or progress",
  "eye": "watching or shown",
  "eye-off": "hidden from view",
  "fast-forward": "skip the paragraph",
  "feather": "writing with a pen",
  "file-plus": "add your own text",
  "flag": "finish line or goal",
  "flame": "fire and streaks",
  "flask-conical": "chemistry symbols",
  "footprints": "first steps",
  "gamepad-2": "games",
  "gauge": "speed and measurement",
  "ghost": "a recorded ghost racer",
  "git-commit-vertical": "steps on a word ladder",
  "globe": "the wider world",
  "graduation-cap": "lessons and learning",
  "grid-3x3": "the number pad",
  "grip-vertical": "drag to reorder",
  "hand-coins": "handing over coins, not used",
  "hand-heart": "kind words or suggestions",
  "hash": "numbers and dates",
  "heart": "favorite, life, or gift",
  "hexagon": "counting in hexadecimal",
  "highlighter": "highlights and notes",
  "history": "a recording replayed",
  "hourglass": "long, timed endurance",
  "house": "a household or home",
  "image": "a picture",
  "inbox": "messages and letters received",
  "infinity": "endless, no finish",
  "info": "more about this",
  "key-round": "keys, passkeys, and ciphers",
  "keyboard": "typing and keyboards",
  "keyboard-off": "close the on-screen keyboard",
  "landmark": "famous places and lore",
  "layers": "many kinds together",
  "library": "shelves of books",
  "link": "a link or chain",
  "list-ordered": "an ordered list",
  "list-plus": "add to a collection",
  "lock": "not yet unlocked",
  "log-in": "sign in",
  "map-pin": "map of the site",
  "maximize": "fill the screen, Zen",
  "medal": "achievements and service awards",
  "menu": "a menu, not used",
  "message-square": "a message or saying",
  "message-square-quote": "people talking or feedback",
  "mic": "speech and speaking",
  "milestone": "a marker on the road",
  "minus": "less, or no",
  "moon": "night theme, not used",
  "move-horizontal": "move sideways, not used",
  "notebook-pen": "writing notes or letters",
  "orbit": "an orbit, not used",
  "package": "your items",
  "palette": "colors and appearance",
  "pause": "pause",
  "pi": "the digits of pi",
  "pin": "pinned for quick return",
  "play": "start or resume",
  "plus": "add or increase",
  "printer": "print the page",
  "puzzle": "word puzzles",
  "quote": "quotations",
  "radio": "live signals on air",
  "ratio": "the golden ratio",
  "refresh-cw": "synced across devices",
  "ribbon": "ribbon awards",
  "rocket": "launch and quick start",
  "rotate-ccw": "start again",
  "rotate-cw": "turn clockwise, not used",
  "rss": "follow the news feed",
  "scale": "terms and rules",
  "school": "classes at school",
  "scroll-text": "old texts on scrolls",
  "search": "search",
  "settings": "settings",
  "share-2": "share with others",
  "shell": "shells, spirals, and rhymes",
  "shield": "privacy and protection",
  "shuffle": "random pick or twist",
  "sigma": "totals and mathematical sums",
  "skip-back": "previous track, not used",
  "skip-forward": "next track or item",
  "sliders-horizontal": "options and filters",
  "snowflake": "frozen words",
  "sparkles": "something special or delightful",
  "sprout": "growth and small beginnings",
  "square": "stop",
  "square-radical": "the square root",
  "star": "favorite, rating, or star",
  "step-forward": "skip one sentence",
  "sticky-note": "a note is attached",
  "store": "the Shop",
  "sun": "today",
  "sun-moon": "stocked for Stats only",
  "sword": "duels and races",
  "swords": "head-to-head contests",
  "table": "show figures as table",
  "table-2": "show figures as table",
  "tag": "tags on a run",
  "target": "a goal to hit",
  "tent": "camps along the way",
  "text-cursor": "first and last lines",
  "text-cursor-input": "fill in the blank",
  "timer": "timed typing tests",
  "trash-2": "delete for good",
  "trending-down": "below your usual",
  "trending-up": "improving or above usual",
  "trophy": "ranked bests and prizes",
  "turtle": "slow and steady fables",
  "type": "letters and type",
  "undo-2": "restart the paragraph",
  "user-check": "your profile",
  "users": "people together",
  "video": "make a video",
  "volume-2": "sound on",
  "volume-x": "sound off",
  "wand-sparkles": "text modifiers",
  "wifi-off": "connection lost",
  "worm": "stocked for Stats only",
  "x": "close or remove",
  "zap": "quick bursts of speed",
};

const files = fs.readdirSync(path.join(ROOT, ICON_DIR)).filter((f) => f.endsWith(".svg")).map((f) => f.slice(0, -4)).sort();
const { icon: jsIcon } = await load(ICONS_JS);
const jsNames = [...read(ICONS_JS).split("const PATHS = {")[1].split("\n};")[0].matchAll(/^\s*"?([a-z0-9-]+)"?:\s*'/gm)].map((m) => m[1]);
const jsSet = new Set(jsNames);
if ([...jsSet].some((n) => jsIcon(n).includes('linejoin="round"></svg>'))) throw new Error("icons.js: a name has no drawing");

const places = new Map(); // name -> Map(href -> {label, href, source})
const signs = new Map(); // name -> Set(source)
const used = new Set();

/* Where a data file writes this href; the file alone when it is built. */
function sourceOf(file, href, name) {
  const lines = read(file).split("\n");
  const has = (l) => [`"${href}"`, `'${href}'`, `\`${href}\``].some((q) => l.includes(q));
  let i = lines.findIndex((l) => has(l) && l.includes(`"${name}"`));
  if (i < 0) i = lines.findIndex(has);
  return i < 0 ? file : `${file}:${i + 1}`;
}
function place(name, label, href, source) {
  used.add(name);
  if (!places.has(name)) places.set(name, new Map());
  if (!places.get(name).has(href)) places.get(name).set(href, { label, href, source });
}
function sign(name, source) {
  used.add(name);
  if (!signs.has(name)) signs.set(name, new Set());
  signs.get(name).add(source);
}

/* 1. The data modules, imported. The first label met for an href wins, so
   the navigation comes first. */
const settingsCopy = await data("settingsCopy");
function visit(o, file, seen = new Set()) {
  if (!o || typeof o !== "object" || seen.has(o)) return;
  seen.add(o);
  /* A section's icon is drawn on its tab, which opens the section's page. */
  const tab = typeof o.page?.href === "string";
  const href = tab ? o.page.href : o.href || o.url || o.list;
  if (typeof o.icon === "string" && typeof href === "string") {
    let label = o.panelLabel || o.label || o.name || o.title;
    if (!label && href.startsWith("/settings/")) label = o.id === "account" ? "Account settings" : settingsCopy.title(o.id);
    if (tab) label = `${label} tab`;
    place(o.icon, label || href, href, sourceOf(file, tab ? o.href : href, o.icon));
  }
  for (const v of Object.values(o)) visit(v, file, seen);
}
for (const n of ["navigation", "settingsGroups", "modeGroups", "games", "gameBoards", "everything"]) {
  visit(await data(n), `src/_data/${n}.js`);
}
const todaySet = await load("src/assets/js/today/set.js");
visit(todaySet.KINDS, "src/assets/js/today/set.js");

/* 2. Places written by hand in templates and scripts. A line that is read
   here is not counted again as a sign. */
const taken = new Set(); // "file:line name"
const HAND = [
  ["src/r.njk", "gauge", "/stats/", "Your own stats"],
  ["src/stats.njk", "share-2", "/you/progress-link/", "Share my progress"],
  ["src/games.njk", "users", "/games/together/", "Play together"],
  ["src/today.njk", "swords", "/d/", "Today's duel"],
  ["src/today.njk", "trophy", "/leaderboards/?board=daily", "Daily board"],
  ["src/_includes/partials/nav/menu-contents.njk", "log-in", "/you/account/", "Sign in to get ranked"],
];
for (const [file, name, href, label] of HAND) {
  const lines = read(file).split("\n");
  const at = lines.findIndex((l, i) => l.includes(`inlineSvg "${name}"`) && lines.slice(Math.max(0, i - 3), i + 1).join(" ").includes(`href="${href}"`));
  if (at < 0) throw new Error(`${file}: no link to ${href} with ${name}`);
  place(name, label, href, `${file}:${at + 1}`);
  taken.add(`${file}:${at + 1} ${name}`);
}
{
  const file = "src/assets/js/search.js";
  read(file).split("\n").forEach((l, i) => {
    for (const m of l.matchAll(/title: "([^"]+)"[^{}]*?url: (?:\([^)]*\) \|\| )?(?:[^,]*: )?"(\/[^"]*)", icon: "([a-z0-9-]+)"/g)) {
      place(m[3], m[1], m[2], `${file}:${i + 1}`);
      taken.add(`${file}:${i + 1} ${m[3]}`);
    }
  });
  const desk = "src/assets/js/desk-row.js";
  read(desk).split("\n").forEach((l, i) => {
    for (const m of l.matchAll(/\["(\/desk\/[^"]*)", "([a-z0-9-]+)", "([^"]+)"/g)) {
      place(m[2], `Desk: ${m[3]}`, m[1], `${desk}:${i + 1}`);
      taken.add(`${desk}:${i + 1} ${m[2]}`);
    }
  });
}

/* 3. Signs: every other use by name. */
const known = new Set([...files, ...jsSet]);
const missing = new Map();
function add(name, file, line, strict) {
  if (taken.has(`${file}:${line} ${name}`)) return;
  if (known.has(name)) sign(name, `${file}:${line}`);
  else if (strict) {
    if (!missing.has(name)) missing.set(name, new Set());
    missing.get(name).add(`${file}:${line}`);
  }
}
const quoted = (s) => [...s.matchAll(/["']([a-z0-9-]+)["']/g)].map((m) => m[1]);
function scan(file, patterns) {
  read(file).split("\n").forEach((l, i) => {
    for (const [re, strict, pick] of patterns) for (const m of l.matchAll(re)) for (const n of pick(m)) add(n, file, i + 1, strict);
  });
}
const one = (m) => [m[1]];
const many = (m) => quoted(m[1]);

const templates = walk("src").filter((f) => /\.(njk|md)$/.test(f) && !f.startsWith("src/assets/"));
for (const f of templates) {
  scan(f, [
    [/(?:inlineSvg|svgSymbol) +["']([a-z0-9-]+)["']/g, true, one],
    [/\b(?:icon|checkIcon|check)["']?\s*[:=]\s*["']([a-z0-9-]+)["']/g, false, one],
    /* Lists a template draws from by name. */
    [/(?:for n in|set CMP_ICON =)\s*[[{]([^\]}]*)[\]}]/g, false, many],
  ]);
}
const scripts = walk("src/assets/js").filter((f) => f.endsWith(".js") && f !== ICONS_JS && f !== "src/assets/js/today/set.js");
for (const f of scripts) {
  scan(f, [
    [/\b(?:icon|iconNode|statsIcon)\(("[a-z0-9-]+")\)/g, true, many],
    [/\b(?:icon|iconNode|statsIcon)\(([^()]*\?[^()]*(?:\([^()]*\))?[^()]*)\)/g, false, (m) => quoted(m[1].slice(m[1].indexOf("?")))],
    [/\b(?:icon|iconName)["']?\s*:\s*["']([a-z0-9-]+)["']/g, true, one],
    [/\bicon:\s*[^,{}]*\?\s*("[a-z0-9-]+"\s*:\s*"[a-z0-9-]+")/g, false, many],
    [/\bmenuRow\([^,]+,\s*["']([a-z0-9-]+)["']/g, true, one],
    [/data-icon="\$\{[^?}]*\?([^}]*)\}"/g, false, many],
    [/data-icon="([a-z0-9-]+)"/g, false, one],
    /* Names a script looks up in a small map, and their fallback. */
    [/const (?:GLYPH|TREND_ICON) = \{([^}]*)\}/g, false, many],
    [/statsIcon\([^()]*\|\| ("[a-z0-9-]+")\)/g, true, many],
  ]);
}
scan("eleventy.config.js", [[/inlineIcon\("([a-z0-9-]+)"\)/g, true, one]]);
for (const f of walk("src/assets/css").filter((f) => f.endsWith(".css"))) scan(f, [[/img\/icons\/([a-z0-9-]+)\.svg/g, true, one]]);

/* Uses no pattern above can name: each is [icon, file, text on the line]. */
const BY_HAND = [
  /* BY_HAND */
];
for (const [name, file, text] of BY_HAND) {
  const lines = read(file).split("\n");
  let n = 0;
  lines.forEach((l, i) => { if (l.includes(text)) { add(name, file, i + 1, true); n++; } });
  if (!n) throw new Error(`${file}: "${text}" is gone`);
}

/* Drawings pasted into a script in place of a name, matched path for path. */
const shape = (s) => s.replace(/<!--[\s\S]*?-->|<\/?svg[^>]*>/g, "").replace(/\s*\/>/g, "/>").replace(/>\s+</g, "><").trim();
const byShape = new Map(files.map((n) => [shape(read(`${ICON_DIR}/${n}.svg`)), n]));
const pasted = [];
for (const [file, re] of [
  ["src/assets/js/util/results-card-view.js", /^\s*\w+: icon\(`(.*)`\),?/],
  ["src/assets/js/util/dom.js", /^\s*(?:done|bad): '(.*)',?/],
]) {
  read(file).split("\n").forEach((l, i) => {
    const m = l.match(re);
    if (!m) return;
    const n = byShape.get(shape(m[1]));
    if (n) sign(n, `${file}:${i + 1}`);
    else pasted.push(`${file}:${i + 1}`);
  });
}

/* 4. Write. */
const bytes = (f) => fs.statSync(path.join(ROOT, f)).size;
const bySource = (a, b) => a.localeCompare(b, "en", { numeric: true });
const icons = [...new Set([...files, ...jsSet, ...used, ...missing.keys()])].sort().map((name) => {
  const list = [...(places.get(name)?.values() || [])].sort((a, b) => bySource(a.href, b.href));
  if (!MEANINGS[name]) throw new Error(`write a meaning for ${name} in art/icons/inventory.mjs`);
  return {
    name,
    hasFile: files.includes(name),
    inJs: jsSet.has(name),
    bytes: files.includes(name) ? bytes(`${ICON_DIR}/${name}.svg`) : 0,
    places: list,
    signs: [...(signs.get(name) || [])].sort(bySource),
    meaning: MEANINGS[name],
    shared: list.length > 1,
  };
});
const hrefs = new Map();
for (const i of icons) for (const p of i.places) hrefs.set(p.href, [...(hrefs.get(p.href) || []), i.name]);
const sharedList = icons.filter((i) => i.shared).sort((a, b) => b.places.length - a.places.length || a.name.localeCompare(b.name))
  .map((i) => ({ name: i.name, places: i.places.length, labels: i.places.map((p) => p.label) }));
const unused = icons.filter((i) => !i.places.length && !i.signs.length).map((i) => i.name);
const summary = {
  files: files.length,
  jsCopies: jsSet.size,
  fileBytes: icons.reduce((s, i) => s + i.bytes, 0),
  iconsJsBytes: bytes(ICONS_JS),
  distinctPlaces: hrefs.size,
  iconsServingOnePlace: icons.filter((i) => i.places.length === 1).length,
  sharedIcons: sharedList.length,
  unusedIcons: unused.length,
  unused,
  /* The Stats page carries a stock of drawings for its scripts; these
     are used nowhere else that can be read from the code. */
  onlyInStatsStock: icons.filter((i) => !i.places.length && i.signs.length === 1 && i.signs[0].startsWith("src/stats.njk:")
    && read("src/stats.njk").split("\n")[Number(i.signs[0].split(":")[1]) - 1].includes("for n in")).map((i) => i.name),
  noFile: icons.filter((i) => !i.hasFile).map((i) => i.name),
  placesWithMoreThanOneIcon: [...hrefs].filter(([, n]) => n.length > 1).map(([href, names]) => ({ href, icons: names })),
  pastedDrawingsWithNoFile: pasted,
  sharedList,
};
fs.writeFileSync(path.join(ROOT, OUT), JSON.stringify({ summary, icons }, null, 1) + "\n");
console.log(JSON.stringify({ ...summary, sharedList: undefined }));
