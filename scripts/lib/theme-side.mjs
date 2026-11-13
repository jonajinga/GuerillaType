/* The header's light and dark choice, from release 21 in the theme
   panel (src/assets/js/header-panels.js): open the panel, choose the
   other side (or `side`), close it with Esc. Resolves once the choice
   has been made; the theme's own file may still be loading. */
export async function switchSide(page, side = null) {
  await page.click("#header-theme");
  await page.waitForSelector('#header-theme-panel input[name="hp-show"]', { state: "visible", timeout: 5000 });
  const want = side || await page.evaluate(() => (getComputedStyle(document.documentElement).colorScheme === "dark" ? "light" : "dark"));
  await page.check(`#header-theme-panel input[name="hp-show"][value="${want}"]`);
  await page.waitForTimeout(80);
  await page.keyboard.press("Escape");
}
