/* The HTML minifier, with a cache: HTML_MIN_CACHE=<dir> in the build.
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
 * Usage (eleventy.config.js):
 *   eleventyConfig.addPlugin(cachedMinifier(pluginTinyHtml, dir, () => BUILD_VERSION)); */
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, mkdirSync, renameSync, readdirSync, statSync, rmSync, utimesSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { createRequire } from "node:module";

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

export function cachedMinifier(plugin, dir, version) {
  let transform = null;
  plugin({
    namespace: (_name, fn) => fn(),
    addTransform: (_name, fn) => { transform = fn; },
  });
  if (typeof transform !== "function") throw new Error("html-min-cache: the minifier plugin added no transform");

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
    eleventyConfig.addTransform("tinyHTML", (content, outputPath) => {
      if (!outputPath || !outputPath.endsWith(".html") || typeof content !== "string") return transform(content, outputPath);
      const v = String(version());
      const stand = "9".repeat(v.length);
      if (!/^\d+$/.test(v) || content.includes(stand)) return transform(content, outputPath);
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
        out = transform(plain, outputPath);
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
      console.log(`[html-min-cache] ${hits} pages from the cache, ${misses} minified`);
    });
  };
}
