#!/usr/bin/env node
/* check-tour: the tour of the site (release 120; tour/steps.js,
   tour/tour.js, tour/tour.css; the Take the tour links in the guide's
   Quick start and Learn's Lessons group).

   Node:
     A. Every step has a page, a target, a heading and one or two short
        sentences in the site's voice (no dashes), and a section of the
        guide; ids are unique, the guide is last, and the accounts steps
        are left out of a build without them.
   Browser (BASE_URL), in the build that is served, at 390x844 and at
   1440x900:
     B. The guide's front page, /guide/, offers Take the tour as a row
        under its search and above its topics, and Settings and Learn do
        not (release 204; the front page, release 421).
     C. From the guide's link, Next walks every step on its own page: the
        card is a non-modal dialog with the step's heading, focus moves
        to it, its buttons are at least 44 px, its target is on the page
        with an outline and described by the card, the card never covers
        the target and stays on the screen (on a phone, at the bottom,
        above the tab bar), the guide's article (or place in one) it links is a built page with that place on it, and the
        page has no sideways scroll.
     D. On the results step, a typed run moves the card to the results,
        still clear of them.
     E. Back goes to the step before, on its own page.
     F. A reload picks up at the same step.
     G. Leave, and Esc, end the tour, and Take the tour picks up where it
        stopped. Done on the last step ends it, and the next tour starts
        at the beginning.
     H. No console error on any page of the tour.

   Usage: node scripts/check-tour.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-tour.mjs */

import { STEPS, stepsFor, onPage } from "../src/assets/js/tour/steps.js";
import { counter, openBrowser, ready } from "./lib/puzzle-gate.mjs";
import { settled } from "./lib/settled.mjs";

const B = (process.env.BASE_URL || "").replace(/\/$/, "");
const { chk, done } = counter();

console.log("\n## A. The steps");
{
  const ids = STEPS.map((s) => s.id);
  chk(new Set(ids).size === ids.length, "every step has its own id", ids.join(" "));
  const bad = STEPS.filter((s) => !(typeof s.path === "string" && s.path.startsWith("/") && Array.isArray(s.targets) && s.targets.length && s.title && s.text));
  chk(!bad.length, "every step names its page, its target, a heading and its words", bad.map((s) => s.id).join());
  const sentences = (t) => t.split(/(?<=[.!?])\s+/).filter(Boolean).length;
  const long = STEPS.filter((s) => s.title.length > 40 || sentences(s.text) > 3 || (s.phoneText && sentences(s.phoneText) > 3) || (s.thenText && sentences(s.thenText) > 3));
  chk(!long.length, "each heading is short, and each card is at most three sentences", long.map((s) => s.id).join());
  const dashes = STEPS.filter((s) => /[–—]/.test(s.title + s.text + (s.thenText || "") + (s.phoneText || "")));
  /* A phone has no Tab, Esc or Ctrl, and starts with a tap. */
  const keys = /\b(Tab|Enter|Esc|Ctrl)\b|press \//;
  chk(STEPS.every((s) => !keys.test(s.phoneText || s.text)), "no step on a phone names a computer's key", STEPS.filter((s) => keys.test(s.phoneText || s.text)).map((s) => s.id).join());
  chk(STEPS.filter((s) => s.types).every((s) => /^#tt-text$/.test(s.targets[0]) && /\bType\b/.test(s.phoneText || "") && !/[Tt]ap the words/.test(s.phoneText)) && STEPS.filter((s) => s.types).length >= 2, "each step beside the text says to type on a phone, whose keys are up already");
  chk(!dashes.length, "no em or en dash in the tour's words", dashes.map((s) => s.id).join());
  chk(STEPS.every((s) => s.id === "guide" || s.guide), "every step but the last links a section of the guide");
  chk(STEPS[STEPS.length - 1].id === "guide", "the guide is the last step");
  const off = stepsFor(false), on = stepsFor(true);
  chk(off.length >= 6 && off.length <= 8 && on.length <= 9 && on.length >= off.length && off.every((s) => !s.accounts) && on.some((s) => s.accounts), `about seven steps: ${off.length} without accounts, ${on.length} with them`);
  const need = ["test", "mode-bar", "results", "lessons", "library", "stats"];
  chk(need.every((id) => ids.includes(id)) && ["account"].every((id) => (STEPS.find((s) => s.id === id) || {}).accounts), "it shows the test, the mode bar, a run's results, the lessons, the library and stats, and with accounts an account");
  chk(onPage(STEPS[2], { pathname: "/practice/", search: "?mode=words&words=10" }) && !onPage(STEPS[2], { pathname: "/practice/", search: "?mode=time" }) && onPage(STEPS[0], { pathname: "/", search: "?tour" }), "a step is on its page by its path, and on the test by its mode too");
}

if (B) {
  /* The tour shows Settings as a visitor has it: since release 128 its
     step is the list of groups on /settings/ (lib/gate-browser.mjs). */
  (await import("./lib/gate-browser.mjs")).settingsAsBuilt();
  const { browser, errors, page } = await openBrowser();
  const home = await (await fetch(B + "/")).text();
  const accounts = /<meta[^>]*name="?gt-api/.test(home);
  const list = stepsFor(accounts);
  console.log(`\n  (the build ${accounts ? "with" : "without"} accounts: ${list.length} steps)`);

  /* A step's guide is an address, /guide/<article>/ or /guide/<article>/#<id>:
     the page is built and the id is on it. */
  const missing = [];
  for (const s of list) {
    if (!s.guide) continue;
    const [path, id] = s.guide.split("#");
    const res = await fetch(B + path);
    const html = res.ok ? await res.text() : "";
    if (!res.ok || (id && !new RegExp(`\\sid="?${id}[\\s">]`).test(html))) missing.push(s.guide);
  }
  chk(!missing.length, "every place in the guide a step links is a built page, with its id on it", missing.join());

  const state = (p) => p.evaluate(() => { try { return JSON.parse(localStorage.getItem("tt:tour") || "null"); } catch { return null; } });
  const cardOn = (p, id) => p.waitForFunction((want) => { const c = document.getElementById("tour-card"); return c && !c.hidden && c.dataset.step === want && c.getBoundingClientRect().width > 0; }, id, { timeout: 20000 });
  const cardGone = (p) => p.waitForFunction(() => !document.getElementById("tour-card"), null, { timeout: 5000 }).then(() => true, () => false);

  /* What the card and its target are, as drawn. */
  const look = (p) => p.evaluate(() => {
    const box = (e) => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
    const c = document.getElementById("tour-card");
    const t = document.querySelector(".tour-target");
    const bar = document.getElementById("tab-bar");
    const barShown = bar && getComputedStyle(bar).display !== "none";
    const buttons = [...c.querySelectorAll("button")].map((b) => ({ id: b.id, ...box(b) }));
    const more = c.querySelector("#tour-more");
    return {
      card: box(c), target: t ? box(t) : null,
      outline: t ? getComputedStyle(t).outlineStyle : "",
      described: t ? (t.getAttribute("aria-describedby") || "").split(/\s+/).includes("tour-text") : false,
      role: c.getAttribute("role"), modal: c.getAttribute("aria-modal"),
      heading: c.querySelector("h2")?.textContent || "", labelled: c.getAttribute("aria-labelledby") === "tour-title",
      focus: !!document.activeElement && c.contains(document.activeElement),
      buttons, more: more && !more.closest("[hidden]") ? more.getAttribute("href") : "",
      barTop: barShown ? bar.getBoundingClientRect().top : null,
      vw: document.documentElement.clientWidth, vh: window.innerHeight,
      sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      text: c.querySelector("#tour-text").textContent,
      /* The step count: short on screen, the words for a screen reader (owner, December 9, 2026). */
      count: (() => { const e = c.querySelector("#tour-count"), a = e.querySelector(':scope > [aria-hidden="true"]'), w = e.querySelector(":scope > .visually-hidden"); return a && w ? [a.textContent, w.textContent] : [e.textContent, ""]; })(),
    };
  });
  const overlap = (a, b) => !!a && !!b && a.x < b.r && b.x < a.r && a.y < b.b && b.y < a.b;

  const sizes = [
    { name: "390x844", viewport: { width: 390, height: 844 }, phone: true },
    { name: "1440x900", viewport: { width: 1440, height: 900 }, phone: false },
  ];
  for (const size of sizes) {
    const { ctx, p } = await page(size.viewport);
    const at = size.name;

    console.log(`\n## B. The ways in (${at})`);
    await p.goto(B + "/guide/", { waitUntil: "load" });
    const link = await p.evaluate(() => {
      const a = document.querySelector("main a[data-tour-start]");
      if (!a) return null;
      const h2 = document.querySelector("main h2");
      return { text: a.textContent.trim(), href: a.getAttribute("href"), early: !h2 || a.getBoundingClientRect().top < h2.getBoundingClientRect().top };
    });
    chk(!!link && link.text === "Take the tour" && link.href === "/?tour" && link.early, `the guide's front page offers Take the tour before its topics (${at})`, JSON.stringify(link));
    {
      const q = await ctx.newPage();
      /* Release 204 (the owner, November 28, 2026): the tour left the
         foot of Settings. It is a row at the top of the Field Manual.
         The phone menu it was to join went with release 200. */
      await q.goto(B + "/settings/", { waitUntil: "load" });
      const inSettings = await q.evaluate(() => !!document.querySelector("main a[data-tour-start], main a[href='/?tour']"));
      chk(!inSettings, `Settings no longer offers the tour (${at})`, String(inSettings));
      const top = await p.evaluate(() => {
        const a = document.querySelector("main a[data-tour-start]");
        const first = document.querySelector("main .guide-search");
        return a && first ? { row: a.classList.contains("glist__row"), below: a.getBoundingClientRect().top > first.getBoundingClientRect().top } : null;
      });
      chk(!!top && top.row && top.below, `the tour is a row on the guide's front page, under its search (${at})`, JSON.stringify(top));
      await q.goto(B + "/menu/learn/", { waitUntil: "load" });
      const inLearn = await q.evaluate(() => [...document.querySelectorAll("main a")].some((a) => a.getAttribute("href") === "/?tour"));
      chk(!inLearn, `Learn no longer offers the tour (${at})`, String(inLearn));
      await q.close();
    }

    console.log(`\n## C to G. The walk (${at})`);
    await p.click("main a[data-tour-start]");
    const bad = { card: [], target: [], cover: [], screen: [], buttons: [], sideways: [], focus: [], more: [] };
    for (let i = 0; i < list.length; i++) {
      const s = list[i];
      await cardOn(p, s.id).catch(() => {});
      /* A step's target can be drawn after its page loads (Settings draws
         its groups from a script), and the card places itself beside it:
         wait for the target and for both to stop moving, not a fixed
         400 ms (task/faster-gates). */
      await p.waitForSelector(".tour-target", { state: "attached", timeout: 10000 }).catch(() => {});
      await settled(p, { boxes: "#tour-card, .tour-target", still: 400 });
      const g = await look(p).catch((e) => ({ error: String(e) }));
      if (g.error) { bad.card.push(`${s.id}: ${g.error.slice(0, 120)}`); break; }
      const where = `${s.id} at ${at}`;
      if (!(g.role === "dialog" && g.modal === "false" && g.labelled && g.heading === s.title)) bad.card.push(`${where}: ${g.role} ${g.modal} "${g.heading}"`);
      if (!g.focus) bad.focus.push(where);
      { const k = list.findIndex((x) => x.id === s.id) + 1;
        if (!(g.count[0] === `${k}/${list.length}` && g.count[1] === `Step ${k} of ${list.length}`)) bad.card.push(`${where}: count ${JSON.stringify(g.count)}`); }
      if (!(g.target && g.outline !== "none" && g.described)) bad.target.push(`${where}: ${JSON.stringify(g.target)} ${g.outline} ${g.described}`);
      if (overlap(g.card, g.target)) bad.cover.push(`${where}: card ${JSON.stringify(g.card)} target ${JSON.stringify(g.target)}`);
      const inside = g.card.x >= 0 && g.card.r <= g.vw + 0.5 && g.card.y >= 0 && g.card.b <= g.vh + 0.5;
      const phoneOk = !size.phone || (g.barTop !== null && g.card.b <= g.barTop + 0.5 && g.card.w >= g.vw - 20);
      if (!(inside && phoneOk)) bad.screen.push(`${where}: ${JSON.stringify(g.card)} bar ${g.barTop}`);
      const small = g.buttons.filter((b) => b.w < 43.5 || b.h < 43.5);
      if (g.buttons.length !== 3 || small.length) bad.buttons.push(`${where}: ${g.buttons.map((b) => `${b.id} ${Math.round(b.w)}x${Math.round(b.h)}`).join(", ")}`);
      if (g.sideways > 0) bad.sideways.push(`${where}: ${g.sideways} px`);
      if (g.more !== (s.guide || "")) bad.more.push(`${where}: ${g.more}`);

      if (g.text !== ((size.phone && s.phoneText) || s.text)) bad.card.push(`${where}: "${g.text}"`);
      if (s.id === "test") {
        /* A letter typed with the card in focus goes to the test, sharp
           enough to read, and counts; Enter stays the card's. */
        await ready(p).catch(() => {});
        await p.focus("#tour-title");
        const seen = await p.evaluate(() => ({ filter: getComputedStyle(document.getElementById("tt-text")).filter, target: window.__tt.target.slice(0, 5) }));
        await p.keyboard.type(seen.target, { delay: 60 });
        const got = await p.evaluate(() => ({ cursor: window.__tt.cursor, right: document.querySelectorAll("#tt-text .tt-char--correct").length, state: document.getElementById("tt-stage").dataset.state, focus: document.activeElement.id, card: !!document.getElementById("tour-card") }));
        chk(seen.filter === "none" && got.cursor === 5 && got.right === 5 && got.state === "running" && got.focus === "tt-input" && got.card, `C. on the first step the words are sharp, and letters typed go to the test and count (${at})`, JSON.stringify({ ...seen, ...got }));
        await p.evaluate(() => window.ttRestart && window.ttRestart());
        await ready(p).catch(() => {});
      }
      if (s.id === "results") {
        await p.focus("#tt-input");
        await ready(p).catch(() => {});
        const target = await p.evaluate(() => window.__tt.target);
        await p.keyboard.type(target, { delay: 25 });
        const moved = await p.waitForFunction(() => document.querySelector("#tt-results.tour-target, #tt-results .tour-target"), null, { timeout: 8000 }).then(() => true, () => false);
        await p.waitForFunction((want) => (document.querySelector("#tour-text") || {}).textContent === want, s.thenText, { timeout: 5000 }).catch(() => {});
        await settled(p, { boxes: "#tour-card, .tour-target", still: 200 });
        const h = await look(p);
        chk(moved && h.text === s.thenText && !overlap(h.card, h.target) && h.target.h > 0, `D. once a run ends the card moves to its results, clear of them (${at})`, JSON.stringify({ moved, card: h.card, target: h.target }));
      }
      if (s.id === "lessons") {
        await p.click("#tour-back");
        await cardOn(p, list[i - 1].id).then(() => {}, () => {});
        const back = await p.evaluate(() => ({ step: document.getElementById("tour-card")?.dataset.step, path: location.pathname }));
        chk(back.step === list[i - 1].id && back.path === new URL(list[i - 1].path, B).pathname, `E. Back goes to the step before, on its own page (${at})`, JSON.stringify(back));
        await p.click("#tour-next");
        await cardOn(p, s.id).catch(() => {});
      }
      if (s.id === "library") {
        await p.reload({ waitUntil: "load" });
        const again = await cardOn(p, s.id).then(() => true, () => false);
        chk(again, `F. a reload picks up at the same step (${at})`);
      }
      if (s.id === "stats") {
        await p.click("#tour-leave");
        const gone = await cardGone(p);
        const st = await state(p);
        chk(gone && st && st.on === false && st.step === i && !(await p.$(".tour-target")), `G. Leave ends the tour, and keeps its step (${at})`, JSON.stringify(st));
        await p.goto(B + "/guide/", { waitUntil: "load" });
        chk(!(await p.$("#tour-card")), `G. a left tour shows nothing on the next page (${at})`);
        await p.click("main a[data-tour-start]");
        const resumed = await cardOn(p, s.id).then(() => true, () => false);
        chk(resumed && new URL(p.url()).pathname === new URL(s.path, B).pathname, `G. Take the tour picks up where it stopped (${at})`, p.url());
      }
      if (s.id === list[list.length - 2].id) {
        await p.focus("#tour-title");
        await p.keyboard.press("Escape");
        const gone = await cardGone(p);
        const st = await state(p);
        chk(gone && st && st.on === false && st.step === i, `G. Esc ends the tour too (${at})`, JSON.stringify(st));
        await p.goto(B + "/?tour", { waitUntil: "load" });
        const resumed = await cardOn(p, s.id).then(() => true, () => false);
        chk(resumed, `G. and ?tour picks it up at the same step (${at})`, p.url());
      }
      if (i < list.length - 1) {
        const next = list[i + 1];
        const nav = !onPage(next, new URL(B + s.path));
        if (nav) await Promise.all([p.waitForNavigation({ waitUntil: "load" }), p.click("#tour-next")]);
        else await p.click("#tour-next");
      } else {
        const label = await p.textContent("#tour-next");
        await p.click("#tour-next");
        const gone = await cardGone(p);
        const st = await state(p);
        chk(label === "Done" && gone && st && st.on === false && st.step === 0, `G. Done on the last step ends the tour, and the next one starts at the beginning (${at})`, JSON.stringify({ label, st }));
      }
    }
    chk(!bad.card.length, `C. every step's card is a non-modal dialog with the step's heading (${at})`, bad.card.slice(0, 3).join(" | "));
    chk(!bad.focus.length, `C. focus moves to the card at every step (${at})`, bad.focus.join(" | "));
    chk(!bad.target.length, `C. every step's target is on its page, outlined and described by the card (${at})`, bad.target.slice(0, 3).join(" | "));
    chk(!bad.cover.length, `C. the card never covers its target (${at})`, bad.cover.slice(0, 2).join(" | "));
    chk(!bad.screen.length, `C. the card stays on the screen${size.phone ? ", at the bottom above the tab bar" : ""} (${at})`, bad.screen.slice(0, 2).join(" | "));
    chk(!bad.buttons.length, `C. Back, Next and Leave are at least 44 px (${at})`, bad.buttons.slice(0, 2).join(" | "));
    chk(!bad.more.length, `C. every card links its section of the guide (${at})`, bad.more.slice(0, 2).join(" | "));
    chk(!bad.sideways.length, `C. no sideways scroll on any page of the tour (${at})`, bad.sideways.join(" | "));
    await ctx.close();
  }

  console.log("\n## H. The console");
  chk(!errors.length, "no console error on any page of the tour", errors.slice(0, 3).join(" | "));
  /* New here? on the home page (the owner, December 15, 2026; until then
   Take the tour, from November 22, and What is GuerillaType? at the
   foot, from December 13): under the daily goal, one button that opens
   a menu of Take the tour and What is GuerillaType?, with an x that puts
   it away for good on this device, and never on another page. */
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
  const q = await ctx.newPage();
  await q.goto(B + "/", { waitUntil: "load" });
  const o = await q.evaluate(() => {
    const e = document.getElementById("tt-welcome");
    if (!e || e.hidden) return null;
    const b = document.getElementById("tt-welcome-button"), m = document.getElementById("tt-welcome-menu"), x = e.querySelector("[data-welcome-x]");
    const r = (el) => { const k = el.getBoundingClientRect(); return [Math.round(k.width), Math.round(k.height)]; };
    return { text: b.textContent.trim(), expanded: b.getAttribute("aria-expanded"), controls: b.getAttribute("aria-controls"), menuHidden: m.hidden, menuId: m.id,
      rows: [...m.querySelectorAll("a")].map((a) => [a.textContent.trim(), a.getAttribute("href"), a.hasAttribute("data-tour-start")]),
      button: r(b), x: r(x), name: x.getAttribute("aria-label"), old: !!document.getElementById("tt-tour-offer") || !!document.getElementById("tt-about") };
  });
  chk(!!o && o.text === "New here?" && o.expanded === "false" && o.controls === o.menuId && o.menuHidden && o.button[1] >= 44 && o.x[0] >= 44 && o.x[1] >= 44 && o.name === "Dismiss New here?" && !o.old,
    "the home page offers New here?, a 44 px button that controls a closed menu, with a 44 px x named Dismiss New here?, and neither of the two it replaced", JSON.stringify(o));
  chk(!!o && JSON.stringify(o.rows) === JSON.stringify([["Take the tour", "/?tour", true], ["What is GuerillaType?", "/about/", false]]), "its menu holds Take the tour (which starts the tour) and What is GuerillaType? (the About page)", JSON.stringify(o && o.rows));
  /* By keyboard: Enter opens it with focus on the first choice, Down moves, Escape closes and returns.
     Once the test is ready, so its start does not move focus mid-way. */
  await ready(q).catch(() => {});
  await q.waitForTimeout(300);
  await q.focus("#tt-welcome-button");
  await q.keyboard.press("Enter");
  const k1 = await q.evaluate(() => ({ open: !document.getElementById("tt-welcome-menu").hidden, expanded: document.getElementById("tt-welcome-button").getAttribute("aria-expanded"), at: document.activeElement.textContent.trim() }));
  await q.keyboard.press("ArrowDown");
  const k2 = await q.evaluate(() => document.activeElement.textContent.trim());
  await q.keyboard.press("Escape");
  const k3 = await q.evaluate(() => ({ open: !document.getElementById("tt-welcome-menu").hidden, expanded: document.getElementById("tt-welcome-button").getAttribute("aria-expanded"), at: document.activeElement.id }));
  chk(k1.open && k1.expanded === "true" && k1.at === "Take the tour" && k2 === "What is GuerillaType?" && !k3.open && k3.expanded === "false" && k3.at === "tt-welcome-button",
    "by keyboard: Enter opens it on Take the tour, Down moves to What is GuerillaType?, Escape closes it and returns to the button", JSON.stringify({ k1, k2, k3 }));
  await q.keyboard.press("Space");
  const k4 = await q.evaluate(() => !document.getElementById("tt-welcome-menu").hidden);
  await q.keyboard.press("Escape");
  chk(k4, "Space opens it too");
  /* The menu's words are whole, on a phone's sheet. */
  await q.click("#tt-welcome-button");
  const cut = await q.evaluate(() => [...document.querySelectorAll("#tt-welcome-menu .more-menu__label, #tt-welcome-button span")].filter((el) => el.scrollWidth > el.clientWidth + 1).map((el) => el.textContent));
  chk(cut.length === 0, "no word of the button or its menu is cut off", cut.join(", "));
  await q.keyboard.press("Escape");
  await q.waitForTimeout(200);
  await q.click("[data-welcome-x]");
  chk(await q.evaluate(() => document.getElementById("tt-welcome").hidden && document.activeElement && document.activeElement.id === "tt-input"), "the x puts it away and gives focus back to the typing box");
  await q.reload({ waitUntil: "load" });
  chk(await q.evaluate(() => { const e = document.getElementById("tt-welcome"); return !e || e.hidden; }), "and it stays away after a reload");
  /* Someone who put away both of the two it replaced does not see it. */
  await q.evaluate(() => { localStorage.removeItem("tt:welcome"); localStorage.setItem("tt:tour-offer", "no"); localStorage.setItem("tt:about-link", "no"); });
  await q.reload({ waitUntil: "load" });
  chk(await q.evaluate(() => document.getElementById("tt-welcome").hidden), "it stays away for someone who put away both Take the tour and What is GuerillaType?");
  await q.evaluate(() => { localStorage.removeItem("tt:about-link"); localStorage.setItem("tt:tour", JSON.stringify({ done: true })); });
  await q.reload({ waitUntil: "load" });
  chk(await q.evaluate(() => !document.getElementById("tt-welcome").hidden), "it shows after a finished tour, for the About page");
  await q.evaluate(() => localStorage.setItem("tt:tour", JSON.stringify({ on: true, step: 0 })));
  await q.goto(B + "/", { waitUntil: "load" });
  chk(await q.evaluate(() => document.getElementById("tt-welcome").hidden), "and not while a tour is going");
  await q.evaluate(() => localStorage.removeItem("tt:tour"));
  await q.goto(B + "/practice/", { waitUntil: "load" });
  chk(await q.evaluate(() => !document.getElementById("tt-welcome")), "no other page carries it");
  await ctx.close();
}

await browser.close();
}
done();
