/* Press OK in the site's confirmation dialog (src/assets/js/util/modal.js).
   Since release 5 a dialog that deletes something for good asks for a
   word first, and OK does nothing until the box holds it. This types the
   word the box asks for (its data-word), when there is a box, and then
   presses OK, as a person would. check-typed-confirm tests the box
   itself; every other gate only needs to get past it. */
export async function confirmOk(page, selector = "dialog[open] [data-ok]") {
  const btn = page.locator(selector).first();
  await btn.waitFor({ state: "visible", timeout: 15000 });
  await btn.evaluate((b) => {
    const d = b.closest("dialog");
    const box = d && d.querySelector("[data-typed]:not([hidden]) [data-typed-input]");
    if (box) {
      box.value = box.dataset.word || "";
      box.dispatchEvent(new Event("input", { bubbles: true }));
    }
  });
  await btn.click();
}
