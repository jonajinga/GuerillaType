/* Which gates a set of changed files needs (release-check --changed, and
   so the check on every pull request).

   Until December 22, 2026 a gate was chosen when its source held the
   changed file's bare name anywhere: a change to the privacy page chose
   every gate with the word "privacy" in it, and a pull request of nine
   files chose 218 gates of 352. A gate is chosen now by what it opens and
   what it reads:

     1. A gate's own file, and a helper in scripts/lib/ by who imports it,
        directly or through another helper.
     2. A file a gate names by its path ("engine/metrics.js",
        "src/privacy.md"). A path is the file's folder and name, so
        settings.json in one folder is not settings.json in another.
     3. The page a file builds: a template's own address, a part's by the
        templates that include it, a page script's by the templates that
        load it. A gate that opens that address is chosen.
     4. A script no gate names: the scripts that import it, a step at a
        time, until a gate names one or a page loads it.
     5. The gate named for the file: check-metrics for metrics.js.

     6. A stylesheet of a component: the gates that measure its classes.

   Some pages and files are everybody's tools: 216 gates open the test,
   112 the privacy page (a quiet page to stand on), and 200 change a
   setting through profiles.js. That a gate uses one says nothing of what
   it covers, so past HUB gates a page counts for nothing by itself, and
   past TOOL a file counts only where a gate's own description, the
   comment at its top, names it. The core set, which every run has, opens
   those pages; the release run, and the run each night, have every gate.

   No git and no DOM here: give it the files, get the gates and why.
   scripts/check-gate-picker.mjs holds it. */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, posix } from "node:path";

/* How many gates may open a page, or name a file, before that says
   nothing by itself. */
export const HUB = 25;
export const TOOL = 30;

/* A page kept in parts (scripts/lib/page-source.mjs): a part chooses what
   its page chooses. */
const PARTS_OF = [
  [/^src\/_includes\/partials\/settings\//, "src/settings.njk"],
  [/^src\/_includes\/partials\/practice\/shell\//, "src/_includes/partials/practice/typing-shell.njk"],
  [/^src\/_includes\/partials\/guide\//, "src/guide.md"],
];
const noComments = (t) => t.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/^\s*\/\/.*$/gm, " ");
/* package.json changes with nearly every new gate. Only its commands
   changed: the gates those commands run. Anything else in it: null, and
   the caller runs every gate. */
export function gatesOfPackage(before, after) {
  const { scripts: a = {}, ...restA } = before, { scripts: b = {}, ...restB } = after;
  if (JSON.stringify(restA) !== JSON.stringify(restB)) return null;
  const out = new Set();
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (a[k] === b[k]) continue;
    const m = /check-([\w-]+)\.mjs/.exec(b[k] || a[k]);
    if (m) out.add(m[1]); else if (/^(build|prebuild|dev)/.test(k)) return null;
  }
  return [...out];
}

export function walkFiles(root, dir, re, out = []) {
  const abs = join(root, dir);
  if (!existsSync(abs)) return out;
  for (const e of readdirSync(abs, { withFileTypes: true })) {
    if (e.name === "node_modules") continue;
    const rel = `${dir}/${e.name}`;
    if (e.isDirectory()) walkFiles(root, rel, re, out);
    else if (re.test(e.name)) out.push(rel);
  }
  return out;
}

const IMPORT = /(?:\bfrom\s*|\bimport\s*\(?\s*)["'`]([^"'`$]+?)(?:\?[^"'`]*)?["'`]/g;
export function importsOf(rel, text) {
  const out = [];
  for (const m of text.matchAll(IMPORT)) {
    if (m[1].startsWith(".")) out.push(posix.normalize(posix.join(posix.dirname(rel), m[1])));
    else if (m[1].startsWith("/assets/")) out.push(`src${m[1]}`);
  }
  return out;
}

export function createPicker(root) {
  const read = (rel) => { try { return readFileSync(join(root, rel), "utf8"); } catch { return ""; } };
  const gates = readdirSync(join(root, "scripts")).map((f) => /^check-(.+)\.mjs$/.exec(f)?.[1]).filter(Boolean).sort();
  const own = new Map(gates.map((g) => [g, read(`scripts/check-${g}.mjs`)]));

  /* The helpers each gate stands on, all the way down. */
  const libText = new Map();
  const textOf = (rel) => { if (!libText.has(rel)) libText.set(rel, read(rel)); return libText.get(rel); };
  /* A gate made of another's part: check-games-frames is check-games. */
  const partOf = (g) => gates.filter((x) => x !== g && importsOf(`scripts/check-${x}.mjs`, own.get(x)).includes(`scripts/check-${g}.mjs`));
  const helpers = new Map();
  const usedBy = new Map();
  for (const g of gates) {
    const seen = new Set();
    const queue = importsOf(`scripts/check-${g}.mjs`, own.get(g));
    while (queue.length) {
      const f = queue.pop();
      if (!/^scripts\/(lib\/|check-)/.test(f) || seen.has(f)) continue;
      seen.add(f);
      queue.push(...importsOf(f, textOf(f)));
    }
    helpers.set(g, seen);
    for (const f of seen) usedBy.set(f, [...(usedBy.get(f) || []), g]);
  }
  /* What a gate says: its own source, and that of a helper only a few
     gates share (a gate kept in parts). A helper of many, such as the one
     that opens the test bar, speaks for none of them. */
  const says = new Map(gates.map((g) => [g, [own.get(g), ...[...helpers.get(g)].filter((f) => usedBy.get(f).length <= 5).map(textOf)].join("\n")]));

  /* The site's templates: the address each builds, what it includes and
     the scripts it loads. */
  const templates = walkFiles(root, "src", /\.(njk|md|html)$/).filter((f) => !/^src\/(changelog|assets|data)\//.test(f));
  const isPart = (f) => f.startsWith("src/_includes/");
  const tpl = new Map(templates.map((f) => [f, read(f)]));
  const includedBy = new Map();
  for (const [f, t] of tpl) for (const m of t.matchAll(/["'](partials\/[^"']+|layouts\/[^"']+)["']/g)) {
    const to = `src/_includes/${m[1]}`;
    includedBy.set(to, [...(includedBy.get(to) || []), f]);
  }
  function addressOf(f) {
    if (isPart(f)) return "";
    const head = tpl.get(f) || "";
    const p = /^\s*permalink:\s*["']?([^"'\n]+?)["']?\s*,?\s*$/m.exec(head) || /return\s+[^\n]*\?\s*["'](\/[^"']*)["']/.exec(head.slice(0, 1500)) || /\?\s*["'](\/[^"']*)["']\s*:\s*false/.exec(head.slice(0, 1500));
    if (p && /^\//.test(p[1])) return p[1].split("{")[0].replace(/index\.html$/, "");
    if (p) return "";
    const base = f.replace(/^src\//, "").replace(/\.(njk|md|html)$/, "");
    return base === "index" ? "/" : `/${base.replace(/\/index$/, "")}/`;
  }
  /* The pages a part or a template shows on. */
  function addresses(f, seen = new Set()) {
    if (seen.has(f)) return new Set();
    seen.add(f);
    const out = new Set();
    const a = tpl.has(f) ? addressOf(f) : "";
    if (a) out.add(a);
    for (const up of includedBy.get(f) || []) for (const x of addresses(up, seen)) out.add(x);
    return out;
  }
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const openers = new Map();
  function opens(address) {
    if (!address || address === "/") return [];
    if (!openers.has(address)) {
      /* "/stats/" as a whole address: after a quote, a base address or a
         closing brace, and before a quote, a query, a hash or a slug. */
      const re = new RegExp(`(?:["'\`}]|BASE|\\bB\\b)${esc(address)}`);
      openers.set(address, gates.filter((g) => re.test(says.get(g))));
    }
    return openers.get(address);
  }

  /* The scripts, and who imports each. */
  const scripts = walkFiles(root, "src/assets/js", /\.js$/);
  const importers = new Map();
  for (const f of scripts) for (const to of importsOf(f, read(f))) importers.set(to, [...(importers.get(to) || []), f]);
  const loadedBy = (f) => { const at = f.replace(/^src/, ""); return [...tpl].filter(([, t]) => t.includes(at)).map(([x]) => x); };

  /* A gate that reads a page's built file, or its source, holds what the
     page says: about fifty hold a sentence of the privacy page. */
  const reads = (g, a) => a !== "/" && new RegExp(`(?:^|["'\`/])${esc(a.slice(1))}index\\.html|["'\`/]${esc(a.slice(1, -1))}\\.(?:md|njk)["'\`]`).test(says.get(g));
  const headOf = (g) => (/\/\*[\s\S]*?\*\//.exec(own.get(g)) || [""])[0];

  const named = (f) => {
    const parts = f.split("/");
    const short = parts.length > 2 ? parts.slice(-2).join("/") : f;
    const re = new RegExp(`(?:^|["'\`/\\s(])${esc(short)}(?![\\w.-]*\\w)`, "m");
    /* A document or a data file outside the site counts where a gate
       reads it, not where a comment mentions it. */
    const inCode = !f.startsWith("src/");
    const all = gates.filter((g) => re.test(inCode ? noComments(says.get(g)) : says.get(g)));
    if (all.length <= TOOL) return all;
    return all.filter((g) => re.test(headOf(g)));
  };
  /* The gates that measure a component: they name its classes three times
     or more, so a class met in passing is not enough. */
  function measuring(css) {
    const blocks = [...new Set([...read(css).matchAll(/\.([a-z][a-z0-9-]{3,})__/g)].map((m) => m[1]))];
    const own1 = css.split("/").pop().replace(/\.css$/, "");
    const pick = blocks.includes(own1) ? [own1] : blocks.slice(0, 6);
    if (!pick.length) return [];
    const re = new RegExp(`\\.(?:${pick.map(esc).join("|")})(?![a-z0-9]|-[a-z0-9])`, "g");
    const n = gates.map((g) => [g, (says.get(g).match(re) || []).length]).filter(([, k]) => k >= 3).sort((x, y) => y[1] - x[1]);
    return n.slice(0, HUB).map(([g]) => g);
  }

  /* Typing itself: the engine, the page that runs it and the box it draws
     in. Every gate that types stands on these, so the ones whose subject
     is typing are named here. */
  const TYPING = ["first-key", "engine-restart", "engine-math", "long-text", "input-extras", "mode-bar", "bar-layout", "early-paint", "first-load", "keyboard-paths", "typing-perf"].filter((g) => own.has(g));
  const TYPES = /^src\/(assets\/js\/(engine\/(typing-engine|input-capture|text-renderer|renderer|metrics|plain-keys)|pages\/practice-boot|a11y\/)[^/]*|_includes\/partials\/practice\/.*|practice\.njk$|index\.njk$)/;

  /* Gates for one file: [gate, why]. */
  function forFile(f) {
    const out = new Map();
    /* This module's own gate names files as examples. */
    const add = (list, why) => { for (const g of list) if (!out.has(g) && (g !== "gate-picker" || why === "imports it")) out.set(g, why); };
    const gate = /^scripts\/check-(.+)\.mjs$/.exec(f);
    if (gate) { if (own.has(gate[1])) add([gate[1]], "is it"); add(partOf(gate[1]), "is made of it"); return out; }
    if (f.startsWith("scripts/lib/")) { add(usedBy.get(f) || [], "imports it"); return out; }
    add(named(f), "names it");
    if (TYPES.test(f)) add(TYPING, "is about typing");
    const base = f.split("/").pop().replace(/\.[a-z0-9]+$/, "").replace(/-(?:boot|page|detail)$/, "").toLowerCase();
    add(gates.filter((g) => g === base), "is named for it");
    const whole = PARTS_OF.find(([re]) => re.test(f));
    if (whole && whole[1] !== f) for (const [g, why] of forFile(whole[1])) add([g], `${why} (${whole[1]})`);
    const byPage = (list, why) => {
      for (const a of list) {
        const o = opens(a);
        if (o.length <= HUB) { add(o, `${why} ${a}`); continue; }
        /* A page of everybody's: the gates that read its built file, or
           say at their top that it is their business. */
        const re = new RegExp(`(?:^|[\\s("'\`])${esc(a)}(?![\\w?&]|[a-z])`, "m");
        add(gates.filter((g) => reads(g, a) || re.test(headOf(g))), `is about ${a}`);
      }
    };
    if (tpl.has(f)) byPage(addresses(f), "opens");
    const css = /^src\/assets\/css\/partials\/pages\/([a-z0-9-]+)\.css$/.exec(f);
    if (css) byPage([`/${css[1]}/`], "opens");
    if (/^src\/assets\/css\/partials\/components\/.*\.css$/.test(f)) add(measuring(f), "measures its classes");
    if (/^src\/assets\/js\/.*\.js$/.test(f)) {
      let level = [f];
      const seen = new Set(level);
      for (let step = 0; step < 4 && level.length; step++) {
        for (const x of level) {
          if (step) add(named(x), `names ${x.split("/").slice(-2).join("/")}, which imports it, and`);
          for (const t of loadedBy(x)) byPage(addresses(t), "opens");
        }
        if (out.size) break;
        level = level.flatMap((x) => importers.get(x) || []).filter((x) => !seen.has(x) && seen.add(x));
      }
    }
    return out;
  }
  return { gates, forFile, helpers, says: (g) => says.get(g), opens, addresses };
}
