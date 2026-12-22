#!/usr/bin/env node
/* Messages kept on the site (release 46; plans/board.md, release 46, and
   plans/boards.md, "Release 46"), the site side. The account service's
   own rules (who may read, the desk's owner, the cap, the five a day, the
   challenge, the alert, the 180 days) are tested in
   workers/api/test/messages.test.ts.

   Node only, on the built site (_site):
     N. The contact form asks for no email address and no name (46.6),
        and has no "Only if you want a reply"; a review and a note keep
        The name to show. Every field the form sends is one the account
        service keeps (src/assets/js/messages/fields.js), so a message
        round-trips with every field. /you/messages/ is built; /desk/ is
        built, marked noindex, not in the sitemap and linked from no page
        (46.5). The privacy page describes messages and how long they
        are kept.

   In a browser (BASE_URL), in whichever mode the site was BUILT (read
   from the gt-api tag, as check-inbox does):

   Accounts OFF (the account service is a stand-in here, never the real
   one):
     F. The service cannot be reached: the form falls back to the old
        form service, and says Sent. Thank you.
     K. The service keeps it: the page says Sent, gives the reference,
        offers Open the message and Copy private link, says clearing the
        browser loses it, and this browser keeps its key; Messages, a row
        on You, lists it as Sent; its private link opens it on another
        browser.
     D. The desk, to someone who is not the owner, offers sign-in and
        nothing else.

   Accounts ON (GT_ACCOUNTS=1 GT_API_ORIGIN=http://localhost:<port>),
   against the real Worker started here with a throwaway local D1, and
   OWNER_ACCOUNT set to an account made here:
     S. Signed out: a message round-trips with every field; Sent, the
        reference, Open the message and Copy private link; the owner's
        alert names the topic and the reference and never the words.
     P. Another browser cannot open it without the key; with the private
        link it can.
     O. The owner's desk lists it, opens it, and replies; the sender sees
        Answered and the reply beside the message, and answers back.
     R. Another account: the desk says it cannot open, with its number,
        and the service answers 404.
     I. A signed-in sender: no private link; Messages lists it; the
        owner's reply puts a notice in the inbox, with Open.
     W. A review the sender allowed: the owner publishes it, and the
        reviews page shows its words and name.
     X. Delete asks for the word delete, and the message is gone at once.

   Usage: BASE_URL=http://localhost:8940 node scripts/check-messages.mjs
   (with accounts on, use localhost, not 127.0.0.1, so cookies stick). */
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "_site");
const BASE = process.env.BASE_URL ? process.env.BASE_URL.replace(/\/$/, "") : "";

let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail && !ok ? "  " + String(detail).slice(0, 400) : ""}`);
}
function die(msg) { console.error("\n" + msg + "\n"); process.exit(2); }
process.on("unhandledRejection", (err) => {
  console.log(`  FAIL  unhandled rejection: ${err && err.message ? err.message : err}`);
  console.log(`\nRUN ABORTED, the counts are partial.\n${pass} passed, ${fail + 1} failed`);
  process.exit(1);
});

const read = (rel) => { try { return readFileSync(join(SITE, rel), "utf8"); } catch { return null; } };
const contactHtml = read("contact/index.html");
if (!contactHtml) die("_site/contact/index.html is missing. Build first.");

/* ================================================================ N */
console.log("## N. The built site");
{
  const form = (/<form\b[^>]*id="?contact-form[\s\S]*?<\/form>/.exec(contactHtml) || [""])[0];
  chk(!!form, "the contact form is built");
  chk(!/type="?email\b/i.test(form) && !/\bname="?email\b/i.test(form), "the form asks for no email address", (/.{40}email.{40}/i.exec(form) || [""])[0]);
  chk(!/\bname="?name"?[\s>]/i.test(form) && !/autocomplete="?name\b/.test(form), "and no name");
  chk(!/Only if you want a reply/i.test(contactHtml), "and nothing says to leave one for a reply");
  chk((form.match(/\bname="?display_name\b/g) || []).length === 2, "a review and a note keep The name to show");

  const { TOPICS } = await import(pathToFileURL(join(ROOT, "src", "assets", "js", "messages", "fields.js")).href);
  const strays = [];
  for (const m of form.matchAll(/<fieldset\b[^>]*data-for="?([a-z]+)"?[^>]*>([\s\S]*?)<\/fieldset>/g)) {
    const topic = m[1];
    if (!TOPICS[topic]) { strays.push(`${topic}: not a topic`); continue; }
    for (const n of m[2].matchAll(/<(?:input|textarea|select)\b[^>]*\bname="?([a-z_]+)/g)) {
      if (!(n[1] in TOPICS[topic].fields)) strays.push(`${topic}.${n[1]}`);
    }
  }
  chk(strays.length === 0, "every field the form sends is one the account service keeps (messages/fields.js)", strays.join(", "));

  chk(!!read("you/messages/index.html"), "/you/messages/ is built");
  const desk = read("desk/index.html");
  /* The minifier may drop the quotes and put the attributes in another order. */
  const robots = ((desk || "").match(/<meta\b[^>]*\bname=["']?robots["']?[^>]*>/i) || [""])[0];
  chk(!!desk && /noindex/.test(robots), "/desk/ is built and marked noindex", robots);
  chk(!/\/desk\//.test(read("sitemap.xml") || ""), "and is not in the sitemap");
  const linking = [];
  const walk = (dir, rel = "") => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const r = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) { if (!["og", "assets", "data"].includes(r)) walk(join(dir, e.name), r); continue; }
      if (!e.name.endsWith(".html") || r === "desk/index.html") continue;
      if (/href="?\/desk\//.test(readFileSync(join(dir, e.name), "utf8"))) linking.push(r);
    }
  };
  walk(SITE);
  chk(linking.length === 0, "and no page links to it", linking.slice(0, 5).join(", "));
  const priv = read("privacy/index.html") || "";
  chk(/id="?messages"?/.test(priv) && /What a message keeps, and for how long/.test(priv) && /180 days/.test(priv) && /No IP address and nothing about your browser is kept with it\./.test(priv),
    "the privacy page describes what a message keeps and for how long");
}

if (!BASE) {
  console.log(`\n${pass} passed, ${fail} failed   (node only; set BASE_URL for the browser half)`);
  process.exit(fail ? 1 : 0);
}

const { chromium } = await import("./lib/gate-browser.mjs");
const apiOf = (html) => {
  const tag = (html.match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [])[0];
  if (!tag) return null;
  const m = tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  const v = m && (m[1] ?? m[2] ?? m[3]);
  return v ? v.replace(/\/$/, "") : null;
};
const API = apiOf(read("settings/index.html") || "");
const MSG_API = ((/data-messages-api="?([^"\s>]+)/.exec(contactHtml) || [])[1] || "").replace(/\/$/, "");
const browser = await chromium.launch();
const errors = [];
const watch = (p, name) => p.on("pageerror", (e) => errors.push(`${name}: ${String(e).slice(0, 200)}`));

async function writeIdea(p, idea, why) {
  await p.goto(BASE + "/contact/?about=idea", { waitUntil: "load" });
  await p.fill("#c-idea", idea);
  if (why) await p.fill("#c-idea-why", why);
  await p.click(".contact__send");
}
const sentState = (p) => p.evaluate(() => ({
  title: document.getElementById("contact-title").textContent.trim(),
  shown: !document.getElementById("contact-sent").hidden,
  formHidden: document.getElementById("contact-form").hidden,
  ref: document.getElementById("contact-sent-ref").textContent,
  open: document.getElementById("contact-sent-open").getAttribute("href"),
  copy: !document.getElementById("contact-sent-copy").hidden,
  note: !document.getElementById("contact-sent-note").hidden,
  kept: JSON.parse(localStorage.getItem("gt:messages") || "[]"),
}));
const listRows = (p) => p.$$eval("#messages-list a.glist__row", (as) => as.map((a) => ({ href: a.getAttribute("href"), text: a.textContent.replace(/\s+/g, " ").trim() })));
async function openMessages(p, hash = "") {
  await p.goto(BASE + "/you/messages/" + hash, { waitUntil: "load" });
  if (!hash) await p.waitForFunction(() => !document.getElementById("messages-list").hasAttribute("aria-busy"), null, { timeout: 15000 });
}
const threadText = (p) => p.evaluate(() => ({
  title: document.getElementById("you-title").textContent.trim(),
  meta: document.getElementById("msg-meta").textContent,
  entries: document.getElementById("msg-entries").textContent,
  answer: !document.getElementById("msg-answer").hidden,
  status: document.getElementById("msg-status").textContent,
}));

/* ================================================================ off */
if (!API) {
  console.log("\n## F. Accounts off: the service cannot be reached, so it does not send (the old form service is retired, 17 November 2026)");
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    watch(p, "F");
    const elsewhere = [];
    await p.route(`${MSG_API}/**`, (r) => r.abort());
    /* Any request to another host that carries what was typed. */
    p.on("request", (q) => { const h = new URL(q.url()).origin; if (h !== new URL(BASE).origin && h !== new URL(MSG_API).origin && /Welsh/.test((q.postData() || "") + q.url())) elsewhere.push(q.url()); });
    await writeIdea(p, "A word list for Welsh.");
    await p.waitForFunction(() => /did not send/.test(document.getElementById("contact-status").textContent), null, { timeout: 8000 }).catch(() => {});
    chk(/did not send/.test(await p.textContent("#contact-status")), "the page says it did not send and what to do", await p.textContent("#contact-status"));
    chk(elsewhere.length === 0, "and nothing goes anywhere else", elsewhere.join(" "));
    await ctx.close();
  }

  console.log("\n## K. Accounts off: the service keeps it (a stand-in)");
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    watch(p, "K");
    const KEY = "k".repeat(32), ID = "msgstandin01";
    const asked = [];
    await p.route(`${MSG_API}/**`, async (r) => {
      const u = new URL(r.request().url()), body = r.request().postData();
      asked.push(`${r.request().method()} ${u.pathname}`);
      const reply = (o) => r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": new URL(BASE).origin, "access-control-allow-credentials": "true" }, body: JSON.stringify(o) });
      if (r.request().method() === "OPTIONS") return r.fulfill({ status: 204, headers: { "access-control-allow-origin": new URL(BASE).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,DELETE" } });
      if (u.pathname === "/messages") {
        const b = JSON.parse(body);
        chk(b.topic === "idea" && b.fields.idea === "A word list for Welsh." && b.fields.why_it_helps === "I write Welsh at work." && !("email" in b.fields) && typeof b.browser === "string",
          "the form sends the topic, every field typed and a browser's number, and no email", body);
        const shown = await p.$eval(".site-footer__release", (a) => Number((/\d+/.exec(a.textContent) || [])[0])).catch(() => null);
        chk(Number.isInteger(b.release) && b.release === shown, "with the release number the page's footer shows", `${b.release} and ${shown}`);
        return reply({ id: ID, ref: "M-4821", key: KEY });
      }
      if (u.pathname === "/messages/read") return reply({ messages: [{ id: ID, ref: "M-4821", topic: "idea", title: "A word list for Welsh.", status: "open", at: new Date().toISOString(), updated: new Date().toISOString(), account: false }], gone: [] });
      if (u.pathname === `/messages/${ID}/open`) {
        const b = JSON.parse(body || "{}");
        if (b.key !== KEY) return r.fulfill({ status: 404, contentType: "application/json", headers: { "access-control-allow-origin": new URL(BASE).origin, "access-control-allow-credentials": "true" }, body: '{"error":"not_found","message":"That message is not here. It may have been deleted."}' });
        return reply({ message: { id: ID, ref: "M-4821", topic: "idea", title: "A word list for Welsh.", status: "open", at: new Date().toISOString(), updated: new Date().toISOString(), fields: { idea: "A word list for Welsh.", why_it_helps: "I write Welsh at work." }, posts: [], left: 5, account: false } });
      }
      return r.abort();
    });
    await writeIdea(p, "A word list for Welsh.", "I write Welsh at work.");
    await p.waitForFunction(() => !document.getElementById("contact-sent").hidden, null, { timeout: 8000 }).catch(() => {});
    const s = await sentState(p);
    chk(s.shown && s.formHidden && s.title === "Sent", "the page says Sent in place of the form", JSON.stringify(s));
    chk(/Your message is M-4821\. My reply will appear beside it, under You, then Messages\./.test(s.ref), "with the reference and where the reply will be", s.ref);
    chk(s.open === `/you/messages/#${ID}` && s.copy && s.note, "Open the message, Copy private link, and that clearing the browser loses it", JSON.stringify(s));
    chk(s.kept.length === 1 && s.kept[0].id === ID && s.kept[0].key === KEY, "this browser keeps the message's key", JSON.stringify(s.kept));

    await p.goto(BASE + "/menu/you/", { waitUntil: "load" });
    chk(await p.isVisible('.section-page #messages a.glist__row[href="/you/messages/"]'), "Messages is a row on You, in its Messages group (on You's page again since release 125)");
    await openMessages(p);
    const rows = await listRows(p);
    chk(rows.length === 1 && /A word list for Welsh\./.test(rows[0].text) && /Idea, M-4821/.test(rows[0].text) && /Sent/.test(rows[0].text), "Messages lists it, as Sent", JSON.stringify(rows));
    chk(await p.isVisible("#messages-device-note"), "and says clearing this browser loses it");
    await ctx.close();

    const ctx2 = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
    const q = await ctx2.newPage();
    watch(q, "K2");
    /* The same stand-in, for a second browser that has no key. */
    await q.route(`${MSG_API}/**`, async (r) => {
      const u = new URL(r.request().url());
      const h = { "access-control-allow-origin": new URL(BASE).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,DELETE" };
      if (r.request().method() === "OPTIONS") return r.fulfill({ status: 204, headers: h });
      const b = JSON.parse(r.request().postData() || "{}");
      if (u.pathname === `/messages/${ID}/open` && b.key === KEY) {
        return r.fulfill({ status: 200, contentType: "application/json", headers: h, body: JSON.stringify({ message: { id: ID, ref: "M-4821", topic: "idea", status: "open", at: new Date().toISOString(), updated: new Date().toISOString(), fields: { idea: "A word list for Welsh." }, posts: [], left: 5, account: false } }) });
      }
      return r.fulfill({ status: 404, contentType: "application/json", headers: h, body: '{"error":"not_found","message":"That message is not here. It may have been deleted."}' });
    });
    await q.goto(BASE + `/you/messages/#${ID}`, { waitUntil: "load" });
    await q.waitForFunction(() => document.getElementById("msg-status").textContent || document.getElementById("msg-meta").textContent, null, { timeout: 8000 }).catch(() => {});
    chk(/not here/.test((await threadText(q)).status), "another browser without the key cannot open it", JSON.stringify(await threadText(q)));
    await q.goto(BASE + `/you/messages/#m=${ID}.${KEY}`, { waitUntil: "load" });
    await q.waitForFunction(() => document.getElementById("msg-meta").textContent, null, { timeout: 8000 }).catch(() => {});
    const t = await threadText(q);
    chk(t.title === "Your idea" && /M-4821, sent /.test(t.meta) && /Sent\.$/.test(t.meta) && /Your idea\s*A word list for Welsh\./.test(t.entries) && t.answer,
      "its private link opens it there, with the message under its label and the answer box", JSON.stringify(t));
    chk(new URL(q.url()).hash === `#${ID}`, "and the key leaves the address at once", q.url());
    await ctx2.close();
  }

  console.log("\n## D. Accounts off: the desk");
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    watch(p, "D");
    await p.route(`${MSG_API}/**`, (r) => {
      const h = { "access-control-allow-origin": new URL(BASE).origin, "access-control-allow-credentials": "true" };
      if (new URL(r.request().url()).pathname === "/auth/me") return r.fulfill({ status: 401, contentType: "application/json", headers: h, body: '{"error":"unauthenticated"}' });
      return r.fulfill({ status: 404, contentType: "application/json", headers: h, body: '{"error":"not_found","message":"No such endpoint."}' });
    });
    await p.goto(BASE + "/desk/", { waitUntil: "load" });
    await p.waitForFunction(() => !document.getElementById("desk-out").hidden, null, { timeout: 8000 }).catch(() => {});
    const d = await p.evaluate(() => ({
      out: !document.getElementById("desk-out").hidden, list: !document.getElementById("desk-list-view").hidden,
      signin: [...document.querySelectorAll("[data-desk-signin]")].map((a) => a.getAttribute("href")),
    }));
    chk(d.out && !d.list && d.signin.length === 2 && d.signin.every((h) => h.startsWith(MSG_API + "/auth/login?provider=") && h.endsWith("redirect=%2Fdesk%2F")),
      "to anyone the service does not know as the owner, the desk offers sign-in and nothing else", JSON.stringify(d));
    await ctx.close();
  }

  await browser.close();
  chk(!errors.length, "no page errors", errors.join(" | "));
  console.log(`\n${pass} passed, ${fail} failed   (accounts OFF build)`);
  process.exit(fail ? 1 : 0);
}

/* ================================================================ on */
let apiUrl;
try { apiUrl = new URL(API); } catch { die(`The gt-api tag is not a URL: ${API}`); }
if (!/^(localhost|127\.0\.0\.1)$/.test(apiUrl.hostname) || apiUrl.protocol !== "http:") {
  die(`This build points at ${API}. This gate drives a LOCAL Worker only.`);
}

const WRANGLER = join(ROOT, "workers", "api", "node_modules", "wrangler", "bin", "wrangler.js");
if (!existsSync(WRANGLER)) die("workers/api/node_modules is missing. Run: npm --prefix workers/api ci");
const stateDir = mkdtempSync(join(tmpdir(), "gt-messages-"));
const wrEnv = { ...process.env, CI: "1", WRANGLER_SEND_METRICS: "false" };
const OWNER_ID = "gate-owner-account-0001";
const OWNER_EMAIL = "desk-owner@example.com";
const wr = (...a) => spawnSync(process.execPath, [WRANGLER, ...a], { cwd: join(ROOT, "workers", "api"), encoding: "utf8", maxBuffer: 256 * 1024 * 1024, env: wrEnv });
const mig = wr("d1", "migrations", "apply", "guerillatype", "--local", "--persist-to", stateDir);
if (mig.status !== 0) die("Could not apply the local D1 migrations:\n" + (mig.stdout || "") + (mig.stderr || ""));
/* The owner: an account made here, whose id is the Worker's OWNER_ACCOUNT.
   Signing in by email with its address joins this account. */
const now = new Date().toISOString();
const seed = wr("d1", "execute", "guerillatype", "--local", "--persist-to", stateDir, "--command",
  `INSERT INTO users (id, email, handle, created_at, updated_at) VALUES ('${OWNER_ID}', '${OWNER_EMAIL}', 'Desk-Owner-001', '${now}', '${now}')`);
if (seed.status !== 0) die("Could not make the owner's account:\n" + (seed.stdout || "") + (seed.stderr || ""));
let apiLog = "";
const api = spawn(process.execPath, [
  WRANGLER, "dev", "--port", apiUrl.port || "80", "--persist-to", stateDir,
  "--local-upstream", apiUrl.host, "--upstream-protocol", "http",
  "--var", `APP_ORIGIN:${BASE}`,
  "--var", "STATE_SECRET:local-gate-state-secret-0123456789",
  "--var", "DEV_LINKS:1",
  "--var", `OWNER_ACCOUNT:${OWNER_ID}`,
  "--var", "OWNER_ALERT_TO:alerts@example.com",
  "--show-interactive-dev-session=false",
], { cwd: join(ROOT, "workers", "api"), env: wrEnv });
api.stdout.on("data", (d) => { apiLog += d; });
api.stderr.on("data", (d) => { apiLog += d; });
function stopApi() {
  try { api.kill("SIGTERM"); } catch {}
  try { rmSync(stateDir, { recursive: true, force: true }); } catch {}
}
process.on("exit", stopApi);
process.on("SIGINT", () => { stopApi(); process.exit(130); });
let up = false;
for (let i = 0; i < 120 && !up; i++) {
  try { up = (await fetch(`${API}/health`)).ok; } catch {}
  if (!up) await new Promise((r) => setTimeout(r, 500));
}
if (!up) { stopApi(); die("The local Worker did not come up on " + API + ".\n" + apiLog.slice(-1500)); }

async function signIn(p, email) {
  await p.goto(BASE + "/you/account/", { waitUntil: "load" });
  const asked = await p.evaluate(async ([apiBase, address]) => {
    const r = await fetch(apiBase + "/auth/email", {
      method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: address, redirect: "/you/account/" }),
    });
    return r.json();
  }, [API, email]);
  if (!asked || !asked.devLink) throw new Error("no dev link: " + JSON.stringify(asked));
  await p.goto(asked.devLink, { waitUntil: "load" });
  await Promise.all([p.waitForURL((u) => u.origin === new URL(BASE).origin, { timeout: 20000 }), p.click("button[type=submit]")]);
  await p.waitForFunction(() => !!localStorage.getItem("tt:session.v1"), null, { timeout: 15000 });
  return p.evaluate(async (apiBase) => (await (await fetch(apiBase + "/auth/me", { credentials: "include" })).json()).user, API);
}
const apiCall = (p, method, path, body) => p.evaluate(async ([apiBase, m, pth, b]) => {
  const r = await fetch(apiBase + pth, { method: m, credentials: "include", headers: b ? { "Content-Type": "application/json" } : {}, body: b ? JSON.stringify(b) : undefined });
  return { status: r.status, body: await r.json().catch(() => null) };
}, [API, method, path, body]);
/* The desk opens on Today; the messages' list is #messages. */
async function openDesk(p, hash = "#messages") {
  await p.goto(BASE + "/desk/" + hash, { waitUntil: "load" });
  /* From the desk itself only the address's # changes: wait for that message, not the one on screen. */
  await p.waitForFunction((h) => (h && h !== "#messages" ? !document.getElementById("desk-thread").hidden && document.getElementById("desk-thread").dataset.id === h.slice(1) : !document.getElementById("desk-list-view").hidden)
    || !document.getElementById("desk-other").hidden || !document.getElementById("desk-out").hidden, hash, { timeout: 15000 });
}

const ctxS = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
const ctxO = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
const ctxB = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
const ctxQ = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
const pS = await ctxS.newPage(), pO = await ctxO.newPage(), pB = await ctxB.newPage(), pQ = await ctxQ.newPage();
for (const [n, p] of [["sender", pS], ["owner", pO], ["B", pB], ["other", pQ]]) watch(p, n);

try {
  const IDEA = "A word list for Welsh. Its double letters would make a good drill.";
  console.log("\n## S. Signed out: a message round-trips");
  await writeIdea(pS, IDEA, "I write Welsh at work.");
  await pS.waitForFunction(() => !document.getElementById("contact-sent").hidden || /\S/.test(document.getElementById("contact-status").textContent.replace("Sending…", "")), null, { timeout: 15000 }).catch(() => {});
  const s = await sentState(pS);
  const ref = (/M-\d{4}/.exec(s.ref) || [""])[0];
  const id = decodeURIComponent((s.open || "").split("#")[1] || "");
  chk(s.shown && s.title === "Sent" && !!ref, "Sent, with the reference", JSON.stringify(s));
  chk(s.copy && s.note && s.kept.length === 1 && s.kept[0].id === id, "signed out: Copy private link, and this browser keeps the key", JSON.stringify(s));
  await new Promise((r) => setTimeout(r, 500));
  chk(apiLog.includes(`owner alert: GuerillaType: new message ${ref}`) && apiLog.includes(`/desk/#${id}`), "the owner is told at once, with the reference and the desk's link", apiLog.slice(-600));
  chk(!/Welsh|double letters/.test(apiLog), "and never the words");
  await openMessages(pS, "#" + id);
  await pS.waitForFunction(() => document.getElementById("msg-meta").textContent, null, { timeout: 10000 });
  let t = await threadText(pS);
  chk(t.title === "Your idea" && t.entries.includes("Your idea") && t.entries.includes(IDEA) && t.entries.includes("How would it help you?") && t.entries.includes("I write Welsh at work.") && /Sent\.$/.test(t.meta),
    "Open the message shows every field under its label, as Sent", JSON.stringify(t));

  console.log("\n## P. The private key");
  const key = s.kept[0].key;
  await openMessages(pQ, "#" + id);
  await pQ.waitForFunction(() => document.getElementById("msg-status").textContent, null, { timeout: 10000 }).catch(() => {});
  chk(/not here/.test((await threadText(pQ)).status), "another browser cannot open it without the key", JSON.stringify(await threadText(pQ)));
  await openMessages(pQ, `#m=${id}.${key}`);
  await pQ.waitForFunction(() => document.getElementById("msg-meta").textContent, null, { timeout: 10000 }).catch(() => {});
  chk((await threadText(pQ)).entries.includes(IDEA), "with its private link it can");

  console.log("\n## O. The owner's desk");
  const owner = await signIn(pO, OWNER_EMAIL);
  chk(owner && owner.id === OWNER_ID, "the owner signs in to the account in OWNER_ACCOUNT", JSON.stringify(owner));
  await openDesk(pO);
  /* Release 77: the rows are the desk's own, under the Open chip. */
  const deskRows = await pO.$$eval("#desk-list a.desk-row", (as) => as.map((a) => ({ href: a.getAttribute("href"), text: a.textContent.replace(/\s+/g, " ").trim() })));
  const chip = await pO.textContent('#desk-status-chips [aria-pressed="true"]');
  chk(deskRows.some((r) => r.href === "#" + id && r.text.includes(ref)) && /^Open/.test(chip.trim()), "the desk lists it, Open", JSON.stringify(deskRows) + " " + chip);
  await openDesk(pO, "#" + id);
  await pO.waitForFunction(() => /Sent /.test(document.getElementById("desk-meta").textContent), null, { timeout: 10000 }).catch(() => {});
  chk(/\bRelease \d+\./.test(await pO.textContent("#desk-meta")), "the desk shows the release it was sent from", await pO.textContent("#desk-meta"));
  await pO.fill("#desk-reply-text", "Thank you. Welsh fits the site well.");
  await pO.click("#desk-reply button[type=submit]");
  await pO.waitForFunction(() => /Answered/.test(document.getElementById("desk-meta").textContent), null, { timeout: 10000 }).catch(() => {});
  chk(/Answered/.test(await pO.textContent("#desk-meta")), "and replies; the thread is answered", await pO.textContent("#desk-meta"));

  await openMessages(pS);
  chk((await listRows(pS)).some((r) => r.href === "#" + id && /Answered/.test(r.text)), "the sender's Messages shows it Answered", JSON.stringify(await listRows(pS)));
  await openMessages(pS, "#" + id);
  await pS.waitForFunction(() => document.getElementById("msg-entries").textContent.includes("Welsh fits"), null, { timeout: 10000 }).catch(() => {});
  t = await threadText(pS);
  chk(/Reply, /.test(t.entries) && t.entries.includes("Thank you. Welsh fits the site well."), "with the reply beside the message", JSON.stringify(t));
  await pS.fill("#msg-answer-text", "Cornish too, one day.");
  await pS.click("#msg-answer button[type=submit]");
  await pS.waitForFunction(() => document.getElementById("msg-status").textContent === "Sent.", null, { timeout: 10000 }).catch(() => {});
  t = await threadText(pS);
  chk(t.status === "Sent." && /Your answer, /.test(t.entries) && /3 are left\./.test(await pS.textContent("#msg-left")), "the sender answers back, and the thread says how many are left", JSON.stringify(t));
  chk(apiLog.includes(`owner alert: GuerillaType: an answer in ${ref}`) && !/Cornish/.test(apiLog), "and the owner is told of the answer, without its words");

  console.log("\n## R. Another account at the desk");
  const b = await signIn(pB, "messages-b@example.com");
  await openDesk(pB);
  chk(await pB.isVisible("#desk-other") && (await pB.textContent("#desk-other")).includes(b.id), "the desk says this account cannot open it, and gives its number", await pB.textContent("#desk-other"));
  chk((await apiCall(pB, "GET", "/desk/messages")).status === 404, "and the service answers 404");

  console.log("\n## I. A signed-in sender");
  await writeIdea(pB, "Signed in, a drill of double letters.");
  await pB.waitForFunction(() => !document.getElementById("contact-sent").hidden, null, { timeout: 15000 }).catch(() => {});
  const sb = await sentState(pB);
  const idB = decodeURIComponent((sb.open || "").split("#")[1] || "");
  const refB = (/M-\d{4}/.exec(sb.ref) || [""])[0];
  chk(sb.shown && !sb.copy && !sb.note && sb.kept.length === 0, "Sent, with no private link: the account keeps it", JSON.stringify(sb));
  await openMessages(pB);
  chk((await listRows(pB)).some((r) => r.href === "#" + idB), "Messages lists it", JSON.stringify(await listRows(pB)));
  await openDesk(pO, "#" + idB);
  await pO.fill("#desk-reply-text", "It is on my list.");
  await pO.click("#desk-reply button[type=submit]");
  await pO.waitForFunction(() => /Answered/.test(document.getElementById("desk-meta").textContent), null, { timeout: 10000 }).catch(() => {});
  await pB.goto(BASE + "/you/inbox/", { waitUntil: "load" });
  await pB.waitForFunction(() => !document.getElementById("inbox-list").hasAttribute("aria-busy"), null, { timeout: 15000 });
  const note = await pB.$$eval('#inbox-list .inbox__row[data-kind="message"]', (els) => els.map((li) => ({ text: li.querySelector(".inbox__line").textContent, open: (li.querySelector('[data-action="open"]') || {}).getAttribute?.("href") })));
  chk(note.length === 1 && note[0].text === `A reply to your message ${refB}.` && note[0].open === `/you/messages/#${idB}`, "the reply puts one notice in the inbox, with Open", JSON.stringify(note));

  console.log("\n## W. A review, published from the desk");
  await pQ.goto(BASE + "/contact/?about=review", { waitUntil: "load" });
  await pQ.fill("#c-review-love", "The book pages, and Continue.");
  await pQ.fill("#c-review-improve", "More short stories.");
  await pQ.fill("#c-review-name", "Robin");
  await pQ.check('[data-for="review"] input[name="permission_publish"]');
  await pQ.click(".contact__send");
  await pQ.waitForFunction(() => !document.getElementById("contact-sent").hidden, null, { timeout: 15000 }).catch(() => {});
  const idR = decodeURIComponent(((await sentState(pQ)).open || "").split("#")[1] || "");
  await openDesk(pO, "#" + idR);
  chk(await pO.isVisible("#desk-publish") && /reviews page/.test(await pO.textContent("#desk-publish")), "the desk offers Publish on the reviews page");
  await pO.click("#desk-publish");
  await pO.waitForFunction(() => /Take it off the page/.test(document.getElementById("desk-publish").textContent), null, { timeout: 10000 }).catch(() => {});
  await pQ.goto(BASE + "/reviews/", { waitUntil: "load" });
  await pQ.waitForFunction(() => document.querySelectorAll("[data-published] .wall-note").length > 0, null, { timeout: 10000 }).catch(() => {});
  const cards = await pQ.$$eval("[data-published] .wall-note", (as) => as.map((a) => a.textContent.replace(/\s+/g, " ").trim()));
  chk(cards.length === 1 && cards[0].includes("The book pages, and Continue.") && cards[0].includes("Robin") && !cards[0].includes("short stories"),
    "the reviews page shows its words and name, and nothing else", JSON.stringify(cards));

  console.log("\n## X. Delete");
  await openMessages(pS, "#" + id);
  await pS.waitForFunction(() => document.getElementById("msg-meta").textContent, null, { timeout: 10000 });
  await pS.click('button.info-btn[data-opens="msg-more"]');
  await pS.click("#msg-delete");
  await pS.waitForSelector("#confirm-modal[open]", { timeout: 5000 });
  const armed = await pS.evaluate(() => document.querySelector("#confirm-modal [data-ok]").getAttribute("aria-disabled"));
  chk(armed === "true", "Delete asks for the word delete first");
  await pS.fill("#confirm-modal-typed", "delete");
  await pS.click("#confirm-modal [data-ok]");
  await pS.waitForFunction(() => document.getElementById("messages-status").textContent === "Deleted.", null, { timeout: 10000 }).catch(() => {});
  chk((await pS.textContent("#messages-status")) === "Deleted.", "and says Deleted.");
  chk((await apiCall(pS, "POST", `/messages/${id}/open`, { key })).status === 404, "the message is gone at once");
  chk(!(await pS.evaluate(() => localStorage.getItem("gt:messages") || "")).includes(id), "and this browser forgets it");

  await pS.goto(BASE + "/privacy/", { waitUntil: "load" });
  chk((await pS.textContent("main")).includes("Signed in, it is kept with your account."), "the privacy page, with accounts, says a signed-in message is kept with the account");
} finally {
  await ctxS.close(); await ctxO.close(); await ctxB.close(); await ctxQ.close();
  await browser.close();
  stopApi();
}

chk(!errors.length, "no page errors", errors.join(" | "));
console.log(`\n${pass} passed, ${fail} failed   (accounts ON build)`);
process.exit(fail ? 1 : 0);
