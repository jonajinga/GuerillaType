#!/usr/bin/env node
/* Which gates a change chooses (scripts/lib/pick-gates.mjs, used by
   npm run release-check -- --changed and so by every pull request).

     A. A changed file chooses the gates that open its page, read it, name
        it by its path or are named for it, and not one that only shares
        a word with it.
     B. A helper in scripts/lib/ chooses the gates that import it, also
        through another helper.
     C. package.json chooses the gates whose commands changed; anything
        else in it changed, and every gate runs.
     D. A pull request of nine files, the privacy page among them, chooses
        under three in ten of the gates: such a one chose 218 of 352, six in
        ten, when the bare name was looked for. About fifty of them hold a sentence of that page.
     E. The shares of a run (--shard) are the whole of it, each gate once.

   Node only. Run: npm run gate-picker */
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { createPicker, gatesOfPackage, HUB } from "./lib/pick-gates.mjs";

let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${!ok && detail ? `  ${String(detail).slice(0, 300)}` : ""}`); ok ? pass++ : fail++; };
const picker = createPicker(resolve("."));
const of = (f) => [...picker.forFile(f).keys()];
const has = (f, ...gs) => { const got = of(f); return gs.every((g) => got.includes(g)); };
const hasNot = (f, ...gs) => { const got = of(f); return gs.every((g) => !got.includes(g)); };

console.log("\nA. a file and its gates");
chk(has("src/privacy.md", "camps", "messages") && hasNot("src/privacy.md", "keyboard-paths", "analytics-search", "poetry"), "the privacy page chooses the gates that hold its sentences, and not one that only stands on it", of("src/privacy.md").join(" "));
chk(picker.opens("/privacy/").length > HUB, "though many more open it");
chk(has("src/assets/js/a11y/test-reader.js", "screen-reader") && has("src/assets/js/engine/input-capture.js", "first-key", "keyboard-paths", "long-text"), "a script of typing chooses the gates about typing");
chk(has("src/data/quotes.json", "quotes") && hasNot("src/data/quotes.json", "poetry", "coach"), "the quotes choose the quotes' gate");
chk(has("src/assets/css/partials/components/test-bar.css", "mode-bar", "bar-layout"), "a component's stylesheet chooses the gates that measure it");
chk(has("src/_includes/partials/settings/account.njk", "settings-page") && hasNot("src/_includes/partials/settings/account.njk", "account-card"), "a part of Settings chooses what Settings does, not a gate that shares its name");
chk(has("src/library.njk", "library-shelves"), "the library's page chooses the library's gates");

console.log("\nB. helpers");
chk(has("scripts/lib/settled.mjs", "keyboard-paths", "screen-reader") && hasNot("scripts/lib/settled.mjs", "poetry"), "a helper chooses the gates that import it");
chk(has("scripts/lib/results-card/parts.mjs", "results-card", "results-card-screens", "results-card-layout", "results-card-best", "results-card-whole", "results-card-back") && of("scripts/lib/results-card/parts.mjs").length === 6, "a gate's parts choose the gates made of them");
chk(["games", "games-words", "games-sky", "games-more", "games-frames"].every((g) => of("scripts/check-games.mjs").includes(g)), "the games gate chooses the gates made of its parts");
chk(of("scripts/lib/gate-browser.mjs").length > 200 && has("scripts/lib/gate-browser.mjs", "results-card"), "the browser's helper chooses every gate with a browser, through its parts too");

console.log("\nC. package.json");
const P = { name: "x", dependencies: { a: "1" }, scripts: { build: "b", poetry: "node scripts/check-poetry.mjs" } };
chk(JSON.stringify(gatesOfPackage(P, { ...P, scripts: { ...P.scripts, quotes: "node scripts/check-quotes.mjs" } })) === '["quotes"]', "a new command chooses its gate alone");
chk(gatesOfPackage(P, { ...P, dependencies: { a: "2" } }) === null && gatesOfPackage(P, { ...P, scripts: { ...P.scripts, build: "c" } }) === null, "a dependency or the build changed means every gate");

console.log("\nD. nine files");
const NINE = ["src/about.njk", "src/assets/css/partials/pages/about.css", "src/assets/js/a11y/test-reader.js", "src/privacy.md", "src/_includes/partials/guide/mobile.md", "src/data/poetry.json", "src/you-account.njk", "CHANGELOG.md", "src/changelog/release-610.md"];
const nine = new Set(NINE.flatMap(of));
chk(nine.size > 5 && nine.size < picker.gates.length * 0.3, `nine files, the privacy page among them, choose ${nine.size} gates, under three in ten of ${picker.gates.length}`, [...nine].join(" "));

console.log("\nE. shares");
{
  const run = (...a) => spawnSync(process.execPath, ["scripts/release-check.mjs", "--list", "--no-upgrade", ...a], { encoding: "utf8", maxBuffer: 1 << 26 }).stdout.split("\n").filter((l) => /^\S+\s+(browser|node)\s/.test(l)).map((l) => l.split(/\s+/)[0]);
  const all = run(), shares = [run("--shard=1/3"), run("--shard=2/3"), run("--shard=3/3")];
  const joined = shares.flat();
  chk(all.length > 300 && joined.length === all.length && new Set(joined).size === all.length && all.every((g) => joined.includes(g)), `three shares are the ${all.length} gates of the run, each once`, shares.map((s) => s.length).join(" + "));
  chk(shares.every((s) => s.length > all.length / 6), "and none is nearly empty", shares.map((s) => s.length).join(" + "));
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
