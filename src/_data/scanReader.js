/* The sizes of the text reader's files, read from the files themselves
   at build time (src/assets/vendor/tesseract-<version>/, written by
   scripts/vendor-libs.mjs). Add a text (src/texts-add.njk) writes them
   on the page as numbers, so that the question asked before a scanned
   PDF is read can say how much would be fetched, and the sentence stays
   true when the files change. Nothing here names a file the page loads:
   engine/scan-read.js is the one module that does, and it asks for none
   of them until a person presses Read the pages. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export default () => {
  const vendor = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "assets", "vendor");
  const dir = fs.readdirSync(vendor).filter((d) => /^tesseract-\d/.test(d)).sort().pop();
  const sizes = {};
  if (dir) for (const f of fs.readdirSync(path.join(vendor, dir))) {
    if (/\.(js|wasm|gz)$/.test(f)) sizes[f] = fs.statSync(path.join(vendor, dir, f)).size;
  }
  /* What a first read fetches in a browser with the faster instructions
     (nearly all): the wrapper, its worker, that build of the engine and
     the English data. The guide says it in megabytes; the page names the
     size for the build the browser needs. */
  const first = ["tesseract.esm.min.js", "worker.min.js", "tesseract-core-simd-lstm.js", "tesseract-core-simd-lstm.wasm", "eng.traineddata.gz"];
  const bytes = first.reduce((n, f) => n + (sizes[f] || 0), 0);
  return { sizes, json: JSON.stringify(sizes), mb: (bytes / 1e6).toFixed(1) };
};
