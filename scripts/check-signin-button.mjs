/* Signing in from the header, and the Compete menu (the owner's
   requests of 12 and 13 November 2026; plans/quiet.md, N7).

   Accounts ON:
     A. From 768 px the You button is the account button: no sign-in
        button beside it, and its icon gains a check mark when signed in
        (a stored session, as the head reads it), without moving.
     B. On a phone the header has no sign-in button at all (N7): the
        way in is the Account row on the You page, a link to the Account
        card, which says who is signed in once someone is.
     C. Compete is a section of the header with Leaderboards, Ranked run,
        Daily ranked run and Site totals; You no longer lists them; the
        phone's bottom bar has its five tabs, Compete after Library.
     D. /leaderboards/ and a ranked address belong to Compete.
   Accounts OFF: no button, no Compete, no Account row.

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-signin-button.mjs
          (a build with the same GT_ACCOUNTS as this run) */
import site from "../src/_data/site.js";
import { sectionOf } from "../src/assets/js/nav-current.js";
import { chromium } from "./lib/gate-browser.mjs";

const B = (process.env.BASE_URL || "").replace(/\/$/, "");
if (!B) { console.log("0 passed, 0 failed   (needs BASE_URL)"); process.exit(0); }
const ON = !!site.accounts.enabled;
let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => { ok ? pass++ : fail++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 240) : ""}`); };

const html = await (await fetch(B + "/")).text();
const browser = await chromium.launch();

if (!ON) {
  console.log("\nAccounts OFF");
  chk(!/id="header-signin"/.test(html), "no sign-in button");
  chk(!/data-section="compete"/.test(html), "no Compete section");
  chk(sectionOf("/leaderboards/") === "compete", "the address still belongs to Compete in the data");
  const you = await (await fetch(B + "/menu/you/")).text();
  chk(!/data-account-line/.test(you) && !/#account-card/.test(you.split("<main")[1].split("</main>")[0]), "the You page has no Account row");
} else {
  console.log("\nA. the account button, from 768 px");
  /* From 768 px the You button is the account button (the owner's
     request of 13 November 2026). */
  for (const [w, h] of [[1280, 800], [768, 900]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    await p.goto(B + "/", { waitUntil: "load" });
    const look = () => p.evaluate(() => {
      const el = document.getElementById("header-signin");
      const s = el ? el.getBoundingClientRect() : { width: 0 };
      const you = document.getElementById("section-button-you");
      const r = you.getBoundingClientRect();
      return { signin: s.width, x: Math.round(r.x), plain: getComputedStyle(you.querySelector(".header-signin__in")).display !== "none", check: getComputedStyle(you.querySelector(".header-signin__on")).display !== "none" };
    });
    const a = await look();
    chk(a.signin === 0 && a.plain && !a.check, `${w} px: no sign-in button; You shows its plain icon while signed out`, JSON.stringify(a));
    await p.evaluate(() => localStorage.setItem("tt:session.v1", JSON.stringify({ user: { id: "u", handle: "Brave-otter-42" }, expiresAt: Date.now() + 864e5 })));
    await p.reload({ waitUntil: "load" });
    const b = await look();
    chk(!b.plain && b.check && b.x === a.x, `${w} px: signed in, You shows the check mark and does not move`, JSON.stringify(b));
    await ctx.close();
  }
  console.log("\nB. a phone: the Account row on You");
  for (const [w, h] of [[390, 800]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, serviceWorkers: "block" });
    const p = await ctx.newPage();
    const errs = [];
    p.on("pageerror", (e) => errs.push(String(e)));
    await p.goto(B + "/", { waitUntil: "load" });
    const a = await p.evaluate(() => {
      const e = document.getElementById("header-signin");
      const tools = [...document.querySelectorAll(".site-header__tools > *")].filter((c) => c.getClientRects().length > 0 && c.querySelector("svg, .icon") !== null || c.matches("button, a") && c.getClientRects().length > 0);
      return { signin: !!e && e.getClientRects().length > 0, last: tools.length ? tools[tools.length - 1].id : null };
    });
    chk(!a.signin && a.last === "header-menu", `${w} px: the header has no sign-in button; Menu is at its top right`, JSON.stringify(a));
    await Promise.all([p.waitForURL(/\/menu\/you\/$/, { timeout: 8000 }).catch(() => {}), p.tap('#tab-bar [data-tab="you"]')]);
    await p.waitForLoadState("load");
    const row = () => p.evaluate(() => {
      const rows = [...document.querySelectorAll("main .glist__row")];
      const r = rows[rows.length - 1];
      const line = r.querySelector("[data-account-line]");
      return { label: r.querySelector(".glist__label").textContent.trim(), href: r.getAttribute("href"), h: Math.round(r.getBoundingClientRect().height), line: line && !line.hidden ? line.textContent.trim() : "" };
    });
    const out = await row();
    chk(out.label === "Account" && out.href === "/settings/#account-card" && out.h >= 48 && out.line === "", `${w} px: the You page ends with the Account row, a link to the Account card`, JSON.stringify(out));
    /* Verified a moment ago, so account.js trusts it without asking the
       server (auth/session.js, the grace window): the row paints at once. */
    await p.evaluate(() => localStorage.setItem("tt:session.v1", JSON.stringify({ user: { id: "u", handle: "Brave-otter-42" }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() })));
    await p.reload({ waitUntil: "load" });
    await p.waitForFunction(() => { const l = document.querySelector("main [data-account-line]"); return l && !l.hidden; }, null, { timeout: 8000 }).catch(() => {});
    const inn = await row();
    chk(inn.line === "Brave-otter-42" && inn.h >= 48, `${w} px: signed in, the row says who`, JSON.stringify(inn));
    chk(errs.length === 0, `${w} px: no page errors`, errs.join(" | "));
    await ctx.close();
  }

  console.log("\nC. Compete");
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: "block" });
  const p = await ctx.newPage();
  await p.goto(B + "/", { waitUntil: "load" });
  const c = await p.evaluate(() => {
    const links = (id) => [...document.querySelectorAll(`#section-panel-${id} a`)].map((a) => a.textContent.trim());
    return { compete: links("compete"), you: links("you"), button: !!document.querySelector('[data-section="compete"] [data-section-button]'), tabs: [...document.querySelectorAll(".tab-bar [data-tab]")].map((t) => t.dataset.tab) };
  });
  chk(c.button && JSON.stringify(c.compete) === JSON.stringify(["Leaderboards", "Ranked run", "Daily ranked run", "Site totals"]), "Compete is in the bar with its four links (Site totals since release 19)", JSON.stringify(c.compete));
  chk(!c.you.some((l) => /Leaderboards|ranked/i.test(l)), "You no longer lists them", c.you.join(", "));
  chk(c.tabs.join() === "practice,learn,library,compete,you", "the bottom bar has five tabs, Compete after Library", c.tabs.join());
  await ctx.close();

  console.log("\nD. the section a page belongs to");
  chk(sectionOf("/leaderboards/") === "compete" && sectionOf("/practice/", "?ranked=time-15") === "compete" && sectionOf("/practice/", "?ranked=daily") === "compete", "the boards and ranked runs are Compete's");
  chk(sectionOf("/stats/") === "you" && sectionOf("/practice/", "") === "practice", "Stats stays You's and the practice page Practice's");
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed${ON ? "" : "   (accounts OFF build)"}`);
process.exit(fail ? 1 : 0);
