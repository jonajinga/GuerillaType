#!/usr/bin/env node
/* Asking a person to race (plans/racing.md, Asking): what it must hold.

     A. Without accounts nothing of it loads.
     B. With accounts, two signed-in friends, each in a browser of their own,
        with the local service:
        1. The one asked has a place for the line on the page from the start:
           a polite status, empty and hidden.
        2. Asked, they see one line on the page they are on, in the words the
           inbox uses, with Join, the one filled button of the line, and Not
           now; and nothing takes the focus.
        3. Not now takes the line away, and the asker's lobby says that the
           person cannot race now.
        4. A second ask from that person raises no line: it reaches the
           inbox alone.
        5. During a run nothing shows, and the service is asked nothing; when
           the run ends the line shows.
        6. With Tell me when someone asks me to race off, there is no line
           and no place for one.
        7. The list of friends offers Race beside a friend who is online.
     C. By its own lines: never in a child's place, one line from a person in
        ten minutes, Not now kept an hour, and an old ask in the inbox offers
        Race in the place of Join.

   Usage: GT_ACCOUNTS=1 BASE_URL=http://localhost:8765 npm run asking */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "./lib/gate-browser.mjs";
import { apiOf, localService, signIn } from "./lib/local-service.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const BASE = (process.env.BASE_URL || "http://localhost:8765").replace(/\/$/, "");
const read = (p) => readFileSync(join(ROOT, p), "utf8");
let pass = 0, fail = 0;
const chk = (ok, name, detail = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${detail !== "" && !ok ? "  " + String(detail).slice(0, 400) : ""}`); ok ? pass++ : fail++; };
const done = () => { console.log(`\n${fail ? "FAILED" : "ok"}: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); };

const browser = await chromium.launch();
const ACCOUNTS = !!apiOf(ROOT);

if (!ACCOUNTS) {
  console.log("\nA. Without accounts");
  const c = await browser.newContext(), p = await c.newPage(), asked = [];
  p.on("request", (r) => asked.push(r.url()));
  await p.goto(BASE + "/library/", { waitUntil: "load" });
  await p.waitForTimeout(1500);
  chk(!asked.some((u) => /ask-line/.test(u)) && !(await p.$(".ask-line")), "nothing of asking loads, and the page has no place for a line");
  await browser.close();
  done();
}

console.log("\nB. Two friends, with the local service");
const svc = await localService(ROOT, BASE, ["LIVE_ON:1"]);
const API = svc.api;
const api = (p, method, path, body) => p.evaluate(async ([a, m, pth, b]) => {
  const r = await fetch(a + pth, { method: m, credentials: "include", headers: b ? { "Content-Type": "application/json" } : {}, body: b ? JSON.stringify(b) : undefined });
  return { status: r.status, body: await r.json().catch(() => null) };
}, [API, method, path, body]);
const errors = [];
const person = async (name) => {
  const c = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
  const p = await c.newPage();
  p.on("pageerror", (e) => errors.push(`${name}: ${String(e).slice(0, 200)}`));
  const user = await signIn(p, BASE, API, `asking-${name}-${Date.now()}@example.com`);
  return { c, p, handle: user.handle };
};
/* Makes a race and asks, as Race beside a person does (social/online-now.js, raceWith), and opens its lobby. */
const ask = (from, to) => from.p.evaluate(async (h) => {
  const m = await import("/assets/js/net/inbox-api.js"), lv = await import("/assets/js/net/live-api.js");
  const made = await m.makeOpenDuel("words-25");
  await lv.makeLiveRace(made.code);
  await lv.askLiveRace(made.code, h);
  sessionStorage.setItem("gt-live-asked", JSON.stringify({ code: made.code, handle: h, at: Date.now() }));
  setTimeout(() => location.assign(`/practice/?live=${encodeURIComponent(made.code)}`), 0);
  return made.code;
}, to.handle);
const line = (p) => p.evaluate(() => {
  const b = document.querySelector(".ask-line");
  if (!b) return null;
  return { hidden: b.hidden, role: b.getAttribute("role"), live: b.getAttribute("aria-live"), say: (b.querySelector(".ask-line__say") || {}).textContent || "", join: (b.querySelector("a.btn") || {}).textContent || "", href: (b.querySelector("a.btn") || { getAttribute: () => "" }).getAttribute("href") || "", filled: b.querySelectorAll(".btn--primary").length, no: [...b.querySelectorAll("button")].map((x) => x.textContent), focus: b.contains(document.activeElement), sideways: document.documentElement.scrollWidth > innerWidth + 1 };
});
const shown = (p, ms = 80000) => p.waitForFunction(() => { const b = document.querySelector(".ask-line"); return !!b && !b.hidden; }, null, { timeout: ms, polling: 250 }).then(() => true, () => false);

try {
  const A = await person("a"), B = await person("b");
  await api(A.p, "POST", `/friends/${B.handle}`);
  await api(B.p, "POST", `/friends/${A.handle}`);

  await B.p.goto(BASE + "/library/", { waitUntil: "load" });
  await B.p.waitForSelector(".ask-line", { state: "attached", timeout: 15000 }).catch(() => {});
  const at0 = await line(B.p);
  chk(!!at0 && at0.hidden && at0.role === "status" && at0.live === "polite" && at0.say === "", "the page has a place for the line from the start: a polite status, empty and hidden", JSON.stringify(at0));

  await A.p.goto(BASE + "/race/", { waitUntil: "load" });
  const code = await ask(A, B);
  const came = await shown(B.p);
  const l = await line(B.p);
  chk(came && !!l && l.say === `${A.handle} asks you to race now.` && l.join === "Join" && l.href.endsWith(`?live=${encodeURIComponent(code)}`) && l.filled === 1 && l.no.length === 1 && l.no[0] === "Not now" && !l.focus && !l.sideways, "asked, they see one line on the page they are on, with Join and Not now, and nothing takes the focus", JSON.stringify(l));

  await A.p.waitForSelector("#tt-lr", { timeout: 20000 }).catch(() => {});
  await B.p.click(".ask-line button");
  const gone = await line(B.p);
  const told = await A.p.waitForFunction((h) => document.body.innerText.includes(`${h} cannot race now.`), B.handle, { timeout: 15000 }).then(() => true, () => false);
  chk(!!gone && gone.hidden && told, "Not now takes the line away, and the asker's lobby says that the person cannot race now", JSON.stringify(gone));

  await A.p.goto(BASE + "/race/", { waitUntil: "load" });
  await ask(A, B);
  const again = await shown(B.p, 70000);
  const kept = await api(B.p, "GET", "/inbox");
  const inInbox = !!(kept.body && Array.isArray(kept.body.notices) && kept.body.notices.some((n) => n.kind === "live_duel" && n.from === A.handle));
  chk(!again && inInbox, "a second ask from that person raises no line, and reaches the inbox", JSON.stringify({ again, inInbox }));

  /* During a run. The ask before this one is let grow stale first, and
     the line's own memory of this person is cleared, as if an hour had
     passed. */
  await B.p.waitForTimeout(25000);
  await B.p.evaluate(() => { localStorage.removeItem("gt:ask-line"); });
  await B.p.goto(BASE + "/library/", { waitUntil: "load" });
  await B.p.waitForSelector(".ask-line", { state: "attached", timeout: 15000 }).catch(() => {});
  await B.p.waitForTimeout(1500);
  const stale = await line(B.p);
  await B.p.evaluate(() => document.body.setAttribute("data-running", ""));
  const counts = [];
  B.p.on("request", (r) => { if (/\/inbox\/count/.test(r.url())) counts.push(Date.now()); });
  await A.p.goto(BASE + "/race/", { waitUntil: "load" });
  await ask(A, B);
  const during = await shown(B.p, 40000);
  const askedInRun = counts.length;
  await B.p.evaluate(() => document.body.removeAttribute("data-running"));
  const after = await shown(B.p, 35000);
  chk(!!stale && stale.hidden && !during && askedInRun === 0 && after, "an ask older than 90 seconds raises no line; during a run nothing shows and the service is asked nothing; when the run ends the line shows", JSON.stringify({ stale: stale && stale.hidden, during, askedInRun, after }));

  await B.p.evaluate(async () => { const m = await import("/assets/js/util/pref-write.js"); m.writePreference("raceAskLine", false); });
  await B.p.goto(BASE + "/library/", { waitUntil: "load" });
  await B.p.waitForTimeout(2500);
  chk(!(await B.p.$(".ask-line")), "with Tell me when someone asks me to race off, there is no line and no place for one");
  const sw = await B.p.goto(BASE + "/settings/account/", { waitUntil: "load" }).then(() => B.p.waitForTimeout(2000)).then(() => B.p.evaluate(() => { const x = document.getElementById("pref-raceAskLine"), lab = x && document.getElementById(x.getAttribute("aria-labelledby")); return x ? { on: x.checked, label: lab ? lab.textContent.replace(/\s+/g, " ").trim() : "" } : null; }));
  chk(!!sw && /Tell me when someone asks me to race/.test(sw.label) && sw.on === false, "the switch stands in Settings under Account, by its name, and shows what was chosen", JSON.stringify(sw));

  await A.p.goto(BASE + "/library/", { waitUntil: "load" });
  await A.p.waitForTimeout(2500);
  await B.p.goto(BASE + "/you/friends/", { waitUntil: "load" });
  const race = await B.p.waitForSelector('[data-action="race"]', { timeout: 20000 }).then((x) => x.getAttribute("aria-label"), () => null);
  chk(race === `Race ${A.handle}`, "the list of friends offers Race beside a friend who is online", String(race));

  chk(errors.length === 0, "no page errors", errors.join(" | "));
} catch (e) {
  chk(false, "the two browsers ran to the end", String(e && e.stack || e).slice(0, 600));
} finally {
  await browser.close();
  svc.stop();
}

console.log("\nC. By its own lines");
{
  const al = read("src/assets/js/social/ask-line.js"), ib = read("src/assets/js/pages/inbox-page.js"), rt = read("workers/api/src/live/routes.ts"), mn = read("src/assets/js/main.js");
  chk(/if \(!uid \|\| !main \|\| childsPlace\(\) \|\| OWN_PAGES\.has\(document\.body\.dataset\.page\) \|\| /.test(al) && /hasAttribute\("data-signed-in"\)\) \{[\s\S]{0,400}ask-line\.js/.test(mn), "never signed out, never in a child's place, and never on the pages that show an ask themselves");
  chk(/if \(running\(\) && !box\.hidden\) \{ box\.style\.visibility = "hidden";/.test(al) && /if \(running\(\)\) return; if \(empty\) clear\(\);/.test(al), "a line that goes during a run keeps its room until the run ends, so the text being typed does not move");
  chk(/NOT_NOW_MS = 60 \* 60_000/.test(al) && /ONCE_MS = 10 \* 60_000/.test(al) && /keep\(ask\.from, Date\.now\(\) \+ ONCE_MS\)/.test(al) && /keep\(ask\.from, Date\.now\(\) \+ NOT_NOW_MS\)/.test(al) && /if \(shown \|\| quiet\(ask\.from\)\) return;/.test(al), "one line at a time, one from a person in ten minutes whatever was answered, and Not now kept an hour");
  chk(/if \(document\.hidden \|\| running\(\) \|\| shown \|\| now - touched > HERE_MS \|\| now - asked < \(back \? FLOOR_MS : EVERY_MS - 2000\)\) return;/.test(al) && /EVERY_MS = 60_000/.test(al) && /HERE_MS = 5 \* 60_000/.test(al) && /FRESH_MS = 90_000/.test(al) && /\[\?&\]\(live\|room\|watch\)=/.test(al), "the service is asked once a minute at most, for a person who is there, never out of view, during a run, or on a page that holds a room; and an ask stands 90 seconds");
  chk(/at most once every two minutes, or once a minute while the tab is in view, a key or a pointer has moved in the last five minutes, and Tell me when someone asks me to race is on/.test(read("src/privacy.md")) && /Tell me when someone asks me to race, in Settings under Account, turns that off/.test(read("src/privacy.md")), "the privacy page says how often the count is asked for, in one sentence, and how to turn the line off");
  chk(/ASK_OLD_MS = 10 \* 60_000/.test(ib) && /action\("Race", "race"/.test(ib) && /r\.online \|\| !r\.race/.test(ib.replace(/!r\.online/, "r.online")), "an old ask in the inbox offers Race, while its asker is online and may be asked, in the place of Join");
  chk(/UPDATE notices SET seen = 1 WHERE user_id = \? AND kind = 'live_duel' AND ref = \? AND seen = 0/.test(rt) && /if \(held\.meta\.changes\) await roomOf\(env, code\)\.declined\(user\.handle\);/.test(rt), "only the one who holds the ask may say Not now to a race, and once");
}
done();
