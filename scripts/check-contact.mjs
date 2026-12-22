/* The contact page: one form for everything a visitor sends (the owner's
   decisions of 31 October 2026, plans/app.md 28 to 31; src/contact.njk).

     A. Each of the nine choices shows its own fields and no other's; the
        hidden ones are disabled, so they are neither required nor sent.
     B. "Suggest something to type" shows the fields of the kind chosen,
        and the public-domain box only for texts (not idioms or drills).
     C. The review and thanks boxes that allow publishing start unticked:
        a person's own words are published only with their consent,
        which everything starting on (owner, 23 November 2026) does not
        change, since those words are free text, never a switch.
     D. What reaches the account service (a stand-in here): the topic,
        only the chosen group's fields, no name or email, and the page
        says Sent in place; with the service unreachable, the page says
        it did not send and what to do, and nothing goes anywhere else
        (the old form service was retired on 17 November 2026).
     E. The address opens the form at a choice (?about=, ?kind=), and the
        practice page's test arrives filled in (?test=), and Word chain's
        word to suggest as an idea (?idea=, release 210).
     F. A question offers the parts of the guide most like it (the FAQ
        joined the guide on 8 November 2026), each a link to its section.
     G. Without a script, choosing still shows the right fields (:has).
     H. The old addresses redirect to the matching choice (src/_redirects),
        and nothing in the site links to them any more.
     I. Choosing a type with a click, a tap, Enter or Space puts the
        cursor in its first field, and a phone scrolls the fields up
        under the header; the arrow keys only move between the types,
        and Enter on a type never sends the form (the owner's request
        of 1 November 2026).
     J. The Dead Drop's line under its heading (22 November 2026): "Send
        a note to <the owner's handle>." with site.ownerHandle set, and
        "Send a note to me." with it empty; both from the template, and
        the built page says the one its build was given.

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-contact.mjs */
import { chromium } from "./lib/gate-browser.mjs";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { guideHrefAt } from "./lib/guide/addresses.mjs";
import { TEST_OWNER_HANDLE } from "./lib/test-identity.mjs";

const B = (process.env.BASE_URL || "http://127.0.0.1:8765").replace(/\/$/, "");
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
let pass = 0, fail = 0;
const chk = (ok, name, detail = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  " + detail : ""}`); ok ? pass++ : fail++; };

/* The topics sit under two titles that open in place (the owner's
   answers of 14 November 2026, plans/quiet.md section 7, stream G): a
   person presses a title, then a topic. */
const openTopics = async (p, tap = false) => {
  for (const s of await p.$$(".contact__topics:not([open]) > .contact__topics-head")) await (tap ? s.tap() : s.click());
};
const CHOICES = ["problem", "idea", "test", "type", "game", "review", "thanks", "question", "other"];
/* Since release 46 the form sends to the account service, and since 17
   November 2026 only there (the old form service is retired). Here the
   service is a stand-in that keeps what it is sent, or, with `down`,
   cannot be reached; its own rules are check-messages and
   workers/api/test/messages.test.ts. */
const API = ((/data-messages-api="?([^"\s>]+)/.exec(readFileSync(join(ROOT, "_site", "contact", "index.html"), "utf8")) || [])[1] || "https://api.guerillatype.com").replace(/\/$/, "");
const browser = await chromium.launch();
async function fresh(js = true, { down = true } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block", javaScriptEnabled: js });
  const page = await ctx.newPage();
  const sent = [], elsewhere = [];
  const cors = { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" };
  await page.route(`${API}/**`, async (r) => {
    if (down) return r.abort();
    if (r.request().method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
    const u = new URL(r.request().url());
    if (r.request().method() === "POST" && u.pathname === "/messages") {
      sent.push(r.request().postData() || "");
      return r.fulfill({ status: 200, contentType: "application/json", headers: cors, body: JSON.stringify({ id: "msgstandin01", ref: "M-4821", key: "k".repeat(32) }) });
    }
    return r.fulfill({ status: 404, contentType: "application/json", headers: cors, body: '{"error":"not_found"}' });
  });
  /* Any request to another host that carries what was typed (the page's
     analytics count a view, never a message's words). */
  page.on("request", (q) => { const h = new URL(q.url()).origin; const body = q.postData() || ""; if (h !== new URL(B).origin && h !== new URL(API).origin && /Well begun|Aristotle|Again.|Someone/.test(body + q.url())) elsewhere.push(q.url()); });
  return { ctx, page, sent, elsewhere };
}
const errors = [];

console.log("\nA. each choice shows its own fields and no other's");
{
  const { ctx, page } = await fresh();
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(B + "/contact/", { waitUntil: "load" });
  chk(await page.locator('input[name="about"]').count() === 9, "nine choices");
  const heads = await page.$$eval(".contact__topics", (ds) => ds.map((d) => ({ open: d.open, title: d.querySelector("summary").textContent.trim(), n: d.querySelectorAll('input[name="about"]').length })));
  chk(heads.length === 2 && heads.every((h) => !h.open) && heads.map((h) => h.n).join() === "5,4", "under two titles, both closed until pressed", JSON.stringify(heads));
  await openTopics(page);
  chk(!(await page.locator(".contact__common").isVisible()), "before a choice, no fields and no Send");
  for (const c of CHOICES) {
    await page.check(`input[name="about"][value="${c}"]`);
    const r = await page.evaluate((c) => {
      const groups = [...document.querySelectorAll("[data-for]")];
      const shown = groups.filter((g) => g.offsetParent !== null).map((g) => g.dataset.for);
      const hiddenEnabled = groups.filter((g) => g.dataset.for !== c).flatMap((g) => [...g.querySelectorAll("input,textarea,select")]).filter((e) => !e.disabled).length;
      const requiredHere = [...document.querySelectorAll(`[data-for="${c}"] [required]`)].length;
      return { shown, hiddenEnabled, requiredHere, send: document.querySelector(".contact__send").offsetParent !== null };
    }, c);
    chk(r.shown.length === 1 && r.shown[0] === c && r.send, `${c}: only its group shows, with Send`, JSON.stringify(r.shown));
    chk(r.hiddenEnabled === 0, `${c}: every other group's fields are disabled`, String(r.hiddenEnabled));
    chk(r.requiredHere > 0, `${c}: its main field is required`, String(r.requiredHere));
  }
  await ctx.close();
}

console.log("\nB. the kinds of suggestion");
{
  const { ctx, page } = await fresh();
  await page.goto(B + "/contact/?about=type", { waitUntil: "load" });
  for (const [kind, pd] of [["quote", true], ["poem", true], ["idiom", false], ["parable", true], ["story", true], ["speech", false], ["play", true], ["book", true], ["drill", false]]) {
    await page.selectOption("#c-kind", kind);
    const r = await page.evaluate(() => ({
      kinds: [...document.querySelectorAll("[data-kind]")].filter((k) => k.offsetParent !== null).map((k) => k.dataset.kind),
      pd: (() => { const e = document.querySelector('input[name="public_domain"]'); return { shown: e.closest("label").offsetParent !== null, required: e.required }; })(),
    }));
    chk(r.kinds.length === 1 && r.kinds[0] === kind, `${kind}: only its fields`, JSON.stringify(r.kinds));
    chk(r.pd.shown === pd && r.pd.required === pd, `${kind}: the public-domain box ${pd ? "shows and is required" : "is not asked"}`, JSON.stringify(r.pd));
  }
  chk(new URL(page.url()).searchParams.get("kind") === "drill", "the address follows the kind", page.url());
  await ctx.close();
}

console.log("\nC. a person's words are published only with the box ticked");
{
  const { ctx, page } = await fresh();
  for (const c of ["review", "thanks"]) {
    await page.goto(B + `/contact/?about=${c}`, { waitUntil: "load" });
    const ticked = await page.evaluate((c) => document.querySelector(`[data-for="${c}"] input[name="permission_publish"]`).checked, c);
    chk(ticked === false, `${c}: the box that allows publishing starts unticked`);
  }
  await ctx.close();
}

console.log("\nD. what reaches the account service, and the answer in place");
{
  const { ctx, page, sent, elsewhere } = await fresh(true, { down: false });
  await page.goto(B + "/contact/?about=type&kind=quote", { waitUntil: "load" });
  await page.fill("#c-quote-text", "Well begun is half done.");
  await page.fill("#c-quote-author", "Aristotle");
  await page.check('input[name="public_domain"]');
  await page.click(".contact__send");
  await page.waitForFunction(() => document.getElementById("contact-title").textContent.trim() === "Sent", null, { timeout: 5000 }).catch(() => {});
  let body = {};
  try { body = JSON.parse(sent[0] || "{}"); } catch {}
  const fields = body.fields || {};
  chk(sent.length === 1, "one message to the account service", String(sent.length));
  chk(body.topic === "type", "its topic is the choice", String(body.topic));
  chk(fields.quote_text === "Well begun is half done." && fields.quote_author === "Aristotle", "the quote's fields are in it", JSON.stringify(fields));
  chk(!("what_happened" in fields) && !("poem_title" in fields) && !("idea" in fields), "no other choice's or kind's fields are in it", JSON.stringify(Object.keys(fields)));
  chk(!("email" in fields) && !("name" in fields) && !(await page.$('#contact-form input[type="email"], #contact-form [name="email"], #contact-form [name="name"]')),
    "no email and no name is asked for or sent (release 46)");
  chk(!(await page.$('#contact-form [name="access_key"]')) && !(await page.getAttribute("#contact-form", "action")), "the form names no other service (the old form service is retired)");
  chk((await page.textContent("#contact-sent-ref")).includes("M-4821"), "the page says Sent, with the message's reference, in place", await page.textContent("#contact-sent-ref"));
  chk(new URL(page.url()).pathname === "/contact/" && elsewhere.length === 0, "and stays on the contact page, sending nothing anywhere else", elsewhere.join(" "));
  await ctx.close();
}
{
  /* The service cannot be reached: said as such, and nothing sent elsewhere. */
  const { ctx, page, elsewhere } = await fresh();
  await page.goto(B + "/contact/?about=type&kind=quote", { waitUntil: "load" });
  await page.fill("#c-quote-text", "Again.");
  await page.fill("#c-quote-author", "Someone");
  await page.check('input[name="public_domain"]');
  await page.click(".contact__send");
  await page.waitForFunction(() => /did not send/.test(document.getElementById("contact-status").textContent), null, { timeout: 8000 }).catch(() => {});
  chk(/did not send/.test(await page.textContent("#contact-status")), "unreachable: it says it did not send and what to do", await page.textContent("#contact-status"));
  chk(elsewhere.length === 0, "and nothing goes anywhere else", elsewhere.join(" "));
  await ctx.close();
}

console.log("\nE. the address opens the form at a choice");
{
  const { ctx, page } = await fresh();
  await page.goto(B + "/contact/?about=test&test=Timed%20test%2C%2030%20seconds%2C%2072%20wpm&page=%2Fpractice%2F", { waitUntil: "load" });
  chk(await page.isChecked('input[name="about"][value="test"]'), "?about=test chooses test feedback");
  chk(await page.inputValue("#c-test") === "Timed test, 30 seconds, 72 wpm", "the test arrives filled in", await page.inputValue("#c-test"));
  await page.goto(B + "/contact/?about=idea&idea=" + encodeURIComponent('Add "eagle" to Word chain\'s words.'), { waitUntil: "load" });
  chk(await page.isChecked('input[name="about"][value="idea"]') && await page.inputValue("#c-idea") === 'Add "eagle" to Word chain\'s words.', "an idea arrives filled in (?idea=, Word chain's Suggest it)", await page.inputValue("#c-idea"));
  await page.goto(B + "/contact/?about=problem&page=%2Fstats%2F", { waitUntil: "load" });
  chk(await page.inputValue("#c-page") === "/stats/", "a problem report offers the page", await page.inputValue("#c-page"));
  await page.goto(B + "/contact/?about=nonsense", { waitUntil: "load" });
  chk(await page.locator('input[name="about"]:checked').count() === 0, "an unknown choice chooses nothing");
  await ctx.close();
}

console.log("\nF. a question offers the guide");
{
  const { ctx, page } = await fresh();
  await page.goto(B + "/contact/?about=question", { waitUntil: "load" });
  await page.fill("#c-question", "Why is paste disabled?");
  await page.waitForTimeout(500);
  const links = await page.$$eval("#c-faq-list a", (as) => as.map((a) => ({ t: a.textContent, h: a.getAttribute("href") })));
  chk(links.length >= 1 && /paste/i.test(links[0].t) && links[0].h === await guideHrefAt("why-is-paste-blocked", B), "the matching part of the guide is offered first, linked to its section", JSON.stringify(links[0] || null));
  await ctx.close();
}

console.log("\nG. without a script");
{
  const { ctx, page } = await fresh(false);
  await page.goto(B + "/contact/", { waitUntil: "load" });
  await openTopics(page);
  await page.check('input[name="about"][value="problem"]');
  const shown = await page.evaluate(() => [...document.querySelectorAll("[data-for]")].filter((g) => g.offsetParent !== null).map((g) => g.dataset.for));
  chk(shown.length === 1 && shown[0] === "problem", "choosing shows that choice's fields", JSON.stringify(shown));
  chk(await page.locator(".contact__send").isVisible(), "and Send");
  await ctx.close();
}

console.log("\nI. choosing a type goes to its first field");
{
  const { ctx, page, sent } = await fresh();
  await page.goto(B + "/contact/", { waitUntil: "load" });
  await openTopics(page);
  const focused = () => page.evaluate(() => document.activeElement && (document.activeElement.id || document.activeElement.name + ":" + document.activeElement.value));
  await page.click('.contact__choice:has(input[value="idea"])');
  await page.waitForTimeout(150);
  chk(await focused() === "c-idea", "a click on Suggest an idea puts the cursor in Your idea", await focused());
  await page.click('.contact__choice:has(input[value="type"])');
  await page.waitForTimeout(150);
  chk(await focused() === "c-kind", "a click on Suggest something to type goes to What kind?", await focused());

  // The keyboard: arrows move between the types and stay there.
  await page.focus('input[name="about"][value="problem"]');
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(150);
  chk(await focused() === "about:idea", "an arrow key chooses the next type and stays on the types", await focused());
  await page.keyboard.press("Space");
  await page.waitForTimeout(150);
  chk(await focused() === "c-idea", "Space on a type goes to its first field", await focused());
  await page.focus('input[name="about"][value="idea"]');
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(300);
  chk(await focused() === "c-test", "Enter on a type goes to its first field", await focused());
  chk(sent.length === 0 && !(await page.textContent("#contact-status")).trim(), "and does not send the form or complain", String(sent.length));
  await ctx.close();

  // A phone: the fields come up under the header.
  const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, serviceWorkers: "block", reducedMotion: "reduce" });
  const p2 = await phone.newPage();
  await p2.goto(B + "/contact/", { waitUntil: "load" });
  await openTopics(p2, true);
  await p2.tap('.contact__choice:has(input[value="game"])');
  await p2.waitForTimeout(300);
  const r = await p2.evaluate(() => {
    const g = document.querySelector('[data-for="game"]').getBoundingClientRect();
    const h = document.querySelector(".site-header").getBoundingClientRect();
    return { focus: document.activeElement.id, top: Math.round(g.top), header: Math.round(h.bottom), inner: innerHeight };
  });
  chk(r.focus === "c-game-name", "a tap on Suggest a game puts the cursor in its name", r.focus);
  chk(r.top >= r.header && r.top < r.inner / 2, "and the fields sit just under the header", JSON.stringify(r));
  await phone.close();
}

console.log("\nH. the old addresses");
{
  const redirects = readFileSync(join(ROOT, "src", "_redirects"), "utf8");
  for (const [from, to] of [["/contribute/", "/contact/?about=type"], ["/contribute/quote/", "/contact/?about=type&kind=quote"], ["/contribute/book/", "/contact/?about=type&kind=book"],
    ["/contribute/game/", "/contact/?about=game"], ["/contribute/testimonial/", "/contact/?about=review"], ["/contribute/thanks-note/", "/contact/?about=thanks"], ["/thank-you/", "/contact-thanks/"]]) {
    chk(new RegExp(`^${from.replace(/[.?]/g, "\\$&")}\\s+${to.replace(/[.?&]/g, "\\$&")}\\s+301$`, "m").test(redirects), `${from} redirects to ${to}`);
  }
  const files = [];
  const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) { if (!/^(posts|data)$/.test(f)) walk(p); } else if (/\.(njk|md|js)$/.test(f)) files.push(p); } };
  walk(join(ROOT, "src"));
  const stale = files.filter((f) => /href="\/contribute\/|\]\(\/contribute\/|"\/contribute\/[a-z-]*\//.test(readFileSync(f, "utf8")));
  chk(stale.length === 0, "nothing in the site links to the old contribute addresses", stale.map((f) => f.slice(ROOT.length + 1)).join(", "));
}

chk(errors.length === 0, "no page errors", errors.slice(0, 2).join(" | "));
console.log("\nJ. the contact form's line");
{
  const nunjucks = (await import("nunjucks")).default;
  const src = readFileSync(join(ROOT, "src", "contact.njk"), "utf8");
  const tpl = (/<p class="page-title__lede" id="contact-lede">[\s\S]*?<\/p>/.exec(src) || [""])[0];
  const env = new nunjucks.Environment(null, { autoescape: true });
  const line = (h) => env.renderString(tpl, { site: { ownerHandle: h } }).replace(/<[^>]+>/g, "").trim();
  chk(!!tpl, "the line is in src/contact.njk, under the heading");
  chk(line(TEST_OWNER_HANDLE) === `Send a note to ${TEST_OWNER_HANDLE}.`, "with the owner's handle it names it", JSON.stringify(line(TEST_OWNER_HANDLE)));
  chk(line("") === "Send a note to me.", "with no handle it says me", JSON.stringify(line("")));
  const site = (await import("../src/_data/site.js")).default;
  const built = readFileSync(join(ROOT, "_site", "contact", "index.html"), "utf8");
  const got = ((/id="?contact-lede"?[^>]*>([^<]*)</.exec(built)) || [])[1] || "";
  chk(site.ownerHandle === TEST_OWNER_HANDLE, "the build was given the test handle (GT_OWNER_HANDLE)", JSON.stringify(site.ownerHandle));
  chk(got.trim() === (site.ownerHandle ? `Send a note to ${site.ownerHandle}.` : "Send a note to me."), "the built page says the line its build was given", JSON.stringify(got));
}

/* K. A copy built with no account service. Its contact page has no form
   and says so, and loads nothing that would send. Read from the
   template, since the build these gates read has a service. */
console.log("\nK. a copy with no account service");
{
  const nunjucks = (await import("nunjucks")).default;
  const src = readFileSync(join(ROOT, "src", "contact.njk"), "utf8");
  const head = (/<header class="page-title ap-title contact__head">[\s\S]*?<\/header>/.exec(src) || [""])[0];
  const env = new nunjucks.Environment(null, { autoescape: true });
  const words = env.renderString(head, { site: { accounts: { api: "" }, ownerHandle: TEST_OWNER_HANDLE }, support: {} }).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  chk(/This copy of the site has no contact form/.test(words) && !words.includes(TEST_OWNER_HANDLE), "with no service the page says it has no contact form, and names no one", words.trim());
  chk(/\{%-? if site\.accounts\.api %\}\s*<form id="contact-form"/.test(src), "the form is drawn only when the build names a service");
  chk(/contact-boot\.js[^\n]*\n\{%-? endif %\}\s*$/.test(src), "and so is the script that sends it");
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
