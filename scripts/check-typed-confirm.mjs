#!/usr/bin/env node
/* Typed confirmation before anything is deleted for good (TODO 5a, the
   owner's release 5 of 12 November 2026).

   What must hold:
     A. In the source (node only). Every confirmModal() whose title or
        button deletes, clears, removes, erases, forgets or resets
        something passes `typed`, except the few listed in ALLOWED with
        the reason. Delete account asks for the handle. No page uses the
        browser's own confirm() for anything, since it cannot ask for a
        word.
     B. In the browser (with BASE_URL). The dialog shows a labeled box;
        the confirm button is aria-disabled and says why through
        aria-describedby; a press while the box is wrong does nothing; a
        near miss ("Delete" for "delete") still does nothing; the exact
        word arms it, and Enter in the box confirms. Tab reaches the
        button. Without `typed`, the dialog is as it was.
     C. A real one: Delete everything on /settings/ asks for "delete",
        and Cancel leaves everything in place.

   Usage: node scripts/check-typed-confirm.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-typed-confirm.mjs */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const JS = join(ROOT, "src/assets/js");
let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => { ok ? pass++ : fail++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 300) : ""}`); };

/* Not deletions, or already confirmed by typing: the title says which. */
const ALLOWED = new Map([
  ["Reset every setting?", "settings go back to their defaults; nothing the person made is deleted"],
  ["Could not sign out on the server", "asked after Delete everything was already confirmed by typing"],
  /* The owner's one exception (16 November 2026, plans/boards.md, 73.5
     A): a progress link is only a copy of your stats, which stay. */
  ["Withdraw this link?", "a progress link is a copy of your stats; withdrawing it asks once (owner, 73.5 A)"],
  /* Your texts (owner-approved plan, plans/your-texts.md, section 4,
     "Remove"): a removed text has already had Remove with Undo and 30
     days under Removed texts, so Delete for good there asks once, with
     no typed word. */
  ["Delete “${it.title}” for good?", "a removed text, after Undo and 30 days in Removed texts; asks once (plans/your-texts.md)"],
  /* Deleting a folder deletes no text: its texts stay on the list, in
     no folder. */
  ["Delete the folder “${name}”?", "a folder only; its texts stay on the list (plans/your-texts.md)"],
]);
const DESTRUCTIVE = /\b(delete|clear|remove|erase|forget|reset)\b/i;

function walk(dir, out = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) { if (f !== "vendor") walk(p, out); }
    else if (f.endsWith(".js")) out.push(p);
  }
  return out;
}

/* The object literal after "confirmModal(", up to its matching brace. */
function calls(text) {
  const out = [];
  let i = 0;
  while ((i = text.indexOf("confirmModal({", i)) !== -1) {
    let depth = 0, j = i + "confirmModal(".length;
    for (; j < text.length; j++) {
      const c = text[j];
      if (c === "{") depth++;
      else if (c === "}" && --depth === 0) break;
    }
    out.push({ at: text.slice(0, i).split("\n").length, body: text.slice(i, j + 1) });
    i = j;
  }
  return out;
}
const field = (body, name) => {
  const m = new RegExp(`${name}:\\s*([\`"])((?:\\\\.|(?!\\1).)*)\\1`).exec(body);
  return m ? m[2] : "";
};

console.log("\nA. the source");
const files = walk(JS);
const missing = [], plain = [];
let seen = 0, typed = 0;
for (const f of files) {
  const text = readFileSync(f, "utf8");
  const rel = relative(ROOT, f);
  if (!rel.endsWith("util/modal.js")) {
    for (const c of calls(text)) {
      const title = field(c.body, "title"), label = field(c.body, "confirmLabel") || /confirmLabel:\s*[^,\n]+/.exec(c.body)?.[0] || "";
      if (!DESTRUCTIVE.test(title + " " + label)) continue;
      seen++;
      if (/\btyped:/.test(c.body)) { typed++; continue; }
      if (ALLOWED.has(title)) continue;
      missing.push(`${rel}:${c.at} "${title}"`);
    }
  }
  /* window.confirm(...) or a bare confirm(...), outside comments. */
  const code = text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");
  if (/(^|[^.\w])(window\.)?confirm\(/m.test(code)) plain.push(rel);
}
chk(seen >= 15, `found the deleting confirmations (${seen})`);
chk(missing.length === 0, `every one that deletes for good asks for a typed word (${typed} do)`, missing.join(" | "));
chk(plain.length === 0, "no page uses the browser's own confirm()", plain.join(", "));
const acct = calls(readFileSync(join(JS, "pages/account-panel.js"), "utf8")).find((c) => /Delete your account/.test(c.body));
chk(!!acct && /typed:\s*handle\b/.test(acct.body), "Delete account asks for the handle");

const B = (process.env.BASE_URL || "").replace(/\/$/, "");
if (!B) {
  console.log(`\n${pass} passed, ${fail} failed   (browser half needs BASE_URL)`);
  process.exit(fail ? 1 : 0);
}

const { chromium } = await import("./lib/gate-browser.mjs");
const browser = await chromium.launch();
const errors = [];
for (const [w, h] of [[390, 844], [1280, 800]]) {
  console.log(`\nB. the dialog at ${w} px`);
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: "block" });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(String(e).slice(0, 160)));
  await p.goto(B + "/settings/", { waitUntil: "load" });
  await p.evaluate(async () => {
    const m = await import("/assets/js/util/modal.js");
    window.__typed = m.confirmModal({ title: "Delete this thing?", message: "It goes from this browser.", confirmLabel: "Delete thing", danger: true, typed: "delete" });
    window.__typed.then((v) => { window.__answer = v; });
  });
  await p.waitForTimeout(100);
  const st = () => p.evaluate(() => {
    const d = document.getElementById("confirm-modal");
    const ok = d.querySelector("[data-ok]");
    const input = d.querySelector("[data-typed-input]");
    const label = input.labels && input.labels[0];
    const why = document.getElementById(ok.getAttribute("aria-describedby") || "-");
    return {
      open: d.open, focused: document.activeElement === input, boxShown: !input.closest("[hidden]"),
      label: label ? label.textContent.trim() : "", disabled: ok.getAttribute("aria-disabled") === "true",
      why: why ? why.textContent.trim() : "", live: why && why.getAttribute("aria-live"), answer: window.__answer,
    };
  });
  let s = await st();
  chk(s.open && s.boxShown && s.focused, "the box shows and has focus");
  chk(s.label === "To confirm, type delete", "the box is labeled with the word", s.label);
  chk(s.disabled && /works once the box says delete/.test(s.why) && s.live === "polite", "the button is aria-disabled and says why", s.why);
  await p.click("#confirm-modal [data-ok]", { force: true });
  await p.keyboard.press("Enter");
  await p.waitForTimeout(50);
  s = await st();
  chk(s.open && s.answer === undefined, "a press and Enter while empty delete nothing");
  await p.fill("#confirm-modal [data-typed-input]", "Delete");
  await p.keyboard.press("Enter");
  await p.waitForTimeout(50);
  s = await st();
  chk(s.open && s.disabled, "a near miss (Delete) does not arm it");
  await p.fill("#confirm-modal [data-typed-input]", "delete");
  s = await st();
  chk(!s.disabled && /is ready/.test(s.why), "the exact word arms it, and the line says so", s.why);
  await p.keyboard.press("Tab");
  await p.keyboard.press("Tab");
  const reached = await p.evaluate(() => document.activeElement && document.activeElement.hasAttribute("data-ok"));
  chk(reached, "Tab reaches the button");
  await p.focus("#confirm-modal [data-typed-input]");
  await p.keyboard.press("Enter");
  await p.waitForTimeout(80);
  s = await st();
  chk(!s.open && s.answer === true, "Enter in the box confirms once it matches");

  /* Without typed: as before, Cancel has focus and OK works. */
  await p.evaluate(async () => {
    const m = await import("/assets/js/util/modal.js");
    window.__answer = undefined;
    m.confirmModal({ title: "Block someone?", confirmLabel: "Block", danger: true }).then((v) => { window.__answer = v; });
  });
  await p.waitForTimeout(80);
  const plainState = await p.evaluate(() => {
    const d = document.getElementById("confirm-modal");
    return { box: !!d.querySelector("[data-typed]").hidden, armed: !d.querySelector("[data-ok]").hasAttribute("aria-disabled") };
  });
  chk(plainState.box && plainState.armed, "without a word, no box and the button works");
  await p.click("#confirm-modal [data-ok]");
  await p.waitForTimeout(50);
  chk(await p.evaluate(() => window.__answer === true), "and it confirms");

  if (w === 1280) {
    console.log("\nC. Delete everything on /settings/");
    /* The dialogs above came from a second copy of modal.js (the site
       loads it with a version query), so they made their own element
       with the same id. It goes, leaving the site's own. */
    await p.evaluate(() => { document.querySelectorAll("#confirm-modal").forEach((d) => d.remove()); localStorage.setItem("tt:typed-confirm-probe", "1"); });
    await p.click("#reset-all");
    await p.waitForSelector("#confirm-modal[open]", { timeout: 10000 }).catch(() => {});
    const real = await st();
    chk(real.open && real.label === "To confirm, type delete" && real.disabled, "it asks for the word", JSON.stringify({ o: real.open, l: real.label }));
    await p.click("#confirm-modal [data-cancel]");
    await p.waitForTimeout(100);
    chk(await p.evaluate(() => localStorage.getItem("tt:typed-confirm-probe") === "1"), "Cancel leaves everything in place");
  }
  await ctx.close();
}
await browser.close();
chk(errors.length === 0, "no page errors", errors.join(" | "));
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
