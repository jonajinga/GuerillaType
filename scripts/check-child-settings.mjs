#!/usr/bin/env node
/* Settings in a child's place (src/_data/childAway.js; room.js;
   panels.js; pages/settings-find.js), in a real browser, signed out.

     A. The acts that reach past one place ask whose place is open.
     B. Every page of Settings, and every old address of a setting: what is
        the adult's is turned away, and nothing of it shows or is linked.
     C. Settings as it opens over another page.
     D. The command line has none of it.
     E. The acts themselves refuse, on a child's page and on a page of the
        adult's left open, and the adult's things are as they were.
     F. In the adult's own place Delete everything still deletes all of it,
        the children's places too.
     G. Things put aside and never put back are offered, not put back
        unasked, and what was made since stays (room-recover.js).

   Needs a build with accounts, served. It opens Settings as it is built:
   the gates' browser lays every group on one page otherwise, which is not
   what a person has.
   Usage: BASE_URL=http://127.0.0.1:8765 npm run child-settings */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, settingsAsBuilt } from "./lib/gate-browser.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), ".."), B = (process.env.BASE_URL || "http://127.0.0.1:8765").replace(/\/$/, "");
const read = (f) => readFileSync(join(ROOT, f), "utf8");
let pass = 0, fail = 0;
const chk = (ok, what, more = "") => { ok ? pass++ : fail++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${what}${more && !ok ? "  " + String(more).slice(0, 400) : ""}`); };

console.log("A. The acts ask");
for (const [f, names] of Object.entries({
  "src/assets/js/child-room.js": ["addChild", "removeChild", "wipeChildren"], "src/assets/js/room-move.js": ["forgetRooms"],
  "src/assets/js/storage.js": ["clearAllAppData"], "src/assets/js/profiles.js": ["deleteProfile", "importSettings", "importJson"], "src/assets/js/net/api.js": ["deleteAccount"],
})) for (const n of names) chk(new RegExp(`export (?:async function|function|const) ${n}\\b[^\\n]*(?:\\n[^\\n]*)?adultsOnly\\(\\)`).test(read(f)), `${n} is the adult's alone`);
chk((read("src/assets/js/pages/settings-boot.js").match(/if \(childsPlace\(\)\) \{ toast\(NOT_HERE/g) || []).length === 4, "Delete everything and Delete profile ask before the question and after it");

if (!existsSync(join(ROOT, "_site/who/index.html"))) { console.log(`\n(a build without accounts has no child's place)\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); }

const AWAY = ["account", "profile-and-data"], groups = readdirSync(join(ROOT, "_site/settings"), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
const { where } = JSON.parse(read("_site/data/settings.json"));
const ADULTS = ["account-open", "push-on", "profile-select", "profile-add", "profile-rename", "profile-delete", "setting-preset-save", "profile-export", "profile-import-button", "settings-export", "settings-import-button", "reset-settings", "reset-model", "reset-all", "pref-countVisits", "pref-countPassages"];
chk(ADULTS.every((id) => AWAY.includes(where.ids[id])), "every control looked for is on a page turned away", ADULTS.filter((id) => !AWAY.includes(where.ids[id])).join());

settingsAsBuilt();
const browser = await chromium.launch();
const mods = `const v = (document.querySelector('script[src*="main.js"]')?.src.match(/\\?v=.*$/) || [""])[0], m = (f) => import("/assets/js/" + f + v);`;
const run = (p, body, arg) => p.evaluate(`(async (arg) => { ${mods} ${body} })(${JSON.stringify(arg ?? null)})`);
const kept = (p) => run(p, `
  const d = await new Promise((r) => { const q = indexedDB.open("gt-rooms", 1); q.onupgradeneeded = () => q.result.createObjectStore("rooms"); q.onsuccess = () => r(q.result); });
  const get = (k) => new Promise((r) => { const q = d.transaction("rooms").objectStore("rooms").get(k); q.onsuccess = () => r(q.result || null); });
  const own = await get("own"), child = await get("child"); d.close();
  const names = (s) => { try { return JSON.parse(s).map((x) => x.name).join(); } catch { return null; } };
  return { room: (JSON.parse(localStorage.getItem("gt:room") || "null") || {}).at || null, open: names(localStorage.getItem("tt:profiles")), own: own && names(own.keys["tt:profiles"]), child: child && names(child.keys["tt:profiles"]) };`);
const seen = (p) => p.evaluate((ids) => ids.filter((i) => { const e = document.getElementById(i); return e && e.checkVisibility(); }).join(), ADULTS);
const linked = (p) => p.evaluate((away) => [...document.querySelectorAll("a[href]")].filter((a) => a.checkVisibility() && away.some((g) => a.pathname.startsWith(`/settings/${g}`))).map((a) => a.getAttribute("href")).join(), AWAY);
async function family(width = 1280) {
  const ctx = await browser.newContext({ viewport: { width, height: 850 }, serviceWorkers: "block", reducedMotion: "reduce" }), p = await ctx.newPage(), errors = [];
  p.on("pageerror", (e) => errors.push(String(e)));
  await p.goto(`${B}/privacy/`, { waitUntil: "load" });
  await run(p, `(await m("profiles.js")).updateActive((x) => { x.name = "The adult"; return x; }); const k = await m("child-room.js"); await k.addChild({ name: "Mia" }); await k.choose(await k.addChild({ name: "Leo" }));`);
  return { ctx, p, errors };
}
const away = (p) => run(p, `await (await m("room-move.js")).moveTo("child");`);
const at = async (p, path) => { await p.goto(B + path, { waitUntil: "load" }).catch(() => {}); await p.waitForTimeout(900); return p.url().slice(B.length); };
const SAFE = { room: "child", open: "Mia,Leo", own: "The adult", child: null };
const same = (a) => JSON.stringify(a) === JSON.stringify(SAFE);

for (const width of [390, 1280]) {
  const { ctx, p, errors } = await family(width);
  await away(p);
  await at(p, "/child/");
  chk(same(await kept(p)), `${width}: a child's place is open, with the adult's things put aside`, JSON.stringify(await kept(p)));

  console.log(`\nB. The pages, ${width} px`);
  for (const g of ["", ...groups]) {
    const url = await at(p, `/settings/${g ? g + "/" : ""}`), show = await seen(p), links = await linked(p);
    chk((AWAY.includes(g) ? url.startsWith("/who/") : url === `/settings/${g ? g + "/" : ""}`) && !show && !links, `/settings/${g ? g + "/" : ""} ${AWAY.includes(g) ? "is turned away" : "opens, with nothing of the adult's"}`, `${url} | ${show} | ${links}`);
  }
  const bad = [];
  for (const id of width === 390 ? ADULTS : ["reset-all", "account-open"]) { const url = await at(p, `/settings/#${id}`); if (!url.startsWith("/who/") || await seen(p)) bad.push(`${id} ${url}`); }
  chk(!bad.length, "and every old address of a setting of theirs", bad.join(" | "));

  console.log(`\nC. The window, ${width} px`);
  await at(p, "/menu/you/");
  chk(!(await linked(p)), "You has no link to what is turned away", await linked(p));
  await p.locator('main a[href="/settings/"]:visible').first().click();
  await p.waitForSelector("dialog[open] #settings-search", { timeout: 10000 });
  await p.waitForFunction(() => document.getElementById("gt-panel").dataset.ready === "true", null, { timeout: 10000 });
  for (const q of ["delete everything", "delete this profile", "import", "count my visits"]) {
    await p.fill("#settings-search", q); await p.waitForTimeout(900);
    await p.keyboard.press("Enter"); await p.waitForTimeout(900);
    const s = await seen(p);
    chk(!s && !/profile-and-data|settings\/account/.test(p.url()), `"${q}" and Enter opens nothing of the adult's`, `${p.url()} | ${s}`);
    if (!(await p.locator("dialog[open] #settings-search").count())) { await at(p, "/menu/you/"); await p.locator('main a[href="/settings/"]:visible').first().click(); await p.waitForSelector("dialog[open] #settings-search"); await p.waitForTimeout(600); }
  }
  await p.fill("#settings-search", "caps lock"); await p.waitForTimeout(700);
  chk(await p.evaluate(() => [...document.querySelectorAll("#settings-results a")].some((a) => a.checkVisibility())), "the search still finds what a child may change");
  for (const h of ["/settings/#reset-all", "/settings/profile-and-data/", "/settings/profile-and-data/#profile-delete", "/settings/account/"]) {
    await at(p, "/stats/");
    await p.evaluate((h) => { const a = document.createElement("a"); a.href = h; a.textContent = "x"; document.body.append(a); a.click(); }, h).catch(() => {});
    await p.waitForURL("**/who/**", { timeout: 8000 }).catch(() => {});
    chk(p.url().slice(B.length).startsWith("/who/") && !(await seen(p)), `a link to ${h} over a page is turned away`, `${p.url()} | ${await seen(p)}`);
  }

  console.log(`\nD. The command line, ${width} px`);
  await at(p, "/lessons/");
  const rows = await p.evaluate(async () => (await (await fetch("/data/commands.json")).json()).rows.filter((r) => /profile-and-data|settings\/account/.test(r.page || "")).length);
  chk(rows === 0, "no command changes a setting of the adult's", String(rows));

  if (width === 1280) {
    console.log("\nE. The acts refuse");
    const refused = `const id = (JSON.parse(localStorage.getItem("tt:profiles")) || [{}])[0].id, f = new File(['{"profiles":[{"id":"x","name":"X"}]}'], "b.json"), out = [];
      const r = await m("child-room.js"), mv = await m("room-move.js"), pr = await m("profiles.js"), st = await m("storage.js"), api = await m("net/api.js");
      for (const [n, act] of Object.entries({ wipeChildren: () => r.wipeChildren(), removeChild: () => r.removeChild(id), addChild: () => r.addChild({ name: "Z" }), forgetRooms: () => mv.forgetRooms(), clearAllAppData: () => st.clearAllAppData(), deleteProfile: () => pr.deleteProfile(id), importJson: () => pr.importJson(f), importSettings: () => pr.importSettings(f), deleteAccount: () => api.deleteAccount() })) {
        try { await act(); out.push(n + " ran"); } catch (e) { if (e.code !== "child") out.push(n + ": " + e.message); }
      }
      return out.join(" | ");`;
    const kin = await run(p, `const pr = await m("profiles.js"), other = pr.getProfiles().find((x) => x.id !== pr.getActiveId()); try { pr.deleteProfile(other.id); } catch {} return pr.getProfiles().map((x) => x.name).join();`);
    chk(kin === "Mia,Leo", "one child cannot delete another's", kin);
    const did = await run(p, refused);
    chk(!did, "on a page of a child's place", did);
    chk(same(await kept(p)), "and everything is as it was", JSON.stringify(await kept(p)));
    /* A page of the adult's still open: drawn for them, with the line saying a child's is open. */
    const two = await family();
    await two.p.evaluate(() => { const r = JSON.parse(localStorage.getItem("gt:room")); localStorage.setItem("gt:room", JSON.stringify({ ...r, at: "child" })); });
    const left = await run(two.p, refused);
    chk(!left, "and on a page of the adult's left open", left);
    await two.ctx.close();

    console.log("\nF. The adult's own Delete everything");
    const own = await family();
    await at(own.p, "/settings/profile-and-data/");
    await own.p.waitForSelector("#reset-all", { state: "visible", timeout: 15000 }).catch(() => {});
    chk((await seen(own.p)).includes("reset-all"), "in the adult's place the page is whole", await seen(own.p));
    await own.p.click("#reset-all");
    await own.p.fill("dialog[open] input", "delete");
    await Promise.all([own.p.waitForNavigation({ timeout: 20000 }).catch(() => {}), own.p.click('dialog[open] button:has-text("Delete everything")')]);
    await own.p.waitForTimeout(1500);
    const now = await kept(own.p);
    const dbs = await own.p.evaluate(async () => (indexedDB.databases ? (await indexedDB.databases()).map((d) => d.name).filter((n) => /-child$/.test(n)) : []).join());
    chk(now.room === null && !/adult|Mia|Leo/.test(JSON.stringify(now)) && !dbs, "it deletes everything, the children's places too", JSON.stringify(now) + dbs);
    chk(!own.errors.length, "with no error on the page", own.errors.join(" | "));
    await own.ctx.close();
  }
  chk(!errors.length, "no error on any page", errors.slice(0, 3).join(" | "));
  await ctx.close();
}

console.log("\nG. Things put aside and never put back");
{
  /* The line that says a child's place exists is gone, with the child's
     things, and the adult's are still aside. `session`: whose they are. */
  const lost = async ({ session = null, since = false, big = 0 } = {}) => {
    const f = await family();
    if (session) await f.p.evaluate((s) => localStorage.setItem("tt:session.v1", JSON.stringify({ user: { id: s, handle: "Somebody" } })), session);
    await f.p.evaluate(() => localStorage.setItem("tt:probe-list", JSON.stringify([{ id: "old", t: 1 }])));
    await away(f.p);
    await f.p.evaluate(() => { for (const k of Object.keys(localStorage)) if (k.startsWith("tt:") || k === "gt:room" || k === "gt:room-last") Storage.prototype.removeItem.call(localStorage, k); sessionStorage.clear(); });
    await at(f.p, "/privacy/");
    if (since) await run(f.p, `(await m("profiles.js")).updateActive((x) => { x.name = "Since"; x.lifetime = { ...(x.lifetime || {}), sessions: 3 }; return x; }); localStorage.setItem("tt:probe-list", JSON.stringify([{ id: "new", t: 2 }]));`);
    /* It was offered on this page; the next one is as a new tab's. */
    await f.p.waitForTimeout(2500); await f.p.evaluate(() => sessionStorage.clear());
    if (big) await f.p.evaluate(() => { let n = 1 << 20; for (let i = 0; n > 64;) { try { localStorage.setItem("tt:probe-big-" + i, "x".repeat(n)); i++; } catch { n >>= 1; } } });
    return f;
  };
  const asides = (p) => p.evaluate(async () => { if (!(await indexedDB.databases()).some((d) => d.name === "gt-rooms")) return "none"; const d = await new Promise((r) => { const q = indexedDB.open("gt-rooms"); q.onsuccess = () => r(q.result); }); const k = await new Promise((r) => { const q = d.transaction("rooms").objectStore("rooms").getAllKeys(); q.onsuccess = () => r(q.result); }); d.close(); return k.map((x) => String(x).replace(/\d{6,}(-\d+)?/, "N")).sort().join(); });
  const toast = async (p) => { await p.waitForTimeout(3500); return p.evaluate(() => { const e = document.getElementById("toast"); return e && !e.hidden && e.dataset.show === "true" && e.querySelector(".toast__action") ? e.innerText.replace(/\s+/g, " ").trim() : ""; }); };
  const names = async (p) => (await kept(p)).open;

  const a = await lost({ since: true });
  await at(a.p, "/lessons/");
  const says = await toast(a.p);
  chk(/^Some of your things were put away in this browser and not put back\. Put them back$/.test(says), "the person is told in a sentence, with a button", says);
  chk((await names(a.p)) === "Since" && (await asides(a.p)) === "own", "and nothing is done before they press it", `${await names(a.p)} | ${await asides(a.p)}`);
  await Promise.all([a.p.waitForNavigation({ timeout: 15000 }).catch(() => {}), a.p.click(".toast__action")]);
  await a.p.waitForTimeout(1500);
  const list = await a.p.evaluate(() => localStorage.getItem("tt:probe-list"));
  chk((await names(a.p)).split(",").sort().join() === "Since,The adult" && list === JSON.stringify([{ id: "old", t: 1 }, { id: "new", t: 2 }]), "pressed, theirs are back, beside what was made since", `${await names(a.p)} | ${list}`);
  chk((await asides(a.p)) === "since-N", "a copy of what was there is kept, and nothing is left to put back", await asides(a.p));
  await at(a.p, "/privacy/");
  chk(!(await toast(a.p)), "and it is not offered again");
  chk(!a.errors.length, "with no error on the page", a.errors.join(" | "));
  await a.ctx.close();

  const b = await lost({ session: "u-1", since: true });
  await at(b.p, "/lessons/");
  const asks = await toast(b.p);
  chk(/Sign in$/.test(asks) && !/Somebody/.test(asks), "where an account was signed in, it asks for the sign-in, and names nobody", asks);
  const did = await run(b.p, `try { await (await m("room-recover.js")).putBack(); return "put back"; } catch (e) { return e.message; }`);
  chk(did === "Sign in" && (await names(b.p)) === "Since" && (await asides(b.p)) === "own", "and signed out, nothing opens them", `${did} | ${await names(b.p)} | ${await asides(b.p)}`);
  await at(b.p, "/who/"); await b.p.waitForTimeout(1200);
  chk(await b.p.locator("#who-kept-go:visible").count() === 1 && await b.p.locator("#who-first:visible").count() === 0 && (await b.p.innerText("#who-kept-go")).trim() === "Sign in" && /Sign in as Somebody to open them\.$/.test(await b.p.innerText("#who-kept-note")), "Who is typing? says so for as long as they wait, and which account opens them");
  await b.ctx.close();

  /* The service's answer stood in for: who is signed in. */
  for (const who of ["u-1", "u-2"]) {
    const s = await lost({ session: "u-1", since: true });
    const cors = { "access-control-allow-origin": B, "access-control-allow-credentials": "true", "access-control-allow-headers": "content-type,authorization,x-csrf", "access-control-allow-methods": "GET,POST,PUT,DELETE,OPTIONS" };
    const api = await s.p.evaluate(() => document.querySelector('meta[name="gt-api"]').content);
    await s.ctx.route(`${api}/**`, (r) => (r.request().method() === "OPTIONS" ? r.fulfill({ status: 204, headers: cors })
      : new URL(r.request().url()).pathname === "/auth/me" ? r.fulfill({ status: 200, headers: { ...cors, "content-type": "application/json" }, body: JSON.stringify({ user: { id: who, handle: "Somebody", email: "a@example.com" }, expiresAt: new Date(Date.now() + 864e5).toISOString() }) })
        : r.fulfill({ status: 503, headers: { ...cors, "content-type": "application/json" }, body: "{}" })));
    await at(s.p, "/lessons/?auth=ok");
    const says2 = await toast(s.p);
    if (who === "u-2") chk(!/put away/.test(says2) && (await asides(s.p)) === "own", "another account signed in is told nothing, and they wait", `${says2} | ${await asides(s.p)}`);
    else {
      chk(/not put back\. Put them back$/.test(says2), "the account they belong to, signed in, is offered them", says2);
      const r = await run(s.p, `try { return String(await (await m("room-recover.js")).putBack()); } catch (e) { return e.message; }`);
      const still = await s.p.evaluate(() => ((JSON.parse(localStorage.getItem("tt:session.v1")) || {}).user || {}).id);
      chk(r === "true" && /The adult/.test(await names(s.p)) && /Since/.test(await names(s.p)) && still === "u-1", "and gets them back, still signed in", `${r} | ${await names(s.p)} | ${still}`);
    }
    await s.ctx.close();
  }

  const c = await lost({ big: 1 });
  const full = await run(c.p, `try { await (await m("room-recover.js")).putBack(); return "put back"; } catch (e) { return e.message; }`);
  const still = await c.p.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("tt:probe-big-")).length);
  chk(/no room left/.test(full) && still > 0 && /own/.test(await asides(c.p)), "in a browser with no room nothing changes, and they wait", `${full} | ${still} | ${await asides(c.p)}`);
  await c.ctx.close();

  const d = await lost();
  await run(d.p, `(await m("profiles.js")).updateActive((x) => { x.name = "Second"; return x; }); const k = await m("child-room.js"); await k.choose(await k.addChild({ name: "Ada" })); await (await m("room-move.js")).moveTo("child");`);
  chk((await asides(d.p)) === "own,stray-N", "a new child's place is not written over them", await asides(d.p));
  /* It happens a second time, before the first were put back. */
  await d.p.evaluate(() => { for (const k of Object.keys(localStorage)) if (k.startsWith("tt:") || k.startsWith("gt:room")) Storage.prototype.removeItem.call(localStorage, k); sessionStorage.clear(); });
  await at(d.p, "/privacy/");
  await run(d.p, `(await m("profiles.js")).updateActive((x) => { x.name = "Third"; x.lifetime = { ...(x.lifetime || {}), sessions: 2 }; return x; }); await (await m("child-room.js")).addChild({ name: "Ada" });`);
  chk((await asides(d.p)) === "child,stray-N,stray-N", "nor are the first dropped for the second", await asides(d.p));
  const both = [];
  for (let i = 0; i < 3; i++) both.push(await run(d.p, `try { return String(await (await m("room-recover.js")).putBack()); } catch (e) { return e.message; }`));
  const heard = (await names(d.p)).split(",");
  chk(both.join() === "true,true,false" && !/stray/.test(await asides(d.p)) && ["The adult", "Second", "Third"].every((x) => heard.includes(x)), "and they are put back one after another", `${both} | ${await asides(d.p)} | ${await names(d.p)}`);
  await run(d.p, `await (await m("room-move.js")).moveTo("own");`);
  await at(d.p, "/settings/profile-and-data/");
  await d.p.click("#reset-all"); await d.p.fill("dialog[open] input", "delete");
  await Promise.all([d.p.waitForNavigation({ timeout: 20000 }).catch(() => {}), d.p.click('dialog[open] button:has-text("Delete everything")')]);
  await d.p.waitForTimeout(1500);
  chk((await asides(d.p)) === "none", "and Delete everything deletes them too", await asides(d.p));
  await d.ctx.close();

  /* What the code before the marks left under "own" beside a child's place,
     and the copy of a move cut short. */
  for (const [moved, want] of [[false, "stray-N"], [true, ""]]) {
    const e = await family();
    await run(e.p, `const mv = await m("room-move.js"); await mv.writeAside("own", { keys: { "tt:profiles": JSON.stringify([{ id: "z", name: "Left", sessions: [] }]) }, ...(arg ? { moved: true } : {}) });
      const k = await m("child-room.js"); for (const x of JSON.parse(localStorage.getItem("gt:room")).kids) await k.removeChild(x.id);`, moved);
    chk((await asides(e.p)) === want && (await kept(e.p)).room === null, moved ? "the copy of a move cut short goes with the last child's place" : "with the last child's place taken out, things never put back are kept", await asides(e.p));
    if (!moved) {
      const f = await family();
      await run(f.p, `await (await m("room-move.js")).writeAside("own", { keys: { "tt:profiles": JSON.stringify([{ id: "z", name: "Left", sessions: [] }]) } });`);
      await away(f.p);
      chk((await asides(f.p)) === "own,stray-N" && (await kept(f.p)).own === "The adult", "and a move to a child's place is not written over them", await asides(f.p));
      await f.ctx.close();
    }
    await e.ctx.close();
  }

  const ctx = await browser.newContext({ serviceWorkers: "block" }), p = await ctx.newPage();
  await p.goto(`${B}/lessons/`, { waitUntil: "load" });
  chk(!(await toast(p)) && (await asides(p)) === "none", "a browser that never had a child's place is told nothing, and keeps nothing for it");
  await ctx.close();
}
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
