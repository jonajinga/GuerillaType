/* Lighthouse: 95 or more for performance, accessibility, best practices and
   search, on one page of every template, at phone and at desktop settings.
   The owner's standard of 31 October 2026 (plans/app.md, section 5).

   It serves the built site itself, the way Cloudflare Pages does (brotli,
   the headers in _headers, the redirects in _redirects; see
   scripts/lib/prod-server.mjs), because a plain static server sends no
   compression and no cache headers and every score measured against it
   reads low. It speaks HTTP/2, as the live host does (since December 24,
   2026; docs/gates.md has the same build's scores under both). Then it
   runs Lighthouse on each page, one at a time (runs side
   by side disturb each other's timings).

   Lighthouse is not a dependency of the site: Cloudflare installs the
   dependencies on every deploy, and Lighthouse is large. It is fetched by
   npx, once, into npm's cache (version pinned below).

   Phone performance moves a few points from one run to the next. A page
   below the bar is run once more and the better run counts, so noise
   does not fail it and a real regression still does.

   Pages that need the open internet are measured as they are: a page whose
   score depends on a third party being quick is a page to fix.

   Usage:
     OG_SKIP=1 npm run build && npm run lighthouse
   Options (environment):
     LH_PAGES=/,/stats/     only these paths (default: every template)
     LH_FORMS=mobile        only phone, or only desktop (default: both)
     LH_MIN=95              the bar
     LH_HTTP1=1             serve over HTTP/1.1, as before, to compare
     CHROME_PATH=...        the browser (default: Playwright's Chromium)
     PORT=8790              the local server's port */
import { spawn, spawnSync } from "node:child_process";
import { existsSync, readdirSync, statSync, mkdtempSync, readFileSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "_site");
const LIGHTHOUSE = "lighthouse@12.8.2";
const MIN = Number(process.env.LH_MIN || 95);
const FORMS = (process.env.LH_FORMS || "mobile,desktop").split(",").map((s) => s.trim()).filter(Boolean);
const PORT = Number(process.env.PORT || 8790);
const HTTP2 = !process.env.LH_HTTP1;
const CATS = ["performance", "accessibility", "best-practices", "seo"];

if (!existsSync(join(SITE, "index.html"))) { console.log("No _site: run `OG_SKIP=1 npm run build` first."); process.exit(1); }

/* One page of every template: every top-level page, the first item of
   each kind of item page, the games, and the pages a link can open. */
function defaultPages() {
  const skip = new Set(["og", "assets", "data", "u", "r", "api", "fonts"]);
  const pages = ["/"];
  for (const d of readdirSync(SITE)) {
    const p = join(SITE, d);
    if (!skip.has(d) && statSync(p).isDirectory() && existsSync(join(p, "index.html"))) pages.push(`/${d}/`);
  }
  for (const d of ["library", "quotes", "poetry", "idioms", "parables", "wordlists"]) {
    const dir = join(SITE, d);
    if (!existsSync(dir)) continue;
    const first = readdirSync(dir).sort().find((x) => existsSync(join(dir, x, "index.html")));
    if (first) pages.push(`/${d}/${first}/`);
  }
  const practice = join(SITE, "practice");
  if (existsSync(practice)) for (const d of readdirSync(practice).sort()) {
    if (existsSync(join(practice, d, "index.html")) && d !== "game") pages.push(`/practice/${d}/`);
  }
  pages.push("/practice/game/?mode=sprint", "/practice/?lesson=1", "/practice/?mode=quote&quote=daily", "/r/", "/404.html");
  return [...new Set(pages)];
}
const PAGES = process.env.LH_PAGES ? process.env.LH_PAGES.split(",").map((s) => s.trim()).filter(Boolean) : defaultPages();

async function chromePath() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const { chromium } = await import("playwright");
  return chromium.executablePath();
}

function runOnce(url, form, chrome) {
  const args = ["-y", LIGHTHOUSE, url, `--chrome-path=${chrome}`, `--chrome-flags=--headless=new --no-sandbox --disable-gpu${HTTP2 ? " --ignore-certificate-errors" : ""}`,
    `--only-categories=${CATS.join(",")}`, "--output=json", "--output-path=stdout", "--quiet"];
  if (form === "desktop") args.push("--preset=desktop");
  const r = spawnSync("npx", args, { encoding: "utf8", maxBuffer: 256 * 1024 * 1024, timeout: 5 * 60 * 1000 });
  if (r.status !== 0 || !r.stdout) return { error: (r.stderr || String(r.error || "no output")).split("\n").slice(-3).join(" ") };
  const lhr = JSON.parse(r.stdout);
  const scores = Object.fromEntries(CATS.map((k) => [k, lhr.categories[k] && lhr.categories[k].score != null ? Math.round(lhr.categories[k].score * 100) : 0]));
  const lost = [];
  for (const k of CATS) for (const ref of lhr.categories[k].auditRefs) {
    const a = lhr.audits[ref.id];
    if (ref.weight > 0 && a.score != null && a.score < 0.9) lost.push(`${k}: ${a.title}${a.displayValue ? ` (${a.displayValue})` : ""}`);
  }
  return { scores, lost };
}

const server = spawn(process.execPath, [join(ROOT, "scripts", "lib", "prod-server.mjs"), SITE, String(PORT), ...(HTTP2 ? ["h2"] : [])], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 1500));
const BASE = `http${HTTP2 ? "s" : ""}://127.0.0.1:${PORT}`;
const chrome = await chromePath();
let pass = 0, fail = 0;
const failures = [];
console.log(`Lighthouse on ${PAGES.length} pages, ${FORMS.join(" and ")}, bar ${MIN}, over HTTP/${HTTP2 ? 2 : 1.1}\n`);
try {
  for (const path of PAGES) {
    for (const form of FORMS) {
      let best = runOnce(BASE + path, form, chrome);
      const low = (r) => r.error || Math.min(...Object.values(r.scores)) < MIN;
      if (low(best)) {
        const again = runOnce(BASE + path, form, chrome);
        if (!again.error && (best.error || Math.min(...Object.values(again.scores)) > Math.min(...Object.values(best.scores)))) best = again;
      }
      if (best.error) { fail++; failures.push(`${path} ${form}: ${best.error}`); console.log(`  FAIL  ${path} ${form}: Lighthouse did not finish: ${best.error}`); continue; }
      const line = CATS.map((k) => `${k.replace("best-practices", "bp").replace("performance", "perf").replace("accessibility", "a11y")} ${best.scores[k]}`).join("  ");
      if (low(best)) {
        fail++;
        failures.push(`${path} ${form}`);
        console.log(`  FAIL  ${path} ${form}: ${line}`);
        for (const l of best.lost.slice(0, 8)) console.log(`          ${l}`);
      } else { pass++; console.log(`  PASS  ${path} ${form}: ${line}`); }
    }
  }
} finally {
  server.kill();
}
if (failures.length) console.log(`\nBelow ${MIN}: ${failures.join(" | ")}`);
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
