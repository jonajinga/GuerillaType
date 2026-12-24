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
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
