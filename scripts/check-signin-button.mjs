/* Signing in from the header, and the Compete menu (the owner's
   requests of 12 and 13 November 2026; plans/quiet.md, N7).

   Accounts ON:
     A. No width has a sign-in button in the header: from 768 px the You
        button is the account button, and on a phone Sign in is the first
        row of the You page (plans/quiet.md, N7).
     B. Signed in (a stored session, as the head reads it), the same
        button shows the handle's first letter in place of its icon
        (release 41b; plans/boards.md, 41b.1), and the button does not
        move.
     C. Compete is a section of the header with its three groups of
        release 76 (Boards, This week, Together; Site totals is Library's
        since then); You does not list the boards; the phone's bottom bar
        still has its five tabs.
     D. /leaderboards/, /ranked/ and a ranked address belong to Compete.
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
      const e = document.getElementById("header-signin");
      const s = e ? e.getBoundingClientRect() : { width: 0 };
      const you = document.getElementById("section-button-you");
      const r = you.getBoundingClientRect();
      const disc = you.querySelector("[data-you-nav]");
      const shown = (el) => !!el && el.getClientRects().length > 0;
      return { signin: s.width, x: Math.round(r.x), w: Math.round(r.width), plain: shown(you.querySelector(".header-signin__in svg")), check: shown(you.querySelector(".header-signin__on svg")), letter: shown(disc) ? disc.textContent : "" };
    });
    const a = await look();
    chk(a.signin === 0 && a.plain && !a.check && !a.letter, `${w} px: no sign-in button; You shows its plain icon while signed out`, JSON.stringify(a));
    await p.evaluate(() => localStorage.setItem("tt:session.v1", JSON.stringify({ user: { id: "u", handle: "Brave-otter-42" }, expiresAt: Date.now() + 864e5 })));
    await p.reload({ waitUntil: "load" });
    const b = await look();
    chk(!b.plain && !b.check && b.letter === "B" && b.x === a.x && b.w === a.w, `${w} px: signed in, You shows the handle's first letter and does not move`, JSON.stringify(b));
    await ctx.close();
  }
  /* A phone's header has no sign-in button since the quiet redesign
     (plans/quiet.md, N7): Sign in is the Account row on You, the first
     row of the You page while signed out, and the handle in its place
     once signed in. */
  for (const [w, h] of [[390, 800]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: "block", hasTouch: true, isMobile: true });
    const p = await ctx.newPage();
    const errs = [];
    p.on("pageerror", (e) => errs.push(String(e)));
    await p.goto(B + "/", { waitUntil: "load" });
    const inHeader = await p.evaluate(() => { const e = document.getElementById("header-signin"); return !!e && e.getBoundingClientRect().width > 0; });
    chk(!inHeader, `${w} px: no sign-in button in the header`);
    await p.goto(B + "/menu/you/", { waitUntil: "load" });
    const youRows = () => p.evaluate(() => {
      const vis = (e) => !!e && e.getBoundingClientRect().width > 0;
      const a = [...document.querySelectorAll(".you-head-signin a")].filter(vis)[0];
      const head = document.querySelector("[data-you-head]");
      return { signin: a ? { label: a.querySelector(".glist__label").textContent.trim(), href: a.getAttribute("href") } : null, head: vis(head), attr: document.documentElement.hasAttribute("data-signed-in") };
    });
    /* pages/you-head.js (release 41b) arrives after the load event and
       hides the head of a visitor with nothing to show: read the page
       once it has painted the head. */
    await p.waitForSelector("[data-you-head][data-who]", { state: "attached", timeout: 10000 }).catch(() => {});
    const a = await youRows();
    chk(a.signin && a.signin.label === "Sign in" && a.signin.href === "/you/account/" && !a.head, `${w} px: signed out, the You page opens with one Sign in row, to /you/account/`, JSON.stringify(a));
    await p.evaluate(() => localStorage.setItem("tt:session.v1", JSON.stringify({ user: { id: "u", handle: "Brave-otter-42" }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() })));
    await p.reload({ waitUntil: "load" });
    const b = await youRows();
    chk(b.attr && !b.signin && b.head, `${w} px: signed in, the Sign in row gives way to who you are`, JSON.stringify(b));
    chk(errs.length === 0, `${w} px: no page errors`, errs.join(" | "));
    await ctx.close();
  }

  console.log("\nC. Compete");
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: "block" });
  const p = await ctx.newPage();
  await p.goto(B + "/", { waitUntil: "load" });
  const c = await p.evaluate(() => {
    const links = (id) => [...document.querySelectorAll(`#section-panel-${id} .section-panel__groups a`)].map((a) => a.textContent.trim());
    const groups = [...document.querySelectorAll("#section-panel-compete .section-panel__label")].map((l) => l.textContent.trim());
    return { compete: links("compete"), groups, you: links("you"), button: !!document.querySelector('[data-section="compete"] [data-section-button]'), tabs: [...document.querySelectorAll(".tab-bar [data-tab]")].map((t) => t.dataset.tab),
      race: !!document.querySelector('#section-panel-compete a[href="/groups/race/"]') };
  });
  /* Release 76 (M.1 to M.4, N.1): Compete in three groups, Boards, This
     week and Together; Site totals moved to Library, Group race to each
     group's rows inside Groups, and Your rival came from You. */
  chk(c.button && JSON.stringify(c.groups) === JSON.stringify(["Boards", "This week", "Together"]) && JSON.stringify(c.compete) === JSON.stringify(["Leaderboards", "Ranked runs", "Rating", "Most improved", "Weekly leagues", "Weekly hour", "Your rival", "Groups", "Teams", "Classes", "Families"]),
    "Compete is in the bar: Boards (Leaderboards, Ranked runs, Rating, Most improved, Weekly leagues), This week (Weekly hour, Your rival) and Together (Groups, Teams, Classes, Families)", JSON.stringify({ groups: c.groups, links: c.compete }));
  chk(!c.race && !c.compete.includes("Site totals"), "no Group race or Site totals row in Compete's panel (M.4, N.1)");
  chk(!c.you.some((l) => /Leaderboards|ranked/i.test(l)), "You no longer lists them", c.you.join(", "));
  chk(c.tabs.join() === "practice,learn,library,compete,you", "the bottom bar has five tabs, Compete after Library", c.tabs.join());
  await ctx.close();

  console.log("\nD. the section a page belongs to");
  chk(sectionOf("/leaderboards/") === "compete" && sectionOf("/ranked/") === "compete" && sectionOf("/practice/", "?ranked=time-15") === "compete" && sectionOf("/practice/", "?ranked=daily") === "compete", "the boards and ranked runs are Compete's");
  chk(sectionOf("/stats/") === "you" && sectionOf("/practice/", "") === "practice", "Stats stays You's and the practice page Practice's");
  chk(sectionOf("/totals/") === "library" && sectionOf("/weekly-hour/") === "compete" && sectionOf("/teams/") === "compete" && sectionOf("/practice/", "?mode=letters") === "learn" && sectionOf("/practice/", "?mode=adaptive") === "learn",
    "release 76: the site totals are Library's, the weekly hour and the teams Compete's, letter and adaptive practice Learn's");
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed${ON ? "" : "   (accounts OFF build)"}`);
process.exit(fail ? 1 : 0);
