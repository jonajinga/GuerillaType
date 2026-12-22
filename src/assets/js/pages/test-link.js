/* Shared test links on the typing page (release 45; the rules are in
   engine/shared-test.js, and plans/boards.md, release 45, has the
   owner's answers).

   Two things:
   - Share this test, in the results card's More menu, under Share: the
     share sheet, with the link to the test as it is set up and nothing
     about the run. A test of your own text or word list is refused, and
     the page says why and what to do instead.
   - A test link opened: the early script in
     partials/practice/typing-shell.njk has already marked the page
     (html[data-test-link], "test" or "refused") and drawn the line
     above the text before the first paint, so nothing moves. This file
     wires its Pin (release 43's pins) and Keep these settings (release
     228), and takes the line away once its run is over or the person
     chooses another test. Nothing here writes a setting until Keep is
     pressed: the test is the address's, for this visit only.

   Since release 228 a link is the short ?setup= one (engine/shared-test.js,
   setupLinkFor), made here and from the Pinned and recent menu's Share
   this setup; the head reads it back as the release 45 address. */

import { toast } from "../util/dom.js";
import { togglePin } from "../pins-ui.js";
import { pinnedAt } from "../pins.js";
import { setupLinkFor, shareTextFor, REFUSED_MESSAGE, SHARED_PARAM } from "../engine/shared-test.js";

const root = document.documentElement;
const ATTR = "data-test-link";

/* What the card offers for the run on screen: "share" (the item, which
   shares), "refuse" (the item, which says why it cannot), or null (no
   item: a lesson, a book, a ranked run and the rest are not tests a
   link can set up). `target` is practice-boot.js's pinTarget(). */
export function testLinkOffer(target) {
  if (!target || !target.url) return null;
  const r = setupLinkFor(target.url);
  if (r.ok) return "share";
  return r.why === "own" ? "refuse" : null;
}

/* Share this test pressed (the card), or Share this setup (the Pinned
   and recent menu, with its own heading). */
export async function shareThisTest(target, opener, { heading = "Share this test" } = {}) {
  const r = target ? setupLinkFor(target.url) : { ok: false, why: "none" };
  if (!r.ok) {
    toast(r.why === "own" ? REFUSED_MESSAGE : "This test cannot be shared as a link.");
    return false;
  }
  const url = new URL(r.address, location.origin).href;
  const opts = {
    title: "A typing test",
    text: shareTextFor(target.said || target.label),
    fullUrl: url,
    shortUrl: url,
    kind: "test",
    surface: "result",
    heading,
    opener,
  };
  const open = window.ttOpenShareSheet || (await import("../share/share.js")).openShareSheet;
  open(opts);
  return true;
}

/* The modes with a screen of their own (the endless runs and the quizzes):
   the page's address is the test, choices and all, and holds nothing about
   the person or the run. */
export async function shareModeTest(label, opener) {
  const url = new URL(location.pathname + location.search, location.origin).href;
  const open = window.ttOpenShareSheet || (await import("../share/share.js")).openShareSheet;
  open({ title: "A typing test", text: shareTextFor(label), fullUrl: url, shortUrl: url, kind: "test", surface: "result", heading: "Share this test", opener });
}

/* ---- a test link, opened ---- */

let used = false;

/* The line's Pin: pins the test as the bar shows it (pinTarget), which
   is the link's test without the mark that it was shared. Keep these
   settings (release 228) makes the link's test the visitor's own:
   `keep()` (practice-boot.js) stores it as a choice in the bar would. */
export function mountTestLink({ target, keep }) {
  const box = document.getElementById("tt-test-link");
  const pin = document.getElementById("tt-test-link-pin");
  const kept = document.getElementById("tt-test-link-keep");
  if (!box || !root.hasAttribute(ATTR)) return;
  const safe = () => { try { return target(); } catch { return null; } };
  const sync = () => {
    const t = safe();
    if (pin) pin.setAttribute("aria-pressed", t && pinnedAt(t.url) ? "true" : "false");
  };
  if (pin) {
    pin.addEventListener("click", () => { togglePin(safe(), { after: sync }); sync(); });
    window.addEventListener("gt:profiles-saved", sync);
    sync();
  }
  if (kept && keep) {
    kept.addEventListener("click", () => {
      let ok = false;
      try { ok = keep() !== false; } catch { ok = false; }
      if (!ok) { toast("These settings could not be kept. Choose them in the test bar instead."); return; }
      toast("Kept. This setup is your own now.");
      /* Focus goes to Pin, beside it, as the button goes. */
      if (pin) pin.focus({ preventScroll: true });
      kept.hidden = true;
    });
  }
}

/* The link's run is over: the line goes at the next test, and a reload
   opens the test without it. */
export function testLinkRunEnded() {
  if (root.hasAttribute(ATTR)) used = true;
}

/* At each new test (a restart, Next test, a choice in the bar): once
   the link's run is over, or the address no longer names the link's
   test, the line goes. */
export function syncTestLink({ choice = false } = {}) {
  if (!root.hasAttribute(ATTR)) return;
  if (!choice && !used) return;
  root.removeAttribute(ATTR);
  try {
    const u = new URL(location.href);
    if (u.searchParams.has(SHARED_PARAM)) {
      u.searchParams.delete(SHARED_PARAM);
      history.replaceState(history.state, "", u.pathname + u.search + u.hash);
    }
  } catch {}
}
