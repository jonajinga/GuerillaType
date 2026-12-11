/* Run the harness over a list of pages in one state.
   node run.mjs --base=http://localhost:8800 --pages=pages.json --device=390|1440 --tag=off-cold --out=DIR
        [--state=state.json] [--sw] [--visits=2] [--scheme=dark] [--shard=0/3] [--only=/a/,/b/] [--keep] */
import { readFileSync, writeFileSync, appendFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";
import { measure, PHONE, DESK } from "./harness.mjs";
const arg = (n, d) => { const a = process.argv.find((x) => x.startsWith(`--${n}=`)); return a ? a.slice(n.length + 3) : (process.argv.includes(`--${n}`) ? true : d); };
const base = arg("base"), device = arg("device") === "390" ? PHONE : DESK, tag = arg("tag"), out = arg("out");
let pages = JSON.parse(readFileSync(arg("pages"), "utf8"));
const only = arg("only"); if (only) { const set = new Set(String(only).split(",")); pages = pages.filter((p) => set.has(p.path)); }
const [si, sn] = String(arg("shard", "0/1")).split("/").map(Number);
pages = pages.filter((_, i) => i % sn === si);
const state = arg("state") ? JSON.parse(readFileSync(arg("state"), "utf8")) : null;
/* A state saved on one address is used on another (the same build served with other caching rules). */
if (state) for (const o of state.origins || []) if (/^https?:\/\/localhost:88[0-2]\d$/.test(o.origin)) o.origin = base;
mkdirSync(out, { recursive: true });
const file = join(out, `${tag}-${device.name}.jsonl`);
const done = new Set(existsSync(file) ? readFileSync(file, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l).path) : []);
const browser = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH || undefined, args: ["--ignore-certificate-errors"] });
for (const p of pages) {
  if (done.has(p.path)) continue;
  const label = `${tag}-${device.name}-` + (p.path.replace(/[^a-z0-9]+/gi, "_").replace(/^_|_$/g, "") || "home");
  let r;
  try {
    r = await measure(browser, { base, path: p.path, device, label, out: join(out, "img"), sw: !!arg("sw"), visits: Number(arg("visits", 1)), colorScheme: arg("scheme", "light"), reducedMotion: arg("motion", "no-preference"), keepFrames: !!arg("keep"), contextExtra: state ? { storageState: state } : {} });
  } catch (e) { r = { label, path: p.path, device: device.name, err: String(e).slice(0, 300) }; }
  r.tpl = p.tpl; r.tag = tag;
  appendFileSync(file, JSON.stringify(r) + "\n");
  const pr = r.probe || {}, A = pr.A || {};
  const cls = (A.shifts || []).filter((s) => !s.input).reduce((n, s) => n + s.v, 0);
  console.log(`${tag} ${device.name} ${p.path}  fcp ${A.paints ? A.paints["first-contentful-paint"] : "?"}  lcp ${A.lcp ? A.lcp.at : "?"}  cls ${cls.toFixed(3)}  changes ${r.frames ? r.frames.changeCount : "?"}  complete ${r.frames ? r.frames.complete : "?"}  navs ${r.navs}  err ${(r.console || []).length}/${(r.failed || []).length} ${r.err || ""}`);
}
await browser.close();
