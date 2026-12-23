/* A link pressed while a new release takes over opens its page.

   After a release, a returning browser holds two service workers for a
   while: the old one, still in charge, and the new one, waiting. The
   browser hands over once the old one has been idle, which can take 30
   seconds, and the new one then needs about a second to start. A person
   may press a link at any moment of that.

   Why a gate of its own (December 23, 2026): check-upgrade now and then
   met a page that never opened, pressed just then. The cause was the
   test's own debugger. Playwright attaches one to every service worker,
   an old worker with a debugger never goes idle, and the page it was
   asked for last is lost as it goes. A visitor's browser has no
   debugger, so this gate has none either: it starts the browser as a
   person would, and the pages press their own links and report to the
   server.

   How: each trial is a fresh browser with an address of its own
   (t1.localhost, t2.localhost), so one server knows which release each
   one sees. It opens the site under the old worker, then meets this
   build, and presses a link: while the new worker waits, as the old one is
   let go, or as the new one takes over. The old worker is kept busy, for
   the first two, by an answer that is slow to come, as on a poor
   connection. The old worker is the one the
   live site serves today, and, for every other trial or when the live
   site is out of reach, this build's own under an older name.

   What must hold:
     A. Every link pressed opens its page within 10 seconds.
     B. Enough of the presses really fell in the handover.
     C. The page a person is on is never loaded again behind them.

   Usage:
     OG_SKIP=1 npm run build
     node scripts/check-handover.mjs     # SITE=<dir> tests another build,
                                         # TRIALS=<n> presses more links */
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { extname, join, normalize, resolve, sep } from "node:path";
import { chromium } from "playwright";

const TASK = "handover";
const PORT = Number(process.env.PORT) || 8100 + ([...TASK].reduce((a, c) => a + c.charCodeAt(0), 0) % 600);
const ROOT = resolve(process.env.SITE || "_site");
const LIVE = (process.env.UPGRADE_FROM || "https://guerillatype.com").replace(/\/$/, "");
const TRIALS = Number(process.env.TRIALS) || 16;
const AT_ONCE = 4;
const OPENS_IN = 10000;   // ms a pressed link may take
const GIVE_UP = 100000;   // ms a whole trial may take
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  " + extra : ""}`); ok ? pass++ : fail++; };

const newWorker = await readFile(join(ROOT, "sw.js"), "utf8").catch(() => "");
if (!newWorker) { console.log("  FAIL  _site/sw.js is missing: build first"); process.exit(1); }
const ownOld = newWorker.replace(/const CACHE_VERSION = "[^"]*"/, 'const CACHE_VERSION = "1"');
if (ownOld === newWorker) { console.log("  FAIL  the worker's version was not found, so no older one can be made"); process.exit(1); }
const liveOld = await fetch(LIVE + "/sw.js", { signal: AbortSignal.timeout(15000) })
  .then(async (r) => (r.ok && /javascript/.test(r.headers.get("content-type") || "") ? r.text() : "")).catch(() => "");
console.log(`  ....  the old worker: ${liveOld ? "the live site's, and " : ""}this build's under an older name`);

/* What each page does. It runs in the browser, first on every page. */
function drive(trial) {
  const tell = (m) => fetch(`http://localhost:${location.port}/__tell/${trial.id}/${encodeURIComponent(m)}`, { mode: "no-cors", keepalive: true }).catch(() => {});
  const step = new URLSearchParams(location.search).get("step") || "first";
  const S = navigator.serviceWorker;
  tell("page " + step);
  const state = (r) => (r && r.installing ? "installing" : r && r.waiting ? "waiting" : r && r.active ? r.active.state : "none");
  addEventListener("load", async () => {
    if (step === "first" || step === "second") {
      await S.ready;
      while (!S.controller || (await caches.keys()).length < 2) await new Promise((r) => setTimeout(r, 100));
      if (step === "first") { location.href = "/settings/?step=second"; return; }
      setTimeout(() => { tell("release"); setTimeout(() => { location.href = "/?step=new"; }, 300); }, 1200);
      return;
    }
    if (step !== "new") { tell("arrived"); return; }
    let started = false, pressed = false;
    const press = (ms) => {
      if (started) return;
      started = true;
      setTimeout(async () => { if (pressed) return; pressed = true; tell("press " + state(await S.getRegistration())); location.href = "/lessons/?step=arrived"; }, ms);
    };
    const was = S.controller;
    if (trial.slow) fetch("/data/slow-answer.json?ms=" + trial.slow).catch(() => {});
    setInterval(async () => {
      const now = state(await S.getRegistration());
      if (now === "waiting" && trial.kind === "waits") press(trial.after);
      if (now === "activating" || S.controller !== was) press(trial.kind === "takes over" ? trial.after : 0);
    }, 10);
    /* The old worker is let go when the slow answer has come: press within a fifth of a second of it, before or after. */
    if (trial.kind === "is let go") press(trial.slow - 200 + trial.after % 400);
  });
}

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".ico": "image/x-icon", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json" };
const trials = new Map();
const server = createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  if (url.pathname.startsWith("/__tell/")) {
    const [, , id, m] = url.pathname.split("/");
    res.writeHead(204, { "access-control-allow-origin": "*" }); res.end();
    trials.get(id)?.hear(decodeURIComponent(m));
    return;
  }
  const trial = trials.get(String(req.headers.host).split(".")[0]);
  if (url.pathname === "/data/slow-answer.json") {
    await wait(Number(url.searchParams.get("ms")) || 0);
    res.writeHead(200, { "content-type": TYPES[".json"] });
    return res.end("{}");
  }
  let p = decodeURIComponent(url.pathname);
  if (p.endsWith("/")) p += "index.html";
  const file = normalize(join(ROOT, p));
  if (!trial || !file.startsWith(ROOT + sep)) { res.writeHead(404); return res.end(); }
  try {
    let body = p === "/sw.js" ? (trial.released ? newWorker : trial.old) : await readFile(file);
    if (extname(file) === ".html") body = String(body).replace(/<meta charset[^>]*>/i, (m) => `${m}<script>(${drive})(${JSON.stringify({ id: trial.id, kind: trial.kind, after: trial.after, slow: trial.slow })})</script>`);
    /* The rule src/_headers gives scripts and styles, and Pages' own for the rest. */
    const held = /\.(js|css)$/.test(p) && p !== "/sw.js" ? "public, max-age=300, must-revalidate" : "public, max-age=0, must-revalidate";
    res.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream", "cache-control": held });
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise((r) => server.listen(PORT, r));

const program = process.env.GT_CHROMIUM_PATH || chromium.executablePath();
if (!(await stat(program).catch(() => null))) { console.log(`  FAIL  no browser at ${program}: set GT_CHROMIUM_PATH`); process.exit(1); }
async function run(i) {
  /* Of every four presses, one in the wait, two close to its end, and one as the new worker takes over. */
  const kind = ["waits", "takes over", "is let go", "is let go"][i % 4];
  const slow = kind === "takes over" ? 0 : 9000;
  const after = kind === "waits" ? 100 + (i * 977) % 2500 : (i * 137) % 900;
  const trial = { id: "t" + i, kind, after, slow, old: liveOld && i % 8 < 4 ? liveOld : ownOld, released: false, pages: 0, at: 0, state: "", took: null };
  const dir = await mkdtemp(join(tmpdir(), "gt-handover-"));
  const end = new Promise((done) => {
    trial.hear = (m) => {
      if (m === "release") trial.released = true;
      if (m === "page new") trial.pages++;
      if (m.startsWith("press ")) { trial.at = Date.now(); trial.state = m.slice(6); setTimeout(done, OPENS_IN); }
      if (m === "arrived" && trial.at) { trial.took = Date.now() - trial.at; done(); }
    };
    setTimeout(done, GIVE_UP).unref();
  });
  trials.set(trial.id, trial);
  const c = spawn(program, ["--headless=new", "--no-sandbox", "--disable-gpu", "--no-first-run", "--window-size=1280,900",
    "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE *.localhost", `--user-data-dir=${dir}`, `http://${trial.id}.localhost:${PORT}/`], { stdio: "ignore", detached: true });
  c.on("error", () => {});
  await end;
  try { process.kill(-c.pid, "SIGKILL"); } catch { /* gone already */ }
  await wait(300);
  await rm(dir, { recursive: true, force: true }).catch(() => {});
  return trial;
}

const all = [];
let next = 0;
await Promise.all(Array.from({ length: AT_ONCE }, async () => { while (next < TRIALS) all.push(await run(next++)); }));
const say = (t) => `${t.id} ${t.kind}, ${t.after} ms, worker ${t.state || "never seen"}: ${t.took === null ? (t.at ? "never opened" : "never pressed") : t.took + " ms"}`;
if (process.env.ALL) for (const t of all) console.log("  ....  " + say(t));

const lost = all.filter((t) => t.took === null);
chk(!lost.length, `A. every link pressed as a release takes over opens its page (${all.length} presses, the slowest ${Math.max(...all.map((t) => t.took || 0))} ms)`, lost.map(say).join("; "));
const waiting = all.filter((t) => t.state === "waiting").length, taking = all.filter((t) => t.state === "activating").length;
chk(waiting >= 2 && taking >= 2, "B. links were pressed while the new worker waited and as it took over", `${waiting} waiting, ${taking} taking over, of ${all.length}`);
const again = all.filter((t) => t.pages > 1);
chk(!again.length, "C. the page in view is never loaded again behind the person", again.map((t) => `${t.id}: ${t.pages}`).join(", "));

server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
