/* The HTML minifier, in worker threads and with a cache:
 * HTML_MIN_CACHE=<dir> in the build.
 *
 * Minifying every page (@sardine/eleventy-plugin-tinyhtml, html-minifier)
 * is three quarters of a build: 227 of 291 seconds in a release run on
 * 7 November 2026. It is a pure function of the page, so a page already
 * minified once is looked up instead, by a hash of its text and of the
 * minifier itself (both packages' versions and the plugin's own code).
 *
 * One wrinkle: every page names the build (?v=<Date.now()> on its CSS
 * and scripts), so no page would ever be the same twice. The build's
 * version is swapped for a fixed run of nines of the same length before
 * hashing and minifying, and swapped back after. Both are runs of digits
 * of one length, so the minifier treats them alike; a page that already
 * holds that run of nines is minified directly, uncached. Checked on
 * 7 November 2026: a warm-cache build's 4,771 files equal a plain
 * build's byte for byte, once each build's version stamp is set aside.
 *
 * The transform itself is the plugin's own: the plugin is handed a stand-
 * in config to collect it, so its options cannot drift from the plain
 * build's. scripts/release-check.mjs sets HTML_MIN_CACHE, and the Cloudflare
 * build has it on by default (CF_PAGES, eleventy.config.js), in the .cache
 * that Pages keeps between builds once its Build cache is on.
 *
 * A change to the layout changes every page, so every page misses. One
 * after another in the main thread, that was 60% of such a build, and a
 * deploy of December 22, 2026 took 24 minutes where Cloudflare Pages may
 * stop one at 20. So a page that misses is sent to a worker thread
 * (html-min-worker.mjs), one for each processor (HTML_MIN_JOBS sets
 * another number; 0 minifies in the main thread, as before). Eleventy
 * runs the templates side by side and each template's pages in turn, so
 * no more pages wait here than there are templates, and memory stays
 * bounded. A worker that dies hands its page to the main thread: a
 * build never fails, or ships a page unminified, for want of a worker.
 *
 * Usage (eleventy.config.js); an empty dir means workers and no cache:
 *   eleventyConfig.addPlugin(cachedMinifier(pluginTinyHtml, dir, () => BUILD_VERSION)); */
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, mkdirSync, renameSync, readdirSync, statSync, rmSync, utimesSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { createRequire } from "node:module";
import { Worker } from "node:worker_threads";
import { availableParallelism } from "node:os";

const require_ = createRequire(import.meta.url);

function versionOf(pkg) {
  try {
    let dir = dirname(require_.resolve(pkg));
    for (let i = 0; i < 5; i++, dir = dirname(dir)) {
      try { return JSON.parse(readFileSync(join(dir, "package.json"), "utf8")).version; } catch {}
    }
  } catch {}
  return "unknown";
}

/* The plugin's own transform, taken by handing it a stand-in config. */
export function transformOf(plugin) {
  let transform = null;
  plugin({
    namespace: (_name, fn) => fn(),
    addTransform: (_name, fn) => { transform = fn; },
  });
  if (typeof transform !== "function") throw new Error("html-min-cache: the minifier plugin added no transform");
  return transform;
}

/* The workers. run(html, outputPath) answers with the page minified. A
   page waits in a queue until a worker is free; the workers start with
   the first page and stop with close(). */
/* The most memory a worker's pages may hold: a page needs a tenth of it,
   and without a bound each worker let its garbage grow. */
const WORKER_MB = 384;
const WORKER = new URL("./html-min-worker.mjs", import.meta.url);
export function minifierPool(transform, jobs, worker = WORKER) {
  const idle = [], waiting = [], busy = new Map();
  let started = 0;
  const drop = (w) => {
    const job = busy.get(w);
    busy.delete(w);
    const i = idle.indexOf(w);
    if (i >= 0) idle.splice(i, 1);
    if (!w.gone) { w.gone = true; started--; }
    if (job) finish(job);
    next();
  };
  /* In the main thread, for a page whose worker failed. */
  const finish = (job) => { try { job.done(transform(job.html, job.outputPath)); } catch (e) { job.fail(e); } };
  const start = () => {
    const w = new Worker(worker, { resourceLimits: { maxOldGenerationSizeMb: WORKER_MB } });
    started++;
    w.unref();
    w.on("message", ({ out, error }) => {
      const job = busy.get(w);
      busy.delete(w);
      if (!busy.size) for (const x of idle) x.unref();
      w.unref();
      idle.push(w);
      if (job) { if (error == null) job.done(out); else finish(job); }
      next();
    });
    w.on("error", (e) => { console.warn("[html-min] a worker stopped:", e && e.message ? e.message : e); drop(w); });
    w.on("exit", () => drop(w));
    return w;
  };
  const next = () => {
    while (waiting.length) {
      const w = idle.pop() || (started < jobs ? start() : null);
      if (!w) return;
      const job = waiting.shift();
      busy.set(w, job);
      w.ref();
      w.postMessage({ html: job.html, outputPath: job.outputPath });
    }
  };
  return {
    run: (html, outputPath) => (jobs < 1 ? transform(html, outputPath) : new Promise((done, fail) => { waiting.push({ html, outputPath, done, fail }); next(); })),
    close: () => { for (const w of idle.splice(0)) w.terminate(); },
  };
}

export function cachedMinifier(plugin, dir, version) {
  const transform = transformOf(plugin);
  const asked = process.env.HTML_MIN_JOBS;
  const jobs = asked && /^\d+$/.test(asked) ? Number(asked) : Math.max(1, availableParallelism());
  const pool = minifierPool(transform, jobs);
  const isPage = (content, outputPath) => !!outputPath && String(outputPath).endsWith(".html") && typeof content === "string";
  if (!dir) {
    return (eleventyConfig) => {
      eleventyConfig.addTransform("tinyHTML", (content, outputPath) => (isPage(content, outputPath) ? pool.run(content, outputPath) : content));
      eleventyConfig.on("eleventy.after", () => pool.close());
    };
  }

  const root = resolve(dir);
  mkdirSync(root, { recursive: true });
  const salt = createHash("sha256")
    .update(`tinyhtml@${versionOf("@sardine/eleventy-plugin-tinyhtml")} html-minifier@${versionOf("html-minifier")}\0`)
    .update(String(transform))
    .digest("hex");

  /* Drop pages no build has asked for in two weeks. */
  const old = Date.now() - 14 * 24 * 3600 * 1000;
  for (const d of readdirSync(root, { withFileTypes: true })) {
    if (!d.isDirectory()) continue;
    for (const f of readdirSync(join(root, d.name))) {
      const p = join(root, d.name, f);
      try { if (statSync(p).mtimeMs < old) rmSync(p, { force: true }); } catch {}
    }
  }

  let hits = 0, misses = 0;
  return (eleventyConfig) => {
    eleventyConfig.addTransform("tinyHTML", async (content, outputPath) => {
      if (!isPage(content, outputPath)) return content;
      const v = String(version());
      const stand = "9".repeat(v.length);
      if (!/^\d+$/.test(v) || content.includes(stand)) return pool.run(content, outputPath);
      const plain = content.split(v).join(stand);
      const key = createHash("sha256").update(salt).update(plain).digest("hex");
      const file = join(root, key.slice(0, 2), `${key}.html`);
      let out;
      try {
        out = readFileSync(file, "utf8");
        const now = new Date();
        try { utimesSync(file, now, now); } catch {}
        hits++;
      } catch {
        out = await pool.run(plain, outputPath);
        misses++;
        try {
          mkdirSync(dirname(file), { recursive: true });
          const tmp = `${file}.${process.pid}.tmp`;
          writeFileSync(tmp, out);
          renameSync(tmp, file);
        } catch { /* a page not kept is minified again next time */ }
      }
      return out.split(stand).join(v);
    });
    eleventyConfig.on("eleventy.after", () => {
      pool.close();
      console.log(`[html-min-cache] ${hits} pages from the cache, ${misses} minified (${jobs} workers)`);
    });
  };
}
