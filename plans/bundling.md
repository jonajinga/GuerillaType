# Bundling the scripts

Written December 11, 2026, for release 434 (placeholder; order 462). It answers finding F1 of the audit of December 11 (`notes/audit-2026-12-11.md` on `task/qa-audit`): every page asks for 90 to 260 script files, and on a slow phone the scripts are ready 3.6 seconds after the page opens (median of 119 pages), 5.4 seconds on the home page. Release 433 keeps those files a year and moves the page preloads behind the first frame, but a first visit still pays for every request. This plan says how the modules are bundled at build time, what stays as it is, and how the gates change. Nothing here is built yet; it waits for the owner's word.

## 1. What does not change

- **No framework, no runtime library.** esbuild is already a dependency (0.28.0; it minifies today, in `eleventy.config.js` and `scripts/minify-js.mjs`). It runs at build time only. What it writes is plain ES modules, read by the browser as they are now.
- **The source stays as it is.** `src/assets/js/` keeps its 1,016 files and their relative imports. Only `_site/assets/js/` changes.
- **The addresses a page or a person's browser already uses keep working.** Every script a template names by its address (`/assets/js/main.js`, `/assets/js/pages/stats-boot.js`, the 73 in `<script type="module" src>` and the imports of the 21 inline module blocks) is still served at that address, with the build's `?v=`.
- **The service worker's rules.** `/assets/js/*` is still fetched, kept for the build and retried once (`src/sw.njk`). Its shell list still names `main.js` and the three others, which keep their addresses.
- **Vendor code and the CDN imports** (D3, anime.js, fireworks, Tippy, fflate, PDF.js) are left out of the bundles, as they are loaded by a URL in a variable today.

## 2. How it works

1. **Entry points.** esbuild is given every module that is loaded by its address from outside the module graph:
   - the `src` of each `<script type="module">` in the templates, and each module an inline module block imports;
   - the three workers (`search-worker.js`, `bg-noise-worker.js`, `workers/import-worker.js`);
   - the **public modules**: those a gate or an inline script imports by path in the browser, such as `profiles.js` (section 4). The list is a file, `scripts/lib/public-modules.json`, not something worked out from the gates.

   The list of the first two is read from the templates at build time, so it never falls behind.
2. **Code splitting** (`splitting: true, format: "esm"`). Each entry file is written at its own address. Code that two entries share goes into a chunk, `/assets/js/chunks/<hash>.js`, named by its contents. A module is in exactly one place, so it runs once on a page, whichever entry asked for it. This is what keeps `profiles.js` one module, with one copy of its state (`held`, `pendingRuns`), when the page's bundle and a gate both use it.
3. **Lazy code stays lazy.** An `import()` with a plain string becomes a split point: the code it names is fetched when it is asked for, as now. Four imports name their file in a variable today and are rewritten so esbuild can follow them, each as a table of `() => import("./x.js")`:
   - Stats' `PARTS` (`pages/stats-boot.js:111`);
   - the settings and stats panels (`panels.js:51,57`, through `fresh()`);
   - the ranked word lists (`` `../engine/ranked-words/${lang}.js` `` in `practice-boot.js`, `ranked-run.js` and `qualifying-run.js`);
   - the town's panels (`` `../panels/${file}.js` `` in `town-page.js`).
4. **Versions.** `scripts/version-js-imports.mjs` runs on the bundled output as it does now, so every import of an entry or a chunk carries `?v=`, and release 433's year-long cache and its check (`site-hygiene`, section G) hold without change.
5. **Minifying** moves into the same esbuild run. The separate `transformSync` pass is dropped for these files.
6. **The step's place in the build.** It runs in `eleventy.before`, from `src/assets/js/` into `_site/assets/js/`, and writes `_site/assets/js/manifest.json`: for each entry, the chunks it imports statically. The pass-through copy of `src/assets/js/` stops for the files that are bundled.
7. **Development.** `npm run dev` serves the modules unbundled, as today, so a change shows at once. `GT_BUNDLE=0` does the same for a build, which is how a fault is checked against the old way.

## 3. What replaces the preload lists

`src/_data/practiceShell.js` (`modules`), `src/_data/pageModules.js` and `scripts/lib/module-graph.mjs` read the source's import lines to list what a page should preload. With bundles, a page's list is its entry and that entry's chunks, read from the manifest: a handful of files where it was 90 to 240. They are still asked for once the first frame is drawn (release 433). The three data files read the manifest when the bundle is on and keep today's walk when it is off.

## 4. The gates

- **About 143 gate files import a module in the browser by path**, 98 distinct paths, `profiles.js` most of all (about 400 times). Each such path becomes a public module (section 2), so these gates are unchanged. A new node check, in `site-hygiene`, reads `scripts/check-*.mjs` and fails when a gate imports a path that is not public, and fails when a public module is not an entry in the build.
- **Gates that read a script's text.** Those that read `src/assets/js/` are unaffected. The few that read `_site/assets/js/` (the clearest is `check-share-local-png`) will read the source, or the manifest.
- **Gates that read the preload links:** `book-speed` (section A, changed in release 433 to read `data-late-modules`) and `missions` (its modulepreload check) read the manifest's list instead.
- **`minify`** checks the bundled output.
- **A budget gate**, `npm run script-budget`, node only: for each kind of page, the script files and kilobytes its first load asks for, with a ceiling for each that only goes down, as `calm` keeps its ceilings (`scripts/lib/script-budget/ceilings/`, `BUDGET_WRITE=1` to lower them).
- **The proof** is the whole release run in both builds, and the audit's harness on the pages it names (home, Stats, the Pay book, the Service book, Lessons, a poem) at 390 px with four times slower CPU and slow 4G, before and after.

## 5. Risks

- **Retries.** Several loaders retry a failed import with `?retry=N` on the same file (Stats' parts, `fresh()` in `panels.js`, the D3 loader). With bundles, a retry loads the entry again, but a chunk that failed stays failed for that page, because the browser remembers a failed module. The service worker already retries `/assets/js/` once after half a second, which covers a chunk. I recommend keeping the page's retry for entries and leaning on the worker for chunks, and testing it with `offline` and a chunk made to fail once.
- **A module run twice.** If a module is reached both through a bundle and by its own address without being an entry, it runs twice with two states. The check in section 4 and the entry rule in section 2 prevent it. A page check in `site-hygiene` can also count the copies of a marker per module.
- **Order of side effects.** Some modules are imported only for their side effects (`import "./nav.js"`). esbuild keeps the order of imports within an entry, so their order is kept. The full release run is the test.
- **An old page on a new build.** A page kept from before a release asks for its old entries by their old `?v=`. Pages serves the new files at those addresses, as it does today, so nothing new is lost or gained.

## 6. Phases

1. The build step behind `GT_BUNDLE=1`, off by default; the rewritten variable imports; the manifest; the public modules list and its check. The whole release run with it on, in both builds.
2. Switch it on. The preload lists from the manifest. The budget gate, with its ceilings set from the build.
3. Later, separate work from the same finding: load tooltips, the share sheet, search and the picture menu's windows on first use; split `global.css` into what the first screen needs and the rest.

## 7. Questions for the owner

1. **Public modules as a fixed list** (recommended), against making every module an entry. Making every module an entry would keep every address but leaves the files almost as many as now.
2. **Source maps.** The repository is public, so linking maps costs a visitor nothing (only the developer tools fetch them) and keeps an error's line readable in a report. I recommend writing them.

## 8. What was built (December 12, 2026)

Phases 1 and 2 together, on `task/load-r2`, as release 452 (placeholder). Where it differs from the sections above:

- **No public modules list.** The gates import modules by path without the build's `?v=` (about 870 times against 2), so the page's copy of a module and the gate's have always been two. Every module that is not an entry is therefore copied as written, at its own address, as before; the gates see what they saw. Entries are the addresses the site itself names, and those its scripts build as they run.
- **The bundle is on by default** in a build, off under `--serve`, and off with `GT_BUNDLE=0`.
- **The budget gate** (section 4) is not built yet: the numbers below say the ceilings are worth setting once the split is better.

What it gave, at 390 px with four times slower CPU and slow 4G, cold, two samples of three:

| Page | Scripts ready (s) | Script files | Script kB | First paint (s) |
|---|---|---|---|---|
| Home | 5.0 to 4.4 | 249 to 193 | 682 to 625 | 0.91 to 0.90 |
| Lessons | 3.3 to 2.8 | 109 to 89 | 277 to 258 | 0.82 to 0.83 |
| A poem | 3.2 to 2.5 | 102 to 88 | 257 to 243 | 0.75 to 0.83 |
| Settings | 3.0 to 2.3 | 161 to 112 | 422 to 379 | 0.82 to 0.88 |
| Stats | 4.4 to 4.2 | 187 to 168 | 485 to 461 | 0.97 to 1.05 |
| Pay book | 2.8 to 2.7 | 98 to 76 | 292 to 270 | 0.81 to 0.89 |

**Why the files are still many.** esbuild puts a module in a chunk of its own for each different set of entries that reach it. A page's own code is shared with the parts it loads later (`main.js` alone loads 63 of them as they are needed), so the page's code is split by which of those parts share each module, and `main.js` alone comes to 35 files. esbuild cannot know that those parts always come after the page. Making every part also import the whole shell (what `main.js` loads on every page) did not help, because twelve of the shell's modules are entries themselves (inline page scripts import `profiles.js` and others by address), and joining them would make import cycles whose order of running cannot be promised.

**Recommendation, for the owner.** Rollup (MIT, build time only, no runtime) keeps a module with the page when every part that shares it is loaded only after the page, which is the case here; it would bring a page to its entry and a handful of chunks. It is a new dependency, so it is the owner's choice. Without it, this release keeps its gain (scripts ready 0.2 to 0.8 seconds sooner) and the rest of F1 (section 6, phase 3: load tooltips, the share sheet, search and the picture menu's windows on first use) is the next step.

### Gates and the bundle (December 12, 2026)

The full gate run found what the bundle changes for a gate, and each is
now settled:

- A module loaded later by name, `import("./x.js")`, is an entry and
  keeps its own file, so a gate that watches for it by name finds it.
- A gate that wants the page's own copy of a module imports it with the
  page's version, `"?v=" + window.__cssVersion`. That works only for an
  entry; `viz/hand-guide.js` and `engine/audio-context.js` are kept as
  entries for their gates (`GATE_ENTRIES` in `scripts/lib/js-bundle.mjs`).
  background-sound falls back to that address when the page loaded
  audio-context from a chunk.
- A gate that imports a module without the version used to get a copy
  of its own. In the bundle the file shares the page's chunks, so it is
  the page's copy. typed-confirm relied on the old way and was changed.
- A gate cannot stub a module by its address when the module sits in a
  chunk. open-duels now makes a run that cannot be rebuilt by typing
  punctuation, which is true in either build. A gate that blocks a
  module to test a failed load blocks the chunk the manifest names for
  it as well (quarters, for the part Mountain and Desert share).
- A gate that shares the page's copy also shares its timing. gear-room
  now waits for the page's own drawing before it draws, since a late
  first draw by the page cleared the room the gate's drawing kept.
- Gates that read shipped files follow the bundle's imports, absolute
  ones included (share-flow, share-local-png), and public-clean maps a
  chunk to its sources through `_site/.js-bundle.json`.
