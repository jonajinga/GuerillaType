# Scanned PDFs: the library's licence and size

December 13, 2026. This is the note that plans/your-texts.md asks for (decision 12) before a scanned PDF can be read. Nothing is added to the site by it. Adding the library waits for the coordinator's word.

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
