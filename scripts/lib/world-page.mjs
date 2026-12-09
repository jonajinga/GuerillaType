/* The controls of a page that is the whole window (layouts/world.njk;
   plans/world-town.md, section 5), for the gates that press them. Leave,
   the coins, the step's name and Step outside are on the stage; the rest
   of the page's controls (List view, Hide spots, the turns, Arrange, the
   Cache, Look around, the room, Kind and Style, How quarters work) are
   rows of the More menu, which has to be opened first. */

/* More open, whatever it was */
export async function openMore(p) {
  if (!(await p.locator("#quarters-more-menu").isVisible())) await p.locator("#quarters-more").click();
  await p.locator("#quarters-more-menu").waitFor({ state: "visible", timeout: 5000 });
}
/* press a row of More (it closes itself as the row is pressed) */
export async function more(p, sel) {
  await openMore(p);
  await p.locator(`#quarters-more-menu ${sel}`).first().click();
}
/* the small menu beside More (Look around, the rooms) */
export async function pickRoom(p, id) {
  await more(p, "[data-quarters-room-open]");
  await p.locator(`#quarters-pick [data-room-id="${id}"]`).click();
}
