#!/usr/bin/env node
/* check-picture-menu: your picture's menu (release 200; the owner's
   design of November 28, 2026, "Your picture opens what is yours" and
   "On a phone"; partials/nav/picture-menu.njk, assets/js/picture-menu.js
   and picture-menu-windows.js). Run it in both builds, with GT_ACCOUNTS
   set as the build was.

     A. The header: your picture is its one tool at every width, a menu
        button (aria-haspopup="dialog", aria-expanded, aria-controls),
        and there is no Search, Settings gear, Menu button, Sign in or
        phone menu any more; the test bar has no sound button.
     B. Opening: a press opens a modal dialog named You, hanging from the
        picture under the header from 768 px, in about 350 ms, and at
        once with reduced motion. It holds, in order, (with accounts) the
        card, the search field, Settings and Sound side by side, (with
        accounts) the Field Post, then the groups of You's data (Yours,
        People with accounts, Gear) with their links in the data's order;
        no row goes to Everything in You, which the card's picture opens
        (release 381). The Field Post's row (release 227) opens
        it, with the inbox icon and the count of what waits there, and
        no count at zero; no other row carries the count; without
        accounts the menu never names it. With
        accounts the card's coins are the coin's drawing, named
        GuerillaCoin, and the number, and the word is not written; signed
        out, Sign in is at the foot, and signed in the card names your
        codename and Sign in is gone; the card's picture is a link named
        Your picture, 44 px, with a focus ring, that opens Your picture
        with the menu closed; and the longest codename (a two-word rank
        and the longest handle) shows whole at 320, 390 and 1440 px,
        wrapping if it must, with the coins at the right (the owner,
        November 29, 2026).
     C. Closing: Escape closes it and focus is back on your picture; so
        does a press outside it. Tab never leaves it while it is open.
        Up and Down move between its rows.
     D. Search (release 371): "/" opens the site search itself, in one
        step, and the menu's Search is a button that does the same.
        Until then: "/" opens it with focus in its field; what is typed goes
        on into the site search, with the menu closed, and Escape there
        returns to your picture.
     E. The Settings window: Theme (Light, Dark, System), Keyboard
        layout, Word list, Typing font, and Live speed change the very
        settings Settings shows; Escape closes the window alone, with
        focus back on its button.
     F. The Sound window: the Sound switch, Key sound, its volume and the
        background sound change the same preferences Settings does.
     G. On a phone: a sheet as tall as what it holds, rising from the
        bottom, with a grabber and Close at its top (release 370; the
        whole screen from November 29, 2026 until then); a drag down by
        its top closes it, as Close, Escape and a press outside do;
        Settings and Sound open in its place, one dialog; every
        label on one line at 360 and 390 px and every row at least 44 px;
        the picture stays in the header on the typing test's page; held
        sideways, the sections are in the menu.
     H. No link lost: every link of You's data is in the menu or on You's
        page, which the card's picture opens.

   Usage: BASE_URL=http://127.0.0.1:8765 [GT_ACCOUNTS=1] node scripts/check-picture-menu.mjs */

import { chromium } from "./lib/gate-browser.mjs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const B = (process.env.BASE_URL || "").replace(/\/$/, "");
if (!B) { console.log("0 passed, 0 failed   (needs BASE_URL)"); process.exit(0); }
const nav = (await import(pathToFileURL(resolve("src/_data/navigation.js")).href)).default;
const site = (await import(pathToFileURL(resolve("src/_data/site.js")).href)).default;
const ACCOUNTS = !!site.accounts.enabled;
/* Ask the guide's button, while the guide is shown (src/_data/site.js,
   help; put away on December 15, 2026): with it put away, the header's
   tools are checked without it, so the button must be absent. */
const GUIDE = !!(site.help && site.help.on);

let pass = 0, fail = 0;
const chk = (ok, n, x = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${ok || !x ? "" : "  -- " + x}`);
  ok ? pass++ : fail++;
};
const browser = await chromium.launch();
const errors = [];
const context = async (opts = {}) => {
  const c = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block", colorScheme: "light", ...opts });
  await c.route("**/*", (r) => (r.request().url().startsWith(B) ? r.continue() : r.abort()));
  return c;
};
const page = async (c, path = "/privacy/") => {
  const p = await c.newPage();
  p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  await p.goto(B + path, { waitUntil: "load" });
  await p.waitForFunction(() => typeof window.openPictureMenu === "function", null, { timeout: 10000 }).catch(() => {});
  return p;
};
const isOpen = (p) => p.evaluate(() => document.getElementById("picture-menu").open);
const prefs = (p) => p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); const a = m.getActive() || {}; return { prefs: a.preferences || {}, settings: a.settings || {} }; });
const you = nav.youSection;
const blocks = you.page.panel.blocks;
const post = you.page.panel.post;
const news = you.page.panel.news;
const account = you.page.panel.account;
/* Everything in You is the card's picture since release 381, not a row. */
const wantLinks = [...news.map((i) => i.href), ...blocks.flatMap((b) => b.items.map((i) => i.href))];
/* The rows a signed-out person is not offered (release 367): the data's
   signedIn rows, as You's page leaves them out. */
const needAccount = [...news, ...blocks.flatMap((b) => b.items), ...(account ? [account] : [])].filter((i) => i.signedIn).map((i) => i.label);
const session = (handle = "BrassKestrel482") => JSON.stringify({ user: { id: "u-gate", handle }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() });

console.log(`\n## A. The header${ACCOUNTS ? " (accounts on)" : ""}`);
{
  const c = await context();
  const p = await page(c);
  const a = await p.evaluate(() => {
    const b = document.getElementById("section-button-you");
    return {
      tools: [...document.querySelectorAll(".site-header__tools > *")].filter((e) => e.getClientRects().length).map((e) => e.id),
      popup: b.getAttribute("aria-haspopup"), exp: b.getAttribute("aria-expanded"), controls: b.getAttribute("aria-controls"), name: b.getAttribute("aria-label"),
      gone: ["header-settings", "header-menu", "header-you", "phone-menu", "section-panel-you"].filter((id) => document.getElementById(id) && document.getElementById(id).closest(".site-header, #phone-menu")),
      phone: !!document.getElementById("phone-menu"),
    };
  });
  chk(a.tools.join() === (GUIDE ? "header-search,header-guide,section-button-you" : "header-search,section-button-you"), "from 768 px the header's tools are Search, (with accounts Ask the guide,) then your picture (release 371)", a.tools.join(" "));
  chk(a.popup === "dialog" && a.exp === "false" && a.controls === "picture-menu" && a.name === "You", "it is a menu button named You, collapsed, that controls the menu", JSON.stringify(a));
  chk(a.gone.length === 0 && !a.phone, "no Search, Settings gear, Menu button, phone menu or old You panel", a.gone.join(" "));
  await p.goto(B + "/practice/?mode=time&duration=30", { waitUntil: "load" });
  await p.waitForSelector("#tt-bar", { timeout: 15000 }).catch(() => {});
  const bar = await p.evaluate(() => ({ sound: !!document.querySelector("#tt-bar #tt-sound, #tt-bar #tt-bg-btn, #tt-bar [data-sound-switch]"), pic: document.getElementById("section-button-you").getClientRects().length > 0 }));
  chk(!bar.sound && bar.pic, "the test bar has no sound button, and your picture is in the header on the test's page", JSON.stringify(bar));
  await c.close();
  /* A phone in portrait (release 400): the header holds Search (and Ask the
     guide with accounts); your picture is in the page but not shown, and
     the bar's fifth tab, You, opens the menu. */
  const pc = await context({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const pp = await page(pc);
  const ph = await pp.evaluate(() => {
    const t = document.getElementById("you-tab"), bar = document.getElementById("tab-bar");
    return {
      tools: [...document.querySelectorAll(".site-header__tools > *")].filter((e) => e.getClientRects().length).map((e) => e.id),
      inPage: !!document.getElementById("section-button-you"), shown: document.getElementById("section-button-you").getClientRects().length > 0,
      tabs: bar.getAttribute("data-tabs"), n: bar.querySelectorAll(".tab-bar__tab").length,
      you: t && { tag: t.tagName, label: t.textContent.trim(), popup: t.getAttribute("aria-haspopup"), controls: t.getAttribute("aria-controls"), exp: t.getAttribute("aria-expanded"), h: Math.round(t.getBoundingClientRect().height) },
      search: (() => { const s = document.getElementById("header-search"); const r = s.getBoundingClientRect(); return { name: s.getAttribute("aria-label"), w: Math.round(r.width), h: Math.round(r.height) }; })(),
    };
  });
  chk(ph.tools.join() === (GUIDE ? "header-search,header-guide" : "header-search"), "on a phone in portrait the header's tools are Search (and Ask the guide with accounts), and not your picture (release 400)", ph.tools.join(" "));
  chk(ph.inPage && !ph.shown && ph.search.name === "Search" && ph.search.w === 44 && ph.search.h >= 44, "your picture is in the page but not shown, and Search is a 44 px icon button named Search (release 400)", JSON.stringify(ph));
  chk(ph.tabs === "5" && ph.n === 5 && ph.you && ph.you.tag === "BUTTON" && ph.you.label === "You" && ph.you.popup === "dialog" && ph.you.controls === "picture-menu" && ph.you.exp === "false" && ph.you.h >= 48, "the bar has five tabs, the fifth a button named You that controls the menu, collapsed, at least 48 px tall (Release 712)", JSON.stringify(ph));
  await pc.close();
}

console.log("\n## B. Opening");
{
  const c = await context();
  const p = await page(c);
  await p.click("#section-button-you");
  await p.waitForFunction(() => document.getElementById("picture-menu").open, null, { timeout: 5000 }).catch(() => {});
  await p.waitForTimeout(350);
  const b = await p.evaluate(() => {
    const m = document.getElementById("picture-menu");
    const r = m.getBoundingClientRect();
    const pic = document.getElementById("section-button-you").getBoundingClientRect();
    const head = document.getElementById("site-header").getBoundingClientRect();
    /* Named by the part's own class, not the first in the list: the
       build's minifier sorts class names, so "pm-post pm-rows" can come
       out "pm-rows pm-post". */
    const PARTS = ["pm-card", "pm-search", "pm-pair", "pm-sections", "pm-post", "pm-groups", "pm-foot"];
    const kids = [...m.querySelectorAll(".pm__inner > *")].filter((e) => e.getClientRects().length).map((e) => PARTS.find((c) => e.classList.contains(c)) || e.className.split(" ")[0]);
    return {
      open: m.open, modal: m.matches(":modal"), name: m.getAttribute("aria-label"), exp: document.getElementById("section-button-you").getAttribute("aria-expanded"),
      under: r.top >= head.bottom - 1 && r.top <= head.bottom + 12, right: Math.abs(r.right - pic.right) <= 12, inside: r.left >= 0 && r.right <= document.documentElement.clientWidth && r.bottom <= innerHeight,
      anim: (() => { const c = getComputedStyle(m), i = c.transitionProperty.split(", ").indexOf("transform"); return i < 0 ? "0s" : c.transitionDuration.split(", ")[i]; })(), kids,
      titles: [...m.querySelectorAll(".pm-group__title")].map((h) => h.textContent.trim()),
      links: [...m.querySelectorAll(".pm-post li:not([data-kids-only]) a[href], .pm-groups a[href]")].map((a) => a.getAttribute("href")),
      icons: [...m.querySelectorAll(".pm-post a[href], .pm-groups a[href]")].every((a) => a.querySelectorAll("svg").length === 1),
      pair: [...m.querySelectorAll(".pm-pair > button")].map((x) => x.textContent.trim().replace(/\s+/g, " ")),
      pairRow: (() => { const [x, y] = [...m.querySelectorAll(".pm-pair > button")].map((e) => e.getBoundingClientRect()); return x && y && Math.abs(x.top - y.top) < 1 && x.right <= y.left; })(),
      signin: (() => { const s = m.querySelector("#header-signin"); return s ? s.getClientRects().length > 0 : null; })(),
      card: (() => {
        const k = m.querySelector("[data-pm-card]");
        if (!k) return null;
        const coin = k.querySelector(".pm-coin");
        const nm = k.querySelector("[data-pm-name]"), links = [...k.querySelectorAll("a[href]")].filter((a) => a.getClientRects().length);
        return { coinRole: coin && coin.getAttribute("role"), coinName: coin && coin.getAttribute("aria-label"), svg: !!(coin && coin.querySelector('svg, img.coin[src^="/assets/img/coin-"]')), num: k.querySelector("[data-pm-coins]").textContent.trim(), word: /GuerillaCoin/i.test(k.innerText), name: nm.textContent.trim(), nameShown: nm.getClientRects().length > 0,
          links: links.map((a) => a.getAttribute("href").replace(/\?.*$/, "")), second: links[1] ? { id: links[1].id, text: links[1].textContent.trim(), h: Math.round(links[1].getBoundingClientRect().height), svgs: links[1].querySelectorAll("svg").length, from: /\?from=%2Fprivacy%2F$/.test(links[1].getAttribute("href")) } : null };
      })(),
      text: m.innerText,
      shownRows: [...m.querySelectorAll(".pm-post .pm-row__label, .pm-groups .pm-row__label, .pm-foot .pm-row__label")].filter((e) => e.getClientRects().length).map((e) => e.textContent.trim()),
      cols: [...m.querySelectorAll(".pm-groups > .pm-group")].slice(0, 2).map((g) => [...g.querySelectorAll("a.pm-row")].filter((a) => a.getClientRects().length).length),
      newsLine: (() => { const r = [...m.querySelectorAll(".pm-post a.pm-row")].filter((a) => a.getClientRects().length).map((a) => a.getBoundingClientRect()); return { n: r.length, oneLine: r.every((x) => Math.abs(x.top - r[0].top) < 1) }; })(),
      footShown: [...m.querySelectorAll(".pm-foot a.pm-row")].filter((a) => a.getClientRects().length).map((a) => a.getAttribute("href")),
      /* Release 381: no row in the menu goes where the card's picture goes. */
      twice: [...m.querySelectorAll("a.pm-row")].filter((a) => a.getAttribute("href") === "/menu/you/").length,
    };
  });
  chk(b.open && b.modal && b.name === "You" && b.exp === "true", "a press opens a modal dialog named You, and the button says it is expanded", JSON.stringify({ open: b.open, modal: b.modal, name: b.name, exp: b.exp }));
  chk(b.under && b.right && b.inside, "it hangs from your picture, under the header, inside the window", JSON.stringify({ under: b.under, right: b.right, inside: b.inside }));
  const secs = parseFloat(b.anim) * (b.anim.includes("ms") ? 0.001 : 1);
  chk(secs >= 0.33 && secs <= 0.38, "it opens in about 350 ms", b.anim);
  /* From 768 px Search is the header's (release 371), so the menu shows none. */
  /* Signed out, the foot holds only Account, which is not offered, so it
     does not show (release 381). */
  const wantKids = ["pm-card", "pm-pair", "pm-post", "pm-groups"];
  chk(b.kids.join() === wantKids.join(), "in order: the card, Settings and Sound, what has arrived, and the groups; signed out, no empty foot", b.kids.join(" "));
  /* The Field Post (release 227): one press from the menu, with the count
     of what waits there. */
  const fp = await p.evaluate(async () => {
    const m = document.getElementById("picture-menu");
    const row = m.querySelector('.pm-post a.pm-row[href="/you/inbox/"]');
    const out = { row: !!row, named: /Inbox/.test(m.textContent), lastCount: [...m.querySelectorAll("a.pm-row:not([href='/you/inbox/'])")].some((a) => a.querySelector("[data-notice-count]")) };
    if (!row) return out;
    const count = row.querySelector("[data-notice-count]");
    out.href = row.getAttribute("href");
    out.label = row.querySelector(".pm-row__label").textContent.trim();
    out.icon = row.querySelectorAll("svg").length === 1 && /inbox/.test(row.querySelector("svg").getAttribute("class") || row.querySelector("svg").outerHTML);
    out.shownOut = row.getClientRects().length > 0;
    return out;
  });
  if (ACCOUNTS) {
    chk(fp.row && fp.href === "/you/inbox/" && fp.label === "Inbox" && fp.icon, "the inbox has a row of its own, with the inbox icon, that opens it", JSON.stringify(fp));
    chk(fp.shownOut === false, "signed out, the inbox's row is not offered (its count is checked signed in, below)", JSON.stringify(fp));
    chk(!fp.lastCount, "no other row carries the count", String(fp.lastCount));
  } else {
    chk(!fp.row && !fp.named && !fp.lastCount, "without accounts the menu has no Inbox and never names it", JSON.stringify(fp));
  }
  chk(b.pair.join("|").startsWith("Settings|Sound") && b.pairRow, "Settings and Sound sit side by side", JSON.stringify(b.pair));
  chk(JSON.stringify(b.titles) === JSON.stringify(blocks.map((x) => x.label)) && JSON.stringify(b.titles) === JSON.stringify(ACCOUNTS ? ["Progress", "People", "Gear"] : ["Progress", "Gear"]), `the groups are ${ACCOUNTS ? "Progress, People and Gear" : "Progress and Gear"}`, JSON.stringify(b.titles));
  /* Release 367 (plans/menu-overhaul.md). */
  chk(news.some((i) => i.href === "/you/messages/") && b.newsLine.n >= 1 && b.newsLine.oneLine && !blocks.some((x) => x.items.some((i) => i.href === "/you/messages/")), "Dispatches is with what has arrived, on one line, and in no group", JSON.stringify(b.newsLine));
  chk(b.cols.length === 2 && Math.abs(b.cols[0] - b.cols[1]) <= 1 && Math.min(...b.cols) >= 3, "the first two groups stand side by side with rows that differ by one at most", JSON.stringify(b.cols));
  chk(!/Signed out/i.test(b.text), "no state is written as words: the menu never says Signed out", (b.text.match(/.{0,20}Signed out.{0,20}/i) || [""])[0]);
  chk(needAccount.every((l) => !b.shownRows.includes(l)) && (!ACCOUNTS || needAccount.length >= 3), `signed out, no row that needs an account is offered${ACCOUNTS ? " (" + needAccount.join(", ") + ")" : ""}`, b.shownRows.join(" | "));
  chk(b.footShown.length === 0, "signed out, the foot offers nothing", b.footShown.join(" "));
  chk(b.twice === 0, "no row goes to Everything in You, which the card's picture opens", String(b.twice));
  chk(!b.shownRows.includes("Pay book") && !b.shownRows.includes("Service book") && b.card && b.card.links.includes("/you/pay/"), "the Pay book and the Service book are the card's coin and logbook, not rows", JSON.stringify({ rows: b.shownRows, card: b.card && b.card.links }));
  chk(JSON.stringify(b.links) === JSON.stringify(wantLinks) && b.icons, "each group's links in the data's order, each with its icon", JSON.stringify(b.links));
  chk(b.card && b.card.coinRole === "img" && b.card.coinName === "GuerillaCoin" && b.card.svg && /^\d[\d,]*$/.test(b.card.num) && !b.card.word, "the card's coins are the coin's drawing, named GuerillaCoin, and the number, with no word written", JSON.stringify(b.card));
  if (ACCOUNTS) {
    const s2 = b.card.second;
    chk(b.signin === true && b.card.links[0] === "/menu/you/" && !!s2 && s2.id === "header-signin" && s2.text === "Sign in" && s2.h >= 44 && s2.svgs === 1 && s2.from && !b.card.nameShown,
      "signed out, Sign in stands in the name's place at the top: the card's second link after your picture, 44 px, with a chevron, carrying the page it was pressed on", JSON.stringify(b.card));
  } else {
    chk(b.signin === null && b.card.nameShown && b.card.name === "You", "without accounts there is no Sign in, and the card of a new visitor says You", JSON.stringify({ card: b.card, signin: b.signin }));
  }
  await c.close();
  const r = await context({ reducedMotion: "reduce" });
  const q = await page(r);
  await q.click("#section-button-you");
  const still = await q.evaluate(() => getComputedStyle(document.getElementById("picture-menu")).animationName);
  chk(still === "none", "with reduced motion it opens at once", still);
  await r.close();
  if (ACCOUNTS) {
    const s = await context();
    const t = await s.newPage();
    t.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
    await t.goto(B + "/privacy/", { waitUntil: "load" });
    await t.evaluate((x) => localStorage.setItem("tt:session.v1", x), session());
    await t.reload({ waitUntil: "load" });
    await t.waitForFunction(() => typeof window.openPictureMenu === "function", null, { timeout: 10000 }).catch(() => {});
    await t.click("#section-button-you");
    await t.waitForFunction(() => /BrassKestrel482/.test(document.querySelector("[data-pm-name]").textContent), null, { timeout: 8000 }).catch(() => {});
    const k = await t.evaluate(() => ({ name: document.querySelector("[data-pm-name]").textContent.trim(), signin: document.getElementById("header-signin").getClientRects().length }));
    chk(/BrassKestrel482/.test(k.name) && k.signin === 0, "signed in, the card names your codename and Sign in is gone", JSON.stringify(k));
    /* Signed in (release 367): every row shows, the Field Post beside
       Dispatches with its count, and Account in the foot. */
    const si = await t.evaluate(async () => {
      const m = document.getElementById("picture-menu");
      const shown = (e) => e.getClientRects().length > 0;
      const row = m.querySelector('.pm-post a.pm-row[href="/you/inbox/"]'), disp = m.querySelector('.pm-post a.pm-row[href="/you/messages/"]');
      const count = row.querySelector("[data-notice-count]");
      const out = { rows: [...m.querySelectorAll(".pm-post .pm-row__label, .pm-groups .pm-row__label, .pm-foot .pm-row__label")].filter(shown).map((e) => e.textContent.trim()) };
      out.pair = shown(row) && shown(disp) && Math.abs(row.getBoundingClientRect().top - disp.getBoundingClientRect().top) < 1 && row.getBoundingClientRect().right <= disp.getBoundingClientRect().left;
      out.zero = { shown: shown(row), count: !!count && count.hidden };
      const dot = await import("/assets/js/social/notice-dot.js");
      dot.paintNoticeCount(2);
      out.two = { text: count.textContent, shown: !count.hidden && shown(count), oneLine: row.getBoundingClientRect().height < 60, whole: row.scrollWidth <= row.clientWidth + 1 };
      dot.paintNoticeCount(0);
      out.back = { shown: shown(row), count: count.hidden && count.textContent === "" };
      const foot = [...m.querySelectorAll(".pm-foot a.pm-row")].filter(shown), [a] = foot.map((e) => e.getBoundingClientRect());
      const box = m.querySelector(".pm-foot").getBoundingClientRect();
      out.foot = { hrefs: foot.map((e) => e.getAttribute("href")), wide: !!a && Math.abs(a.width - box.width) < 1, h: a ? Math.round(a.height) : 0, icon: foot[0] ? foot[0].querySelectorAll("svg").length : 0 };
      out.cols = [...m.querySelectorAll(".pm-groups > .pm-group")].slice(0, 2).map((g) => [...g.querySelectorAll("a.pm-row")].filter(shown).length);
      return out;
    });
    chk(needAccount.every((l) => si.rows.includes(l)), "signed in, every row of the account's shows", si.rows.join(" | "));
    chk(si.pair, "the inbox and Messages sit side by side", JSON.stringify(si));
    chk(si.zero.shown && si.zero.count && si.two.text === "2 new" && si.two.shown && si.two.oneLine && si.two.whole && si.back.shown && si.back.count, "the inbox's row says how many wait there, whole and on one line, and at zero shows no count and stays", JSON.stringify({ zero: si.zero, two: si.two, back: si.back }));
    chk(si.foot.hrefs.join() === "/you/account/" && si.foot.wide && si.foot.h >= 44 && si.foot.icon === 1, "signed in, Account has the foot's one row, 44 px, with its icon, as wide as the menu", JSON.stringify(si.foot));
    chk(si.cols.length === 2 && Math.abs(si.cols[0] - si.cols[1]) <= 1, "signed in too, the first two groups differ by one row at most", JSON.stringify(si.cols));
    /* Your picture opens Everything in You (the owner, December 10, 2026;
       it opened Your picture from November 29). */
    const link = await t.evaluate(() => {
      const a = document.querySelector("[data-pm-card] a.pm-card__pic");
      if (!a) return null;
      const r = a.getBoundingClientRect(), d = a.querySelector("[data-pm-disc]");
      return { href: a.getAttribute("href"), name: a.getAttribute("aria-label"), hidden: d && d.getAttribute("aria-hidden"), painted: !!(d && (d.querySelector("svg") || d.dataset.pic || d.textContent.trim())), w: r.width, h: r.height };
    });
    chk(!!link && link.href === "/menu/you/" && link.name === "Everything in You" && link.hidden === "true" && link.painted && link.w >= 44 && link.h >= 44,
      "the card's picture is a link named Everything in You, 44 px or more, its painted disc hidden inside", JSON.stringify(link));
    /* From the keyboard: the menu itself, then Tab, lands on it first. */
    await t.evaluate(() => document.getElementById("picture-menu").focus());
    await t.keyboard.press("Tab");
    const ring = await t.evaluate(() => { const a = document.activeElement; const cs = getComputedStyle(a); return { on: a.matches("a.pm-card__pic:focus-visible"), style: cs.outlineStyle, w: parseFloat(cs.outlineWidth) }; });
    chk(ring.on && ring.style !== "none" && ring.w >= 2, "Tab reaches it first, with a focus ring, as the menu's links have", JSON.stringify(ring));
    await t.click("[data-pm-card] a.pm-card__pic");
    await t.waitForURL(/\/menu\/you\/$/, { timeout: 8000 }).catch(() => {});
    const went = await t.evaluate(() => ({ path: location.pathname, open: document.getElementById("picture-menu").open }));
    chk(went.path === "/menu/you/" && !went.open, "a press opens Everything in You, with the menu closed", JSON.stringify(went));
    await s.close();
    /* The codename is never cut (the owner, November 29, 2026): the
       longest form, a two-word rank and the longest generated handle,
       wraps whole at 320 and 390, and the coins stay at the right. */
    const cut = [];
    for (const w of [320, 390, 1440]) {
      const lc = await context({ viewport: { width: w, height: 800 }, ...(w < 768 ? { isMobile: true, hasTouch: true } : {}) });
      const lp = await lc.newPage();
      lp.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
      await lp.goto(B + "/privacy/", { waitUntil: "load" });
      await lp.evaluate((x) => localStorage.setItem("tt:session.v1", x), session("WanderingMeridian482"));
      await lp.reload({ waitUntil: "load" });
      await lp.waitForFunction(() => typeof window.openPictureMenu === "function", null, { timeout: 10000 }).catch(() => {});
      await lp.evaluate(() => window.openPictureMenu());
      await lp.waitForFunction(() => /WanderingMeridian482/.test(document.querySelector("[data-pm-name]").textContent), null, { timeout: 8000 }).catch(() => {});
      const m = await lp.evaluate(async () => {
        const el = document.querySelector("[data-pm-name]");
        const { setCodename } = await import("/assets/js/social/rank-tag.js");
        setCodename(el, "WanderingMeridian482", 10);
        const card = document.querySelector("[data-pm-card]").getBoundingClientRect(), coins = document.querySelector(".pm-card__coins"), cr = coins.getBoundingClientRect();
        const cs = getComputedStyle(el), code = el.querySelector(".codename");
        return { text: el.textContent.replace(/\s+/g, " ").trim(), whole: el.scrollWidth <= el.clientWidth + 1 && (!code || code.getBoundingClientRect().right <= el.getBoundingClientRect().right + 1), ellipsis: cs.textOverflow, coinsRight: Math.abs(cr.right - card.right) <= 16,
          /* The coin's link is a 44 px target since release 349, so one
             line is read from what it holds: the coin's drawing and the
             number side by side, the number on a single line. */
          coinsOneLine: (() => { const pic = coins.querySelector(".pm-coin").getBoundingClientRect(), n = coins.querySelector("[data-pm-coins]"), nr = n.getBoundingClientRect(); return pic.right <= nr.left + 1 && nr.top < pic.bottom && pic.top < nr.bottom && n.getClientRects().length === 1 && cr.height < 60; })() };
      });
      if (!/Field Commander WanderingMeridian482/.test(m.text) || !m.whole || m.ellipsis === "ellipsis" || !m.coinsRight || !m.coinsOneLine) cut.push(`${w}: ${JSON.stringify(m)}`);
      await lc.close();
    }
    chk(cut.length === 0, "at 320, 390 and 1440 px the longest codename shows whole, wrapping if it must, with the coins at the right", cut.join(" | "));
  }
}

console.log("\n## C. Closing");
{
  const c = await context();
  const p = await page(c);
  await p.focus("#section-button-you");
  await p.keyboard.press("Enter");
  await p.waitForFunction(() => document.getElementById("picture-menu").open, null, { timeout: 5000 }).catch(() => {});
  const inside = [];
  for (let i = 0; i < 30; i++) { await p.keyboard.press("Tab"); inside.push(await p.evaluate(() => !!document.activeElement.closest("#picture-menu"))); }
  chk(inside.every(Boolean), "thirty Tabs never leave it while it is open", `${inside.filter((x) => !x).length} left`);
  await p.focus("#picture-menu .pm-card__pic");
  await p.keyboard.press("ArrowDown");
  const down = await p.evaluate(() => document.activeElement.id);
  chk(down === "pm-settings-open", "Down moves from the card's picture to Settings, under it", `${down}`);
  /* Release 370: the arrow keys move by what is seen. Right and Left go
     between the columns of a row; Down stays in its column, so from the
     last row of the first group it goes on to the group under it, not
     to the top of the group beside it. */
  await p.keyboard.press("ArrowRight");
  const right = await p.evaluate(() => document.activeElement.id);
  await p.keyboard.press("ArrowLeft");
  const left = await p.evaluate(() => document.activeElement.id);
  await p.keyboard.press("ArrowDown");
  const down2 = await p.evaluate(() => { const a = document.activeElement; return { id: a.id, inNews: !!a.closest(".pm-post") }; });
  chk(right === "pm-sound-open" && left === "pm-settings-open" && down2.id !== "pm-sound-open" && down2.inNews, "Right moves from Settings to Sound and Left back, and Down from Settings goes to the row under it, not sideways to Sound", `${right} ${left} ${JSON.stringify(down2)}`);
  const cols = await p.evaluate(async () => {
    const m = document.getElementById("picture-menu");
    const key = (k) => document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));
    const at = () => { const a = document.activeElement; return a.getAttribute("href") || a.id; };
    const g = [...m.querySelectorAll(".pm-groups > .pm-group")].map((x) => [...x.querySelectorAll("a.pm-row")].filter((a) => a.getClientRects().length));
    const out = {};
    g[0][0].focus(); key("ArrowRight"); out.right = at(); out.wantRight = g[1][0].getAttribute("href");
    key("ArrowLeft"); out.left = at(); out.wantLeft = g[0][0].getAttribute("href");
    const last = g[0][g[0].length - 1]; last.focus(); key("ArrowDown"); out.down = at();
    const lr = last.getBoundingClientRect(), now = document.activeElement.getBoundingClientRect();
    /* Since release 381 nothing may sit under the first column (the foot
       row Everything in You is gone, and Account is offered only signed
       in): then Down stays where it is, and Up goes to the row above. */
    out.stayed = out.down === last.getAttribute("href");
    out.sameColumn = out.stayed || (Math.abs(now.left - lr.left) < 2 && now.top >= lr.bottom - 1);
    out.notBeside = out.down !== g[1][0].getAttribute("href");
    key("ArrowUp"); out.up = at(); out.wantUp = (out.stayed ? g[0][g[0].length - 2] : last).getAttribute("href");
    const rows = [...m.querySelectorAll("a.pm-row")].filter((a) => a.getClientRects().length);
    out.wantEnd = rows[rows.length - 1].getAttribute("href");
    key("End"); out.end = at(); key("Home"); out.home = at();
    return out;
  });
  chk(cols.right === cols.wantRight && cols.left === cols.wantLeft && cols.sameColumn && cols.notBeside && cols.up === cols.wantUp && cols.home === "/menu/you/" && cols.end === cols.wantEnd,
    "in the groups, Right and Left cross the columns on a row, Down and Up keep to a column, and Home and End reach the first control (the card's picture) and the last row", JSON.stringify(cols));
  /* A dismissal is a plain fade, in 130 ms (release 450; it played the
     way in backward, in 160 ms, from release 370). */
  await p.keyboard.press("Escape");
  const going = await p.evaluate(() => { const m = document.getElementById("picture-menu"); const cs = getComputedStyle(m), i = cs.transitionProperty.split(", ").indexOf("opacity"); return { open: m.open, seen: cs.display !== "none", to: +cs.opacity, prop: cs.transitionProperty, dur: cs.transitionDuration.split(", ")[i] }; });
  chk(!going.open && parseFloat(going.dur) * (going.dur.includes("ms") ? 0.001 : 1) === 0.13 && /display/.test(going.prop) && /overlay/.test(going.prop), "Escape starts a 130 ms closing fade", JSON.stringify(going));
  /* The dialog is closed at once and fades after (components/sheet.css);
     its close event, which says the picture is no longer expanded,
     follows a task later: wait for both, in the same second as before. */
  await p.waitForFunction(() => !document.getElementById("picture-menu").open && document.getElementById("section-button-you").getAttribute("aria-expanded") === "false", null, { timeout: 1000 }).catch(() => {});
  const e = await p.evaluate(() => ({ open: document.getElementById("picture-menu").open, focus: document.activeElement.id, exp: document.getElementById("section-button-you").getAttribute("aria-expanded") }));
  chk(!e.open && e.focus === "section-button-you" && e.exp === "false", "Escape closes it, and focus is back on your picture", JSON.stringify(e));
  chk(await p.evaluate(() => !document.getElementById("picture-menu").style.transform), "and leaves nothing of the motion behind");
  await p.click("#section-button-you");
  await p.mouse.click(200, 700);
  await p.waitForTimeout(350);
  chk(!(await isOpen(p)), "a press outside it closes it");
  {
    const r = await context({ reducedMotion: "reduce" });
    const q = await page(r);
    await q.click("#section-button-you");
    await q.keyboard.press("Escape");
    const now = await q.evaluate(() => ({ open: document.getElementById("picture-menu").open, focus: document.activeElement.id }));
    chk(!now.open && now.focus === "section-button-you", "with reduced motion Escape closes it at once", JSON.stringify(now));
    await r.close();
  }
  /* A section's panel open under it closes. */
  await p.click("#section-button-library");
  await p.click("#section-button-you");
  const panels = await p.evaluate(() => [...document.querySelectorAll("[data-section-panel]")].filter((x) => !x.hidden).length);
  chk(panels === 0 && (await isOpen(p)), "opening it closes a section's panel", String(panels));
  await c.close();
}

console.log("\n## D. Search");
{
  const c = await context();
  const p = await page(c);
  /* Release 371: one step. "/" opens the site search itself, and the
     menu never opens on the way. */
  const sawMenu = await p.evaluate(() => { window.__sawMenu = false; new MutationObserver(() => { if (document.getElementById("picture-menu").open) window.__sawMenu = true; }).observe(document.getElementById("picture-menu"), { attributes: true }); });
  await p.keyboard.press("Slash");
  await p.waitForFunction(() => !!document.getElementById("site-search")?.open, null, { timeout: 5000 }).catch(() => {});
  const s = await p.evaluate(() => ({ search: !!document.getElementById("site-search")?.open, menu: document.getElementById("picture-menu").open, saw: window.__sawMenu, focus: document.activeElement.className, dialogs: document.querySelectorAll("dialog[open]").length }));
  chk(s.search && !s.menu && !s.saw && /site-search__input/.test(s.focus) && s.dialogs === 1, "\"/\" opens the site search itself, focus in its field, and the menu never opens on the way", JSON.stringify(s));
  await p.keyboard.type("frost");
  await p.waitForTimeout(200);
  const t = await p.evaluate(() => document.querySelector(".site-search__input").value);
  chk(t === "frost", "what is typed is typed there", t);
  await p.keyboard.press("Escape");
  await p.waitForTimeout(150);
  /* The menu's own Search, shown on a phone on its side (under 768 px wide
     and under 500 px tall, no bar, no header Search): a button drawn as a
     field. On a phone in portrait the header has Search and the menu shows
     none (release 400); checked below. */
  await p.setViewportSize({ width: 700, height: 900 });
  await p.click("#you-tab");
  await p.waitForFunction(() => document.getElementById("picture-menu").open, null, { timeout: 5000 }).catch(() => {});
  const portrait = await p.evaluate(() => { const sh = (id) => document.getElementById(id).getClientRects().length > 0; return { pm: sh("pm-search"), header: sh("header-search"), pic: sh("section-button-you"), exp: document.getElementById("you-tab").getAttribute("aria-expanded"), first: [...document.querySelectorAll("#picture-menu .pm__inner > *")].filter((e) => e.getClientRects().length).map((e) => e.className.split(" ")[0]).filter((c) => c !== "pm__top")[0] }; });
  chk(!portrait.pm && portrait.header && !portrait.pic && portrait.exp === "true" && portrait.first === "pm-card", "on a phone in portrait the menu has no Search (the header has it), the You tab says it is expanded, and the menu starts with the card (release 400)", JSON.stringify(portrait));
  await p.keyboard.press("Escape");
  await p.waitForTimeout(350);
  await p.setViewportSize({ width: 700, height: 390 });
  await p.click("#section-button-you");
  await p.waitForFunction(() => document.getElementById("picture-menu").open, null, { timeout: 5000 }).catch(() => {});
  const sideFirst = await p.evaluate(() => [...document.querySelectorAll("#picture-menu .pm__inner > *")].filter((e) => e.getClientRects().length).map((e) => e.className.split(" ")[0]).filter((c) => c !== "pm__top")[0]);
  chk(sideFirst === "pm-search" || sideFirst === "pm-card", "on a phone on its side the menu shows its Search (release 400)", sideFirst);
  await p.click("#pm-search");
  await p.waitForTimeout(250);
  const viaMenu = await p.evaluate(() => { const b = document.getElementById("pm-search"); return { tag: b.tagName, search: !!document.getElementById("site-search")?.open, menu: document.getElementById("picture-menu").open, focus: document.activeElement.className }; });
  chk(viaMenu.tag === "BUTTON" && viaMenu.search && !viaMenu.menu && /site-search__input/.test(viaMenu.focus), "the menu's Search is a button; a press opens the site search with the menu closed", JSON.stringify(viaMenu));
  await p.keyboard.press("Escape");
  await p.waitForTimeout(150);
  const back = await p.evaluate(() => ({ search: document.getElementById("site-search").open, focus: document.activeElement.id }));
  chk(!back.search && back.focus === "section-button-you", "Escape there closes it, and focus is back on your picture", JSON.stringify(back));
  await c.close();
}

console.log("\n## E. The Settings window");
{
  const c = await context();
  const p = await page(c);
  await p.click("#section-button-you");
  await p.click("#pm-settings-open");
  await p.waitForFunction(() => document.getElementById("pm-settings").open && document.querySelector('[data-pm-select="set-layout"]').options.length > 3, null, { timeout: 8000 }).catch(() => {});
  const w = await p.evaluate(() => {
    const d = document.getElementById("pm-settings");
    return {
      open: d.open, modal: d.matches(":modal"), name: document.getElementById(d.getAttribute("aria-labelledby")).textContent.trim(),
      exp: document.getElementById("pm-settings-open").getAttribute("aria-expanded"),
      seg: [...d.querySelectorAll("[data-pm-theme]")].map((b) => b.textContent.trim()),
      labels: [...d.querySelectorAll(".pm-line__label")].map((x) => x.textContent.trim()),
      counts: [...d.querySelectorAll("[data-pm-select]")].map((s) => s.options.length),
      menuOpen: document.getElementById("picture-menu").open,
    };
  });
  chk(w.open && w.modal && w.name === "Settings" && w.exp === "true" && w.menuOpen, "Settings opens a small window named Settings over the menu", JSON.stringify(w));
  chk(w.seg.join() === "Light,Dark,System" && w.labels.join() === "Keyboard layout,Word list,Typing font,Live speed,All settings", "Theme as Light, Dark and System, then Keyboard layout, Word list, Typing font, Live speed and All settings", JSON.stringify([w.seg, w.labels]));
  chk(w.counts.length === 3 && w.counts.every((n) => n > 3), "each of the three lists is a pop-up of the Settings page's choices", JSON.stringify(w.counts));
  await p.selectOption('[data-pm-select="set-layout"]', "dvorak");
  const lang = await p.evaluate(() => { const s = document.querySelector('[data-pm-select="set-language"]'); return [...s.options].map((o) => o.value).find((v) => v !== s.value); });
  await p.selectOption('[data-pm-select="set-language"]', lang);
  const font = await p.evaluate(() => { const s = document.querySelector('[data-pm-select="pref-typingFont"]'); return [...s.options].map((o) => o.value).find((v) => v !== s.value); });
  await p.selectOption('[data-pm-select="pref-typingFont"]', font);
  await p.click('[data-pm-switch="set-live-wpm"]');
  await p.waitForTimeout(300);
  let got = await prefs(p);
  const live = await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); return m.liveSpeedOn(m.getActive()); });
  chk(got.settings.layout === "dvorak" && got.settings.language === lang && got.prefs.typingFont === font && live === true, "the lists and the switch save the very settings Settings does", JSON.stringify({ layout: got.settings.layout, language: got.settings.language, lang, font: got.prefs.typingFont, live }));
  await p.click('[data-pm-theme="dark"]');
  await p.waitForFunction(() => getComputedStyle(document.documentElement).colorScheme === "dark", null, { timeout: 5000 }).catch(() => {});
  const dark = await p.evaluate(() => ({ scheme: getComputedStyle(document.documentElement).colorScheme, on: document.querySelector('[data-pm-theme="dark"]').getAttribute("aria-pressed") }));
  await p.click('[data-pm-theme="system"]');
  await p.waitForTimeout(300);
  got = await prefs(p);
  const sys = await p.evaluate(() => ({ scheme: getComputedStyle(document.documentElement).colorScheme, on: document.querySelector('[data-pm-theme="system"]').getAttribute("aria-pressed") }));
  await p.click('[data-pm-theme="light"]');
  await p.waitForTimeout(300);
  const light = await prefs(p);
  chk(dark.scheme === "dark" && dark.on === "true" && got.prefs.themeFollowSystem === true && sys.on === "true" && sys.scheme !== "dark" && light.prefs.themeFollowSystem === false,
    "Dark switches to the dark side, System follows the system (light here), and Light turns that off", JSON.stringify({ dark, sys, follow: got.prefs.themeFollowSystem, after: light.prefs.themeFollowSystem }));
  await p.keyboard.press("Escape");
  await p.waitForTimeout(150);
  const esc = await p.evaluate(() => ({ win: document.getElementById("pm-settings").open, menu: document.getElementById("picture-menu").open, focus: document.activeElement.id }));
  chk(!esc.win && esc.menu && esc.focus === "pm-settings-open", "Escape closes the window alone, with focus back on Settings", JSON.stringify(esc));
  /* The same settings, as Settings shows them. */
  await p.goto(B + "/settings/keyboard/", { waitUntil: "load" });
  await p.waitForFunction(() => document.getElementById("set-layout") && document.getElementById("set-layout").value === "dvorak", null, { timeout: 8000 }).catch(() => {});
  const shown = await p.evaluate(() => (document.getElementById("set-layout") || {}).value);
  chk(shown === "dvorak", "and Settings shows the layout chosen there", String(shown));
  await c.close();
}

console.log("\n## F. The Sound window");
{
  const c = await context();
  const p = await page(c);
  await p.evaluate(async () => { const m = await import("/assets/js/util/pref-write.js"); m.writePreference("soundTheme", "click"); m.writePreference("bgSound", "off"); });
  await p.reload({ waitUntil: "load" });
  await p.waitForFunction(() => typeof window.openPictureMenu === "function", null, { timeout: 10000 }).catch(() => {});
  await p.click("#section-button-you");
  await p.waitForFunction(() => document.querySelector("[data-pm-sound-value]").textContent === "On", null, { timeout: 5000 }).catch(() => {});
  const val = await p.evaluate(() => document.querySelector("[data-pm-sound-value]").textContent);
  chk(val === "On", "the Sound button says On while a key sound is chosen", val);
  await p.click("#pm-sound-open");
  await p.waitForFunction(() => document.getElementById("pm-sound").open && document.querySelector('[data-pm-select="pref-soundTheme"]').options.length > 3, null, { timeout: 8000 }).catch(() => {});
  const labels = await p.evaluate(() => [...document.querySelectorAll("#pm-sound .pm-line__label")].filter((x) => x.getClientRects().length).map((x) => x.textContent.trim()));
  chk(labels.join() === "Sound,Key sound,Volume,Background sound,Background volume,Sound settings", "Sound, Key sound, Volume, Background sound, Background volume, and Sound settings", labels.join(", "));
  await p.click("#pm-sound-switch");
  await p.waitForFunction(() => document.getElementById("pm-sound-switch").getAttribute("aria-checked") === "false", null, { timeout: 5000 }).catch(() => {});
  let got = await prefs(p);
  chk(got.prefs.soundMuted === true && got.prefs.soundTheme === "click", "the Sound switch turns every sound off and keeps the key sound chosen", JSON.stringify({ muted: got.prefs.soundMuted, theme: got.prefs.soundTheme }));
  await p.selectOption('[data-pm-select="pref-soundTheme"]', "typewriter");
  await p.waitForTimeout(300);
  got = await prefs(p);
  const sw = await p.evaluate(() => document.getElementById("pm-sound-switch").getAttribute("aria-checked"));
  chk(got.prefs.soundTheme === "typewriter" && got.prefs.soundMuted === false && sw === "true", "choosing a key sound saves it and ends the mute, as in Settings", JSON.stringify({ theme: got.prefs.soundTheme, muted: got.prefs.soundMuted, sw }));
  await p.evaluate(() => { const r = document.querySelector('[data-pm-range="soundVolume"]'); r.value = "80"; r.dispatchEvent(new Event("input", { bubbles: true })); r.dispatchEvent(new Event("change", { bubbles: true })); });
  await p.selectOption('[data-pm-select="pref-bgSound"]', "brown");
  await p.waitForTimeout(400);
  got = await prefs(p);
  const play = await p.evaluate(() => { const r = document.querySelector("[data-pm-bg-row]"); return { shown: !r.hidden, text: r.querySelector("button").textContent.trim() }; });
  chk(Math.abs((got.prefs.soundVolume || 0) - 0.8) < 0.001 && got.prefs.bgSound === "brown" && play.shown, "the volume and the background sound save the same fields, and Play shows once one is chosen", JSON.stringify({ vol: got.prefs.soundVolume, bg: got.prefs.bgSound, play }));
  await p.evaluate(async () => { const m = await import("/assets/js/util/pref-write.js"); m.writePreference("bgSound", "off"); });
  await c.close();
}

console.log("\n## G. On a phone");
{
  const bad = [], short = [];
  for (const [w, h] of [[360, 740], [390, 844]]) {
    const c = await context({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true });
    const p = await page(c);
    /* Release 400: on a phone in portrait the bar's You tab opens the menu. */
    await p.tap("#you-tab");
    await p.waitForFunction(() => document.getElementById("picture-menu").open, null, { timeout: 5000 }).catch(() => {});
    await p.waitForTimeout(350);
    const g = await p.evaluate(() => {
      const m = document.getElementById("picture-menu");
      const r = m.getBoundingClientRect();
      const one = (el) => { const rg = document.createRange(); rg.selectNodeContents(el); return new Set([...rg.getClientRects()].filter((x) => x.width > 0).map((x) => Math.round(x.top / 4))).size <= 1 && el.scrollWidth <= el.clientWidth + 1; };
      /* Not the card's codename: it wraps so it is never cut (the owner,
         November 29, 2026; B checks it). */
      const texts = [...m.querySelectorAll(".pm-row__label, .pm-btn__label, .pm-group__title")].filter((e) => e.getClientRects().length);
      const rows = [...m.querySelectorAll(".pm-row, .pm-btn, .pm-search")].filter((e) => e.getClientRects().length);
      const close = m.querySelector("[data-pm-close]").getBoundingClientRect();
      /* Release 370: a sheet as tall as what it holds, from the bottom
         edge, under the header, with round top corners, a grabber, and
         Close in its top strip; nothing in it scrolls, and no room is
         left empty under its last row. */
      const head = document.getElementById("site-header").getBoundingClientRect();
      const kids = [...m.querySelectorAll(".pm__inner > *")].filter((e) => e.getClientRects().length);
      const lastBottom = Math.max(...kids.map((e) => e.getBoundingClientRect().bottom));
      const grab = getComputedStyle(m.querySelector(".pm__top"), "::before");
      const fit = { edges: Math.abs(r.left) < 1 && Math.abs(r.right - innerWidth) < 1 && Math.abs(r.bottom - innerHeight) < 2, under: r.top >= head.bottom, round: parseFloat(getComputedStyle(m).borderTopLeftRadius) >= 12, close: close.top >= r.top && close.bottom <= r.top + 60 && close.width >= 44 && close.height >= 44, still: m.scrollHeight <= m.clientHeight + 1, snug: r.bottom - lastBottom <= 40 && r.bottom - lastBottom >= 0, grabber: parseFloat(grab.width) === 36 && grab.content !== "none", dim: getComputedStyle(m, "::backdrop").backgroundColor !== "rgba(0, 0, 0, 0)" };
      return { fit, sheet: Object.values(fit).every(Boolean), wrap: texts.filter((e) => !one(e)).map((e) => e.textContent.trim()), short: rows.filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => e.textContent.trim()), sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth };
    });
    if (!g.sheet) bad.push(`${w}: not a sheet as tall as what it holds ${JSON.stringify(g.fit)}`);
    if (g.wrap.length) bad.push(`${w}: ${g.wrap.join(", ")} wrap or are cut`);
    if (g.sideways > 0) bad.push(`${w}: scrolls sideways`);
    short.push(...g.short.map((s) => `${w}: ${s}`));
    await p.tap("#pm-settings-open");
    await p.waitForFunction(() => document.getElementById("pm-settings").open, null, { timeout: 5000 }).catch(() => {});
    await p.waitForTimeout(300);
    /* Release 370: Settings opens in the sheet's own place, not as a
       sheet over the sheet (plans/quiet.md, standard 6). */
    const place = await p.evaluate(() => {
      const m = document.getElementById("picture-menu"), d = document.getElementById("pm-settings"), x = d.querySelector("[data-pm-window-close]");
      const shown = (e) => !!e && e.getClientRects().length > 0;
      const mr = m.getBoundingClientRect(), dr = d.getBoundingClientRect();
      return { modals: document.querySelectorAll("dialog:modal").length, inside: d.parentElement === m && !d.matches(":modal"), view: m.dataset.view, rowsGone: !shown(m.querySelector(".pm-search")) && !shown(m.querySelector(".pm-groups")) && !shown(m.querySelector(".pm-card")), within: dr.top >= mr.top && dr.bottom <= mr.bottom + 1 && Math.abs(mr.bottom - innerHeight) < 2, back: x.getAttribute("aria-label"), focus: document.activeElement === x, chevron: shown(x.querySelector("svg")) && [...x.querySelectorAll("svg")].filter(shown).length === 1, close: shown(m.querySelector("[data-pm-close]")), title: shown(d.querySelector(".pm-window__title")) && d.getAttribute("aria-labelledby") === "pm-settings-title", still: m.scrollHeight <= m.clientHeight + 1 };
    });
    if (!(place.modals === 1 && place.inside && place.view === "settings" && place.rowsGone && place.within && place.back === "Back to the menu" && place.focus && place.chevron && place.close && place.title && place.still)) bad.push(`${w} Settings is not in the sheet's place: ${JSON.stringify(place)}`);
    const win = await p.evaluate(() => {
      const d = document.getElementById("pm-settings");
      const one = (el) => { const rg = document.createRange(); rg.selectNodeContents(el); return new Set([...rg.getClientRects()].filter((x) => x.width > 0).map((x) => Math.round(x.top / 4))).size <= 1 && el.scrollWidth <= el.clientWidth + 1; };
      return { wrap: [...d.querySelectorAll(".pm-line__label, .seg__opt")].filter((e) => !one(e)).map((e) => e.textContent.trim()), short: [...d.querySelectorAll(".pm-line, .seg__opt")].filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => e.textContent.trim()) };
    });
    if (win.wrap.length) bad.push(`${w} Settings: ${win.wrap.join(", ")}`);
    short.push(...win.short.map((s) => `${w} Settings: ${s}`));
    await p.keyboard.press("Escape");
    await p.waitForTimeout(100);
    const back = await p.evaluate(() => { const m = document.getElementById("picture-menu"); return { win: document.getElementById("pm-settings").open, menu: m.open, view: m.dataset.view || "", focus: document.activeElement.id, rows: m.querySelector(".pm-groups").getClientRects().length > 0, label: document.querySelector("#pm-settings [data-pm-window-close]").getAttribute("aria-label") }; });
    if (!(!back.win && back.menu && !back.view && back.focus === "pm-settings-open" && back.rows && back.label === "Close Settings")) bad.push(`${w} Escape does not go back to the menu: ${JSON.stringify(back)}`);
    await p.tap("#pm-sound-open");
    await p.waitForFunction(() => document.getElementById("pm-sound").open, null, { timeout: 5000 }).catch(() => {});
    await p.tap("#pm-sound [data-pm-window-close]");
    await p.waitForTimeout(100);
    const back2 = await p.evaluate(() => ({ win: document.getElementById("pm-sound").open, menu: document.getElementById("picture-menu").open, focus: document.activeElement.id, modals: document.querySelectorAll("dialog:modal").length }));
    if (!(!back2.win && back2.menu && back2.focus === "pm-sound-open" && back2.modals === 1)) bad.push(`${w} Back from Sound does not return to the menu: ${JSON.stringify(back2)}`);
    await p.keyboard.press("Escape");
    await p.waitForFunction(() => !document.getElementById("picture-menu").open, null, { timeout: 1000 }).catch(() => {});
    if (await isOpen(p)) bad.push(`${w}: a second Escape does not close the menu`);
    /* The drag (release 370): by the grabber's strip. A short pull
       settles back; a pull past a third of the sheet closes it, and
       focus is back on your picture. Never the only way: Close is
       checked here too. */
    const pull = async (dy, ms) => p.evaluate(async ([dy, ms]) => {
      const m = document.getElementById("picture-menu"), g = m.querySelector(".pm__top"), r = g.getBoundingClientRect();
      const ev = (type, y) => { const t = new Touch({ identifier: 7, target: g, clientX: r.left + 40, clientY: y }); g.dispatchEvent(new TouchEvent(type, { touches: type === "touchend" ? [] : [t], changedTouches: [t], bubbles: true, cancelable: true })); };
      const y0 = r.top + 10;
      ev("touchstart", y0);
      for (let i = 1; i <= 5; i++) { ev("touchmove", y0 + (dy * i) / 5); await new Promise((f) => setTimeout(f, ms / 5)); }
      const moved = Math.round(m.getBoundingClientRect().top - (r.top));
      ev("touchend", y0 + dy);
      return { moved, h: Math.round(m.offsetHeight) };
    }, [dy, ms]);
    await p.tap("#you-tab");
    await p.waitForTimeout(350);
    const small = await pull(60, 400);
    await p.waitForTimeout(400);
    const stays = await p.evaluate(() => { const m = document.getElementById("picture-menu"); return { open: m.open, bottom: Math.round(innerHeight - m.getBoundingClientRect().bottom), transform: m.style.transform }; });
    if (!(small.moved >= 55 && small.moved <= 65 && stays.open && stays.bottom === 0 && !stays.transform)) bad.push(`${w}: a short pull does not follow the finger and settle back ${JSON.stringify({ small, stays })}`);
    const sheetH = await p.evaluate(() => document.getElementById("picture-menu").offsetHeight);
    const big = await pull(Math.round(sheetH / 3) + 30, 400);
    await p.waitForFunction(() => !document.getElementById("picture-menu").open, null, { timeout: 1000 }).catch(() => {});
    /* The bar is hidden while a dialog is open, so focus reaches the You tab a frame or two late (release 400). */
    await p.waitForFunction(() => document.activeElement.id === "you-tab", null, { timeout: 2000 }).catch(() => {});
    const gone = await p.evaluate(() => ({ open: document.getElementById("picture-menu").open, focus: document.activeElement.id, bar: !document.getElementById("tab-bar").matches("[data-hide*='dialog']") }));
    if (gone.open || gone.focus !== "you-tab") bad.push(`${w}: a long pull does not close it ${JSON.stringify({ big, gone })}`);
    await p.tap("#you-tab");
    await p.waitForTimeout(350);
    await p.tap("#picture-menu [data-pm-close]");
    await p.waitForFunction(() => !document.getElementById("picture-menu").open, null, { timeout: 1000 }).catch(() => {});
    if (await isOpen(p)) bad.push(`${w}: Close does not close it`);
    await c.close();
  }
  chk(bad.length === 0, "at 360 and 390 px the menu is a sheet as tall as what it holds, with a grabber and Close at its top; every label is on one line; Settings and Sound open in its place and Escape or Back returns; a short pull settles, a long pull closes, and Close closes", bad.join(" | "));
  chk(short.length === 0, "and every row is at least 44 px tall", short.join(" | "));
  const c = await context({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const p = await page(c, "/");
  await p.waitForSelector(".site-header #tt-bar", { timeout: 15000 }).catch(() => {});
  /* Release 400: with the bar showing, the You tab is the way in and the
     header's picture is not shown; during a run or with the tap-to-type
     keyboard on, the bar is hidden and the picture is in the header again,
     with Search not shown there. */
  const shown = (id) => p.evaluate((i) => document.getElementById(i).getClientRects().length > 0, id);
  await p.waitForTimeout(1500);
  const t0 = { bar: await p.evaluate(() => !!document.querySelector(".site-header #tt-bar")), pic: await shown("section-button-you"), tab: await shown("you-tab"), search: await shown("header-search") };
  await p.evaluate(() => document.body.classList.add("has-vkbd"));
  await p.waitForTimeout(150);
  const t2 = { pic: await shown("section-button-you"), tab: await shown("you-tab"), search: await shown("header-search") };
  await p.evaluate(() => document.body.classList.remove("has-vkbd"));
  await p.waitForTimeout(150);
  await p.evaluate(() => document.body.setAttribute("data-running", ""));
  await p.waitForTimeout(150);
  const t1 = { pic: await shown("section-button-you"), tab: await shown("you-tab"), search: await shown("header-search"), pm: null };
  await p.evaluate(() => document.body.removeAttribute("data-running"));
  chk(t0.bar && !t0.pic && t0.tab && t0.search, "on the typing test's page the You tab is in the bar, and the header holds Search beside the test's controls, not the picture (release 400)", JSON.stringify(t0));
  chk(t1.pic && !t1.tab && !t1.search && t2.pic && !t2.tab && !t2.search, "during a run, or with the tap-to-type keyboard on, the bar is hidden and the picture is in the header again, with no header Search (release 400)", JSON.stringify({ run: t1, vkbd: t2 }));
  await p.evaluate(() => document.body.setAttribute("data-running", ""));
  await p.waitForTimeout(150);
  await p.evaluate(() => window.openPictureMenu());
  await p.waitForTimeout(350);
  const pmRun = await p.evaluate(() => document.getElementById("pm-search").getClientRects().length > 0);
  chk(pmRun, "and then the menu shows its Search (release 400)", String(pmRun));
  await c.close();
  const l = await context({ viewport: { width: 740, height: 360 }, isMobile: true, hasTouch: true });
  const q = await page(l);
  await q.tap("#section-button-you");
  await q.waitForTimeout(300);
  const secs = await q.evaluate(() => [...document.querySelectorAll("#picture-menu [data-menu-section]")].filter((a) => a.getClientRects().length).map((a) => a.getAttribute("href")));
  chk(JSON.stringify(secs) === JSON.stringify(nav.barSections.map((s) => s.page.href)), "held sideways, where the bar is not, the sections are in the menu", JSON.stringify(secs));
  /* Taller than the screen, it stops short of the top and scrolls
     inside, and Close stays in view at its top (release 370). */
  const tall = await q.evaluate(() => { const m = document.getElementById("picture-menu"); m.scrollTop = m.scrollHeight; const r = m.getBoundingClientRect(), x = m.querySelector("[data-pm-close]").getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(innerHeight - r.bottom), scrolls: m.scrollHeight > m.clientHeight + 1, close: x.top >= r.top - 1 && x.bottom <= r.top + 60 }; });
  chk(tall.top >= 8 && tall.bottom === 0 && tall.scrolls && tall.close, "held sideways it stops short of the top, scrolls inside, and Close stays at its top", JSON.stringify(tall));
  await l.close();
}

console.log("\n## H. No link lost");
{
  const c = await context();
  const p = await page(c, you.page.href);
  const onPage = await p.evaluate(() => [...document.querySelectorAll("main a[href]")].map((a) => a.getAttribute("href")));
  /* Camps, classes, and families are found by search and on Together,
     which took the place of their rows (the owner, December 23, 2026). */
  const all = you.groups.flatMap((g) => g.items.filter((i) => !i.searchOnly).map((i) => i.href));
  const lost = all.filter((h) => !wantLinks.includes(h) && !onPage.includes(h));
  chk(all.length > 10 && lost.length === 0, `every one of You's ${all.length} links is in the menu or on You's page, which Everything in You opens`, lost.join(" "));
  await c.close();
}

chk(!errors.length, "no page errors", errors.join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
