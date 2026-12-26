/* The words of the interface as a translator would meet them: each
   different string once (scripts/check-words.mjs holds a ceiling on it;
   the owner, December 23, 2026: "the less text we have for the ui/UX the
   better", since the site will be translated).

   Two sources, both of the tree and its build with accounts:
   - the built pages: the text of every element that has words of its own,
     with its inline parts, and the names a screen reader is given. Of a
     kind of page with many addresses, one or two are read (SAMPLES);
   - the scripts: every string and template that reads as words. Markup in
     a template is read as markup.
   A number, or a value put into a line, is a place, {}.

   A curly quotation mark and a straight one are one mark.

   Left out: the guide's own words where a window opens with them; the
   explanations in util/settings-copy.js, which no page
   prints (search reads them); literature, lessons, word lists, the guide, What's new, the
   desk, credits, and lists of more than forty rows or thirty choices,
   which are catalogs. In a script it must judge what is a sentence and
   what is code, so the count is close, not exact; the same rule measures
   every release, and the change is what counts. */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { parseDocument, DomUtils } from "htmlparser2";
import * as acorn from "acorn";
import * as walkJs from "acorn-walk";
import { CONTENT } from "./calm/pages.mjs";

const AREA = [["Practice", /^\/($|practice\/$|endurance|long-run|dictation|dispatcher|modes|endless|texts|today|challenges)/], ["Lessons and learning", /^\/(lessons|drills|courses|picture-stories|keyboard\/your-hands|recipes|myths|facts|riddles|self-talk|wikipedia|dialogue|correspondence)/], ["Games", /^\/(games|practice\/)/], ["Library", /^\/(library|stories|speeches|plays|quotes|poetry|poem|idioms|parables|songs|rhymes|tongue-twisters|proverbs|authors|first-lines|last-lines|shelves|wordlists|read|collections|site-book)/], ["Stats and progress", /^\/(stats|ranks|coach|highlights|p\/|totals)/], ["Compete", /^\/(race|leaderboards|ranked|rating|most-improved|weekly-hour|leagues|d\/)/], ["People and groups", /^\/(u\/|f\/|teams|camps|camp-|bracket|relay|together|join|classes|families|who|you\/(friends|books|rival|inbox|messages|page|progress-link))/], ["Shop, room, and trades", /^\/(you\/(shop|items|wishlist|room|trades|exchange|picture|pay|service)|keyboard)/], ["Account and settings", /^\/(settings|you\/)/], ["Menus and search", /^\/(menu|search|sitemap)/], ["Guide", /^\/guide/], ["About the site", /./]];
const LONG = "Long pages", MANY = "In more than one area";
/* A kind of page with an address for each text: these stand for it. */
const SAMPLES = ["library/pinocchio", "library/persuasion", "idioms/id-acid-test", "stories/a-case-of-identity", "speeches/gettysburg-address", "wordlists/en-1k", "wordlists/birds-of-prey", "parables/p-aesop-ant", "poetry/p-blake-tyger", "plays/hamlet-act-3-scene-1", "drills/es", "drills/en", "shelves/mysteries", "library/encyclopedia/a"];
const KINDS = /^(library(?!\/dictionary\/|\/encyclopedia\/$)|idioms|stories|speeches|wordlists|parables|poetry(?!\/poets|\/shelves)|plays|drills|shelves|quotes)\/[^/]+\//;
const NO_PAGE = /^(guide|changelog|desk|compare\/[^/]+)\//;

export function countWords(root) {
  const SITE = join(root, "_site"), JS = join(root, "src", "assets", "js");
  const strings = new Map();
  const clean = (t) => t.replace(/[\u00ad\u200b]/g, "").replace(/[‘’]/g, "'").replace(/[“”]/g, "\"").replace(/\s+/g, " ").trim();
  const words = (t) => (t.replace(/\{\}/g, " ").match(/\p{L}[\p{L}\p{N}'’-]*/gu) || []).length;
  function add(t, area, where, kind) { t = clean(t).replace(/\d[\d,.]*/g, "{}"); if (!words(t) || /^[{}\s\p{P}]*$/u.test(t) || /^en( [a-z]{2,3}){3,}$/.test(t)) return; /* a list of languages by their codes is not words */ const s = strings.get(t) || { t, w: words(t), areas: new Set(), at: new Set(), kinds: new Set() }; s.areas.add(area); if (s.at.size < 6) s.at.add(where); s.kinds.add(kind); strings.set(t, s); }
  const INLINE = new Set("a b i em strong span kbd small abbr cite q code sub sup u time mark bdi br data".split(" ")), SKIP = new Set("script style svg noscript template pre textarea".split(" "));
  const ATTR = ["aria-label", "title", "placeholder", "alt", "data-tip", "aria-description", "aria-roledescription"];
  /* What is content, not interface, by the names calm knows it by. */
  const CONTENT_SEL = (CONTENT || []).filter((x) => typeof x === "string" && !/:has|:not\(.*,/.test(x));
  function read(doc, area, where, isContent) {
    const own = (n) => n.children && n.children.some((c) => c.type === "text" && /\p{L}/u.test(c.data));
    const long = (n) => (n.name === "select" && DomUtils.getElementsByTagName("option", n).length > 30) || (/^(ul|ol|tbody|fieldset|datalist)$/.test(n.name || "") && n.children.filter((c) => c.name).length > 40);
    const guides = (n) => n.attribs && ("data-guide-opening" in n.attribs || /-info-/.test((n.name === "dialog" && n.attribs.id) || ""));
    const skip = (n) => SKIP.has(n.name) || guides(n) || long(n) || (isContent && isContent.has(n));
    const textOf = (n) => (n.type === "text" ? n.data : n.children && !skip(n) ? n.children.map(textOf).join("") : "");
    (function go(n) {
      if (n.type === "text") return;
      if (n.attribs) { if (skip(n)) return; for (const a of ATTR) if (n.attribs[a]) add(n.attribs[a], area, where, "name"); }
      if (n.name && own(n) && n.children.every((c) => c.type === "text" || c.type === "comment" || INLINE.has(c.name) || SKIP.has(c.name))) { add(textOf(n), area, where, "text"); n.children.forEach((c) => c.attribs && !skip(c) && ATTR.forEach((a) => c.attribs[a] && add(c.attribs[a], area, where, "name"))); return; }
      if (n.name && own(n)) for (const c of n.children) if (c.type === "text") add(c.data, area, where, "text");
      (n.children || []).forEach(go);
    })(doc);
  }
  const fits = (e, s) => { const m = /^([a-z]*)(?:#([\w-]+)|\.([\w-]+)|\[([\w-]+)\])/.exec(s.trim().split(/[ :]/)[0]); if (!m) return false; const a = e.attribs || {}; return (!m[1] || e.name === m[1]) && (!m[2] || a.id === m[2]) && (!m[3] || (a.class || "").split(/\s+/).includes(m[3])) && (!m[4] || m[4] in a); };
  let pages = 0;
  (function walk(d) {
    for (const f of readdirSync(d)) {
      const p = join(d, f);
      if (statSync(p).isDirectory()) { if (!/^(assets|data|r2|md)$/.test(relative(SITE, p))) walk(p); continue; }
      if (!f.endsWith(".html")) continue;
      const at = relative(SITE, p).replace(/index\.html$/, "");
      if (NO_PAGE.test(at) || (KINDS.test(at) && !SAMPLES.includes(at.replace(/\/$/, "")))) continue;
      const doc = parseDocument(readFileSync(p, "utf8")), content = new Set();
      for (const s of CONTENT_SEL) for (const n of DomUtils.findAll((e) => fits(e, s), doc.children)) content.add(n);
      const url = "/" + at, area = /^\/(privacy|terms|license|roadmap|about|why-contribute|compare|reviews)/.test(url) ? LONG : AREA.find(([, r]) => r.test(url))[0];
      read(DomUtils.findOne((n) => n.name === "body", doc.children) || doc, area, url, content);
      const title = DomUtils.findOne((n) => n.name === "title", doc.children);
      if (title) add(DomUtils.textContent(title), area, url, "title");
      pages++;
    }
  })(SITE);
  /* The scripts. */
  /* Left out: libraries, texts to type, credits, code that draws, and the owner's desk. */
  const NOT = /^(vendor|lib|sounds)\/|engine\/(ranked-|space-backgrounds|backgrounds\.|quote-authors|layout-judge|typing-fonts|countries|teasing)|fireworks-(lines|far|more|beyond|wider)|games\/two\/words|crew-typed|constellations-lines|worlds-lines|games\/worlds\/|games\/off-the-earth\/|constellations-index|light-stories|light-day|games\/figures\/|constellation-stars|util\/icons\.|dispatcher\/calls|puzzles\/|debug-overlay|dictionary-review|eb1911|desk|(^|\/)(bg-(hosted|stations)|wordfilter|dict|corpus|harfbuzz|minisearch)|-data\.js$|^worker/;
  /* Names and descriptions of things: content that people know by name. */
  const CATALOG = /engine\/(achievement|challenge-|catalog|pet-catalog|keyboard-catalog|depot-|cosmetic|quarters-|gear|theme|bg-|sounds?|ribbon|layout-registry|missions)|keyboards\/(build|art|parts|fn-)|shop-art|quarters\/|engine\/.*catalog/;
  const fileArea = (f) => CATALOG.test(f) ? "Catalogs (achievements, challenges, items, sounds, themes)" : /^games\/|game/.test(f) ? "Games" : /^stats\/|stats|coach|rank/.test(f) ? "Stats and progress" : /social|camp|group|class|famil|friend|inbox|bracket|relay|team|live|messages|profile/.test(f) ? "People and groups" : /^lb\/|race|leader|duel|improved|league|rating/.test(f) ? "Compete" : /depot|quarters|trade|shop|keyboard|exchange|cosmetic|gift|picture/.test(f) ? "Shop, room, and trades" : /settings|account|auth|sync|passkey/.test(f) ? "Account and settings" : /read|book|librar|quote|poem|corpus|author|word-?list|collection/.test(f) ? "Library" : /lesson|drill|course|quiz|dictat|dispatch|training/.test(f) ? "Lessons and learning" : /practice|custom|text|engine\/|results|test/.test(f) ? "Practice" : "Shared by many pages";
  const files = [];
  (function w(d) { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) w(p); else if (f.endsWith(".js")) files.push(p); } })(JS);
  /* Whether a string in a script reads as words, not as code: a drawing's
     path, a list of tags, and a list of words to pass over do not. */
  const looks = (t) => { const s = t.replace(/\{\}/g, "x").trim(); if (/^[Mm][ .\d{-]/.test(t) || /\w\|\w+\|/.test(t) || (/^[a-z' ]+$/.test(t) && t.split(" ").length > 14)) return false; if (/\w__\w|\w--\w|^[\w-]+\.[\w.-]+$|^[a-z]+:$/.test(s)) return false; if (!/\p{L}{2}/u.test(s)) return false; if (/^[\w$-]+$/.test(s)) return /^[A-Z][a-z]{2,}$/.test(s); if (/^[a-z-]+(\s[a-z][\w-]*)*$/.test(s) && !/\s(a|the|of|to|in|is|for|and|your|you|this|it|on|no|not|was|are|with|by|from|at)\s/.test(` ${s} `)) return false; if (/[{};=<>]|^[.#[]|^\/|https?:|^\w+:\w|^M[\d ]|^[a-z]+\/|\$\{|var\(|^\(|::|=>|\|\||&&|\b(px|rgba?|translate|calc|SELECT|function)\b/.test(s)) return false; return /[a-z]/.test(s); };
  /* What a script hands to the page's styles or to a canvas, a transform,
     a gradient, a font, or a row of lengths, and the text of a pattern. */
  const drawing = (t) => { const s = t.trim(); return /^(translate|rotate|scale|blur|radial-gradient|linear-gradient)[\w{}]*\(/.test(s) || /^(\{\} )?\{\}px [^.]*(sans-serif|monospace|Book)$/.test(s) || /^-?[-\s{}.,%]*(px[-\s{}.,%]*)+$/.test(s) || /\[\\s\\S\]/.test(s); };
  let broken = 0;
  for (const p of files) {
    const f = relative(JS, p); if (NOT.test(f) || statSync(p).size > 900000) continue;
    let ast; try { ast = acorn.parse(readFileSync(p, "utf8"), { ecmaVersion: "latest", sourceType: "module", allowHashBang: true }); } catch { broken++; continue; }
    const area = fileArea(f), seen = new Set();
    const skipArg = (c) => { const n = c && (c.property ? c.property.name : c.name); return /^(querySelector(All)?|closest|matches|getElementById|addEventListener|removeEventListener|dispatchEvent|getItem|setItem|removeItem|createElement(NS)?|import|require|test|startsWith|endsWith|includes|indexOf|split|error|warn|log|append?Child|toggle|contains|getAttribute|hasAttribute|removeAttribute|has|get|\$\$?|fetch|apiFetch|chk|getPropertyValue|setProperty|match|replace|search|Error|TypeError|RangeError|toLocaleString|toLocaleDateString|toLocaleTimeString|DateTimeFormat|NumberFormat|matchMedia|animate|postMessage)$/.test(n || ""); };
    walkJs.fullAncestor(ast, (node, _s, anc) => {
      const tpl = node.type === "TemplateLiteral", lit = node.type === "Literal" && typeof node.value === "string"; if (!tpl && !lit) return;
      const par = anc[anc.length - 2]; if (!par) return;
      if (f === "util/settings-copy.js" && anc.some((a) => a.type === "Property" && /^(hint|sub|choicesFrom)/.test(a.key.name || ""))) return;
      if (/^(Import|Export(Named|All))/.test(par.type) || (par.type === "Property" && par.key === node && !par.computed) || par.type === "TaggedTemplateExpression") return;
      if ((par.type === "CallExpression" || par.type === "NewExpression") && skipArg(par.callee)) return;
      if (par.type === "CallExpression" && par.callee.property && par.callee.property.name === "setAttribute" && !(par.arguments[1] === node && /^(aria-label|title|placeholder|alt|data-tip|aria-description)$/.test(par.arguments[0].value))) return;
      if (par.type === "BinaryExpression" && /^[=!]==?$/.test(par.operator)) return; if (par.type === "SwitchCase" || (par.type === "MemberExpression" && par.computed)) return;
      if (par.type === "AssignmentExpression" && par.left.property && /^(className|id|type|href|rel|src|name|cssText|key|fill|stroke|value|role|method|mode)$/.test(par.left.property.name || "")) return;
      let t = tpl ? node.quasis.map((x) => x.value.cooked || "").join("{}") : node.value;
      if (/<\/?[a-z][^>]*>/i.test(t)) { read(parseDocument(t.replace(/=\{\}/g, '="{}"')), area, f, null); return; }
      if (looks(t) && !drawing(t)) add(t, area, f, "script");
    });
  }
  if (broken) throw new Error(`${broken} scripts could not be read`);
  const all = [...strings.values()].map((s) => ({ words: s.w, text: s.t, area: s.areas.size > 1 ? MANY : [...s.areas][0], at: [...s.at] })).sort((a, b) => b.words - a.words || (a.text < b.text ? -1 : 1));
  const areas = {};
  for (const s of all) { const a = (areas[s.area] ||= { strings: 0, words: 0 }); a.strings++; a.words += s.words; }
  return { pages, scripts: files.length, strings: all, areas, total: { strings: all.length, words: all.reduce((n, s) => n + s.words, 0) } };
}
export const built = (root) => existsSync(join(root, "_site", "index.html"));
