/* The states the audit loads pages in, each saved as a Playwright storage
   state (localStorage and cookies), so a page can be opened in that state
   with a cold HTTP cache. node seed.mjs OFF_BASE ON_BASE API OUT_DIR */
import { chromium } from "playwright";
import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { heavySeedSource } from "../../../scripts/lib/heavy-profile.mjs";
const [OFF, ON, API, OUT] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH || undefined, args: ["--ignore-certificate-errors"] });
const open = async (base, from) => {
  const c = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block", ignoreHTTPSErrors: true, ...(from ? { storageState: from } : {}) });
  const p = await c.newPage();
  await p.route(/umami|bunny|cloudflareinsights|api\.guerillatype\.com/, (r) => r.fulfill({ status: 204, body: "" }));
  await p.goto(base + "/settings/", { waitUntil: "load" });
  await p.waitForTimeout(800);
  return { c, p };
};
const save = async (c, name) => { const f = join(OUT, name + ".json"); writeFileSync(f, JSON.stringify(await c.storageState())); console.log("saved", name); return f; };
const heavy = (p) => p.evaluate(`(${heavySeedSource})()`).then(() => p.waitForTimeout(500));
const theme = (p, id) => p.evaluate(async (id) => { const t = await import("/assets/js/util/theme-choose.js"); const c = await import("/assets/js/util/theme-css.js"); if (id !== "light" && id !== "dark") await c.loadThemeCss(id); t.putOnTheme(id); }, id);
const prefs = (p, o) => p.evaluate(async (o) => { const m = await import("/assets/js/profiles.js"); m.updateActive((pr) => { pr.preferences = Object.assign(pr.preferences || {}, o); return pr; }); }, o);
const custom = (p) => prefs(p, { theme: "custom:audit", customThemes: [{ id: "audit", name: "Audit", tokens: { "--bg-0": "#102030", "--bg-1": "#182c40", "--bg-2": "#20384f", "--fg-0": "#f2e9d0", "--fg-2": "#b9c4cf", "--accent": "#e0a030", "--good": "#7fd18a", "--bad": "#f08a7a" } }] });

for (const [base, tag] of process.env.SEED_ONLY === "signin" ? [] : [[OFF, "off"], [ON, "on"]]) {
  let s = await open(base); await heavy(s.p); const ret = await save(s.c, `${tag}-ret`); await s.c.close();
  for (const id of ["dark", "nord", "solarized-light", "high-contrast-dark"]) { s = await open(base, ret); await theme(s.p, id); await s.p.waitForTimeout(300); await save(s.c, `${tag}-${id}`); await s.c.close(); }
  s = await open(base, ret); await custom(s.p); await save(s.c, `${tag}-custom`); await s.c.close();
  s = await open(base, ret); await prefs(s.p, { background: "twilight" }); await save(s.c, `${tag}-bg`); await s.c.close();
  s = await open(base, ret); await theme(s.p, "dark"); await prefs(s.p, { background: "alps" }); await save(s.c, `${tag}-bg-dark`); await s.c.close();
  s = await open(base, ret); await prefs(s.p, { cursorStyle: "block", whitespaceMark: "dot", keyboardFingerColors: true, liveKeyboard: true }); await save(s.c, `${tag}-prefs`); await s.c.close();
}
/* Signed in, through the account service's own sign-in link. The link is
   only given to a site on plain http (the service's own rule for local
   links), so the sign-in is done on SIGNIN_BASE and the state is then
   moved to the address the pages are measured on. */
if (process.env.SEED_ONLY === "signin") {
  const HTTP = process.env.SIGNIN_BASE;
  const from = JSON.parse(readFileSync(join(OUT, "on-ret.json"), "utf8"));
  for (const o of from.origins) if (o.origin === ON) o.origin = HTTP;
  const c = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block", ignoreHTTPSErrors: true, storageState: from });
  const p = await c.newPage();
  await p.goto(HTTP + "/you/account/", { waitUntil: "load" });
  const asked = await p.evaluate(async ([api]) => (await fetch(api + "/auth/email", { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: "audit-c@example.com", redirect: "/you/account/" }) })).json(), [API]);
  await p.goto(asked.devLink, { waitUntil: "load" });
  await Promise.all([p.waitForURL((u) => u.origin === new URL(HTTP).origin, { timeout: 20000 }), p.click("button[type=submit]")]);
  await p.waitForFunction(() => !!localStorage.getItem("tt:session.v1"), null, { timeout: 15000 });
  await p.waitForTimeout(4000);
  for (const path of ["/", "/menu/you/", "/stats/", "/you/missions/", "/you/pay/", "/you/service/"]) { await p.goto(HTTP + path, { waitUntil: "load" }); await p.waitForLoadState("networkidle").catch(() => {}); await p.waitForTimeout(1500); }
  console.log("signed in as", await p.evaluate(() => JSON.parse(localStorage.getItem("tt:session.v1")).user.handle));
  const st = await c.storageState();
  for (const o of st.origins) if (o.origin === HTTP) o.origin = ON;
  writeFileSync(join(OUT, "on-in.json"), JSON.stringify(st));
  /* the same person, dark, with a background picture */
  const d = JSON.parse(JSON.stringify(st));
  const o = d.origins.find((x) => x.origin === ON);
  const set = (k, v) => { const e = o.localStorage.find((x) => x.name === k); if (e) e.value = v; else o.localStorage.push({ name: k, value: v }); };
  set("tt:theme", "dark");
  const profs = JSON.parse(o.localStorage.find((x) => x.name === "tt:profiles").value);
  const act = JSON.parse(o.localStorage.find((x) => x.name === "tt:active-profile").value);
  const me = profs.find((x) => x.id === act) || profs[0];
  me.preferences.themePreset = "dark"; me.preferences.background = "alps";
  set("tt:profiles", JSON.stringify(profs));
  writeFileSync(join(OUT, "on-in-bg-dark.json"), JSON.stringify(d));
  await c.close(); await browser.close(); process.exit(0);
}
await browser.close();
