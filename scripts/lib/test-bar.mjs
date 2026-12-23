/* What a gate presses first to reach a control of the test page that
   sits one level down since the quiet redesign (plans/quiet.md, S5 and
   S8; 13 November 2026).

   openOptions(page)   Punctuation (#tt-punct), Numbers (#tt-nums), the
                       word list (#tt-wordlist), Rules (#tt-rules) and
                       Modifiers (#tt-mods) are in the Options panel of
                       the test bar. On a computer this opens the panel;
                       on a phone it opens the test's sheet, where the
                       panel is always shown. It does nothing when they
                       can already be pressed.
   openShareAlso(page) Share this test (#tt-share-test) and Suggest to a
                       friend are at the end of More ways to share, in the
                       sheet the results card's Share opens. This opens it.
   pressShare(page)    Share (#tt-share) is one of the card's two main
                       buttons since the board's card (plans/apple-
                       sitewide.md, phase 3). This presses it once the
                       card is armed; { tap: true } taps it.
   openDetails(page)   Opens the card's Details section by pressing its
                       heading, unless it is open
                       already.
   openChart(page)     Opens Details and its Chart section, and waits for the
                       chart, which is drawn when its section opens and not
                       before (stats/run-detail.js). */

export async function openOptions(page) {
  const state = await page.evaluate(() => {
    const panel = document.getElementById("tt-options-panel");
    const sheet = document.getElementById("tt-mode-sheet");
    const btn = document.getElementById("tt-options");
    if (!panel) return "none";
    if ((sheet && sheet.open) || !panel.hidden) return "open";
    return btn && btn.offsetParent ? "bar" : "phone";
  });
  if (state === "bar") await page.click("#tt-options");
  else if (state === "phone") {
    await page.click("#tt-mode-summary");
    await page.waitForFunction(() => document.getElementById("tt-mode-sheet").open, null, { timeout: 5000 }).catch(() => {});
  }
}

export async function pressShare(page, { tap = false } = {}) {
  await page.waitForSelector("#tt-results:not([hidden]):not([data-guard]) #tt-share", { timeout: 15000 }).catch(() => {});
  if (tap) await page.tap("#tt-share");
  else await page.click("#tt-share");
}

export async function openShareAlso(page) {
  if (!(await page.evaluate(() => { const d = document.getElementById("share-sheet"); return !!d && d.open; }))) await pressShare(page);
  await page.waitForSelector("#share-sheet[open]", { timeout: 15000 });
  await page.evaluate(() => { const b = document.querySelector("#share-sheet [data-share-more]"); if (b.getAttribute("aria-expanded") !== "true") b.click(); });
}

export async function openDetails(page) {
  const open = await page.evaluate(() => { const d = document.getElementById("tt-results-details"); return !!d && d.open; });
  if (!open) {
    await page.waitForSelector("#tt-results:not([hidden]):not([data-guard]) #tt-results-details > summary", { timeout: 15000 }).catch(() => {});
    await page.click("#tt-results-details > summary");
    await page.waitForFunction(() => document.getElementById("tt-results-details").open, null, { timeout: 5000 }).catch(() => {});
  }
  /* Details is six sections (December 7, 2026); a window under
     720 px starts them closed, so the helper opens each, as a person
     reading the card would. */
  await page.evaluate(() => { for (const s of document.querySelectorAll("#tt-results-details .results__section")) if (!s.open) s.open = true; });
}
export async function openChart(page) {
  await page.evaluate(() => { for (const id of ["tt-results-details", "results-sec-chart"]) { const d = document.getElementById(id); if (d) d.open = true; } });
  await page.waitForSelector("#results-speed .run-detail__chart svg path", { state: "attached", timeout: 15000 }).catch(() => {});
}
