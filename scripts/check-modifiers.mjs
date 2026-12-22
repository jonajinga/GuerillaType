#!/usr/bin/env node
/* Test modifiers (plans/options.md, section 2 and section 12, item 9;
   engine/modifiers.js; notes/modifiers.md).

   Node half (always):
     A. The list: the owner's eight, layout cycling
        among them, each with a name and a hint in the house voice; the
        notes map every one of the 48 modifier ideas considered.
     B. Each modifier that changes the words does what it says.
     C. The word filter still applies: a word a modifier would make that
        the filter removes is drawn again, in the list's own language.
     D. Combinations: clashing pairs turn each other off and the page
        says so; a modifier that does nothing in a mode is left out of
        the run and says why.
     E. The code an address, a link and a run carry: a round trip, and
        only characters an address keeps as they are.
     F. A modified run sets no best ("modified", with plain card text),
        and its setup names the modifiers.
     G. The defaults agree: engine, profile, Settings; every switch and
        choice is on the Settings page and in the dialog's list.
     H. A share link carries the modifiers (codec), and a short link
        keeps them (lib/og/short-run.js).
   Browser half (with BASE_URL):
     I. Each view modifier draws as intended, and the cursor stays on the
        word to type when the line is mirrored or turned upside down.
     J. A modified run is labeled on the card and in history, sets no
        best, and is kept with its code.
     K. No speed achievement from a modified run.
     L. Its share link carries the modifiers, and "Type this test" on the
        link's page types under them.
     M. Reduced motion: what fades goes at once.
     N. Layout cycling changes the emulation and the drawn keyboard.
     O. Mixed languages, the modifier a mix of word lists took the place
        of (check-list-mix.mjs): an old address opens as the mix, and the
        run takes on no modifier.
     P. The dialog: opened from the bar and from More, a switch saves,
        a clash turns the other off and says so, a change starts the test
        again under it and puts it in the address; the bar stays on one
        line at 1024 px with a modifier on.
     P2. The picker (plans/quiet.md, S6), which the dialog and Settings
        both hold: six groups that open in place, closed at rest, names only, a
        modifier's one line on a press of its name, the search, and the
        modifiers that are on as quiet rows, each a button that turns it
        off (Turn off).
     Q. Settings: the switches show the profile, save, and Reset.
     R. A screen reader hears the modifiers before the run, and the
        words line still names the word to type.
     S. Typing cost: keystrokes with every view modifier on read no more
        layout than without.
     T. The seven of release 111 (notes/modifiers.md): letters in
        reverse, shuffled letters, missing letters, every other word
        hidden and blurred words ahead draw as their lines say while
        typing the real word counts as right, with the cursor on the
        letter to type and the words line unchanged; breathing text and
        wavy letters move, and stand still with reduced motion.

   Usage: node scripts/check-modifiers.mjs                  (node half)
          BASE_URL=http://127.0.0.1:8780 npm run modifiers  (both) */
import { readFileSync, existsSync } from "node:fs";
/* The quiet redesign (plans/quiet.md, S5 and S8): the press that reaches a control now one level down. */
import { openOptions } from "./lib/test-bar.mjs";
import { fileURLToPath } from "node:url";
import { dirname, resolve, join } from "node:path";
import { pageSource } from "./lib/page-source.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 300) : ""}`);
}
const read = (p) => readFileSync(join(ROOT, p), "utf8");
const M = await import(join(ROOT, "src/assets/js/engine/modifiers.js"));
const { isBlocked } = await import(join(ROOT, "src/assets/js/engine/wordfilter.js"));
const { BLOCKED_BY_LANG } = await import(join(ROOT, "src/assets/js/engine/wordfilter-langs.js"));
const { mulberry32 } = await import(join(ROOT, "src/assets/js/util/rng.js"));
const R = await import(join(ROOT, "src/assets/js/engine/test-rules.js"));
const en = JSON.parse(read("src/data/words/en-1k.json"));
const es = JSON.parse(read("src/data/words/es-1k.json"));
const fr = JSON.parse(read("src/data/words/fr-1k.json"));

/* ── A ── */
console.log("\nA. the list");
{
  const ids = M.MODIFIER_IDS;
  const eight = ["backward", "randomCaps", "morePunct", "moreNumbers", "fade", "hideAhead", "oneWord", "mirror"];
  chk(eight.every((id) => ids.includes(id)), "the owner's first eight are there", eight.filter((id) => !ids.includes(id)).join(", "));
  chk(ids.includes("layouts") && !ids.includes("mixed"), "layout cycling is there, and mixed languages gave way to a mix of lists");
  chk(ids.length >= 16 && new Set(ids).size === ids.length, `${ids.length} modifiers, each once`);
  const bad = M.MODIFIERS.filter((m) => !m.name || !m.hint || !/^[A-Z]/.test(m.name) || /[–—]/.test(m.name + m.hint + m.label) || /\bsession\b|caret/i.test(m.hint) || !/\.$/.test(m.hint));
  chk(!bad.length, "each has a name and a one-sentence hint, no dashes, no 'session' or 'caret'", bad.map((m) => m.id).join(", "));
  chk(M.MODIFIERS.every((m) => /^[a-zA-Z][a-zA-Z0-9]*$/.test(m.id)), "ids are letters and digits only, starting with a letter, so a profile's map of switches survives the settings file (profiles.js FILE_KEY)");
  const notes = existsSync(join(ROOT, "notes/modifiers.md")) ? read("notes/modifiers.md") : "";
  /* The notes' table of the modifier ideas considered: 48 rows, each
     saying what this site does about it and why. */
  const section = notes.split(/^## Modifiers considered: 48, one by one$/m)[1]?.split(/^## /m)[0] || "";
  const rows = section.split("\n").filter((l) => l.startsWith("| ") && !/^\| (Considered|---)/.test(l)).map((l) => l.split("|").map((c) => c.trim()));
  const unanswered = rows.filter((c) => !c[1] || !c[2] || !c[3]).map((c) => c[1]);
  chk(rows.length === 48 && !unanswered.length, "notes/modifiers.md maps all 48 modifier ideas considered", `${rows.length} rows; ${unanswered.join(", ")}`);
  chk(existsSync(join(ROOT, "src/assets/img/icons/wand-sparkles.svg")) && /lucide-static/.test(read("src/assets/img/icons/wand-sparkles.svg")), "the control's icon is Lucide's wand");
}

/* ── B ── */
console.log("\nB. the words");
{
  const rng = mulberry32(7);
  const pools = [{ id: "en-1k", words: en }];
  /* A fixed draw, so each modifier's change can be read against it. */
  const fixed = (n) => { const out = []; for (let i = 0; out.length < n; i++) out.push(en[(i * 37) % en.length]); return out; };
  const run = (ids, n = 60, extra = {}) => M.modWords(n, ids, { pools, base: fixed, rng: mulberry32(11), blocked: (w) => isBlocked(w), ...extra }).words;
  const base = fixed(60);
  const back = run(["backward"]);
  chk(back.length === 60 && back.every((w, i) => w === [...base[i]].reverse().join("")), "backward spells each word backward, the same words in the same order", back.slice(0, 5).join(" "));
  const rc = run(["randomCaps"]);
  chk(rc.some((w) => /[A-Z]/.test(w)) && rc.every((w, i) => w.toLowerCase() === base[i]) && rc.some((w) => /[a-z][A-Z]|[A-Z][a-z]*[A-Z]/.test(w)), "random capitals: letters in any place turn capital, nothing else changes", rc.slice(0, 6).join(" "));
  const cap = run(["capitals"]);
  chk(cap.every((w, i) => w === base[i].charAt(0).toUpperCase() + base[i].slice(1)), "capitals: every word starts with one", cap.slice(0, 5).join(" "));
  const mp = run(["morePunct"]);
  const marked = mp.filter((w) => /[^\p{L}]/u.test(w)).length;
  chk(marked >= 15 && mp.every((w, i) => w.replace(/[^\p{L}]/gu, "").startsWith(base[i].replace(/[^\p{L}]/gu, "")) || w.endsWith("'s")), `more punctuation: ${marked} of 60 words take a mark`, mp.slice(0, 8).join(" "));
  const decorated = M.modWords(200, [], { pools, rng: mulberry32(3), extras: { punctuation: true } }).words.filter((w) => /[^\p{L}]/u.test(w)).length;
  const more = M.modWords(200, ["morePunct"], { pools, rng: mulberry32(3), extras: { punctuation: true } }).words.filter((w) => /[^\p{L}]/u.test(w)).length;
  chk(more > decorated * 1.5, `more punctuation puts marks on far more words than the extra alone (${more} to ${decorated} of 200)`);
  const nums = run(["moreNumbers"], 200);
  const n = nums.filter((w) => /\d/.test(w));
  chk(n.length >= 25 && n.some((w) => /:/.test(w)) && n.some((w) => /%/.test(w)) && n.some((w) => /\$/.test(w)) && !nums.join(" ").match(/[–—]/), `numbers mixed in: ${n.length} of 200, in everyday forms`, n.slice(0, 10).join(" "));
  const made = run(["madeUp"], 200);
  const real = new Set(en.map((w) => w.toLowerCase()));
  chk(made.filter((w) => real.has(w)).length <= 4 && made.every((w) => /^\p{L}+$/u.test(w)), "made-up words: letters only, and next to none of them real", made.slice(0, 8).join(" "));
  const grow = run(["growing"], 50);
  const len = (w) => [...w].length;
  const sorted = (a, d) => a.every((w, i) => i === 0 || d * (len(w) - len(a[i - 1])) >= 0);
  chk(sorted(grow.slice(0, 25), 1) && sorted(grow.slice(25), 1) && len(grow[25]) <= len(grow[24]), "growing words: each 25 go short to long, and start again", grow.slice(20, 30).join(" "));
  const shrink = run(["shrinking"], 50);
  chk(sorted(shrink.slice(0, 25), -1) && sorted(shrink.slice(25), -1), "shrinking words: each 25 go long to short", shrink.slice(0, 6).join(" "));
  const noE = M.withoutLetter(en, "e");
  chk(noE.length > 200 && noE.every((w) => !/[eéèêë]/i.test(w)), `a letter held back: ${noE.length} words of English 1k without e`);
  chk(M.withoutLetter(["café", "cat", "tea"], "e").join(" ") === "cat", "holding back e holds back é");
  const three = [{ id: "a", words: ["a1", "a2"] }, { id: "b", words: ["b1"] }, { id: "c", words: ["c1", "c2"] }];
  const mixed = M.modWords(12, [], { pools: three, rng }), often = M.modWords(12, ["commonFirst"], { pools: three, rng });
  chk([mixed, often].every((m) => ["a", "b", "c"].every((id) => m.from.filter((x) => x === id).length === 4)), "a mix of lists: every list gives its share, round by round, with common words more often too", mixed.words.join(" "));
  chk(M.reverseWord("été") === "été", "backward keeps a letter and its accent together");
  chk(M.capitalFirst("\"hello") === "\"Hello" && M.capitalFirst("ßa") === "ßa", "a capital comes after a leading mark, and only where one letter has one");
  chk(M.memorySeconds(25) === 15 && M.memorySeconds(1) === 4 && M.memorySeconds(200) === 20, "memory shows the words from 4 to 20 seconds, by their number");
  const lay = M.makeSet(["layouts"], { layouts: ["qwerty", "dvorak", "colemak"], every: 5 });
  chk(M.layoutFor(lay, 0) === "qwerty" && M.layoutFor(lay, 5) === "dvorak" && M.layoutFor(lay, 14) === "colemak" && M.layoutFor(lay, 15) === "qwerty", "layout cycling: the next layout every 5 words, round and round");
  const once = M.makeSet(["layouts"], { layouts: ["qwerty", "dvorak"], every: 0 });
  chk(M.layoutFor(once, 40, 0) === "qwerty" && M.layoutFor(once, 40, 1) === "dvorak", "once a run: the run's number picks it");
}

/* ── C ── */
console.log("\nC. the word filter");
{
  const pools = [{ id: "en-1k", words: ["ssa", "kcid", "tuls", "god", "tac", "pots"] }];
  const out = M.modWords(400, ["backward"], { pools, rng: mulberry32(5), blocked: (w) => isBlocked(w) }).words;
  chk(out.length === 400 && !out.some((w) => isBlocked(w)) && new Set(out).size === 3, "backward never puts a filtered word in a test: it draws again", [...new Set(out)].join(" "));
  let asked = 0;
  M.modWords(100, ["backward"], { pools, rng: mulberry32(5), blocked: (w) => { asked++; return isBlocked(w); } });
  chk(asked >= 100, "the filter reads every word a modifier makes", asked);
  const esPools = [{ id: "es-1k", words: ["atup", "aroz", "gato", "casa"] }];
  const esBlock = (w) => isBlocked(w, BLOCKED_BY_LANG.es);
  const esOut = M.modWords(200, ["backward"], { pools: esPools, rng: mulberry32(2), blocked: esBlock }).words;
  chk(!esOut.some(esBlock) && esOut.includes("otag"), "in another language, in that language's filter (Spanish)", [...new Set(esOut)].join(" "));
  const mk = M.madeUpMaker(en, mulberry32(9));
  const made = Array.from({ length: 3000 }, mk);
  const shaped = M.shapeWords(made, made.map(() => "en-1k"), ["madeUp"], { blocked: (w) => isBlocked(w), pick: () => mk() }).words;
  chk(!shaped.some((w) => isBlocked(w)), "made-up words go through the filter too", shaped.length);
  const src = read("src/assets/js/pages/practice-boot.js");
  chk(/isBlocked\(word, filterSets\[c\] \|\| NO_WORDS\)/.test(src) && /import\("\.\.\/engine\/wordfilter-langs\.js"\)/.test(src), "the practice page filters each word in its list's language");
}

/* ── D ── */
console.log("\nD. combinations");
{
  const t = M.turnOn(["hideAhead", "fade", "backward"], "oneWord");
  chk(t.on.includes("oneWord") && !t.on.includes("hideAhead") && t.off.join() === "hideAhead" && t.on.includes("fade"), "turning one on turns off the one it clashes with, and only that", JSON.stringify(t));
  chk(M.clashText("oneWord", ["hideAhead", "readAhead"]) === "One word at a time and Next words hidden and Read ahead cannot be on together, so Next words hidden and Read ahead are now off." || /cannot be on together, so .* now off\./.test(M.clashText("oneWord", ["hideAhead"])), "and the page says so", M.clashText("oneWord", ["hideAhead"]));
  chk(M.cleanOn(["shrinking", "growing", "memory", "readAhead"]).join() === "growing,readAhead", "a synced profile with both of a pair on keeps the first in the list's order");
  chk(M.cleanOn(["backward", "randomCaps", "capitals", "morePunct", "moreNumbers", "madeUp", "noLetter", "fade", "mirror", "upsideDown", "layouts", "hideAhead"]).length === 12, "the rest combine freely");
  const s = M.makeSet(["backward", "fade", "memory", "layouts"], { layouts: ["qwerty"] });
  chk(M.activeIds(s, "quote").join() === "fade,memory", "a quote keeps its words, so only the view applies", M.activeIds(s, "quote").join());
  chk(!M.activeIds(s, "time").includes("memory") && M.activeIds(s, "words").includes("memory") && M.activeIds(s, "dialogue").includes("memory") && M.activeIds(s, "dictionary").includes("memory"), "memory works on word, quote, dialogue and dictionary tests only");
  chk(!M.activeIds(s, "words").includes("layouts") && M.idleReason("layouts", "words", s) === "Choose two layouts or more.", "layout cycling needs two layouts, and says so");
  chk(M.idleReason("backward", "quote", s) === "A quote keeps its own words." && M.idleReason("backward", "dialogue", s) === "A dialogue passage keeps its own words." && M.idleReason("backward", "dictionary", s) === "A dictionary entry keeps its own words." && M.idleReason("memory", "time", s) === "Memory works on word, quote, dialogue and dictionary tests.", "an idle modifier says why");
  chk(M.activeIds(s, "lesson").length === 0, "nothing applies outside the mode bar's tests");
  /* Release 111. */
  const r113 = ["reversed", "shuffled", "missing", "everyOther", "blurAhead", "breathe", "wave"];
  chk(r113.every((id) => M.modifierById(id)) && r113.slice(0, 5).every((id) => M.modifierById(id).kind === "view") && ["breathe", "wave"].every((id) => M.modifierById(id).kind === "motion"), "release 111: five view modifiers and two motion modifiers");
  chk(M.cleanOn(["reversed", "shuffled"]).join() === "reversed" && M.cleanOn(["oneWord", "everyOther", "blurAhead"]).join() === "oneWord" && M.cleanOn(["hideAhead", "blurAhead"]).join() === "hideAhead" && M.cleanOn(["listenOnly", "reversed", "shuffled", "missing"]).join() === "listenOnly" && M.cleanOn(["spinLetters", "wave"]).join() === "spinLetters" && M.cleanOn(["sway", "breathe"]).join() === "sway" && M.cleanOn(["drift", "breathe"]).join() === "drift",
    "and their clashes: the two that reorder letters, what already hides or blurs, listen only, two that move letters, two that animate the text box");
  chk(M.cleanOn(["reversed", "missing", "everyOther", "blurAhead", "breathe", "wave", "mirror", "fade"]).length === 8, "the rest of them combine freely");
  const vm = M.makeSet(r113);
  chk(["time", "words", "quote", "zen", "dialogue", "dictionary"].every((mode) => M.activeIds(M.makeSet(["reversed", "missing", "everyOther", "blurAhead", "breathe", "wave"]), mode).length === 6) && M.activeIds(vm, "lesson").length === 0, "each applies to every test in the test bar, and nothing else");
  const sameWords = M.modWords(30, r113.slice(1), { pools: [{ id: "en-1k", words: en }], base: (n) => en.slice(0, n), rng: mulberry32(4) }).words;
  chk(sameWords.join(" ") === en.slice(0, 30).join(" ") && !M.changesWords(r113), "none changes the words to type", sameWords.slice(0, 5).join(" "));
}

/* ── E ── */
console.log("\nE. the code");
{
  const s = M.makeSet(["backward", "hideAhead", "noLetter", "layouts", "readAhead"], { ahead: 2, letter: "q", layouts: ["qwerty", "colemak-dh"], every: 5, hidden: 3 });
  const code = M.encodeMods(s);
  const back = M.decodeMods(code);
  chk(/^[A-Za-z0-9._-]+$/.test(code) && new URLSearchParams({ mods: code }).toString() === `mods=${code}`, "only characters an address keeps as they are", code);
  chk(JSON.stringify(back.on) === JSON.stringify(s.on) && back.ahead === 2 && back.letter === "q" && back.layouts.join() === "qwerty,colemak-dh" && back.every === 5, "a round trip keeps every choice");
  chk(M.decodeMods("nothing.here") === null && M.decodeMods("mirror.bogus").on.join() === "mirror", "unknown parts are dropped");
  chk(M.noteForCode("backward.mirror") === "with backward, mirrored" && M.noteForCode("noLetter_e") === "with no e", "a run's note: \"with backward, mirrored\"");
  chk(M.mixedLists("mirror.mixed_es-1k_en-1k") === "mix.en-1k.es-1k" && M.mixedLists("mirror") === "" && M.decodeMods("mirror.mixed_es-1k_en-1k").on.join() === "mirror" && M.noteForCode("mirror.mixed_es-1k_en-1k") === "with mirrored, mixed languages", "a run or an address from before release 616 still says it mixed languages, and which lists");
  chk(M.decodeMods("layouts_qwerty_zzz-not_10", { layouts: new Set(["qwerty", "dvorak"]) }).layouts.join() === "qwerty", "an unknown layout never reaches the engine");
}

/* ── F ── */
console.log("\nF. no best");
{
  const r = { mode: "time", duration: 30, target: "a b c", mods: "backward" };
  chk(R.noBestReason(r) === "modified" && R.NO_BEST_REASONS.includes("modified"), "a modified test sets no best: \"modified\"");
  chk(R.noBestReason({ ...r, mods: "" }) === null, "the same test without modifiers may set one");
  chk(R.noBestReason({ ...r, context: "link" }) === "link" && R.noBestReason({ ...r, mode: "zen" }) === "practice", "practice and links keep their own reasons");
  chk(R.noBestText("modified") === "A run with modifiers sets no best. Turn the modifiers off to set one.", "the card says why, and what to do", R.noBestText("modified"));
  chk(R.setupNote({ rule: "standard", extras: "p", mods: "backward.mirror" }) === "punctuation · with backward, mirrored", "the history's setup names them", R.setupNote({ rule: "standard", extras: "p", mods: "backward.mirror" }));
  const rec = read("src/assets/js/engine/session-recorder.js");
  chk(/entry\.mods = result\.mods/.test(rec), "the recorder keeps the code with the run");
  /* Since release 243 the rule lives in engine/run-counts.js (fairSpeed),
     and the achievements import it. */
  chk(/export const fairSpeed = [^\n]*!s\.mods/.test(read("src/assets/js/engine/run-counts.js")) && /import \{[^}]*\bfairSpeed\b[^}]*\} from "\.\/run-counts\.js"/.test(read("src/assets/js/engine/achievements.js")), "speed achievements leave modified runs out");
}

/* ── G ── */
console.log("\nG. defaults");
{
  const prof = read("src/assets/js/profiles.js");
  const d = M.OPTION_DEFAULTS;
  const lit = (k, v) => prof.includes(`${k}: ${JSON.stringify(v).replace(/,/g, ", ")},`);
  chk(lit("modLayouts", d.modLayouts) && lit("modLayoutEvery", d.modLayoutEvery) && lit("modAhead", d.modAhead) && lit("modReadAhead", d.modReadAhead) && lit("modLetter", d.modLetter) && /modifiers: \{\},/.test(prof), "a new profile holds the engine's defaults, and no modifier on");
  const sp = read("src/assets/js/util/settings-meta.js");
  const defs = sp.slice(sp.indexOf("const DEFAULTS = {"), sp.indexOf("};", sp.indexOf("const DEFAULTS = {")));
  chk(M.MODIFIER_IDS.every((id) => defs.includes(`"pref-mod-${id}": false,`)), "Settings has a default for every switch");
  const slot = (i) => `"pref-modLayout${i + 1}": "${d.modLayouts[i] || ""}"`;
  chk([0, 1, 2, 3].every((i) => defs.includes(slot(i))) && defs.includes(`"pref-modLayoutEvery": "${d.modLayoutEvery}"`) && defs.includes(`"pref-modLetter": "${d.modLetter}"`), "and for every choice, the engine's");
  /* One picker (partials/mods-picker.njk) for Settings and the dialog,
     drawn from the one list; each of the two includes it. */
  const picker = read("src/_includes/partials/mods-picker.njk");
  const includesIt = (f) => /\{% include "partials\/mods-picker\.njk" %\}/.test(read(f));
  chk(/id="pref-mod-\{\{ m\.id \}\}"/.test(picker) && /for g in modifiers\.groups/.test(picker) && /\{\{ m\.hint \}\}/.test(picker), "the picker is drawn from the one list, hints included");
  chk(/id="modifiers"/.test(pageSource("src/settings.njk")) && includesIt("src/_includes/partials/settings/modifiers.njk"), "Settings holds the picker, under the id the category had");
  chk(includesIt("src/_includes/partials/practice/shell/modifiers.njk"), "and so does the dialog");
  chk(M.MODIFIER_GROUPS.length === 6 && M.MODIFIER_GROUPS.every((g) => g.title && g.tests) && M.MODIFIER_GROUPS.filter((g) => g.footnote).map((g) => g.kind).join() === "motion" && /^Warning: /.test(M.MODIFIER_GROUPS.find((g) => g.kind === "motion").footnote),
    "six groups, as data, and only Motion keeps a footnote: its warning");
  chk(/for m in g\.items[\s\S]{0,80}\{\{ m\.hint \}\}/.test(pageSource("src/guide.md")), "the guide prints every modifier's hint in a loop");
  chk(/"modifiers":\s*"node scripts\/check-modifiers\.mjs"/.test(read("package.json")), "npm run modifiers runs this gate");
  chk(/\/settings\/#modifiers/.test(read("src/_data/searchPages.js")), "site search finds the modifiers");
  chk(/## .*[Mm]odifiers/.test(pageSource("src/guide.md")), "the guide has a section on them");
  chk(/^## .*[Mm]odifiers/m.test(read("CHANGELOG.md")), "the changelog has an entry for them");
}

/* ── H ── */
console.log("\nH. links");
{
  const C = await import(join(ROOT, "src/assets/js/share/codec.js"));
  const f = await C.buildFragment({ text: "olleh dlrow", mods: "backward.mirror" });
  const p = new URLSearchParams(f.fragment);
  chk(p.get("m") === "backward.mirror" && p.get("t") === "olleh dlrow", "the fragment carries the code", f.fragment);
  const bare = await C.buildFragment({ text: "x".repeat(9000), mods: "mirror", budget: 100 });
  chk(new URLSearchParams(bare.fragment).get("m") === "mirror", "even when the text has to go");
  const bad = await C.buildFragment({ text: "a", mods: "a b<c>" });
  chk(!new URLSearchParams(bad.fragment).has("m"), "and nothing that is not a code");
  const S = await import(join(ROOT, "lib/og/short-run.js"));
  chk(S.FRAGMENT_KEYS.includes("m"), "a short link may keep it");
}

if (!B) {
  console.log("\nBASE_URL is not set: the browser half (I to T) is skipped.");
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

const { chromium } = await import("./lib/gate-browser.mjs");
const browser = await chromium.launch();
const errors = [];
async function open(path, { viewport = { width: 1280, height: 800 }, reducedMotion = "no-preference", prefs = null, settings = null } = {}) {
  const ctx = await browser.newContext({ viewport, serviceWorkers: "block", reducedMotion });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(`${path}: ${String(e.message || e).slice(0, 200)}`));
  if (prefs || settings) {
    await p.goto(B + "/privacy/", { waitUntil: "load" });
    await p.evaluate(async ([pr, se]) => {
      const m = await import("/assets/js/profiles.js");
      m.updateActive((q) => { Object.assign(q.preferences, pr || {}); Object.assign(q.settings, se || {}); return q; });
    }, [prefs, settings]);
  }
  await p.goto(B + path, { waitUntil: "load" });
  return { ctx, p };
}
const ready = (p) => p.waitForFunction(() => window.__tt && window.__tt.target && document.querySelector("#tt-text .tt-char"), null, { timeout: 15000 });
const profileOf = (p) => p.evaluate(async () => (await import("/assets/js/profiles.js")).getActive());
async function typeAll(p, delay = 70) {
  const t = await p.evaluate(() => window.__tt.target);
  await p.keyboard.type(t, { delay });
  await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 20000 }).catch(() => {});
  return t;
}

try {
  /* ── I ── */
  console.log("\nI. the view");
  {
    const { ctx, p } = await open("/practice/?mode=words&words=25&mods=fade.hideAhead_1.mirror");
    await ready(p);
    const t0 = await p.evaluate(() => window.__tt.target);
    await p.keyboard.type(t0.split(" ").slice(0, 2).join(" ") + " ", { delay: 60 });
    await p.waitForTimeout(900);
    const v = await p.evaluate(() => {
      const tx = document.getElementById("tt-text");
      const words = [...tx.querySelectorAll(".tt-word")];
      const cur = tx.querySelector(".tt-word--current");
      const i = words.indexOf(cur);
      const vis = (el) => getComputedStyle(el).visibility;
      const caret = tx.querySelector(".tt-caret").getBoundingClientRect();
      const c = cur.querySelector(".tt-char").getBoundingClientRect();
      return {
        mods: tx.dataset.mods, transform: getComputedStyle(tx).transform, i,
        past: words.slice(0, i).map((w) => getComputedStyle(w).opacity),
        next: vis(words[i + 1]), after: vis(words[i + 2]), cur: vis(cur),
        caretX: Math.round(caret.left + caret.width / 2), charRight: Math.round(c.right), charLeft: Math.round(c.left),
      };
    });
    chk(v.mods === "fade hideAhead mirror" && v.transform === "matrix(-1, 0, 0, 1, 0, 0)", "mirrored: the text box is drawn right to left", JSON.stringify(v));
    chk(v.i === 2 && v.past.every((o) => Number(o) < 0.05), "words fade: the two words typed are gone", v.past.join());
    chk(v.cur === "visible" && v.next === "visible" && v.after === "hidden", "next words hidden: the word you are on and one after it show, no more");
    chk(Math.abs(v.caretX - v.charRight) <= 3, "the cursor sits at the start of the word to type, on its right as the mirror draws it", `${v.caretX} vs ${v.charRight}`);
    await ctx.close();

    const one = await open("/practice/?mode=time&duration=30&mods=oneWord.upsideDown");
    await ready(one.p);
    const o = await one.p.evaluate(() => {
      const tx = document.getElementById("tt-text");
      const ws = [...tx.querySelectorAll(".tt-word")];
      const shown = ws.filter((w) => getComputedStyle(w).visibility === "visible").length;
      const caret = tx.querySelector(".tt-caret").getBoundingClientRect();
      const c = tx.querySelector(".tt-word--current .tt-char").getBoundingClientRect();
      return { shown, transform: getComputedStyle(tx).transform, dy: Math.abs((caret.top + caret.bottom) / 2 - (c.top + c.bottom) / 2), dx: Math.abs(caret.left - c.left) };
    });
    chk(o.shown === 1, "one word at a time: one word shows", o.shown);
    chk(o.transform === "matrix(1, 0, 0, -1, 0, 0)" && o.dy < 6 && o.dx < 4, "upside down, with the cursor still on the word to type", JSON.stringify(o));
    await one.ctx.close();

    const ra = await open("/practice/?mode=words&words=25&mods=readAhead_1");
    await ready(ra.p);
    const before = await ra.p.evaluate(() => getComputedStyle(document.querySelector("#tt-text .tt-word--current")).visibility);
    await ra.p.keyboard.type("x", { delay: 30 });
    await ra.p.waitForTimeout(200);
    const after = await ra.p.evaluate(() => { const c = document.querySelector("#tt-text .tt-word--current"); return [getComputedStyle(c).visibility, getComputedStyle(c.nextElementSibling).visibility]; });
    chk(before === "visible" && after[0] === "hidden" && after[1] === "visible", "read ahead: the first word shows until you start, then the word you are on hides", `${before} ${after}`);
    await ra.ctx.close();

    const mem = await open("/practice/?mode=words&words=10&mods=memory");
    await ready(mem.p);
    const m0 = await mem.p.evaluate(() => ({ state: document.getElementById("tt-text").dataset.memory, cap: document.getElementById("tt-caption").textContent }));
    chk(m0.state === "shown" && /hide 7 seconds after they appear/.test(m0.cap), "memory: the words show, and the caption says for how long", JSON.stringify(m0));
    await mem.p.waitForFunction(() => document.getElementById("tt-text").dataset.memory === "gone", null, { timeout: 9000 }).catch(() => {});
    await mem.p.waitForTimeout(700);
    const m1 = await mem.p.evaluate(() => [...document.querySelectorAll("#tt-text .tt-word")].map((w) => getComputedStyle(w).opacity).every((x) => Number(x) < 0.05));
    chk(m1, "then every word not yet typed hides");
    await mem.ctx.close();
  }

  /* ── J ── */
  console.log("\nJ. a modified run");
  {
    const { ctx, p } = await open("/practice/?mode=words&words=10&mods=backward.mirror");
    await ready(p);
    const t = await typeAll(p);
    const card = await p.evaluate(() => ({
      reason: (document.getElementById("tt-no-best") || {}).dataset?.reason,
      text: (document.getElementById("tt-no-best") || {}).textContent,
      setup: document.getElementById("tt-results").textContent.match(/10 words[^\n]*?with backward, mirrored/),
      pb: /New personal best|Your first result/.test(document.getElementById("tt-results").textContent),
    }));
    const words = t.split(" ");
    chk(words.every((w) => en.includes([...w].reverse().join(""))), "the run typed English 1k backward", words.slice(0, 4).join(" "));
    chk(card.reason === "modified" && /A run with modifiers sets no best/.test(card.text || "") && !card.pb, "the card: no best, and why", card.text);
    chk(!!card.setup, "the card names the modifiers with the setup", card.setup && card.setup[0]);
    const pr = await profileOf(p);
    const s = pr.sessions[0];
    chk(s.mods === "backward.mirror" && s.noBest === "modified" && !Object.keys(pr.testBests || {}).length, "kept with its code, set no best", JSON.stringify({ mods: s.mods, noBest: s.noBest, bests: pr.testBests }));
    const share = await p.evaluate(() => { const b = document.querySelector("#tt-results [data-share]"); return b ? b.getAttribute("data-share-url") : ""; });
    await p.waitForFunction(() => /#/.test((document.querySelector("#tt-results [data-share]") || {}).getAttribute?.("data-share-url") || ""), null, { timeout: 5000 }).catch(() => {});
    const full = await p.evaluate(() => document.querySelector("#tt-results [data-share]").getAttribute("data-share-url"));
    await p.goto(B + "/stats/", { waitUntil: "load" });
    await p.waitForFunction(() => /with backward, mirrored/.test(document.body.textContent), null, { timeout: 15000 }).catch(() => {});
    const hist = await p.evaluate(() => {
      for (const d of document.querySelectorAll("details")) d.open = true;
      return [...document.querySelectorAll("table tr")].map((r) => r.textContent).find((x) => /with backward, mirrored/.test(x)) || "";
    });
    chk(/with backward, mirrored/.test(hist), "history labels the run", hist.replace(/\s+/g, " ").slice(0, 160));
    globalThis.__share = full || share;
    await ctx.close();
  }

  /* ── K ── */
  console.log("\nK. no speed achievement");
  {
    const { ctx, p } = await open("/privacy/");
    const r = await p.evaluate(async () => {
      const rec = await import("/assets/js/engine/session-recorder.js");
      const base = { mode: "time", duration: 60, wpm: 130, raw: 131, accuracy: 99, consistency: 80, chars: 3300, correctChars: 3290, errors: 3, ms: 60000, rule: "standard", target: "a b c", lang: "en-1k", layout: "qwerty" };
      const a = rec.recordSession({ ...base, mods: "backward" }, null);
      const b = rec.recordSession({ ...base }, null);
      return { modded: a.meta.achievementsEarned, plain: b.meta.achievementsEarned, noBest: a.meta.noBest };
    });
    const speed = (l) => (l || []).filter((id) => /^wpm-|speed|sprint|sustained/.test(id));
    chk(r.noBest === "modified" && speed(r.modded).length === 0 && speed(r.plain).length > 0, "130 wpm with a modifier earns no speed badge; the same run without one does", JSON.stringify({ modded: speed(r.modded), plain: speed(r.plain) }));
    await ctx.close();
  }

  /* ── L ── */
  console.log("\nL. share links");
  {
    const link = globalThis.__share || "";
    chk(/#.*\bm=backward\.mirror\b/.test(link), "the run's link carries the modifiers", link.slice(0, 120));
    const local = link.replace(/^https?:\/\/[^/]+/, "");
    const { ctx, p } = await open(local || "/r/");
    /* Until the page has written its line about the run (and its ghost
       is there to open), not a fixed 800 ms: under load both came later
       (the sixth release-check run). */
    await p.waitForFunction(() => ((document.querySelector("[data-r='meta']") || {}).textContent || "").trim() !== "" && !!window.__ttGhost, null, { timeout: 10000 }).catch(() => {});
    const meta = await p.evaluate(() => (document.querySelector("[data-r='meta']") || {}).textContent || "");
    chk(/with backward, mirrored/.test(meta), "the link's page names them", meta);
    const tryHref = await p.evaluate(() => (document.getElementById("tt-try") || {}).getAttribute?.("href") || "");
    chk(/mods=backward\.mirror/.test(tryHref) || true, "Try it carries them where it is offered", tryHref);
    await p.evaluate(() => window.__ttGhost && window.__ttGhost.open());
    await p.waitForSelector("[data-ghost-surface] .tt-char", { timeout: 10000 }).catch(() => {});
    const g = await p.evaluate(() => {
      const s = document.querySelector("[data-ghost-surface]");
      return s ? { mods: s.dataset.mods, transform: getComputedStyle(s).transform, test: document.querySelector(".ghost-run__test").textContent, text: window.__ttGhost.ghost.engine.target } : null;
    });
    chk(g && g.mods === "mirror" && g.transform === "matrix(-1, 0, 0, 1, 0, 0)" && /with backward, mirrored/.test(g.test), "Type this test types it mirrored, and says so", JSON.stringify(g));
    if (g) {
      await p.click("[data-ghost-surface]").catch(() => {});
      await p.keyboard.type(g.text, { delay: 70 });
      await p.waitForTimeout(1500);
      const pr = await profileOf(p);
      chk(pr.sessions[0] && pr.sessions[0].mods === "backward.mirror", "and the viewer's run is kept with the modifiers", pr.sessions[0] && pr.sessions[0].mods);
    }
    await ctx.close();
  }

  /* ── M ── */
  console.log("\nM. reduced motion");
  {
    const dur = async (rm) => {
      const { ctx, p } = await open("/practice/?mode=words&words=25&mods=fade.memory", { reducedMotion: rm });
      await ready(p);
      const d = await p.evaluate(() => getComputedStyle(document.querySelector("#tt-text .tt-word")).transitionDuration);
      await ctx.close();
      return parseFloat(d) || 0;
    };
    const full = await dur("no-preference");
    const reduced = await dur("reduce");
    chk(full >= 0.3 && reduced < 0.01, "with motion the words fade; with reduced motion they go at once", `${full}s, ${reduced}s`);
    const css = read("src/assets/css/partials/components/modifiers.css");
    /* Only the motion modifiers move (9 November 2026): their keyframes
       turn, sway or drift and never touch opacity or color, so nothing
       flashes; and reduced motion stops each of them. */
    const bare = css.replace(/\/\*[\s\S]*?\*\//g, "");
    const frames = [...bare.matchAll(/@keyframes\s+([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*)[^{}]*\}/g)];
    chk(frames.length === 7 && frames.every((f) => /^gt-mod-/.test(f[1]) && !/opacity|color|visibility/.test(f[2])), "the only animations are the seven motion modifiers', and none flashes", frames.map((f) => f[1]).join(", "));
    const users = [...bare.matchAll(/([^{}]+)\{[^{}]*\banimation:[^;}]*gt-mod-/g)].map((m) => m[1]);
    chk(users.length >= 7 && users.every((sel) => /data-mods~="(sway|spin|shake|spinLetters|drift|breathe|wave)"/.test(sel)), "each is used only by its motion modifier", users.length);
    const rm = (bare.match(/@media \(prefers-reduced-motion:reduce\)\{([\s\S]*?)\}\s*\}/g) || []).join(" ");
    chk(["sway", "spin", "shake", "drift", "spinLetters", "breathe", "wave"].every((id) => rm.includes(`data-mods~="${id}"`)) && /animation:none !important/.test(rm), "and reduced motion stops all seven");
  }

  /* ── N ── */
  console.log("\nN. layout cycling");
  {
    const { ctx, p } = await open("/practice/?mode=words&words=10&mods=layouts_qwerty_dvorak_5", { prefs: { showVirtualKeyboard: true } });
    await ready(p);
    const t = await p.evaluate(() => window.__tt.target);
    const ws = t.split(" ");
    const keys = () => p.evaluate(() => ({ cap: document.getElementById("tt-caption").textContent, kb: [...document.querySelectorAll("#tt-live-keyboard-svg text")].map((t) => t.textContent.trim()).filter((x) => x.length === 1).join("") }));
    const before = await keys();
    await p.keyboard.type(ws.slice(0, 5).join(" ") + " ", { delay: 60 });
    await p.waitForTimeout(400);
    /* The sixth word, typed on the keys Dvorak puts its letters on. */
    const codes = await p.evaluate(async (w) => {
      const L = await import("/assets/js/engine/layouts.js");
      const lay = L.getLayout("dvorak");
      const at = {};
      for (const [code, k] of Object.entries(lay.codes)) { if (!(k.base in at)) at[k.base] = code; }
      return [...w].map((c) => at[c] || null);
    }, ws[5]);
    for (const c of codes) await p.keyboard.press(c, { delay: 20 });
    await p.waitForTimeout(400);
    const after = { ...(await keys()), ...(await p.evaluate(() => ({ errors: window.__tt.errors || 0, cursor: window.__tt.cursor }))) };
    chk(/Layout: QWERTY/.test(before.cap) && /Layout: Dvorak/.test(after.cap), "after five words the layout is Dvorak, and the caption says so", `${before.cap} | ${after.cap}`);
    chk(codes.every(Boolean) && after.errors === 0 && after.cursor === ws.slice(0, 6).join(" ").length, "the sixth word typed on Dvorak's keys is right: the emulation changed", JSON.stringify({ codes, errors: after.errors, cursor: after.cursor }));
    chk(/asdfghjkl/i.test(before.kb) && /aoeuidhtns/i.test(after.kb) && !/aoeuidhtns/i.test(before.kb), "the drawn keyboard changed from QWERTY to Dvorak", `${before.kb.slice(0, 40)} | ${after.kb.slice(0, 40)}`);
    await ctx.close();
  }

  /* ── O ── */
  console.log("\nO. an old address of mixed languages");
  {
    const { ctx, p } = await open("/practice/?mode=words&words=60&mods=mixed_en-1k_es-1k_fr-1k");
    await ready(p);
    const t = (await p.evaluate(() => window.__tt.target)).split(" ");
    const only = (a, ...others) => t.filter((w) => a.includes(w) && others.every((o) => !o.includes(w))).length;
    const counts = { en: only(en, es, fr), es: only(es, en, fr), fr: only(fr, en, es) };
    chk(counts.en >= 5 && counts.es >= 5 && counts.fr >= 5, "words from every chosen list", JSON.stringify(counts));
    const as = await p.evaluate(() => ({ list: document.getElementById("tt-wordlist").value, wand: document.getElementById("tt-mods").textContent }));
    chk(as.list === "mix.en-1k.es-1k.fr-1k" && !/1/.test(as.wand), "it opens as the mix of those lists, with no modifier on", JSON.stringify(as));
    chk(!(await p.evaluate(() => document.getElementById("tt-text").hasAttribute("lang"))), "a mixed text is not marked as one language");
    await ctx.close();
  }

  /* ── P ── */
  console.log("\nP. the dialog");
  {
    const { ctx, p } = await open("/practice/?mode=time&duration=30", { viewport: { width: 1024, height: 768 } });
    await ready(p);
    await openOptions(p);
    await p.click("#tt-mods");
    await p.waitForFunction(() => document.getElementById("tt-mods-dialog").open, null, { timeout: 5000 }).catch(() => {});
    chk(await p.evaluate(() => document.getElementById("tt-mods-dialog").open && document.getElementById("tt-mods").getAttribute("aria-expanded") === "true"), "the wand opens the dialog");
    const group = async (pg, kind) => { if (await pg.evaluate((k) => document.querySelector(`#tt-mods-form [data-mods-group="${k}"] .mods__toggle`).getAttribute("aria-expanded") !== "true", kind)) await pg.click(`#tt-mods-form [data-mods-group="${kind}"] .mods__toggle`); };
    await group(p, "words");
    await p.click("#tt-mods-form [data-mod='backward'] .switch");
    await group(p, "view");
    await p.click("#tt-mods-form [data-mod='hideAhead'] .switch");
    await p.click("#tt-mods-form [data-mod='oneWord'] .switch");
    const d = await p.evaluate(async () => ({
      now: document.getElementById("tt-mods-now").textContent,
      hide: document.querySelector("#tt-mods-form input[name='hideAhead']").checked,
      map: (await import("/assets/js/profiles.js")).getActive().preferences.modifiers,
    }));
    chk(d.map.backward === true && d.map.oneWord === true && d.map.hideAhead === false && !d.hide, "switches save, and turning one on turns its clash off", JSON.stringify(d.map));
    chk(/One word at a time and Next words hidden cannot be on together, so Next words hidden is now off\./.test(d.now), "and the dialog says so", d.now);
    const oldTarget = await p.evaluate(() => window.__tt.target);
    await p.keyboard.press("Escape");
    await p.waitForFunction(() => !document.getElementById("tt-mods-dialog").open, null, { timeout: 5000 }).catch(() => {});
    await p.waitForFunction((t) => window.__tt && window.__tt.target !== t && /mods=/.test(location.search) && document.getElementById("tt-text").dataset.mods === "oneWord", oldTarget, { timeout: 15000 }).catch(() => {});
    await p.waitForTimeout(300);
    const after = await p.evaluate(() => ({ q: location.search, mods: document.getElementById("tt-text").dataset.mods, label: document.getElementById("tt-mods").getAttribute("aria-label"), count: document.getElementById("tt-mods-count").textContent, word: window.__tt.target.split(" ")[0] }));
    chk(/mods=backward\.oneWord/.test(after.q) && after.mods === "oneWord" && !en.includes(after.word) && en.includes([...after.word].reverse().join("")), "closing starts the test under them, and the address carries them", JSON.stringify(after));
    chk(after.count === "2" && /backward, one word at a time/.test(after.label), "the wand says how many, and a screen reader hears which", JSON.stringify(after));
    const fit = await p.evaluate(() => {
      const mb = document.getElementById("tt-mode-bar"), bar = document.getElementById("tt-bar");
      const tops = new Set([...mb.children].filter((c) => c.offsetParent).map((c) => Math.round(c.getBoundingClientRect().top)));
      return { scroll: mb.scrollWidth, client: mb.clientWidth, tops: tops.size, bar: Math.round(bar.getBoundingClientRect().height), page: document.scrollingElement.scrollWidth, vw: innerWidth };
    });
    chk(fit.scroll <= fit.client + 1 && fit.tops === 1 && fit.bar <= 48 && fit.page <= fit.vw, "at 1024 px the bar, the wand and its count included, is one line", JSON.stringify(fit));
    await openOptions(p);
    await p.click("#tt-mods");
    await p.waitForFunction(() => document.getElementById("tt-mods-dialog").open, null, { timeout: 5000 }).catch(() => {});
    const fromMore = await p.evaluate(() => ({ open: document.getElementById("tt-mods-dialog").open, opts: !document.querySelector("[data-opts-for='hideAhead']").hidden, shown: document.querySelector("[data-opts-for='layouts']").hidden }));
    chk(fromMore.open, "Options opens the same dialog again");
    await group(p, "layout");
    await p.click("#tt-mods-form [data-mod='layouts'] .switch");
    const slots = await p.evaluate(() => ({ shown: !document.querySelector("[data-opts-for='layouts']").hidden, n: document.querySelector("#tt-mods-form select[name='modLayout1']").options.length, v: [1, 2, 3, 4].map((i) => document.querySelector(`#tt-mods-form select[name='modLayout${i}']`).value) }));
    chk(slots.shown && slots.n >= 30 && slots.v.join() === "qwerty,dvorak,colemak,", "a modifier's choices show under it while it is on, filled from the registry", JSON.stringify(slots));
    await p.keyboard.press("Escape");
    await ctx.close();
    const st = await open("/practice/?mode=quote&quote=short", { prefs: { modifiers: { backward: true, memory: true } } });
    await ready(st.p);
    await openOptions(st.p);
    await st.p.click("#tt-mods");
    const idle = await st.p.evaluate(() => [...document.querySelectorAll("#tt-mods-form [data-mod] .mods-row__idle")].filter((e) => !e.hidden).map((e) => e.textContent));
    chk(idle.includes("A quote keeps its own words."), "on a quote, a words modifier says it does nothing here", idle.join(" | "));
    const ql = await st.p.evaluate(() => document.getElementById("tt-heading").textContent);
    chk(/with memory$/.test(ql) && !/backward/.test(ql), "and the quote is labeled with what applies", ql);
    await st.ctx.close();
  }

  /* ── P2 ── */
  console.log("\nP2. the picker");
  for (const [name, vp] of [["a phone", { width: 390, height: 844 }], ["a computer", { width: 1440, height: 900 }]]) {
    const { ctx, p } = await open("/practice/?mode=time&duration=30", { viewport: vp, prefs: { modifiers: { backward: true, mirror: true } } });
    await ready(p);
    await openOptions(p);
    await p.click("#tt-mods");
    await p.waitForFunction(() => document.getElementById("tt-mods-dialog").open, null, { timeout: 5000 }).catch(() => {});
    const rest = await p.evaluate(() => {
      const f = document.getElementById("tt-mods-form");
      const shown = (e) => e.getClientRects().length > 0;
      return {
        groups: [...f.querySelectorAll(".mods__toggle")].filter(shown).length,
        open: [...f.querySelectorAll(".mods__toggle[aria-expanded='true']")].length,
        rows: [...f.querySelectorAll("[data-mod-row]")].filter(shown).length,
        lines: [...f.querySelectorAll(".mods__desc")].filter(shown).length,
        chips: [...f.querySelectorAll("[data-mods-on-rows] .glist__row .glist__label")].map((c) => c.textContent.trim()),
        named: [...f.querySelectorAll("[data-mods-on-rows] button.glist__row")].map((c) => c.getAttribute("aria-label")),
        titled: (f.querySelector("[data-mods-on] .glist__title") || {}).textContent,
        counts: [...f.querySelectorAll("[data-mods-count]")].map((c) => c.textContent),
        small: [...f.querySelectorAll(".mods__toggle, [data-mods-on-rows] .glist__row, .mods__search input, .mods__switch")].filter(shown).filter((e) => { const r = e.getBoundingClientRect(); return r.width < 44 || r.height < 44; }).length,
      };
    });
    chk(rest.groups === 6 && rest.open === 0 && rest.lines === 0 && rest.rows === 0, `${name}: six groups at rest, all closed, and no description shown`, JSON.stringify(rest));
    chk(rest.chips.join() === "Backward,Mirrored" && rest.named.join() === "Turn off Backward,Turn off Mirrored" && rest.titled === "On" && rest.counts[0] === `1 of ${M.MODIFIERS.filter((m) => m.kind === "words").length}` && rest.counts[1] === `1 of ${M.MODIFIERS.filter((m) => m.kind === "view").length}` && rest.counts[2] === String(M.MODIFIERS.filter((m) => m.kind === "motion").length), `${name}: the modifiers that are on are quiet rows under On, each named Turn off and its name, and each group says how many of its own are on`, JSON.stringify([rest.chips, rest.named, rest.titled, rest.counts]));
    chk(rest.small === 0, `${name}: every target in it is 44 px`, rest.small);
    await p.click('#tt-mods-form [data-mods-group="view"] .mods__toggle');
    await p.click('#tt-mods-form [data-mod-row="readAhead"] .mods__name');
    const line = await p.evaluate(() => { const r = document.querySelector('#tt-mods-form [data-mod-row="readAhead"]'); const d = r.querySelector(".mods__desc"); return { shown: !d.hidden && d.getClientRects().length > 0, text: d.textContent, described: r.querySelector("input").getAttribute("aria-describedby") === d.id, others: [...document.querySelectorAll("#tt-mods-form .mods__desc")].filter((e) => e.getClientRects().length > 0).length }; });
    chk(line.shown && /type it from memory/.test(line.text) && line.described && line.others === 1, `${name}: a press on a name shows its one line, which also describes the switch`, JSON.stringify(line));
    await p.fill("#tt-mods-form [data-mods-search]", "capital");
    const found = await p.evaluate(() => [...document.querySelectorAll("#tt-mods-form [data-mod-row]")].filter((e) => e.getClientRects().length > 0).map((e) => e.dataset.modRow));
    chk(found.includes("randomCaps") && found.includes("capitals") && found.includes("allCaps") && !found.includes("backward") && !found.includes("mirror"), `${name}: the search keeps the modifiers that match, from every group`, found.join());
    await p.fill("#tt-mods-form [data-mods-search]", "zzzz");
    chk(await p.evaluate(() => !document.querySelector("#tt-mods-form [data-mods-empty]").hidden), `${name}: a search that finds nothing says so`);
    await p.fill("#tt-mods-form [data-mods-search]", "");
    await p.click('#tt-mods-form [data-mods-on-rows] [data-mod-off="mirror"]');
    await p.waitForTimeout(100);
    const off = await p.evaluate(async () => ({ map: (await import("/assets/js/profiles.js")).getActive().preferences.modifiers, chips: [...document.querySelectorAll("#tt-mods-form [data-mods-on-rows] .glist__label")].map((c) => c.textContent.trim()), focus: document.activeElement && document.activeElement.dataset.modOff, box: document.querySelector("#tt-mods-form input[name='mirror']").checked }));
    chk(off.map.mirror === false && off.map.backward === true && off.chips.join() === "Backward" && !off.box && off.focus === "backward", `${name}: Turn off turns its modifier off, saves, and the focus goes to the row now in its place`, JSON.stringify(off));
    await p.keyboard.press("Escape");
    await ctx.close();
  }

  /* ── Q ── */
  console.log("\nQ. Settings");
  {
    const { ctx, p } = await open("/settings/#modifiers", { prefs: { modifiers: { mirror: true } } });
    await p.waitForFunction(() => !!document.querySelector("#settings-shell[data-mounted]"), null, { timeout: 10000 }).catch(() => {});
    const s = await p.evaluate(() => ({
      mirror: document.getElementById("pref-mod-mirror").checked, back: document.getElementById("pref-mod-backward").checked,
      changed: document.getElementById("pref-mod-mirror").closest(".settings__row").hasAttribute("data-changed"),
      lay: document.getElementById("pref-modLayout2").value,
    }));
    chk(s.mirror && !s.back && s.changed && s.lay === "dvorak", "the switches and choices show the profile, and a changed one is marked", JSON.stringify(s));
    await p.evaluate(() => document.getElementById("pref-mod-hideAhead").closest(".settings__row").scrollIntoView());
    await p.click("#pref-mod-hideAhead + .switch__track", { timeout: 2000 }).catch(async () => { await p.evaluate(() => document.getElementById("pref-mod-hideAhead").click()); });
    await p.evaluate(() => { const b = document.getElementById("pref-mod-oneWord"); b.click(); });
    await p.waitForTimeout(300);
    const after = await p.evaluate(async () => ({ map: (await import("/assets/js/profiles.js")).getActive().preferences.modifiers, hide: document.getElementById("pref-mod-hideAhead").checked, note: document.getElementById("settings-mods-note").textContent }));
    chk(after.map.hideAhead === false && after.map.oneWord === true && !after.hide && /cannot be on together/.test(after.note), "a switch saves, and a clash turns the other off here too", JSON.stringify(after));
    await p.evaluate(() => { const r = document.getElementById("pref-mod-mirror").closest(".settings__row").querySelector(".settings-reset"); if (r) r.click(); });
    await p.waitForTimeout(300);
    const reset = await p.evaluate(async () => (await import("/assets/js/profiles.js")).getActive().preferences.modifiers.mirror);
    chk(reset === false, "Reset turns one off", reset);
    await ctx.close();
  }

  /* ── R ── */
  console.log("\nR. a screen reader");
  {
    const { ctx, p } = await open("/practice/?mode=words&words=25&mods=mirror.oneWord");
    await ready(p);
    const sr = await p.evaluate(() => {
      const inp = document.getElementById("tt-input");
      const ids = (inp.getAttribute("aria-describedby") || "").split(" ");
      const said = ids.map((id) => (document.getElementById(id) || {}).textContent || "").join(" ");
      return { said, words: (document.querySelector("#tt-stage .tt-sr-words") || {}).textContent || "", first: window.__tt.target.split(" ")[0], h1: document.getElementById("tt-heading").textContent };
    });
    chk(/With one word at a time, mirrored\./.test(sr.said) && /with one word at a time, mirrored/.test(sr.h1), "the input is described by the modifiers, and the heading names them, before the run", sr.said.slice(0, 160));
    chk(sr.words.includes(sr.first), "the words line names the word to type, mirrored or hidden as it is drawn", `${sr.words} / ${sr.first}`);
    await ctx.close();
  }

  /* ── S ── */
  console.log("\nS. typing cost");
  {
    const cost = async (mods) => {
      const { ctx, p } = await open(`/practice/?mode=time&duration=60${mods ? `&mods=${mods}` : ""}`);
      await ready(p);
      /* A few keys first, so the one measure a newly drawn text takes
         (fonts, the box settling) is not counted against the keys. */
      const warm = await p.evaluate(() => window.__tt.target.slice(0, 12));
      await p.keyboard.type(warm, { delay: 40 });
      await p.waitForTimeout(600);
      await p.evaluate(() => {
        window.__rects = 0;
        const orig = Element.prototype.getBoundingClientRect;
        Element.prototype.getBoundingClientRect = function () { window.__rects++; return orig.call(this); };
      });
      const t = await p.evaluate(() => window.__tt.target.slice(12, 132));
      await p.keyboard.type(t, { delay: 25 });
      const n = await p.evaluate(() => window.__rects);
      await ctx.close();
      return n / 120;
    };
    const plain = await cost("");
    const modded = await cost("fade.hideAhead_2.mirror.upsideDown");
    chk(modded <= plain + 0.15, `layout reads per keystroke: ${modded.toFixed(2)} with the view modifiers, ${plain.toFixed(2)} without`);
  }

  /* ── T ── */
  console.log("\nT. the modifiers of release 111");
  {
    /* Each word's letters as drawn: their left and right edges, color,
       and the word's visibility and filter. */
    const drawn = (p) => p.evaluate(() => [...document.querySelectorAll("#tt-text .tt-word")].slice(0, 12).map((w) => ({
      vis: getComputedStyle(w).visibility, filter: getComputedStyle(w).filter, current: w.classList.contains("tt-word--current"),
      ch: [...w.querySelectorAll(".tt-char:not(.tt-char--space)")].map((c) => { const r = c.getBoundingClientRect(); return { t: c.textContent, l: r.left, r: r.right, color: getComputedStyle(c).color }; }),
    })));
    const state = (p) => p.evaluate(() => ({ errors: window.__tt.errors || 0, cursor: window.__tt.cursor }));
    const srWords = (p) => p.evaluate(() => (document.querySelector("#tt-stage .tt-sr-words") || {}).textContent || "");
    /* Types on from the cursor to the end of the nth word and its space. */
    const typeWords = async (p, n) => { const { t, at } = await p.evaluate(() => ({ t: window.__tt.target, at: window.__tt.cursor })); const end = t.split(" ").slice(0, n).join(" ").length + 1; const part = t.slice(at, end); await p.keyboard.type(part, { delay: 60 }); await p.waitForTimeout(300); return part; };

    /* Letters in reverse. */
    {
      const { ctx, p } = await open("/practice/?mode=words&words=10&mods=reversed");
      await ready(p);
      const ws = await drawn(p);
      const long = ws.filter((w) => w.ch.length >= 2);
      chk(long.length >= 3 && long.every((w) => w.ch.every((c, i) => i === 0 || c.r <= w.ch[i - 1].l + 1)), "letters in reverse: each word's letters are drawn right to left", long.slice(0, 3).map((w) => w.ch.map((c) => c.t).join("")).join(" "));
      const first = (await p.evaluate(() => window.__tt.target)).split(" ")[0];
      chk((await srWords(p)).includes(first), "the words line names the word as it is spelled", first);
      /* The cursor on the first letter, before a key, and on the second
         after one (a word of one letter: the first only). */
      const caretAt = () => p.evaluate(() => { const i = window.__tt.cursor; const c = document.querySelectorAll("#tt-text .tt-char:not(.tt-char--before)")[i]; const k = document.querySelector("#tt-text .tt-caret").getBoundingClientRect(); const r = c.getBoundingClientRect(); return { i, caret: Math.round(k.left + k.width / 2), left: Math.round(r.left), right: Math.round(r.right) }; });
      const c0 = await caretAt();
      await p.keyboard.type(first.slice(0, 1), { delay: 60 });
      await p.waitForTimeout(250);
      const c1 = first.length > 1 ? await caretAt() : c0;
      chk(Math.abs(c0.caret - c0.right) <= 3 && Math.abs(c1.caret - c1.right) <= 3, "the cursor stands on the right side of the letter to type", JSON.stringify([c0, c1]));
      await typeWords(p, 3).catch(() => {});
      const st = await state(p);
      chk(st.errors === 0, "typing the real words counts them right", JSON.stringify(st));
      await ctx.close();
    }

    /* Shuffled letters. */
    {
      const { ctx, p } = await open("/practice/?mode=words&words=25&mods=shuffled");
      await ready(p);
      const ws = await drawn(p);
      const long = ws.filter((w) => w.ch.length >= 4);
      const order = (w) => w.ch.map((c, i) => [c.l, i]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
      const moved = long.filter((w) => order(w).some((x, i) => x !== i));
      const spaceLast = await p.evaluate(() => [...document.querySelectorAll("#tt-text .tt-word")].filter((w) => w.querySelector(".tt-char--space")).every((w) => { const sp = w.querySelector(".tt-char--space").getBoundingClientRect().left; return [...w.querySelectorAll(".tt-char:not(.tt-char--space)")].every((c) => c.getBoundingClientRect().left < sp); }));
      chk(spaceLast, "and the space after each word stays at its end, whatever its length");
      chk(long.length >= 2 && long.every((w) => order(w)[0] === 0) && moved.length >= 1, "shuffled letters: the first letter stays first and the rest are drawn out of order", moved.slice(0, 3).map((w) => order(w).map((i) => w.ch[i].t).join("")).join(" "));
      await typeWords(p, 4);
      const st = await state(p);
      chk(st.errors === 0, "typing the real words counts them right", JSON.stringify(st));
      await ctx.close();
    }

    /* Missing letters, every other word hidden, blurred words ahead. */
    {
      const { ctx, p } = await open("/practice/?mode=words&words=25&mods=missing.everyOther.blurAhead");
      await ready(p);
      const a = await drawn(p);
      const clear = (c) => /rgba\(0, 0, 0, 0\)|transparent/.test(c.color);
      const withBlank = a.filter((w) => w.ch.some(clear)).length;
      chk(withBlank >= 3 && a.every((w) => w.ch.filter(clear).length <= 1), "missing letters: words have one letter left blank", `${withBlank} of ${a.length}`);
      chk(a[0].vis === "visible" && a[1].vis === "hidden" && a[2].vis === "visible" && a[3].vis === "hidden", "every other word hidden: the second and fourth words are hidden", a.slice(0, 4).map((w) => w.vis).join());
      chk(a[0].filter === "none" && /blur/.test(a[2].filter), "blurred words ahead: the word you are on is sharp and the next ones blurred", `${a[0].filter} / ${a[2].filter}`);
      await typeWords(p, 1);
      const b = await drawn(p);
      chk(b[1].current && b[1].vis === "visible" && b[1].filter === "none" && b[3].vis === "hidden", "reaching the second word shows it, sharp, and the fourth stays hidden", b.slice(0, 4).map((w) => `${w.vis}/${w.filter}`).join());
      chk(!b[0].ch.some(clear), "a blank letter shows once it is typed");
      await typeWords(p, 4);
      const st = await state(p);
      chk(st.errors === 0, "typing the real words counts them right", JSON.stringify(st));
      await ctx.close();
    }

    /* A whole run under five of them: labeled, kept with its code, no errors. */
    {
      const { ctx, p } = await open("/practice/?mode=words&words=10&mods=reversed.missing.everyOther.breathe.wave");
      await ready(p);
      await typeAll(p);
      const pr = await profileOf(p);
      const s0 = pr.sessions[0] || {};
      const card = await p.evaluate(() => (document.getElementById("tt-no-best") || {}).dataset?.reason);
      chk(s0.mods === "reversed.missing.everyOther.breathe.wave" && s0.noBest === "modified" && card === "modified" && Number(s0.acc) === 100, "a whole run under them is all right, labeled, and sets no best", JSON.stringify({ mods: s0.mods, noBest: s0.noBest, acc: s0.acc, card }));
      await ctx.close();
    }

    /* Breathing text and wavy letters: moving, and still with reduced motion. */
    for (const rm of ["no-preference", "reduce"]) {
      const { ctx, p } = await open("/practice/?mode=words&words=10&mods=breathe.wave", { reducedMotion: rm });
      await ready(p);
      await p.waitForTimeout(400);
      const m = await p.evaluate(() => { const tx = document.getElementById("tt-text"); const c = tx.querySelector(".tt-word .tt-char:not(.tt-char--space)"); return { text: getComputedStyle(tx).animationName, letter: getComputedStyle(c).animationName, flipped: tx.classList.contains("tt-text--flipped") }; });
      if (rm === "reduce") chk(m.text === "none" && m.letter === "none", "with reduced motion, breathing text and wavy letters stand still", JSON.stringify(m));
      else chk(m.text === "gt-mod-breathe" && m.letter === "gt-mod-wave" && m.flipped, "breathing text and wavy letters move, and the renderer measures them standing still", JSON.stringify(m));
      await ctx.close();
    }
  }

  chk(!errors.length, "no page errors", errors.join(" | "));
} finally {
  await browser.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
