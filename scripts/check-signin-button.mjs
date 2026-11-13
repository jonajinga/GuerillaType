/* The sign-in button in the header, and the Compete menu (the owner's
   request of 12 November 2026).

   Accounts ON:
     A. The header has a sign-in button, a link to the Account card, named
        "Sign in", at every width (a phone's header has no You button).
     B. Signed in (a stored session, as the head reads it), the same
        button shows its other icon and the sign-in icon is gone, and the
        button does not move.
     C. Compete is a section of the header with Leaderboards, Ranked run
        and Daily ranked run; You no longer lists them; the phone's
        bottom bar still has its five tabs.
     D. /leaderboards/ and a ranked address belong to Compete.
   Accounts OFF: no button, no Compete.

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
} else {
  console.log("\nA. the sign-in button");
  /* From 768 px the You button is the account button (the owner's
     request of 13 November 2026): the sign-in button is a phone's only. */
  for (const [w, h] of [[1280, 800], [768, 900]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    await p.goto(B + "/", { waitUntil: "load" });
    const look = () => p.evaluate(() => {
      const s = document.getElementById("header-signin").getBoundingClientRect();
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
  for (const [w, h] of [[390, 800]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    const errs = [];
    p.on("pageerror", (e) => errs.push(String(e)));
    await p.goto(B + "/", { waitUntil: "load" });
    const a = await p.evaluate(() => {
      const e = document.getElementById("header-signin");
      if (!e) return null;
      const r = e.getBoundingClientRect();
      return { shown: r.width > 0, href: e.getAttribute("href"), label: e.getAttribute("aria-label"), x: Math.round(r.x), inVisible: getComputedStyle(e.querySelector(".header-signin__in svg")).display !== "none", onVisible: getComputedStyle(e.querySelector(".header-signin__on")).display !== "none", w: Math.round(r.width) };
    });
    chk(a && a.shown && a.href === "/settings/#account-card" && a.label === "Sign in", `${w} px: a sign-in link to the Account card, named Sign in`, JSON.stringify(a));
    chk(a && a.inVisible && !a.onVisible, `${w} px: the sign-in icon shows while signed out`);
    await p.evaluate(() => localStorage.setItem("tt:session.v1", JSON.stringify({ user: { id: "u", handle: "Brave-otter-42" }, expiresAt: Date.now() + 864e5 })));
    await p.reload({ waitUntil: "load" });
    const b = await p.evaluate(() => {
      const e = document.getElementById("header-signin");
      const r = e.getBoundingClientRect();
      return { attr: document.documentElement.hasAttribute("data-signed-in"), inDisplay: getComputedStyle(e.querySelector(".header-signin__in")).display, onDisplay: getComputedStyle(e.querySelector(".header-signin__on")).display, x: Math.round(r.x), w: Math.round(r.width) };
    });
    chk(b.attr && b.inDisplay === "none" && b.onDisplay !== "none", `${w} px: signed in, the account icon replaces it`, JSON.stringify(b));
    chk(a && b.x === a.x && b.w === a.w, `${w} px: and the button does not move`, `${a && a.x} then ${b.x}`);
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
  chk(c.tabs.join() === "practice,learn,library,compete,you,menu", "the bottom bar has a Compete tab after Library", c.tabs.join());
  await ctx.close();

  console.log("\nD. the section a page belongs to");
  chk(sectionOf("/leaderboards/") === "compete" && sectionOf("/practice/", "?ranked=time-15") === "compete" && sectionOf("/practice/", "?ranked=daily") === "compete", "the boards and ranked runs are Compete's");
  chk(sectionOf("/stats/") === "you" && sectionOf("/practice/", "") === "practice", "Stats stays You's and the practice page Practice's");
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed${ON ? "" : "   (accounts OFF build)"}`);
process.exit(fail ? 1 : 0);
