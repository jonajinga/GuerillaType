#!/usr/bin/env node
/* check-your-groups: Together and Join (src/your-groups.njk, src/join.njk;
   pages/your-groups-page.js, pages/join-page.js, social/code-box.js;
   workers/api/src/social/join.ts; plans/groups.md).

   Always (node): what waits first, the cards, and that no group is told
   of another; the one code box and its route.
   Browser (BASE_URL, a build with accounts; the service is answered by
   the gate itself): the page signed out, with a class and a family kept
   here, and signed in with all three; and any code, from the box and
   from a link.

   Usage: node scripts/check-your-groups.mjs
          BASE_URL=http://localhost:8885 node scripts/check-your-groups.mjs */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => readFileSync(join(ROOT, f), "utf8");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
const J = JSON.stringify;
let pass = 0, fail = 0;
const chk = (ok, what, x = "") => { if (ok) pass++; else fail++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${what}${ok || !x ? "" : `  -- ${x}`}`); };

const WORK = { id: "w".repeat(16), at: "2026-12-20T00:00:00Z", work: { kind: "piece", piece: 2 } };
const camp = (o = {}) => ({ id: "g1", name: "Copper Ember", mine: true, color: "teal", fire: { mins: 68, goal: 100, lit: 14, founded: "2026-01-10" }, relay: "none", bracket: "none", members: [], ...o });

console.log("\n## A. The source");
{
  const page = read("src/assets/js/pages/your-groups-page.js"), tpl = read("src/your-groups.njk"), svc = read("workers/api/src/social/join.ts");
  chk(!/sendSummary|putWeekTime|method: "(POST|PUT)"/.test(page), "Together reads, and sends nothing of anyone's typing");
  chk(/holdBack\(request\)/.test(svc) && /refuseCode\(env, request\)/.test(svc) && !/requireUser|authenticate/.test(svc) && /kind: "class", name: cls\.name \}/.test(svc) && /kind: "family", name: fam\.name \}/.test(svc),
    "a code is looked up with no account, on the limits a class's code has, and gives a kind and a name");
  chk(/anonymous: true/.test(read("src/assets/js/net/join-api.js")), "and the browser sends no sign-in with it");
  for (const f of ["src/join.njk", "src/your-groups.njk"]) chk(/data\.site\.accounts\.enabled \? "\/(join|together)\/" : false/.test(read(f)), `${f} is built only with accounts`);
  chk(["/camps/", "/classes/", "/families/"].every((h) => tpl.includes(`href="${h}"`)), "the way to each kind is on the page, whoever looks");
  chk(/data-join="\{\{ site\.url \}\}\/join\/"/.test(read("src/classes-class.njk")), "a class's link is the short address");
}

if (B) {
  /* Each page is read to its end before the next is asked for: Node breaks
     on a long answer left unread when its connection closes. */
  const res = await fetch(`${B}/together/`), html = await res.text();
  const api = /<meta\b[^>]*\bname=["']?gt-api/i.test(await (await fetch(`${B}/privacy/`)).text());
  chk(res.ok === api, api ? "a build with accounts has the page" : "a build without accounts has not");
  if (!res.ok) chk(!existsSync(join(ROOT, "_site/together/index.html")) && (await fetch(`${B}/join/`).then(async (r) => { await r.text(); return r.status; })) === 404, "a build without accounts has neither page");
  else {
    console.log("\n## B. In a browser");
    const { chromium } = await import("./lib/gate-browser.mjs");
    const tag = (html.match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [""])[0];
    const API = ((tag.match(/\bcontent=["']?([^"'\s>]+)/i) || [])[1] || "").replace(/\/$/, "");
    const cors = { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" };
    const ME = { id: "u-1", handle: "QuietOtter123" }, errors = [];
    const browser = await chromium.launch();
    async function open(url, answers = {}, { signedIn = false, places = false, width = 390 } = {}) {
      const ctx = await browser.newContext({ viewport: { width, height: 844 }, serviceWorkers: "block" });
      const p = await ctx.newPage(), asked = [];
      p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
      await p.route(`${API}/**`, (r) => {
        const q = r.request(), path = new URL(q.url()).pathname, send = (status, body) => r.fulfill({ status, headers: cors, contentType: "application/json", body: J(body) });
        if (q.method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
        /* Late, as a slow line gives it: each group must still be read once. */
        if (path === "/auth/me") return signedIn ? new Promise((r) => setTimeout(r, 400)).then(() => send(200, { user: ME, expiresAt: new Date(Date.now() + 864e5).toISOString() })) : send(401, { error: "unauthenticated" });
        asked.push(`${q.method()} ${path}`);
        const a = typeof answers[path] === "function" ? answers[path](q.postDataJSON()) : answers[path];
        return a ? send(a.status || 200, a.body) : send(404, { error: "not_found", message: "No such endpoint." });
      });
      await p.goto(`${B}/privacy/`, { waitUntil: "load" });
      if (signedIn) await p.evaluate((s) => localStorage.setItem("tt:session.v1", s), J({ user: ME, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() }));
      if (places) await p.evaluate(([c, f]) => { localStorage.setItem("tt:classes", c); localStorage.setItem("tt:families", f); }, [
        J({ v: 1, places: { default: { pupil: "p".repeat(16), key: "k".repeat(43), name: "Tall Cedar", me: "Amber Otter", work: WORK } } }),
        J({ v: 1, places: { default: { family: "f1", member: "m".repeat(16), key: "k".repeat(43), name: "Quiet Harbor", me: "Calm Finch", goal: 60, work: null } } })]);
      await p.goto(B + url, { waitUntil: "load" });
      await p.waitForLoadState("networkidle", { timeout: 5000 }).catch(() => {});
      await p.waitForTimeout(300);
      return { ctx, p, asked };
    }
    const look = (p) => p.evaluate(() => {
      const seen = (e) => !!e && e.getClientRects().length > 0, n = document.getElementById("tog-next");
      return { next: seen(n) ? [...n.children].map((e) => e.textContent) : null, href: seen(n) ? document.getElementById("tog-next-go").getAttribute("href") : null,
        cards: [...document.querySelectorAll(".tog-card")].filter(seen).map((a) => [a.querySelector(".tog-card__kind").textContent, a.querySelector(".tog-card__name").textContent, (a.querySelector(".tog-card__line") || {}).textContent || "", a.getAttribute("href")]),
        box: seen(document.getElementById("code-any")), wide: document.documentElement.scrollWidth - innerWidth, said: document.getElementById("tog-status").textContent };
    });
    {
      const { ctx, p, asked } = await open("/together/");
      const v = await look(p);
      chk(!v.next && !v.cards.length && v.box && !asked.length && await p.isVisible('main a[href="/camps/"]'), "in no group and signed out: the code box and the three kinds, and nothing asked of the service", J([v, asked]));
      await ctx.close();
    }
    {
      const { ctx, p, asked } = await open("/together/", {}, { places: true });
      const v = await look(p);
      chk(J(v.next) === J(["Keys: D and K", "From your class, Tall Cedar", "Start it"]) && v.href === "/practice/?lesson=84", "a pupil with no account: the class's work first", J(v));
      chk(J(v.cards) === J([["Class", "Tall Cedar", "Keys: D and K", "/classes/join/"], ["Family", "Quiet Harbor", "0 of 60 min", "/families/join/"]]) && !asked.length, "and a card for the class and the family, from this browser alone", J([v.cards, asked]));
      await ctx.close();
    }
    for (const width of [390, 1440]) {
      const all = { "/groups": { body: { groups: [camp({ relay: "turn" })], invites: [], week: "2026-12-21", counting: true } }, "/classes": { body: { classes: [{ id: "c9", name: "Bright Lantern", code: "QTR-4827", pupils: 12, work: WORK, done: 5 }], max: 10 } }, "/families": { body: { made: [{ id: "f9", name: "Warm Ember", members: 3, goal: 60, work: null }], joined: [], max: 3 } } };
      const { ctx, p, asked } = await open("/together/", all, { signedIn: true, width });
      const v = await look(p);
      chk(J(v.next) === J(["The relay is on", "A part is waiting for you in Copper Ember.", "Take it"]) && v.href === "/relay/?g=g1", `${width} px, in all three: the turn that someone waits for`, J(v.next));
      chk(J(v.cards.map((c) => c.slice(0, 3))) === J([["Camp", "Copper Ember", "68 of 100 minutes this week"], ["Class", "Bright Lantern", "12 pupils. Done by 5/12"], ["Family", "Warm Ember", "3 members"]]) && v.wide <= 0, `${width} px: a card for each, and nothing cut`, J([v.cards, v.wide]));
      /* Beside what every signed-in page asks (the inbox's count, the picture). */
      const own = asked.filter((a) => /\/(groups|classes|families|pupils|family-members|join)\b/.test(a)).sort();
      chk(J(own) === J(["GET /classes", "GET /families", "GET /groups"]), "three reads of your groups, and nothing sent to them", J(asked));
      await ctx.close();
    }
    {
      const { ctx, p } = await open("/together/", { "/groups": { body: { groups: [camp({ fire: { mins: 3, goal: 40, lit: 2, founded: "2026-01-10" } })], invites: [], week: "2026-12-21", counting: true } }, "/families": { body: { made: [], joined: [], max: 3 } } }, { signedIn: true });
      const v = await look(p);
      chk(v.next && v.next[0] === "Light the fire" && v.cards.length === 1 && /could not be read/.test(v.said), "a fire not lit; and a part that could not be read says so", J(v));
      await ctx.close();
    }
    const codes = { "/join/find": (b) => (b.code === "QTR-4827" ? { body: { kind: "class", name: "Tall Cedar" } } : b.code === "FAM-2493" ? { body: { kind: "family", name: "Quiet Harbor" } } : { status: 404, body: { error: "no_code", message: "No class or family has that code. Check it with whoever gave it to you." } }), "/classes/find": { body: { name: "Tall Cedar" } }, "/families/find": { body: { name: "Quiet Harbor", goal: 60 } } };
    {
      const { ctx, p } = await open("/join/", codes);
      const say = () => p.textContent("#code-status");
      await p.fill("#code-any", "QTR-4B20");
      await p.click("#code-go");
      chk(/three letters and four numbers|no 0, 1, I, L, or O/.test(await say()), "a code that cannot be one is said so, and nothing is asked", await say());
      await p.fill("#code-any", "AAA-2222");
      await p.click("#code-go");
      await p.waitForFunction(() => document.getElementById("code-status").textContent.startsWith("No class"), null, { timeout: 5000 }).catch(() => {});
      chk(/^No class or family has that code\./.test(await say()), "a code nobody has", await say());
      await p.fill("#code-any", "qtr 4827");
      await Promise.all([p.waitForURL("**/classes/join/**", { timeout: 10000 }).catch(() => {}), p.click("#code-go")]);
      await p.waitForSelector("#join-found:not([hidden])", { timeout: 10000 }).catch(() => {});
      chk(await p.isVisible("#join-go") && (await p.textContent("#join-go")).trim() === "Join Tall Cedar" && await p.isVisible("#join-sees"), "a class's code opens Join a class with the class found, and what the teacher sees");
      await ctx.close();
    }
    {
      const { ctx, p } = await open("/join/?code=FAM-2493", codes);
      await p.waitForSelector("#fjoin-found:not([hidden])", { timeout: 15000 }).catch(() => {});
      chk(new URL(p.url()).pathname === "/families/join/" && !p.url().includes("code=") && (await p.textContent("#fjoin-found-name")) === "Quiet Harbor" && await p.isVisible("#fjoin-told"), "a family's link opens Join a family, told first, with the code out of the address", p.url());
      await ctx.close();
    }
    chk(!errors.length, "no page errors", errors.join(" | "));
    await browser.close();
  }
} else console.log("\n(BASE_URL not set: the browser checks B are skipped)");
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
