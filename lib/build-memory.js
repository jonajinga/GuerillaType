/* What the build lets go of, so that it fits the host's memory
   (docs/runbook.md, "When something breaks"). Two things held most of it.

   1. The shared data. Eleventy gives every template a copy of all of
      src/_data, made anew object by object, and there are about 1,100
      templates, since each What's new note is one. It has one shortcut,
      in its own merge: an object that is frozen is handed on as it is.
      So each data file's object is frozen here, at its top alone, before
      Eleventy asks for it. A template only reads it; one that wrote to
      it would stop the build with an error.

   2. The finished pages. Eleventy keeps every page's text to the end,
      twice: as it was before its layout and as it was written. Here a
      page's text goes once its file is written, and whoever asks for it
      later (the "eleventy.after" listeners, by `result.content`) is
      given the file's own text. Eleventy has no setting for this, so its
      template class is taught it below. When a new version of Eleventy
      no longer has the parts named here, the build says so and goes on,
      with more memory: look here first after an update. */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

const plain = (v) => v !== null && typeof v === "object" && [Object.prototype, null].includes(Object.getPrototypeOf(v));
const still = (v) => (plain(v) ? Object.freeze(v) : v);

/** Freezes the data in `dir`: the JSON as it is read, and each module's
    default export, which every import of the module shares. */
export function shareData(eleventyConfig, dir) {
  eleventyConfig.addDataExtension("json", (text) => still(JSON.parse(text)));
  eleventyConfig.on("eleventy.before", async () => {
    for (const f of fs.readdirSync(dir)) if (/\.m?js$/.test(f)) still((await import(pathToFileURL(path.resolve(dir, f)).href)).default);
  });
}

/** Lets each page's text go once it is written. */
export async function letPagesGo() {
  const require = createRequire(import.meta.url);
  const at = path.join(path.dirname(require.resolve("@11ty/eleventy")), "Template.js");
  const Template = fs.existsSync(at) ? (await import(pathToFileURL(at).href)).default : null;
  const write = Template && Template.prototype._write;
  if (typeof write !== "function" || !/_cacheRenderedTransformsAndLayoutsPromise/.test(fs.readFileSync(at, "utf8"))) {
    console.warn("[build-memory] this Eleventy keeps its pages another way: see lib/build-memory.js");
    return;
  }
  if (write.letsGo) return;
  Template.prototype._write = async function (page, text) {
    const done = await write.call(this, page, text);
    if (!done) return done;
    /* A template that makes many pages writes them all; each page has a
       template of its own, which holds its text. */
    for (const t of new Set([this, page && page.template])) if (t) {
      delete t._cacheRenderedPromise;
      delete t._cacheRenderedTransformsAndLayoutsPromise;
    }
    if (page && "_templateContent" in page) page._templateContent = "";
    let own;
    Object.defineProperty(done, "content", { enumerable: true, configurable: true, get: () => own ?? fs.readFileSync(done.outputPath, "utf8"), set: (v) => { own = v; } });
    return done;
  };
  Template.prototype._write.letsGo = true;
}
