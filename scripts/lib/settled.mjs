/* Waiting for a page to stop moving, in place of a fixed wait.

   A gate that read a page after waitForTimeout(300) passed on a quiet
   machine and failed on a busy one, where the page was still drawing
   (task/faster-gates, 23 November 2026: plans/boards.md, "Faster release
   checks"). settled() waits for the condition the timer stood for:

     - no finite animation or transition is running (an endless one,
       such as the cursor's blink or a spinner, never ends, so it is
       not waited for);
     - the page's size and the boxes of the elements named (by default
       the header, main, the test's text and results, and any open
       dialog) have not moved for `still` ms of the page's own frames.

   It waits up to `timeout` ms and then returns false rather than
   throwing, so the check that follows reads the page as it is and says
   what it found: a wait never passes or fails a check by itself.

   Usage: import { settled } from "./lib/settled.mjs";
          await settled(page);                        // the defaults
          await settled(page, { boxes: "#tour-card, .tour-target" }); */

const BOXES = "#site-header, main, #tt-text, #tt-results, dialog[open], [role=dialog]:not([hidden])";

export async function settled(page, { boxes = BOXES, still = 250, timeout = 10000 } = {}) {
  try {
    await page.waitForFunction(({ boxes, still }) => {
      const w = window;
      const finite = (document.getAnimations ? document.getAnimations() : []).filter((a) => {
        if (a.playState !== "running") return false;
        try { return a.effect && Number.isFinite(a.effect.getComputedTiming().endTime); } catch { return false; }
      });
      const d = document.documentElement;
      const sig = [d.scrollWidth, d.scrollHeight, window.scrollY, ...[...document.querySelectorAll(boxes)].map((e) => {
        const r = e.getBoundingClientRect();
        return `${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.width)},${Math.round(r.height)}`;
      })].join("|");
      const now = performance.now();
      if (finite.length || sig !== w.__settledSig) { w.__settledSig = sig; w.__settledAt = now; return false; }
      return now - w.__settledAt >= still;
    }, { boxes, still }, { polling: "raf", timeout });
    return true;
  } catch {
    return false;
  } finally {
    await page.evaluate(() => { delete window.__settledSig; delete window.__settledAt; }).catch(() => {});
  }
}

/* The typing test's engine is up. The early script draws the letters
   (.tt-char) before the engine exists, so a gate that waited for the
   letters and then typed sent its first keys to no engine on a busy
   machine: no run started, and nothing was spoken (the first runs of
   23 November 2026). Wait for the engine to hold its text. Returns
   false, without throwing, if it never does. */
export async function engineReady(page, timeout = 20000) {
  return page.waitForFunction(() => !!window.__tt && typeof window.__tt.target === "string" && window.__tt.target.length > 0, null, { timeout })
    .then(() => true, () => false);
}
