/* The header's light and dark choice: Theme in the Settings window of
   your picture's menu (release 200; partials/nav/picture-menu.njk), whose
   Light and Dark switch sides as the old Dark theme switch did. Open the
   menu and the window, press the side wanted (the other side when
   `side` is not given), close both with Esc. Resolves once the press
   has been made; the theme's own file may still be loading. */
export async function switchSide(page, side = null) {
  const now = await page.evaluate(() => (getComputedStyle(document.documentElement).colorScheme === "dark" ? "dark" : "light"));
  const want = side || (now === "dark" ? "light" : "dark");
  if (want === now) return;
  await page.click("#section-button-you");
  await page.waitForSelector("#picture-menu[open] #pm-settings-open", { state: "visible", timeout: 5000 });
  await page.click("#pm-settings-open");
  await page.waitForSelector(`#pm-settings[open] [data-pm-theme="${want}"]`, { state: "visible", timeout: 5000 });
  await page.click(`#pm-settings [data-pm-theme="${want}"]`);
  await page.waitForTimeout(80);
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
}
