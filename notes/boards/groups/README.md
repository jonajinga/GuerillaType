# Boards: groups, camps, classes, and families

Drawings for the plans [groups](../../../plans/groups.md), [camps](../../../plans/camps.md), [classes](../../../plans/classes.md), and [families](../../../plans/families.md). Nothing here is served or built into the site.

- `node notes/boards/groups/faces.mjs` writes the faces, once.
- `node notes/boards/groups/build.mjs` writes each board as a page beside this file. Add `?theme=dark` to its address for the dark theme.
- `node notes/boards/groups/shoot.mjs <folder> [board]` takes pictures at 390 and 1440 px in both themes, and names what it measures wrong: sideways scroll, words cut or wrapped in a control, small text, small targets, and weak contrast.
- `pictures/` holds the boards as they stand in the light theme: `-p` is a phone, `-c` a computer. `shoot.mjs` draws the dark ones.

The icons in `icons-family.json` are the site's own family, copied from its working branch on December 22, 2026. The bar at the foot of the phone boards is the one of that day, and not the bar of keycaps that follows it.
