/* Signing in from the header, and the Play and Compete menus (the
   owner's requests of 12 and 13 November 2026; plans/quiet.md, N7;
   Play took Compete's place in release 119, plans/menus.md, answer 2;
   since release 125, the owner's word of 22 November 2026, Play is the
   games alone and Compete is back, with accounts only).

   Accounts ON:
     A. Signed out, every width has a labeled Sign in at the top of
        your picture's menu, in the card, where a name would stand
        (release 367, plans/menu-overhaul.md; at the menu's foot from
        release 200, and in the header from release 106 until then),
        above the search field, carrying the page it was pressed on; the header
        holds your picture alone, and the You page still opens with its
        Sign in row.
     B. Signed in (a stored session, as the head reads it), the same
        button shows your picture, the default one until you choose
        (23 November 2026; the handle's first letter only with No
        picture chosen, which check-you-picture holds), and the button
        does not move.
     C. There is no Play: Compete stands where it stood (release 385,
        the owner, December 10, 2026) and, since release 407 (the menus'
        contents, the owner, December 10, 2026), holds the Ranked runs
        choices, then Leaderboards, Head to head and, last, Games
        (Catch the Word, Typing Race and All games); a game's page lights Compete in the
        header; You does not list the boards; the phone's bottom bar
        has five tabs, Practice, Compete, Library and Learn, then You,
        a button that opens your picture's menu (release 400; before it
        there was no You tab).
     D. /leaderboards/, /ranked/ and a ranked address belong to
        Compete, the games to Play, and groups and teams to Learn.
   E. (release 407) Signed out, each ranked quick choice, in Compete's
      panel and on /menu/compete/, opens an ordinary test (its
      data-unranked-href as its href), "Sign in to get ranked" shows and
      goes to /you/account/, the weekly challenge is not shown, and a
      press on Time, 15 opens a test ready to type. Signed in, the
      choices keep their ranked addresses, the weekly challenge shows
      and the join link does not.
   Accounts OFF: no button, no Account row, no Compete, and Play is the
   games alone: the eight games in Arcade and Race and puzzle, then All
   games (release 407).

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
  chk(!/data-section="?compete/.test(html) && /data-section="?play/.test(html) && !/data-tab="?compete/.test(html), "no Compete section or tab, and Play is there");
  /* The build writes attributes without quotes where it can. */
  const at = html.search(/id="?section-panel-play[\s">]/);
  const tag = html.slice(html.lastIndexOf("<div", at), html.indexOf(">", at) + 1);
  const nextPanel = html.indexOf("data-section-panel", html.indexOf(">", at));
  const play = html.slice(at, nextPanel > 0 ? nextPanel : html.indexOf("</nav>", at));
  /* Release 407 (the menus' contents, the owner, December 10, 2026): Play's
     panel is the eight games in two blocks, Arcade (Catch the Word, Star
     Shooter, Skyline Guard, Punctuation Storm) and Race and puzzle
     (Typing Race, Boss Battle, Typing Golf, Ciphers), then All games at
     the foot; no Missions (it is You's), no leaderboard, and no Supply
     Depot (You's Gear, release 188). */
  const playRows = [...play.matchAll(/class="?mc-row__label"?>([^<]*)</g)].map((m) => m[1].trim());
  const playGroups = [...play.matchAll(/class="?mc-group__title"?[^>]*>([^<]*)</g)].map((m) => m[1].trim());
  const playAll = (play.match(/class="[^"]*mc-all[^"]*"[^>]*><span>([^<]*)</) || [])[1];
  const gameTitles = (await import("../src/_data/games.js")).default.map((g) => g.title);
  const eight = ["Catch the Word", "Star Shooter", "Skyline Guard", "Punctuation Storm", "Typing Race", "Boss Battle", "Typing Golf", "Ciphers"];
  chk(!/leaderboards/.test(play) && !/href="?\/you\/shop\/"?/.test(play) && !/href="?\/you\/missions\/"?/.test(play) && JSON.stringify(playGroups) === JSON.stringify(["Arcade", "Race and puzzle"]) && JSON.stringify(playRows) === JSON.stringify(eight) && eight.every((t) => gameTitles.includes(t)) && eight.length === gameTitles.length && playAll === "All games",
    "Play's panel is the eight games in Arcade and Race and puzzle, then All games at the foot, with no Missions, no leaderboard and no Shop (release 407)", JSON.stringify({ playGroups, playRows, playAll }));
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
    /* Since release 367 Sign in stands in the name's place in the card
       at the top of your picture's menu (its foot row from release 200),
       read with the menu open; the header holds your picture alone. */
    const look = () => p.evaluate(() => {
      window.openPictureMenu && window.openPictureMenu();
      const e = document.getElementById("header-signin");
      const s = e ? e.getBoundingClientRect() : { width: 0 };
      const you = document.getElementById("section-button-you");
      const r = you.getBoundingClientRect();
      const disc = you.querySelector("[data-you-nav]");
      const shown = (el) => !!el && el.getClientRects().length > 0;
      const out = { signin: s.width, inHeader: !!(e && e.closest(".site-header")), inMenu: !!(e && e.closest("#picture-menu")), x: Math.round(r.x), w: Math.round(r.width), plain: shown(you.querySelector(".header-signin__in svg")), check: shown(you.querySelector(".header-signin__on svg")), letter: shown(disc) ? disc.textContent : "", pic: shown(disc) && !!disc.querySelector("svg") };
      window.closePictureMenu && window.closePictureMenu();
      return out;
    });
    await p.waitForFunction(() => typeof window.openPictureMenu === "function", null, { timeout: 10000 }).catch(() => {});
    const a = await look();
    /* Both checks are kept (the merge of December 10, 2026). From main:
       from 768 px the menu shows no search field, and Sign in is the
       card's first control after your picture. From the menu overhaul:
       Sign in stands above and before whatever is under the card, which
       is Settings and Sound from 768 px and the search field on a phone. */
    const link = await p.evaluate(() => {
      window.openPictureMenu();
      const e = document.getElementById("header-signin");
      const field = document.getElementById("pm-search");
      const searchShown = !!field && field.getClientRects().length > 0;
      const under = [field, document.querySelector("#picture-menu .pm-pair")].find((x) => x && x.getClientRects().length > 0);
      const card = e && e.closest("[data-pm-card]");
      const first = card && [...card.querySelectorAll("a[href], button")].find((x) => x.getClientRects().length > 0 && !x.matches(".pm-card__pic"));
      const r = e ? { text: e.textContent.trim(), href: e.getAttribute("href"), h: Math.round(e.getBoundingClientRect().height), card: !!card, searchShown, first: first === e,
        top: !!under && e.getBoundingClientRect().bottom <= under.getBoundingClientRect().top + 1, before: !!under && !!(e.compareDocumentPosition(under) & Node.DOCUMENT_POSITION_FOLLOWING),
        said: /Signed out/i.test(document.getElementById("picture-menu").innerText) } : null;
      window.closePictureMenu();
      return r;
    });
    chk(a.signin > 0 && a.inMenu && !a.inHeader && link && link.text === "Sign in" && link.href === "/you/account/?from=%2F" && link.h >= 44 && link.card && link.first && link.searchShown === (w < 768) && link.top && link.before && !link.said && a.pic && !a.plain && !a.check && !a.letter,
      `${w} px: signed out, a labeled Sign in in the card at the top of your picture's menu, the card's first control after your picture, above and before what stands under the card, with no search field in the menu from 768 px (the header holds Search since release 371), 44 px tall, that carries the page it was pressed on, and no "Signed out" (releases 106, 200, 367 and 371); your picture shows the default one at first`, JSON.stringify({ ...a, link }));
    await p.evaluate(() => localStorage.setItem("tt:session.v1", JSON.stringify({ user: { id: "u", handle: "Brave-otter-42" }, expiresAt: Date.now() + 864e5 })));
    await p.reload({ waitUntil: "load" });
    await p.waitForFunction(() => typeof window.openPictureMenu === "function", null, { timeout: 10000 }).catch(() => {});
    const b = await look();
    chk(b.signin === 0 && !b.plain && !b.check && b.pic && b.w === a.w, `${w} px: signed in, Sign in is gone and your picture still shows, in the same box`, JSON.stringify(b));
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
    await p.waitForFunction(() => typeof window.openPictureMenu === "function", null, { timeout: 10000 }).catch(() => {});
    /* Release 400: on a phone with the bar, the You tab opens the menu. */
    await p.tap("#you-tab");
    await p.waitForTimeout(300);
    const inMenu = await p.evaluate(() => { const e = document.getElementById("header-signin"); const r = e && e.getBoundingClientRect(); /* What stands under the card: the search field on a phone, and Settings and Sound from 768 px, where Search is the header's (release 372). */ const f = [document.getElementById("pm-search"), document.querySelector("#picture-menu .pm-pair")].find((e) => e && e.getClientRects().length > 0); return r ? { w: r.width, right: Math.round(r.right), vw: innerWidth, h: Math.round(r.height), inMenu: !!e.closest("#picture-menu [data-pm-card]"), top: !!f && r.bottom <= f.getBoundingClientRect().top + 1 } : null; });
    chk(!!inMenu && inMenu.inMenu && inMenu.top && inMenu.w > 0 && inMenu.right <= inMenu.vw && inMenu.h >= 44, `${w} px: signed out, Sign in is in the card at the top of your picture's menu, above the search field, and fits (release 367)`, JSON.stringify(inMenu));
    await p.goto(B + "/practice/", { waitUntil: "load" });
    const onTest = await p.evaluate(() => { const e = document.getElementById("header-signin"); return !!e && !!e.closest(".site-header") && e.getBoundingClientRect().width > 0; });
    chk(!onTest, `${w} px: on the test's page the header holds the test's controls and your picture, and no Sign in`);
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
    /* As above: you-head.js paints the head after the load event; read
       the page once it has painted it for the stored session. */
    await p.waitForSelector('[data-you-head][data-who="signed-in"]', { state: "attached", timeout: 10000 }).catch(() => {});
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
    /* Release 407: a panel's rows are .mc-row labels and its last row .mc-all; its groups' titles are .mc-group__title. */
    const links = (id) => [...document.querySelectorAll(`#section-panel-${id} :is(.mc-row__label, .mc-all)`)].map((a) => a.textContent.trim());
    const groups = (id) => [...document.querySelectorAll(`#section-panel-${id} .mc-group__title`)].map((l) => l.textContent.trim());
    return { play: links("play"), compete: links("compete"), cquick: { title: (document.querySelector("#section-panel-compete .mc-start__title")?.textContent || "").trim(), rows: [...document.querySelectorAll("#section-panel-compete .mc-choice__label")].map((l) => l.textContent.trim()) }, learn: links("learn"), groups: groups("play"), cgroups: groups("compete"), lgroups: groups("learn"), yougroups: groups("you"), you: links("you"),
      button: !!document.querySelector('[data-section="play"] [data-section-button]'), cbutton: !!document.querySelector('[data-section="compete"] [data-section-button]'),
      order: [...document.querySelectorAll(".section-nav__item[data-section]")].map((i) => i.dataset.section),
      /* Your picture's menu (release 200): its groups and links. */
      pmgroups: [...document.querySelectorAll("#picture-menu .pm-group__title")].map((l) => l.textContent.trim()),
      pm: [...document.querySelectorAll("#picture-menu .pm-groups .pm-row__label")].map((l) => l.textContent.trim()),
      pic: !!document.querySelector(".site-header__tools #section-button-you"),
      race: !!document.querySelector('[data-section-panel] a[href="/camps/race/"]') };
  });
  /* Release 188 (the owner, November 28, 2026: quieter menus, and the
     order Practice, Compete, Library, Play, Learn): a section's panel is
     two large places, a short list and a last row, with no group titles;
     Gear, the Supply Depot, Your cache and the Trading Post, is You's.
     check-menu-coverage holds every other link on the section's page. */
  /* Release 385 (the owner, December 10, 2026: "Make compete prominent
     and it's ok to list our games last in the compete submenu"): with
     accounts Compete stands where Play stood, and Play is no section;
     the games are Compete's last column, the first two games and All
     games, which holds every game. Release 407 (the menus' contents):
     Missions left it for You's Progress. */
  const GAMES = (await import("../src/_data/games.js")).default;
  chk(!c.button && c.cbutton && c.order.join() === "practice,compete,library,learn" && c.pic && c.play.length === 0 && c.groups.length === 0 && c.lgroups.join() === "Lessons,Weak spots" && !c.you.includes("Missions") && !c.compete.includes("Missions"),
    "the header has four sections, Practice, Compete, Library and Learn, then your picture, and no Play (release 385)", JSON.stringify({ order: c.order, groups: c.groups, links: c.play }));
  chk(JSON.stringify(c.cgroups) === JSON.stringify(["Head to head", "Leaderboards", "Games"]) && JSON.stringify(c.compete) === JSON.stringify(["Race", "Duels", "Weekly leagues", "Your rival", "60 seconds", "15 seconds", "Daily 50 words", "All leaderboards", GAMES[0].title, GAMES[1].title, "All games", "Everything in Compete"]) && GAMES[0].title === "Catch the Word" && GAMES[1].title === "Typing Race" && c.cquick.title === "Ranked runs" && JSON.stringify(c.cquick.rows) === JSON.stringify(["Today", "Time", "Words"]),
    "Compete, second in the header: the Ranked runs choices (Today, Time, Words), then Head to head (release 537: Race, Duels, Weekly leagues, Your rival), Leaderboards and, last, Games (Catch the Word, Typing Race and All games), and Everything in Compete at the foot (releases 188, 385 and 401; every other link is on its page or on Games)", JSON.stringify({ groups: c.cgroups, links: c.compete }));
  /* A game's page and the Games page light Compete in the header, since
     no Play is there to light; Missions is You's since release 407. */
  for (const at of ["/games/", GAMES[0].url]) {
    await p.goto(B + at, { waitUntil: "load" });
    await p.waitForFunction(() => !!document.querySelector('.section-nav__item [data-section-button][aria-current]'), null, { timeout: 5000 }).catch(() => {});
    const lit = await p.evaluate(() => [...document.querySelectorAll(".section-nav__item")].filter((i) => i.querySelector("[data-section-button][aria-current]")).map((i) => i.dataset.section));
    chk(lit.join() === "compete", `${at} lights Compete in the header`, lit.join());
  }
  /* Together is You's, beside People, since the owner's answer to the
     menu review (22 November 2026). */
  /* Since release 200 You's links are your picture's menu: its People
     group holds Friends, Camps, Classes and Families, and You's page the
     rest (Teams among them). */
  chk(!c.lgroups.includes("Together") && c.pm.join().includes("Friends,Camps,Classes,Families") && c.pmgroups.join() === "Progress,People,Gear", "your picture's menu has Progress, People (Friends, Camps, Classes and Families) and Gear, and Learn has no Together", JSON.stringify({ learn: c.lgroups, pm: c.pmgroups, links: c.pm }));
  chk(!c.race && !c.compete.includes("Site totals"), "no Group race or Site totals row in Compete's panel (M.4, N.1)");
  chk(!c.you.some((l) => /Leaderboards|ranked/i.test(l)), "You no longer lists them", c.you.join(", "));
  await ctx.close();
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", hasTouch: true, isMobile: true });
    const p = await ctx.newPage();
    await p.goto(B + "/privacy/", { waitUntil: "load" });
    const tabs = await p.evaluate(() => [...document.querySelectorAll(".tab-bar [data-tab]")].map((t) => t.dataset.tab));
    chk(tabs.join() === "practice,compete,library,learn,you", "the bottom bar has five tabs, Practice, Compete, Library and Learn (release 385: Compete stands where Play stood), then You, the button for your picture's menu (release 400)", tabs.join());
    await ctx.close();
  }

  console.log("\nE. ranked quick choices, signed out and signed in (release 407)");
  {
    /* The ranked choices of Compete's menu, in its panel and on its page. */
    const read = (scope) => document.querySelectorAll(scope).length && ({
      chips: [...document.querySelectorAll(`${scope} a[data-unranked-href]`)].map((a) => ({ label: a.getAttribute("aria-label"), href: a.getAttribute("href"), un: a.dataset.unrankedHref })),
      weekly: [...document.querySelectorAll(`${scope} a[data-signed-in-only]`)].map((a) => a.getClientRects().length > 0),
      join: [...document.querySelectorAll(`${scope} a.mc-join`)].map((a) => ({ shown: a.getClientRects().length > 0, href: a.getAttribute("href"), text: a.textContent.trim() })),
    });
    const verdict = (r, signedIn) => {
      if (!r || !r.chips || r.chips.length !== 9) return `chips: ${r && r.chips && r.chips.length}`;
      const bad = r.chips.filter((c) => !c.un || /ranked/.test(c.un) || !c.un.startsWith("/practice/?") || (signedIn ? !/^\/practice\/\?ranked=/.test(c.href) : c.href !== c.un));
      if (bad.length) return "chips: " + JSON.stringify(bad[0]);
      if (r.weekly.length !== 1 || r.weekly[0] !== signedIn) return "weekly: " + JSON.stringify(r.weekly);
      const j = r.join[0];
      if (r.join.length !== 1 || j.href !== "/you/account/" || j.shown === signedIn || j.text !== "Sign in to get ranked") return "join: " + JSON.stringify(r.join);
      return "";
    };
    for (const signedIn of [false, true]) {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: "block" });
      const p = await ctx.newPage();
      if (signedIn) await p.addInitScript(() => localStorage.setItem("tt:session.v1", JSON.stringify({ user: { id: "u", handle: "Brave-otter-42" }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() })));
      const who = signedIn ? "signed in" : "signed out";
      /* The page, at a phone's width: from 768 px a section's page is the
         full list alone and the menu is the header's panel, read next. */
      await p.setViewportSize({ width: 390, height: 844 });
      await p.goto(B + "/menu/compete/", { waitUntil: "load" });
      await p.waitForFunction((si) => document.documentElement.hasAttribute("data-signed-in") === si && !!document.querySelector(".mc--page a[data-unranked-href]") && (si || document.querySelector(".mc--page a[data-unranked-href]").getAttribute("href") === document.querySelector(".mc--page a[data-unranked-href]").dataset.unrankedHref), signedIn, { timeout: 10000 }).catch(() => {});
      const onPage = await p.evaluate(read, ".mc--page");
      chk(verdict(onPage, signedIn) === "", `${who}, /menu/compete/ at 390 px: ${signedIn ? "the nine keep their /practice/?ranked= addresses, the weekly challenge is shown and the join link is not" : "each of the nine ranked choices that have an unranked address (the weekly challenge has none) has its data-unranked-href (an ordinary /practice/?mode= address, no ranked) as its href, Sign in to get ranked is shown and goes to /you/account/, and the weekly challenge is not shown"}`, verdict(onPage, signedIn));
      /* The panel, opened, on a wide screen. */
      await p.setViewportSize({ width: 1280, height: 800 });
      await p.goto(B + "/", { waitUntil: "load" });
      await p.waitForFunction((si) => document.documentElement.hasAttribute("data-signed-in") === si && !!document.querySelector("#section-panel-compete a[data-unranked-href]") && (si || document.querySelector("#section-panel-compete a[data-unranked-href]").getAttribute("href") === document.querySelector("#section-panel-compete a[data-unranked-href]").dataset.unrankedHref), signedIn, { timeout: 10000 }).catch(() => {});
      await p.click('[data-section="compete"] [data-section-button]');
      await p.waitForSelector("#section-panel-compete", { state: "visible", timeout: 5000 }).catch(() => {});
      const inPanel = await p.evaluate(read, "#section-panel-compete");
      chk(verdict(inPanel, signedIn) === "", `${who}, Compete's panel: ${signedIn ? "ranked addresses kept, the weekly challenge shown, no join link" : "unranked addresses, Sign in to get ranked shown, the weekly challenge hidden"}`, verdict(inPanel, signedIn));
      if (!signedIn) {
        /* Pressing Time, 15 opens a test ready to type, with no sign-in panel. */
        await p.click('#section-panel-compete a[aria-label="Time, 15 seconds"]');
        await p.waitForURL(/\/practice\//, { timeout: 10000 }).catch(() => {});
        await p.waitForSelector("#tt-input", { state: "attached", timeout: 15000 }).catch(() => {});
        await p.waitForTimeout(600);
        const t = await p.evaluate(() => { const r = document.getElementById("tt-ranked"); const i = document.getElementById("tt-input"); return { url: location.pathname + location.search, ranked: !r || r.hidden || r.getClientRects().length === 0, input: !!i }; });
        chk(/^\/practice\/\?mode=time&duration=15/.test(t.url) && t.ranked && t.input, "signed out, pressing Time, 15 in Compete's panel opens the typing page with a test ready to type, and no sign-in panel (#tt-ranked absent or hidden, #tt-input there)", JSON.stringify(t));
      }
      await ctx.close();
    }
  }

  console.log("\nD. the section a page belongs to");
  chk(sectionOf("/leaderboards/") === "compete" && sectionOf("/ranked/") === "compete" && sectionOf("/practice/", "?ranked=time-15") === "compete" && sectionOf("/practice/", "?ranked=daily") === "compete", "the boards and ranked runs are Compete's (Play's from release 119 to release 124)");
  chk(sectionOf("/stats/") === "you" && sectionOf("/practice/", "") === "practice", "Stats stays You's and the practice page Practice's");
  chk(sectionOf("/totals/") === "library" && sectionOf("/weekly-hour/") === "compete" && sectionOf("/teams/") === "you" && sectionOf("/practice/", "?mode=letters") === "learn" && sectionOf("/practice/", "?mode=adaptive") === "learn",
    "release 125: the site totals are Library's, the weekly hour Compete's, the teams You's (22 November 2026), letter and adaptive practice Learn's");
  chk(sectionOf("/practice/", "?mode=pi") === "practice" && sectionOf("/practice/", "?mode=capitals") === "practice" && sectionOf("/practice/", "?mode=periodic") === "practice" && sectionOf("/modes/") === "practice",
    "release 185: every mode the Practice menu names is Practice's, at its address in the typing test, and so is the list of every mode");
  chk(sectionOf("/games/") === "play" && sectionOf("/practice/star-shooter/") === "play" && sectionOf("/practice/race/") === "play" && sectionOf("/camps/") === "you" && sectionOf("/classes/") === "you" && sectionOf("/families/") === "you" && sectionOf("/you/rival/") === "compete" && sectionOf("/d/") === "compete" && sectionOf("/menu/play/") === "play" && sectionOf("/menu/compete/") === "compete" && sectionOf("/menu/play/together/") === null,
    "release 125: the games are Play's, groups, classes and families You's (22 November 2026), your rival and the open duel Compete's, each with its page; an old group page's address is no section's");
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed${ON ? "" : "   (accounts OFF build)"}`);
process.exit(fail ? 1 : 0);
