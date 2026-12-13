# Scanned PDFs: the library's licence and size

December 13, 2026. This is the note that plans/your-texts.md asks for (decision 12) before a scanned PDF can be read. Nothing was added to the site by it. The coordinator decided to build it, English first, and release 504 did (see "As vendored" at the end).

## What is wanted

A PDF with no text in it, only pictures of pages, cannot be read today, and the Add page sends the person to a text-recognition app. To read one here, the site would draw each page to a canvas with PDF.js, which it already serves, and hand the picture to a text-recognition engine that runs in the browser. The engine must be served from the site itself, loaded only when a scan is added, and its licence must not be GPL or AGPL.

## What was looked at

Sizes are the files' own, read from the packages on the package registry on December 13, 2026. Nothing was installed in the repository and none of the code was run.

| Library | Licence | Verdict |
|---|---|---|
| tesseract.js 7.0.0 (the wrapper and its worker) | Apache-2.0 | Can be used |
| tesseract.js-core 6.1.2 (the engine, compiled to WebAssembly) | Apache-2.0 | Can be used |
| @tesseract.js-data/eng 1.0.0 (English recognition data) | MIT for the package; the data is the engine's own, Apache-2.0 | Can be used |
| scribe.js-ocr 0.19.4 | AGPL-3.0 | Cannot be used |
| ocrad.js 0.0.1 | GPL-3.0 | Cannot be used |

The wrapper's worker bundles four small helpers, all MIT or BSD-3-Clause by their own notices. The engine builds in an image library under a BSD 2-clause licence. Each would get its lines in THIRD-PARTY-NOTICES.md.

One thing to settle at build time: the wrapper at 7.0.0 asks for the engine at 7.0.0, and the newest engine the registry offered under its default tag was 6.1.2. The sizes below are for 6.1.2 and must be measured again for whichever version is vendored.

## Size

What a browser would fetch the first time a scan is added, once, then kept by the browser:

| File | Size |
|---|---|
| The wrapper, `tesseract.min.js` | 63 KB |
| Its worker, `worker.min.js` | 111 KB |
| The engine's loader, `tesseract-core-simd-lstm.js` | 125 KB |
| The engine, `tesseract-core-simd-lstm.wasm` | 2.87 MB |
| English data, `4.0.0_best_int/eng.traineddata.gz` | 2.95 MB |
| Total for the first English scan | about 6.1 MB |

What the repository and each deploy would carry:

- The files above, about 6.1 MB.
- A second engine file of 2.87 MB for browsers without the faster instructions (`tesseract-core-lstm.wasm`), with its loader.
- So about 9.1 MB in `src/assets/vendor/`, where the whole of the vendored libraries today is far smaller. No file is near the host's limit for one file.
- Each further language is its own data file of about 1 to 3 MB at this quality. English alone is the honest first step; the other languages a text may be in would each be fetched only when chosen.

The larger data in the same package (10.9 MB) reads a little better and is not worth four times the download.

## What it would cost a person

- Nothing until a scan is added. No page loads any of it before then, and the offline copy of the site would not hold it unless a scan has been read once.
- A first scan waits for about 6 MB. The page must say so before it starts, with the size, and let the person cancel.
- Reading is slow: in the order of seconds for each page on a laptop and longer on a phone, so a book of 300 pages is many minutes. It must run in a worker, show the page it is on, and be stoppable, keeping the pages read so far.
- The words never leave the device. The engine runs in the browser and asks no service for anything, once its files are fetched from this site.
- What comes out of a scan has mistakes. The cleanup that a pasted scan already gets (running heads, page numbers, stray marks) would run on it, and the preview would say it was read from pictures and should be checked.

## Recommendation

Use the three Apache-2.0 and MIT packages, English first, vendored by `scripts/vendor-libs.mjs` as the other libraries are, loaded only when a PDF turns out to have no text. Before building it, decide two things:

1. Whether about 9 MB in the repository and the deploy is acceptable for a feature few people will use. The alternative is to keep sending the person to an app of their own, which costs nothing and is what the page does now.
2. Which languages besides English are offered at the start, since each is a file of its own.

My own view: it is worth doing, English only at first, because a scanned book is the commonest thing a person cannot bring to the site, and nothing is paid by anyone who never adds one.

## As vendored (release 504)

December 13, 2026. The packages are `tesseract.js` 7.0.0, `tesseract.js-core` 7.0.0 (the version the wrapper asks for, and the newest the registry had; the 6.1.2 sizes above are replaced by these) and `@tesseract.js-data/eng` 1.0.0, installed at those pins by `scripts/vendor-libs.mjs` and copied unmodified to `src/assets/vendor/tesseract-7.0.0/`, one flat folder. Licence check: the two code packages are Apache-2.0 (their LICENSE files are copied), the data package is MIT with Apache-2.0 data, every part bundled in the wrapper's two files is MIT, Apache-2.0 or BSD, and the engine is built from Tesseract and Leptonica with libjpeg, libpng, libtiff, giflib, libwebp, zlib and openlibm, all permissive. The text "gpl" in the engine's binary is Leptonica's gnuplot helper names; nothing GPL, AGPL or LGPL is inside (openlibm's repository has LGPL test files, which are not compiled into the engine).

| File | Bytes |
|---|---|
| `tesseract.esm.min.js` (wrapper, ES module) | 63,220 |
| `worker.min.js` | 111,307 |
| `tesseract-core-simd-lstm.js` | 89,271 |
| `tesseract-core-simd-lstm.wasm` | 2,857,601 |
| `tesseract-core-lstm.js` | 89,261 |
| `tesseract-core-lstm.wasm` | 2,855,361 |
| `eng.traineddata.gz` | 2,952,873 |
| `LICENSE`, `LICENSE-core`, `NOTICES.txt` | 11,357, 11,358, 1,727 |

In the repository: 9,042,336 bytes (9.0 MB), the largest file 2.95 MB. A first read fetches 6,074,272 bytes with the faster instructions (6.07 MB; 6.07 MB without), once. No gate limits the vendor folder, the built site or one file, and no file is near the host's limit for one file. Not vendored: the engine's relaxed-SIMD builds (tried; no faster than the SIMD build on a laptop, +2.9 MB), the builds that carry the older engine, the `.wasm.js` loaders (the wasm inlined as text, 3.9 MB each), source maps, and the larger English data.

How it is wired: the wrapper's defaults point at a CDN, so `engine/scan-read.js` sets the worker, the engine and the data path to the folder, runs the worker from its address (the engine looks for its `.wasm` beside the worker, and a blob address would break that), and turns the wrapper's own database cache off. The page keeps the files in a Cache of its own, `gt-scan-reader-7.0.0`, when the person agrees to the download; `src/sw.njk` answers a request for them from it and its `activate` step spares that cache. No list every visitor fetches names the folder. The site sets no Content-Security-Policy, so a worker and WebAssembly from the site needed no change.

Measured on this machine (a cloud container, the gate's Chromium, a local server): the reader starts in about 0.25 s once kept (0.3 s on a first read, over a local connection); a page with six short lines takes 0.4 to 0.8 s; an ordinary page of book text (32 lines of 11 point type, about 400 words) 1.9 to 2.1 s; a very dense page (46 lines, 720 words) 3.3 to 3.9 s. Words right on the made-up pages: 99 percent for the ordinary page, 97.8 percent for the dense one. A phone is slower: see the release's entry in CHANGELOG.md for the slowed runs.
