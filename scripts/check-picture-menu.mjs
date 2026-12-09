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
        picture under the header from 768 px, in about 220 ms, and at
        once with reduced motion. It holds, in order, (with accounts) the
        card, the search field, Settings and Sound side by side, (with
        accounts) the Field Post, then the groups of You's data (Yours,
        People with accounts, Gear) with their links in the data's order,
        and Everything in You. The Field Post's row (release 227) opens
        it, with the inbox icon and the count of what waits there, and
        no count at zero; Everything in You carries no count; without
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
     D. Search: "/" opens it with focus in its field; what is typed goes
        on into the site search, with the menu closed, and Escape there
        returns to your picture.
     E. The Settings window: Theme (Light, Dark, System), Keyboard
        layout, Word list, Typing font and Live speed change the very
        settings Settings shows; Escape closes the window alone, with
        focus back on its button.
     F. The Sound window: the Sound switch, Key sound, its volume and the
        background sound change the same preferences Settings does.
     G. On a phone: the whole screen, square, with Close at its top (the
        owner, November 29, 2026); every
        label on one line at 360 and 390 px and every row at least 44 px;
        the picture stays in the header on the typing test's page; held
        sideways, the sections are in the menu.
     H. No link lost: every link of You's data is in the menu or on You's
        page, which Everything in You opens.

   Usage: BASE_URL=http://127.0.0.1:8765 [GT_ACCOUNTS=1] node scripts/check-picture-menu.mjs */

import { chromium } from "./lib/gate-browser.mjs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const B = (process.env.BASE_URL || "").replace(/\/$/, "");
if (!B) { console.log("0 passed, 0 failed   (needs BASE_URL)"); process.exit(0); }
const nav = (await import(pathToFileURL(resolve("src/_data/navigation.js")).href)).default;
const site = (await import(pathToFileURL(resolve("src/_data/site.js")).href)).default;
const ACCOUNTS = !!site.accounts.enabled;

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
const wantLinks = [...news.map((i) => i.href), ...blocks.flatMap((b) => b.items.map((i) => i.href)), you.page.panel.last.href];
/* The rows a signed-out person is not offered (release 366): the data's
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
      gone: ["header-search", "header-settings", "header-menu", "header-you", "phone-menu", "section-panel-you"].filter((id) => document.getElementById(id) && document.getElementById(id).closest(".site-header, #phone-menu")),
      phone: !!document.getElementById("phone-menu"),
    };
  });
  chk(a.tools.join() === "section-button-you", "your picture is the header's one tool", a.tools.join(" "));
  chk(a.popup === "dialog" && a.exp === "false" && a.controls === "picture-menu" && a.name === "You", "it is a menu button named You, collapsed, that controls the menu", JSON.stringify(a));
  chk(a.gone.length === 0 && !a.phone, "no Search, Settings gear, Menu button, phone menu or old You panel", a.gone.join(" "));
  await p.goto(B + "/practice/?mode=time&duration=30", { waitUntil: "load" });
  await p.waitForSelector("#tt-bar", { timeout: 15000 }).catch(() => {});
  const bar = await p.evaluate(() => ({ sound: !!document.querySelector("#tt-bar #tt-sound, #tt-bar #tt-bg-btn, #tt-bar [data-sound-switch]"), pic: document.getElementById("section-button-you").getClientRects().length > 0 }));
  chk(!bar.sound && bar.pic, "the test bar has no sound button, and your picture is in the header on the test's page", JSON.stringify(bar));
  await c.close();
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
      anim: getComputedStyle(m).animationDuration, kids,
      titles: [...m.querySelectorAll(".pm-group__title")].map((h) => h.textContent.trim()),
      links: [...m.querySelectorAll(".pm-post a[href], .pm-groups a[href], .pm-foot a.pm-row--last")].map((a) => a.getAttribute("href")),
      icons: [...m.querySelectorAll(".pm-post a[href], .pm-groups a[href]")].every((a) => a.querySelectorAll("svg").length === 1),
      pair: [...m.querySelectorAll(".pm-pair > button")].map((x) => x.textContent.trim().replace(/\s+/g, " ")),
      pairRow: (() => { const [x, y] = [...m.querySelectorAll(".pm-pair > button")].map((e) => e.getBoundingClientRect()); return x && y && Math.abs(x.top - y.top) < 1 && x.right <= y.left; })(),
      signin: (() => { const s = m.querySelector("#header-signin"); return s ? s.getClientRects().length > 0 : null; })(),
      card: (() => {
        const k = m.querySelector("[data-pm-card]");
        if (!k) return null;
        const coin = k.querySelector(".pm-coin");
        const nm = k.querySelector("[data-pm-name]"), links = [...k.querySelectorAll("a[href]")].filter((a) => a.getClientRects().length);
        return { coinRole: coin && coin.getAttribute("role"), coinName: coin && coin.getAttribute("aria-label"), svg: !!(coin && coin.querySelector("svg")), num: k.querySelector("[data-pm-coins]").textContent.trim(), word: /GuerillaCoin/i.test(k.innerText), name: nm.textContent.trim(), nameShown: nm.getClientRects().length > 0,
          links: links.map((a) => a.getAttribute("href").replace(/\?.*$/, "")), second: links[1] ? { id: links[1].id, text: links[1].textContent.trim(), h: Math.round(links[1].getBoundingClientRect().height), svgs: links[1].querySelectorAll("svg").length, from: /\?from=%2Fprivacy%2F$/.test(links[1].getAttribute("href")) } : null };
      })(),
      text: m.innerText,
      shownRows: [...m.querySelectorAll(".pm-post .pm-row__label, .pm-groups .pm-row__label, .pm-foot .pm-row__label")].filter((e) => e.getClientRects().length).map((e) => e.textContent.trim()),
      cols: [...m.querySelectorAll(".pm-groups > .pm-group")].slice(0, 2).map((g) => [...g.querySelectorAll("a.pm-row")].filter((a) => a.getClientRects().length).length),
      newsLine: (() => { const r = [...m.querySelectorAll(".pm-post a.pm-row")].filter((a) => a.getClientRects().length).map((a) => a.getBoundingClientRect()); return { n: r.length, oneLine: r.every((x) => Math.abs(x.top - r[0].top) < 1) }; })(),
      footShown: [...m.querySelectorAll(".pm-foot a.pm-row")].filter((a) => a.getClientRects().length).map((a) => a.getAttribute("href")),
      /* The chevron of Everything in You: how far its right edge is from
         the right edge of the menu's rows, the same in every state. */
      chevron: (() => { const a = m.querySelector(".pm-foot a.pm-row--last"), v = a.querySelector("svg").getBoundingClientRect(), box = m.querySelector(".pm-foot").getBoundingClientRect(); return { gap: Math.round(box.right - v.right), wide: Math.abs(a.getBoundingClientRect().width - box.width) < 1 }; })(),
    };
  });
  chk(b.open && b.modal && b.name === "You" && b.exp === "true", "a press opens a modal dialog named You, and the button says it is expanded", JSON.stringify({ open: b.open, modal: b.modal, name: b.name, exp: b.exp }));
  chk(b.under && b.right && b.inside, "it hangs from your picture, under the header, inside the window", JSON.stringify({ under: b.under, right: b.right, inside: b.inside }));
  const secs = parseFloat(b.anim) * (b.anim.includes("ms") ? 0.001 : 1);
  chk(secs >= 0.2 && secs <= 0.25, "it opens in about 220 ms", b.anim);
  const wantKids = ["pm-card", "pm-search", "pm-pair", "pm-post", "pm-groups", "pm-foot"];
  chk(b.kids.join() === wantKids.join(), "in order: the card, search, Settings and Sound, what has arrived, the groups, and the foot", b.kids.join(" "));
  /* The Field Post (release 227): one press from the menu, with the count
     of what waits there; the count left Everything in You. */
  const fp = await p.evaluate(async () => {
    const m = document.getElementById("picture-menu");
    const row = m.querySelector('.pm-post a.pm-row[href="/you/inbox/"]');
    const last = m.querySelector(".pm-foot a.pm-row--last");
    const out = { row: !!row, named: /Field Post/.test(m.textContent), lastCount: !!(last && last.querySelector("[data-notice-count]")) };
    if (!row) return out;
    const count = row.querySelector("[data-notice-count]");
    out.href = row.getAttribute("href");
    out.label = row.querySelector(".pm-row__label").textContent.trim();
    out.icon = row.querySelectorAll("svg").length === 1 && /lucide-inbox|inbox/.test(row.querySelector("svg").getAttribute("class") || row.querySelector("svg").outerHTML);
    out.shownOut = row.getClientRects().length > 0;
    return out;
  });
  if (ACCOUNTS) {
    chk(fp.row && fp.href === "/you/inbox/" && fp.label === "Field Post" && fp.icon, "the Field Post has a row of its own, with the inbox icon, that opens it", JSON.stringify(fp));
    chk(fp.shownOut === false, "signed out, the Field Post's row is not offered (its count is checked signed in, below)", JSON.stringify(fp));
    chk(!fp.lastCount, "Everything in You carries no count", String(fp.lastCount));
  } else {
    chk(!fp.row && !fp.named && !fp.lastCount, "without accounts the menu has no Field Post and never names it", JSON.stringify(fp));
  }
  chk(b.pair.join("|").startsWith("Settings|Sound") && b.pairRow, "Settings and Sound sit side by side", JSON.stringify(b.pair));
  chk(JSON.stringify(b.titles) === JSON.stringify(blocks.map((x) => x.label)) && JSON.stringify(b.titles) === JSON.stringify(ACCOUNTS ? ["Progress", "People", "Gear"] : ["Progress", "Gear"]), `the groups are ${ACCOUNTS ? "Progress, People and Gear" : "Progress and Gear"}`, JSON.stringify(b.titles));
  /* Release 366 (plans/menu-overhaul.md). */
  chk(news.some((i) => i.href === "/you/messages/") && b.newsLine.n >= 1 && b.newsLine.oneLine && !blocks.some((x) => x.items.some((i) => i.href === "/you/messages/")), "Dispatches is with what has arrived, on one line, and in no group", JSON.stringify(b.newsLine));
  chk(b.cols.length === 2 && Math.abs(b.cols[0] - b.cols[1]) <= 1 && Math.min(...b.cols) >= 3, "the first two groups stand side by side with rows that differ by one at most", JSON.stringify(b.cols));
  chk(!/Signed out/i.test(b.text), "no state is written as words: the menu never says Signed out", (b.text.match(/.{0,20}Signed out.{0,20}/i) || [""])[0]);
  chk(needAccount.every((l) => !b.shownRows.includes(l)) && (!ACCOUNTS || needAccount.length >= 3), `signed out, no row that needs an account is offered${ACCOUNTS ? " (" + needAccount.join(", ") + ")" : ""}`, b.shownRows.join(" | "));
  chk(b.footShown.join() === you.page.panel.last.href, "signed out, the foot is Everything in You alone", b.footShown.join(" "));
  chk(b.chevron.wide && b.chevron.gap >= 0 && b.chevron.gap <= 12, "Everything in You is as wide as the menu, its chevron at the right edge", JSON.stringify(b.chevron));
  chk(!b.shownRows.includes("Pay book") && !b.shownRows.includes("Service book") && b.card && b.card.links.includes("/you/pay/"), "the Pay book and the Service book are the card's coin and logbook, not rows", JSON.stringify({ rows: b.shownRows, card: b.card && b.card.links }));
  chk(JSON.stringify(b.links) === JSON.stringify(wantLinks) && b.icons, "each group's links in the data's order, each with its icon, then Everything in You", JSON.stringify(b.links));
  chk(b.card && b.card.coinRole === "img" && b.card.coinName === "GuerillaCoin" && b.card.svg && /^\d[\d,]*$/.test(b.card.num) && !b.card.word, "the card's coins are the coin's drawing, named GuerillaCoin, and the number, with no word written", JSON.stringify(b.card));
  if (ACCOUNTS) {
    const s2 = b.card.second;
    chk(b.signin === true && b.card.links[0] === "/you/picture/" && !!s2 && s2.id === "header-signin" && s2.text === "Sign in" && s2.h >= 44 && s2.svgs === 1 && s2.from && !b.card.nameShown,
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
    /* Signed in (release 366): every row shows, the Field Post beside
       Dispatches with its count, and Account beside Everything in You. */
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
      const foot = [...m.querySelectorAll(".pm-foot a.pm-row")].filter(shown), [a, b] = foot.map((e) => e.getBoundingClientRect());
      const box = m.querySelector(".pm-foot").getBoundingClientRect(), v = foot[0].querySelector("svg").getBoundingClientRect();
      out.foot = { hrefs: foot.map((e) => e.getAttribute("href")), under: !!a && !!b && b.top >= a.bottom - 1 && Math.abs(a.left - b.left) < 1 && Math.abs(a.width - box.width) < 1 && Math.abs(b.width - box.width) < 1, h: b ? Math.round(b.height) : 0, icon: foot[1] ? foot[1].querySelectorAll("svg").length : 0, chevron: Math.round(box.right - v.right) };
      out.cols = [...m.querySelectorAll(".pm-groups > .pm-group")].slice(0, 2).map((g) => [...g.querySelectorAll("a.pm-row")].filter(shown).length);
      return out;
    });
    chk(needAccount.every((l) => si.rows.includes(l)), "signed in, every row of the account's shows", si.rows.join(" | "));
    chk(si.pair, "the Field Post and Dispatches sit side by side", JSON.stringify(si));
    chk(si.zero.shown && si.zero.count && si.two.text === "2 new" && si.two.shown && si.two.oneLine && si.two.whole && si.back.shown && si.back.count, "the Field Post's row says how many wait there, whole and on one line, and at zero shows no count and stays", JSON.stringify({ zero: si.zero, two: si.two, back: si.back }));
    chk(si.foot.hrefs.join() === [you.page.panel.last.href, "/you/account/"].join() && si.foot.under && si.foot.h >= 44 && si.foot.icon === 1, "Account has a row of its own under Everything in You, 44 px, with its icon, each as wide as the menu", JSON.stringify(si.foot));
    chk(si.foot.chevron === b.chevron.gap, "the chevron of Everything in You sits where it sits signed out, at the right edge", `${si.foot.chevron} signed in, ${b.chevron.gap} signed out`);
    chk(si.cols.length === 2 && Math.abs(si.cols[0] - si.cols[1]) <= 1, "signed in too, the first two groups differ by one row at most", JSON.stringify(si.cols));
    /* Your picture opens Your picture (the owner, November 29, 2026). */
    const link = await t.evaluate(() => {
      const a = document.querySelector("[data-pm-card] a.pm-card__pic");
      if (!a) return null;
      const r = a.getBoundingClientRect(), d = a.querySelector("[data-pm-disc]");
      return { href: a.getAttribute("href"), name: a.getAttribute("aria-label"), hidden: d && d.getAttribute("aria-hidden"), painted: !!(d && (d.querySelector("svg") || d.dataset.pic || d.textContent.trim())), w: r.width, h: r.height };
    });
    chk(!!link && link.href === "/you/picture/" && link.name === "Your picture" && link.hidden === "true" && link.painted && link.w >= 44 && link.h >= 44,
      "the card's picture is a link named Your picture, 44 px or more, its painted disc hidden inside", JSON.stringify(link));
    /* From the keyboard: the menu itself, then Tab, lands on it first. */
    await t.evaluate(() => document.getElementById("picture-menu").focus());
    await t.keyboard.press("Tab");
    const ring = await t.evaluate(() => { const a = document.activeElement; const cs = getComputedStyle(a); return { on: a.matches("a.pm-card__pic:focus-visible"), style: cs.outlineStyle, w: parseFloat(cs.outlineWidth) }; });
    chk(ring.on && ring.style !== "none" && ring.w >= 2, "Tab reaches it first, with a focus ring, as the menu's links have", JSON.stringify(ring));
    await t.click("[data-pm-card] a.pm-card__pic");
    await t.waitForURL(/\/you\/picture\/$/, { timeout: 8000 }).catch(() => {});
    const went = await t.evaluate(() => ({ path: location.pathname, open: document.getElementById("picture-menu").open }));
    chk(went.path === "/you/picture/" && !went.open, "a press opens Your picture, with the menu closed", JSON.stringify(went));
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
  await p.focus("#pm-search");
  await p.keyboard.press("ArrowDown");
  const down = await p.evaluate(() => document.activeElement.id);
  await p.keyboard.press("ArrowDown");
  const down2 = await p.evaluate(() => document.activeElement.id);
  chk(down === "pm-settings-open" && down2 === "pm-sound-open", "Down moves from the field to Settings, then to Sound", `${down} ${down2}`);
  await p.keyboard.press("Escape");
  await p.waitForTimeout(150);
  const e = await p.evaluate(() => ({ open: document.getElementById("picture-menu").open, focus: document.activeElement.id, exp: document.getElementById("section-button-you").getAttribute("aria-expanded") }));
  chk(!e.open && e.focus === "section-button-you" && e.exp === "false", "Escape closes it, and focus is back on your picture", JSON.stringify(e));
  await p.click("#section-button-you");
  await p.mouse.click(200, 700);
  await p.waitForTimeout(150);
  chk(!(await isOpen(p)), "a press outside it closes it");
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
  await p.keyboard.press("Slash");
  await p.waitForFunction(() => document.getElementById("picture-menu").open, null, { timeout: 5000 }).catch(() => {});
  const s = await p.evaluate(() => ({ open: document.getElementById("picture-menu").open, focus: document.activeElement.id }));
  chk(s.open && s.focus === "pm-search", "\"/\" opens it with focus in the search field", JSON.stringify(s));
  await p.keyboard.type("frost");
  await p.waitForTimeout(200);
  const t = await p.evaluate(() => { const d = document.getElementById("site-search"); return { search: !!(d && d.open), value: d ? d.querySelector(".site-search__input").value : "", menu: document.getElementById("picture-menu").open, focus: document.activeElement.className }; });
  chk(t.search && t.value === "frost" && !t.menu && /site-search__input/.test(t.focus), "what is typed goes on into the site search, with the menu closed", JSON.stringify(t));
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
    await p.tap("#section-button-you");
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
      return { sheet: Math.abs(r.left) < 1 && Math.abs(r.right - innerWidth) < 1 && Math.abs(r.bottom - innerHeight) < 2 && Math.abs(r.top) < 1 && parseFloat(getComputedStyle(m).borderTopLeftRadius) === 0 && close.top >= 0 && close.bottom <= innerHeight / 3, wrap: texts.filter((e) => !one(e)).map((e) => e.textContent.trim()), short: rows.filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => e.textContent.trim()), sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth };
    });
    if (!g.sheet) bad.push(`${w}: does not fill the screen, square, with Close at its top`);
    if (g.wrap.length) bad.push(`${w}: ${g.wrap.join(", ")} wrap or are cut`);
    if (g.sideways > 0) bad.push(`${w}: scrolls sideways`);
    short.push(...g.short.map((s) => `${w}: ${s}`));
    await p.tap("#pm-settings-open");
    await p.waitForFunction(() => document.getElementById("pm-settings").open, null, { timeout: 5000 }).catch(() => {});
    await p.waitForTimeout(300);
    const win = await p.evaluate(() => {
      const d = document.getElementById("pm-settings");
      const one = (el) => { const rg = document.createRange(); rg.selectNodeContents(el); return new Set([...rg.getClientRects()].filter((x) => x.width > 0).map((x) => Math.round(x.top / 4))).size <= 1 && el.scrollWidth <= el.clientWidth + 1; };
      return { wrap: [...d.querySelectorAll(".pm-line__label, .seg__opt")].filter((e) => !one(e)).map((e) => e.textContent.trim()), short: [...d.querySelectorAll(".pm-line, .seg__opt")].filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => e.textContent.trim()) };
    });
    if (win.wrap.length) bad.push(`${w} Settings: ${win.wrap.join(", ")}`);
    short.push(...win.short.map((s) => `${w} Settings: ${s}`));
    await c.close();
  }
  chk(bad.length === 0, "at 360 and 390 px the menu fills the screen, with Close at its top, and every label is on one line", bad.join(" | "));
  chk(short.length === 0, "and every row is at least 44 px tall", short.join(" | "));
  const c = await context({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const p = await page(c, "/");
  await p.waitForSelector(".site-header #tt-bar", { timeout: 15000 }).catch(() => {});
  const t = await p.evaluate(() => ({ bar: !!document.querySelector(".site-header #tt-bar"), pic: document.getElementById("section-button-you").getClientRects().length > 0 }));
  chk(t.bar && t.pic, "on the typing test's page the picture stays in the header beside the test's controls", JSON.stringify(t));
  await c.close();
  const l = await context({ viewport: { width: 740, height: 360 }, isMobile: true, hasTouch: true });
  const q = await page(l);
  await q.tap("#section-button-you");
  await q.waitForTimeout(300);
  const secs = await q.evaluate(() => [...document.querySelectorAll("#picture-menu [data-menu-section]")].filter((a) => a.getClientRects().length).map((a) => a.getAttribute("href")));
  chk(JSON.stringify(secs) === JSON.stringify(nav.barSections.map((s) => s.page.href)), "held sideways, where the bar is not, the sections are in the menu", JSON.stringify(secs));
  await l.close();
}

console.log("\n## H. No link lost");
{
  const c = await context();
  const p = await page(c, you.page.href);
  const onPage = await p.evaluate(() => [...document.querySelectorAll("main a[href]")].map((a) => a.getAttribute("href")));
  const all = you.groups.flatMap((g) => g.items.map((i) => i.href));
  const lost = all.filter((h) => !wantLinks.includes(h) && !onPage.includes(h));
  chk(all.length > 10 && lost.length === 0, `every one of You's ${all.length} links is in the menu or on You's page, which Everything in You opens`, lost.join(" "));
  await c.close();
}

chk(!errors.length, "no page errors", errors.join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
