/* Copy the libraries the site used to fetch from other servers into the
   site itself (the owner's decision of 31 October 2026, plans/app.md 34):
   D3 (the stats charts), Tippy with Popper (tooltips), fflate (EPUB
   import) and PDF.js with its worker (PDF import). They came from
   esm.sh; served from here they are faster, keep working when that
   server does not, and no visit reaches a third party for code.
   instant.page was on the same list and was removed instead, since
   src/assets/js/prefetch.js already did its job. Release 110 added
   anime.js (motion in Star Shooter) and fireworks-js (its new personal
   best), both MIT, which never came from another server.

   esm.sh's builds import their own dependencies from esm.sh, so each
   library is installed from npm at a pinned version into a scratch
   folder and bundled into one self-contained ES module with esbuild (a
   devDependency, as for the share card's renderer). PDF.js ships as
   single ES modules and is copied as it is.
   Each folder carries the version in its name, so a new version can never
   be mixed with a cached old one, and holds the library's licence.

   Writes src/assets/vendor/<name>-<version>/.
   Run: node scripts/vendor-libs.mjs   (needs the network) */
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, copyFileSync, writeFileSync, existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const VENDOR = join(ROOT, "src", "assets", "vendor");
const LIBS = {
  d3: "7.9.0",
  "tippy.js": "6.3.7",
  fflate: "0.8.2",
  "pdfjs-dist": "4.5.136",
  animejs: "4.5.0",
  "fireworks-js": "2.10.8",
  // The text reader for a scanned PDF (release 504; notes/scanned-pdfs.md).
  // The wrapper asks for the engine at ^7.0.0; it is pinned here to the
  // exact version the lock gave, as the data package is.
  "tesseract.js": "7.0.0",
  "tesseract.js-core": "7.0.0",
  "@tesseract.js-data/eng": "1.0.0",
};

const work = mkdtempSync(join(tmpdir(), "gt-vendor-"));
writeFileSync(join(work, "package.json"), JSON.stringify({ name: "gt-vendor", private: true }));
execFileSync("npm", ["install", "--no-audit", "--no-fund", "--silent", ...Object.entries(LIBS).map(([n, v]) => `${n}@${v}`)], { cwd: work, stdio: "inherit" });
const mod = (p) => join(work, "node_modules", p);

function licence(pkg, out) {
  const dir = mod(pkg);
  const file = readdirSync(dir).find((f) => /^licen[cs]e/i.test(f));
  if (!file) throw new Error(`${pkg} has no licence file`);
  copyFileSync(join(dir, file), join(out, "LICENSE"));
}
async function bundle(name, version, entrySource, outFile, licences) {
  const out = join(VENDOR, `${name}-${version}`);
  mkdirSync(out, { recursive: true });
  const entry = join(work, `${name}-entry.mjs`);
  writeFileSync(entry, entrySource);
  await esbuild.build({ entryPoints: [entry], bundle: true, format: "esm", minify: true, target: "es2020",
    outfile: join(out, outFile), nodePaths: [join(work, "node_modules")], legalComments: "eof" });
  for (const l of licences) licence(l, out);
  console.log(`  ${name}-${version}/${outFile}`);
}

await bundle("d3", LIBS.d3, 'export * from "d3";\n', "d3.js", ["d3"]);
await bundle("tippy", LIBS["tippy.js"], 'export { default } from "tippy.js";\nexport * from "tippy.js";\n', "tippy.js", ["tippy.js"]);
// Popper's licence travels with Tippy's bundle, which contains it. No
// .md extension: Eleventy would build a Markdown file here into a page.
copyFileSync(join(mod("@popperjs/core"), "LICENSE.md"), join(VENDOR, `tippy-${LIBS["tippy.js"]}`, "LICENSE-popper"));
await bundle("fflate", LIBS.fflate, 'export * from "fflate";\n', "fflate.js", ["fflate"]);
// anime.js: only what Star Shooter uses (animate), so the file is a
// fraction of the whole library. Add a name here before a page imports it.
await bundle("animejs", LIBS.animejs, 'export { animate } from "animejs";\n', "anime.js", ["animejs"]);
await bundle("fireworks", LIBS["fireworks-js"], 'export { Fireworks } from "fireworks-js";\n', "fireworks.js", ["fireworks-js"]);

{
  const out = join(VENDOR, `pdfjs-${LIBS["pdfjs-dist"]}`);
  mkdirSync(out, { recursive: true });
  for (const f of ["pdf.min.mjs", "pdf.worker.min.mjs"]) {
    if (!existsSync(join(mod("pdfjs-dist"), "build", f))) throw new Error(`pdfjs-dist has no build/${f}`);
    copyFileSync(join(mod("pdfjs-dist"), "build", f), join(out, f));
  }
  licence("pdfjs-dist", out);
  console.log(`  pdfjs-${LIBS["pdfjs-dist"]}/pdf.min.mjs, pdf.worker.min.mjs`);
}

/* The text reader for a scanned PDF (release 504). Loaded only when a
   person chooses a scanned PDF and presses Read the pages (engine/scan-read.js
   names this folder; nothing else does). One flat folder, because the
   engine's loader looks for its wasm beside the worker's own address.
   Only what is served: the wrapper (ES module build), its worker, the
   engine in the two builds a browser may need (with and without SIMD,
   both the LSTM-only builds), and the English data at the smaller
   quality (4.0.0_best_int). No source maps, docs or larger data. The
   wrapper's defaults point at a CDN; engine/scan-read.js sets every path
   to this folder. */
{
  const out = join(VENDOR, `tesseract-${LIBS["tesseract.js"]}`);
  mkdirSync(out, { recursive: true });
  const put = (from, to) => {
    if (!existsSync(from)) throw new Error(`missing ${from}`);
    copyFileSync(from, join(out, to));
  };
  const wrap = mod("tesseract.js");
  const core = mod("tesseract.js-core");
  put(join(wrap, "dist", "tesseract.esm.min.js"), "tesseract.esm.min.js");
  put(join(wrap, "dist", "worker.min.js"), "worker.min.js");
  for (const f of ["tesseract-core-simd-lstm.js", "tesseract-core-simd-lstm.wasm", "tesseract-core-lstm.js", "tesseract-core-lstm.wasm"]) put(join(core, f), f);
  put(join(mod("@tesseract.js-data/eng"), "4.0.0_best_int", "eng.traineddata.gz"), "eng.traineddata.gz");
  // Licences. No .md extension: Eleventy would build a Markdown file here into a page.
  put(join(wrap, "LICENSE.md"), "LICENSE");
  put(join(core, "LICENSE"), "LICENSE-core");
  const bundled = ["tesseract.min.js.LICENSE.txt", "worker.min.js.LICENSE.txt"].map((f) => readFileSync(join(wrap, "dist", f), "utf8").trim());
  writeFileSync(join(out, "NOTICES.txt"), [
    `Text reader for a scanned PDF, as vendored by scripts/vendor-libs.mjs.`,
    ``,
    `tesseract.js ${LIBS["tesseract.js"]}: Apache-2.0 (LICENSE). The wrapper and its worker, tesseract.esm.min.js and worker.min.js, bundle these, each under its own licence: bmp-js (MIT), idb-keyval (Apache-2.0), is-url (MIT), regenerator-runtime (MIT), wasm-feature-detect (Apache-2.0), zlib.js (MIT), and the buffer and ieee754 modules (MIT and BSD-3-Clause). The notices their own builds carry:`,
    ``,
    ...bundled.flatMap((b) => [b, ``]),
    `tesseract.js-core ${LIBS["tesseract.js-core"]}: Apache-2.0 (LICENSE-core). The engine, tesseract-core-simd-lstm and tesseract-core-lstm (each a loader and a WebAssembly file), is Tesseract (Apache-2.0) built with Leptonica (BSD-2-Clause), libjpeg (IJG licence), libpng (libpng licence), libtiff (libtiff licence), giflib (MIT), libwebp (BSD-3-Clause), zlib (zlib licence) and openlibm (MIT, ISC and BSD-2-Clause; its LGPL test files are not part of the build), with the loader written by Emscripten (MIT).`,
    ``,
    `@tesseract.js-data/eng ${LIBS["@tesseract.js-data/eng"]}: the package is MIT. eng.traineddata.gz is the English recognition data of Tesseract's "best" set in its integer form (4.0.0_best_int), Apache-2.0.`,
    ``,
  ].join("\n"));
  const sizes = readdirSync(out).sort().map((f) => `${f} ${statSync(join(out, f)).size}`);
  console.log(`  tesseract-${LIBS["tesseract.js"]}/ ${sizes.join(", ")}`);
}
