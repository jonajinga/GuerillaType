/* Signing in from the header, and the Play menu (the owner's
   requests of 12 and 13 November 2026; plans/quiet.md, N7; Play took
   Compete's place in release 119, plans/menus.md, answer 2).

   Accounts ON:
     A. Signed out, every width has a labeled Sign in in the header,
        carrying the page it was pressed on (release 106; the owner's
        word of 21 November 2026 replaced N7's rule), except a phone's
        test page, where the test's controls take the room; the You page
        still opens with its Sign in row.
     B. Signed in (a stored session, as the head reads it), the same
        button shows the handle's first letter in place of its icon
        (release 41b; plans/boards.md, 41b.1), and the button does not
        move.
     C. Play is a section of the header with its five groups of release
        112 (Games, Duels and races, Leaderboards, This week, Together;
        Site totals is Library's since release 76); You does not list
        the boards; the phone's bottom bar has its five tabs, Play after
        Library.
     D. /leaderboards/, /ranked/ and a ranked address belong to Play.
   Accounts OFF: no button, no Account row, and Play is the games alone,
   one list.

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
  chk(!/data-section="?compete/.test(html) && /data-section="?play/.test(html), "no Compete section, and Play is there");
  /* The build writes attributes without quotes where it can. */
  const at = html.search(/id="?section-panel-play[\s">]/);
  const tag = html.slice(html.lastIndexOf("<div", at), html.indexOf(">", at) + 1);
  const play = html.slice(at, html.indexOf("</nav>", at));
  chk(/section-panel--flat/.test(tag) && !/data-panel-head/.test(play) && /href="?\/games\/"?/.test(play) && !/leaderboards/.test(play),
    "Play's panel is the games alone, one list, with no leaderboard");
  chk(sectionOf("/leaderboards/") === "play", "the address still belongs to Play in the data");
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
    const link = await p.evaluate(() => { const e = document.getElementById("header-signin"); return e ? { text: e.textContent.trim(), href: e.getAttribute("href"), h: Math.round(e.getBoundingClientRect().height) } : null; });
    chk(a.signin > 0 && link && link.text === "Sign in" && link.href === "/you/account/?from=%2F" && link.h >= 44 && a.plain && !a.check && !a.letter,
      `${w} px: signed out, a labeled Sign in, 44 px tall, that carries the page it was pressed on (release 106); You shows its plain icon`, JSON.stringify({ ...a, link }));
    await p.evaluate(() => localStorage.setItem("tt:session.v1", JSON.stringify({ user: { id: "u", handle: "Brave-otter-42" }, expiresAt: Date.now() + 864e5 })));
    await p.reload({ waitUntil: "load" });
    const b = await look();
    chk(b.signin === 0 && !b.plain && !b.check && b.letter === "B" && b.w === a.w, `${w} px: signed in, Sign in is gone and You shows the handle's first letter`, JSON.stringify(b));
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
    /* A page without a typing test: on one with a test, Sign in gives way to its controls. */
    await p.goto(B + "/privacy/", { waitUntil: "load" });
    const inHeader = await p.evaluate(() => { const e = document.getElementById("header-signin"); const r = e && e.getBoundingClientRect(); return r ? { w: r.width, right: Math.round(r.right), vw: innerWidth, h: Math.round(r.height) } : null; });
    chk(!!inHeader && inHeader.w > 0 && inHeader.right <= inHeader.vw && inHeader.h >= 44, `${w} px: signed out, Sign in is in the header and fits (the owner, 21 November 2026, replacing N7's rule)`, JSON.stringify(inHeader));
    await p.goto(B + "/practice/", { waitUntil: "load" });
    const onTest = await p.evaluate(() => { const e = document.getElementById("header-signin"); return !!e && e.getBoundingClientRect().width > 0; });
    chk(!onTest, `${w} px: on the test's page it gives way to the test's controls, as Search does`);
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

  console.log("\nC. Play");
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: "block" });
  const p = await ctx.newPage();
  await p.goto(B + "/", { waitUntil: "load" });
  const c = await p.evaluate(() => {
    const links = (id) => [...document.querySelectorAll(`#section-panel-${id} .section-panel__groups .section-panel__link`)].map((a) => a.textContent.trim());
    const groups = [...document.querySelectorAll("#section-panel-play [data-panel-head] .section-panel__name")].map((l) => l.textContent.trim());
    return { play: links("play"), groups, you: links("you"), button: !!document.querySelector('[data-section="play"] [data-section-button]'), compete: !!document.querySelector('[data-section="compete"]'), tabs: [...document.querySelectorAll(".tab-bar [data-tab]")].map((t) => t.dataset.tab),
      race: !!document.querySelector('#section-panel-play a[href="/groups/race/"]') };
  });
  /* Release 119 (plans/menus.md, answer 2): Play in five groups, which
     hold what Compete's three did (release 76: Boards, This week and
     Together) and the games, which left Learn. */
  chk(c.button && !c.compete && JSON.stringify(c.groups) === JSON.stringify(["Games", "Duels and races", "Leaderboards", "This week", "Together"])
      && JSON.stringify(c.play) === JSON.stringify(["Catch the Word", "Punctuation Storm", "Star Shooter", "Typing Golf", "Skyline Guard", "All games", "Typing Race", "Open duel", "Leaderboards", "Ranked runs", "Rating", "Most improved", "Weekly leagues", "Weekly hour", "Your rival", "Groups", "Teams", "Classes", "Families"]),
    "Play is in the bar: Games, Duels and races (Typing Race, Open duel), Leaderboards (Leaderboards, Ranked runs, Rating, Most improved, Weekly leagues), This week (Weekly hour, Your rival) and Together (Groups, Teams, Classes, Families)", JSON.stringify({ groups: c.groups, links: c.play }));
  chk(!c.race && !c.play.includes("Site totals"), "no Group race or Site totals row in Play's panel (M.4, N.1)");
  chk(!c.you.some((l) => /Leaderboards|ranked/i.test(l)), "You no longer lists them", c.you.join(", "));
  chk(c.tabs.join() === "practice,learn,library,play,you", "the bottom bar has five tabs, Play after Library", c.tabs.join());
  await ctx.close();

  console.log("\nD. the section a page belongs to");
  chk(sectionOf("/leaderboards/") === "play" && sectionOf("/ranked/") === "play" && sectionOf("/practice/", "?ranked=time-15") === "play" && sectionOf("/practice/", "?ranked=daily") === "play", "the boards and ranked runs are Play's");
  chk(sectionOf("/stats/") === "you" && sectionOf("/practice/", "") === "practice", "Stats stays You's and the practice page Practice's");
  chk(sectionOf("/totals/") === "library" && sectionOf("/weekly-hour/") === "play" && sectionOf("/teams/") === "play" && sectionOf("/practice/", "?mode=letters") === "learn" && sectionOf("/practice/", "?mode=adaptive") === "learn",
    "release 76: the site totals are Library's, the weekly hour and the teams Play's (Compete's until release 119), letter and adaptive practice Learn's");
  chk(sectionOf("/games/") === "play" && sectionOf("/practice/star-shooter/") === "play" && sectionOf("/groups/") === "play" && sectionOf("/you/rival/") === "play" && sectionOf("/menu/play/") === "play" && sectionOf("/menu/play/together/") === null && sectionOf("/menu/compete/") === null,
    "release 119: the games, the groups and your rival are Play's, with its page; since release 125 an old group page's address is no section's, and /menu/compete/ is none's");
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed${ON ? "" : "   (accounts OFF build)"}`);
process.exit(fail ? 1 : 0);
