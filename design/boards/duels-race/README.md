# The duels and race board (December 19, 2026)

A design board, not part of the site. The owner said on December 19, 2026: "I don't like the layout of duels and the replay page for races." This folder holds the drawings of a quieter race result, replay and Duels page, the screenshots before and after, and the calm numbers. `index.html` is the owner's progress page, published privately.

- `fragments/`: each drawing's main content, in the site's own classes (the grouped list, the sheet, the buttons, the leaderboards' medal places).
- `board.css`: only what is new. In the build releases it moves to `pages/practice.css` and the Duels page's rules.
- `make.mjs`: sets each fragment inside the built Duels page (so the header, tab bar and stylesheets are the site's), photographs it at 390 by 844 and 1440 by 900 in both themes, and measures it with the calm gate's `measureInPage`. Usage is at its top.
- `shots/`: `before-*` from the accounts build against a local account service, driven by `scripts/check-live.mjs` with its LIVE_SHOTS hook, widened for this board by `check-live-shots.patch` (both themes, 1440 px, the Duels page and the replay from its link, and the calm measure at each shot; not applied to the gate); `after-*` from `make.mjs`.
- `calm-before.jsonl` and `calm-after.json`: the numbers on the progress page.

The open questions and the plan of releases are on the progress page. Nothing here is built into the site until the owner answers.
