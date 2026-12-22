#!/usr/bin/env node
/* check-account-invite: a more inviting way in, and back where you were
   (release 106).

     N. Node only. inviteDue: never without accounts, never signed in,
        never for a failed run or one under 10 wpm or 90% accuracy, never
        within a week of the last time, never once put away.
     A. Accounts ON, in a browser: a good run signed out ends with the
        card, whose Create an account carries the page; Not now puts it
        away for good; the next good run within the week has none;
        signed in there is none.
     B. The sign-in page opens with what an account adds, in three lines.
     C. returnPath takes only a path of this site, never this page, a
        page of the account service, another host or a scheme.
   Accounts OFF: no card after a good run.

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-account-invite.mjs */
import site from "../src/_data/site.js";
import { inviteDue } from "../src/assets/js/social/account-invite.js";
import { chromium } from "./lib/gate-browser.mjs";
import { engineReady } from "./lib/settled.mjs";

let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => { ok ? pass++ : fail++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 240) : ""}`); };
const ON = !!site.accounts.enabled;

console.log("\nN. when the card is due");
{
  const good = { wpm: 60, accuracy: 96 };
  const base = { accounts: true, signedIn: false, state: {}, now: 1e12 };
  chk(inviteDue(good, base) === true, "a good run, signed out, with accounts: due");
  chk(inviteDue(good, { ...base, accounts: false }) === false, "never without accounts");
  chk(inviteDue(good, { ...base, signedIn: true }) === false, "never signed in");
  chk(inviteDue({ ...good, failed: true }, base) === false, "never for a failed run");
  chk(inviteDue({ wpm: 9, accuracy: 99 }, base) === false && inviteDue({ wpm: 80, accuracy: 89 }, base) === false, "never under 10 wpm or 90% accuracy");
  chk(inviteDue(good, { ...base, state: { last: 1e12 - 6 * 864e5 } }) === false && inviteDue(good, { ...base, state: { last: 1e12 - 8 * 864e5 } }) === true, "at most once a week");
  chk(inviteDue(good, { ...base, state: { dismissed: true } }) === false, "never once put away");
}

const B = (process.env.BASE_URL || "").replace(/\/$/, "");
if (!B) { console.log(`\n${pass} passed, ${fail} failed   (browser part needs BASE_URL)`); process.exit(fail ? 1 : 0); }

const browser = await chromium.launch();
async function typeTheTest(page) {
  const text = await page.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
  await page.clock.pauseAt(new Date(Date.parse("2026-11-21T12:00:00Z") + 60 * 60 * 1000));
  await page.focus("#tt-input");
  for (const ch of text) { await page.keyboard.type(ch); await page.clock.runFor(60); }
  await page.clock.runFor(2000);
  await page.clock.resume();
  await page.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 });
}
async function run(ctx) {
  const p = await ctx.newPage();
  await p.clock.install({ time: new Date("2026-11-21T12:00:00Z") });
  await p.goto(B + "/practice/?mode=words&words=10&lang=en-1k", { waitUntil: "load" });
  await p.waitForSelector("#tt-text .tt-char", { timeout: 15000 });
  /* The words are drawn before the test can take a key: typed then, the
     run lost its first letters and never ended. */
  await engineReady(p);
  await typeTheTest(p);
  /* The card's last part, the offer, comes a moment after the card; a
     check that there is none reads after the same moment. */
  await p.waitForSelector("#tt-account-invite", { timeout: ON ? 3000 : 300 }).catch(() => {});
  return p;
}
const card = (p) => p.evaluate(() => {
  const c = document.getElementById("tt-account-invite");
  if (!c) return null;
  const a = c.querySelector("a");
  return { title: c.querySelector("h3").textContent, href: a.getAttribute("href"), text: a.textContent.trim(), dismiss: !!c.querySelector("[data-invite-dismiss]") };
});

if (!ON) {
  console.log("\nAccounts OFF");
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
  const p = await run(ctx);
  chk((await card(p)) === null, "no card after a good run");
  await ctx.close();
} else {
  console.log("\nA. the card after a good run");
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", hasTouch: true, isMobile: true });
  const errs = [];
  ctx.on("weberror", (e) => errs.push(String(e.error())));
  let p = await run(ctx);
  chk((await card(p)) === null, "a person's first run of all ends with no card: the result stands alone");
  await p.close();
  p = await run(ctx);
  const a = await card(p);
  const place = await p.evaluate(() => { const c = document.getElementById("tt-account-invite"), r = document.getElementById("tt-results"); return !!c && !r.contains(c) && c.previousElementSibling === r && c.getBoundingClientRect().top >= r.getBoundingClientRect().bottom - 1; });
  chk(place, "it stands under the results, not in them");
  chk(!!a && a.text === "Create an account" && a.dismiss && a.href.startsWith("/you/account/?from=%2Fpractice%2F"), "signed out, a good run ends with the card, and its link carries the page", JSON.stringify(a));
  await p.click("#tt-account-invite [data-invite-dismiss]");
  chk((await card(p)) === null, "Not now puts it away");
  const kept = await p.evaluate(() => JSON.parse(localStorage.getItem("tt:account-invite") || "null"));
  chk(!!kept && kept.dismissed === true && Number(kept.last) > 0, "and says so in this browser", JSON.stringify(kept));
  await p.close();
  p = await run(ctx);
  chk((await card(p)) === null, "the next good run has no card");
  await p.evaluate(() => localStorage.setItem("tt:account-invite", JSON.stringify({ last: Date.now() })));
  await p.close();
  p = await run(ctx);
  chk((await card(p)) === null, "not put away, but shown within the week: no card");
  await p.evaluate(() => { localStorage.removeItem("tt:account-invite"); localStorage.setItem("tt:session.v1", JSON.stringify({ user: { id: "u", handle: "Brave-otter-42" }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() })); });
  await p.close();
  p = await run(ctx);
  chk((await card(p)) === null, "signed in, no card");
  chk(errs.length === 0, "no page errors", errs.join(" | "));
  await ctx.close();

  console.log("\nB. the sign-in page");
  const c2 = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
  const q = await c2.newPage();
  await q.goto(B + "/you/account/?from=%2Fstats%2F", { waitUntil: "load" });
  const lead = await q.evaluate(() => {
    const s = document.querySelector(".signin-lead");
    const out = document.getElementById("account-signed-out");
    return s ? { first: out.firstElementChild === s || out.querySelector("section") === s, title: s.querySelector("h2").textContent, lines: [...s.querySelectorAll("li")].map((l) => l.textContent.trim()), svgs: s.querySelectorAll("li svg.icon").length } : null;
  });
  chk(!!lead && lead.first && lead.title === "Create an account, or sign in" && lead.lines.length === 3 && lead.svgs === 3, "it opens with what an account adds, in three lines with Lucide icons", JSON.stringify(lead));

  console.log("\nC. returnPath");
  const r = await q.evaluate(async () => {
    const { returnPath } = await import("/assets/js/pages/account-panel.js");
    const t = (f) => returnPath("?from=" + encodeURIComponent(f));
    return {
      ok: [t("/stats/"), t("/practice/?mode=words&words=25"), t("/guide/#share")],
      no: [t("//evil.test/"), t("https://evil.test/"), t("javascript:alert(1)"), t("/you/account/"), t("/auth/login"), t("stats/"), t("/\\evil.test"), t("")],
    };
  });
  chk(JSON.stringify(r.ok) === JSON.stringify(["/stats/", "/practice/?mode=words&words=25", "/guide/#share"]), "a path of this site is taken, with its query and hash", JSON.stringify(r.ok));
  chk(r.no.every((x) => x === ""), "another host, a scheme, this page, the service, a bare word or a backslash is not", JSON.stringify(r.no));
  await c2.close();
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed${ON ? "" : "   (accounts OFF build)"}`);
process.exit(fail ? 1 : 0);
