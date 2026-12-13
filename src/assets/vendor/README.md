# Vendored third-party code

Everything here is checked in rather than installed, for the same reason
the subset TTFs in `src/assets/fonts/og/` are: the site has no bundler
and Cloudflare Pages runs Eleventy directly, so whatever the browser
needs has to already be a file in the repository.

Every library here is loaded only when a page needs it, never with the
first paint. Each sits in a folder named for its version, so a new
version can never be mixed with a cached old one.

| Folder | What loads it |
|---|---|
| `satori/` | **Save the image** in the share sheet, on a result typed from a text of your own (`src/assets/js/share/local-card.js`) |
| `d3-7.9.0/` | the stats charts (`src/assets/js/stats/d3-loader.js`) |
| `tippy-6.3.7/` | tooltips, once a page has one (`src/assets/js/tooltips.js`, `brand-flair.js`) |
| `fflate-0.8.2/` | importing an EPUB on the your-texts page (`src/assets/js/engine/import-parsers.js`) |
| `pdfjs-4.5.136/` | importing a PDF, same file |
| `animejs-4.5.0/` | Star Shooter's motion: the ship's turn, the shots and the bursts (`src/assets/js/games/stars.js`) |
| `fireworks-2.10.8/` | Star Shooter's new personal best, same file |
| `tesseract-7.0.0/` | reading a PDF that holds pictures of pages, on Add a text: only when a person presses Read the pages (`src/assets/js/engine/scan-read.js`, the one module that names this folder) |

## D3, Tippy, fflate, PDF.js, anime.js and fireworks-js

Until 31 October 2026 these came from esm.sh at run time. The owner
decided that all outside code is served from this site (plans/app.md,
decision 34): it is faster, it keeps working when another server does
not, and no visit reaches a third party for code.

`scripts/vendor-libs.mjs` installs each at a pinned version into a
scratch folder and bundles D3, Tippy (with Popper) and fflate into one
self-contained ES module each with esbuild. PDF.js ships its own
single-file ES modules, `pdf.min.mjs` and `pdf.worker.min.mjs`, which
are copied unmodified. Each folder holds the library's licence; Tippy's
also holds Popper's, since its bundle contains Popper.

anime.js and fireworks-js (both MIT) were added in release 110 for Star
Shooter and never came from another server. The anime.js bundle holds
only the part the game imports (`animate`); add a name to its entry in the script before a page
imports anything else.

To change a version, edit `LIBS` in the script, then:

    node scripts/vendor-libs.mjs
    git rm -r src/assets/vendor/<old folder>
    git add src/assets/vendor

and change the path where the table above says it loads, and the
folder's rule in `src/_headers`.

## `tesseract-7.0.0/`: the text reader for a scanned PDF, 9.0 MB

Added in release 504 (notes/scanned-pdfs.md). `scripts/vendor-libs.mjs`
copies, unmodified, from three packages installed at pinned versions:

- `tesseract.js@7.0.0` (Apache-2.0): `tesseract.esm.min.js` (63,220 bytes,
  the wrapper, as an ES module) and `worker.min.js` (111,307 bytes, its
  worker).
- `tesseract.js-core@7.0.0` (Apache-2.0; the version the wrapper asks for,
  pinned exactly): the engine in the two LSTM-only builds a browser may
  need, each a loader and a WebAssembly file. With the faster instructions
  (SIMD): `tesseract-core-simd-lstm.js` (89,271) and `.wasm` (2,857,601).
  Without: `tesseract-core-lstm.js` (89,261) and `.wasm` (2,855,361).
- `@tesseract.js-data/eng@1.0.0` (MIT package, Apache-2.0 data):
  `eng.traineddata.gz` (2,952,873), the English data at the smaller
  quality, `4.0.0_best_int`. The larger data in the same package (10.9 MB)
  reads a little better and is not served.

Licences and notices: `LICENSE`, `LICENSE-core` and `NOTICES.txt`
(2 x 11 KB and 1.7 KB). No source maps, docs or other languages.

A browser fetches 6.07 MB the first time (the wrapper, the worker, one
build of the engine and the data), once, and only after a person has
asked: nothing loads it with a page, and nothing precaches it. The page
keeps the files in a cache of its own, `gt-scan-reader-7.0.0`, which the
service worker answers from and leaves alone when it updates.

The wrapper's defaults point at a CDN. `engine/scan-read.js` sets the
worker, the engine and the data path to this folder, turns the wrapper's
own database cache off (`cacheMethod: "none"`) and runs the worker from
its address, not a blob (`workerBlobURL: false`), because the engine
looks for its `.wasm` beside the worker's own address. The folder is flat
for that reason. `scripts/check-scan-read.mjs` fails on any request to
another origin during a read.

## `satori/satori.browser.js` — 542 KB

`satori@0.33.4`, MPL-2.0, bundled for the browser by
`scripts/build-og-browser-bundle.mjs` (`npm run og-bundle`).

`node_modules/satori/dist/index.js` is ESM but externalises its eleven
npm dependencies (`linebreak`, `fflate`, `harfbuzzjs`, …). A browser
cannot resolve a bare specifier and several of those packages are
CommonJS, so the published file cannot be served as-is. esbuild is a
devDependency and runs only by hand (here and in
`scripts/vendor-libs.mjs`), never as part of `npm run build`.

Regenerate after bumping satori:

    npm run og-bundle
    git add src/assets/vendor

## `satori/hb.wasm` — 373 KB

HarfBuzz, copied verbatim from `node_modules/harfbuzzjs/hb.wasm`
(harfbuzzjs 0.10.0, MIT). satori 0.33 shapes every run of text with it
and imports it eagerly, so it is not optional.

The upstream `harfbuzzjs` entry point starts its emscripten module with
no way to say where the wasm lives, and in a browser it would fetch
`/hb.wasm` relative to the *page*. `scripts/lib/harfbuzz-browser.js` is
aliased in its place and resolves the wasm next to the bundle instead.

## `licenses/satori-bundle-LICENSES.txt`

Generated from esbuild's metafile, so it lists every package that has
code in the bundle (17 as of satori 0.33.4) rather than a hand-kept
list that drifts. Yoga is in there as a base64 wasm blob inside
satori's own dist; `@resvg/resvg-wasm` is **not** — the browser card is
rasterised by the browser's own SVG renderer, which is why there is no
2.4 MB renderer here.

The Latin-subset fonts the card draws with are not duplicated here:
they are the ones already at `/assets/fonts/og/*.ttf` and their licences
are in `src/assets/fonts/licenses/`.

Neither is `lib/og`. Eleventy copies that whole directory to
`/assets/js/og/` for the `/r/` landing page, and the browser-drawn card
imports the same copy, so there is one `card.js` on the site and not
two.
