/* The header's light and dark choice: the Dark theme switch in You's
   panel (src/_includes/partials/nav/header.njk; plans/quiet.md, N6).
   Open the panel, press the switch when the other side (or `side`) is
   wanted, close the panel with Esc. Resolves once the press has been
   made; the theme's own file may still be loading. */
export async function switchSide(page, side = null) {
  const now = await page.evaluate(() => (getComputedStyle(document.documentElement).colorScheme === "dark" ? "dark" : "light"));
  const want = side || (now === "dark" ? "light" : "dark");
  if (want === now) return;
  await page.click("#section-button-you");
  await page.waitForSelector("#section-panel-you #header-theme", { state: "visible", timeout: 5000 });
  await page.click("#header-theme");
  await page.waitForTimeout(80);
  await page.keyboard.press("Escape");
}
