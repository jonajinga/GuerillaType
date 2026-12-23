# Boards: picture stories and courses

Drawings for the plan [stories and courses](../../../plans/stories-and-courses.md). Nothing here is served or built into the site.

- `node notes/boards/stories/faces.mjs` writes the faces and the mark, once.
- `node notes/boards/stories/build.mjs` writes each board as a page beside this file. Add `?theme=dark` to its address for the dark theme.
- `node notes/boards/stories/shoot.mjs <folder> [board]` takes pictures at 390 and 1440 px in both themes, and names what it measures wrong: sideways scroll, words cut or wrapped in a control, small text, small targets, and weak contrast. It needs Playwright where Node can find it.

The pictures are drawn in code:

- `art-crow.mjs`: *The Crow and the Pitcher*, by the number of pebbles and the crow's pose.
- `art-covers.mjs`: *A Sad Salad*, "Ozymandias", *The Owl and the Pussy-Cat*, and *The Keeper's Night*, each in steps.
- `art-cell.mjs`: an animal cell that gains a part at a time, with labels, and with blanks for a check.
- `art-ship.mjs`: the ship of the families plan's boards, copied from `notes/boards/groups/` on `task/class-lesson`.

`kit.css`, `kit.mjs`, `build.mjs`, `shoot.mjs`, and `faces.mjs` come from the same place. `icons-family.json` holds only the icons these boards use, copied from the site's family on December 22, 2026. The bar at the foot of the phone boards is the one of December 23, 2026: five keycaps on a plate, with icons alone.

`unit-the-cell.md` is the sample unit of the plan, with its sources and what its writer could and could not open.

The crow here is the first sketch. The drawing the site uses is `art/stories/crow.mjs`.
