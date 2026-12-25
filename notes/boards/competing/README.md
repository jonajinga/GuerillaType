# The competing boards: how they were made

The boards for plans/competing.md are a private page. Its screens are the site's own pages, captured from a build and changed by hand, so that a board looks like the site and not like a sketch.

1. Build with accounts (`GT_ACCOUNTS=1 OG_SKIP=1 npm run build`) and point the built pages at the local test service (the `gt-api` meta, `http://localhost:8791`).
2. `walk.mjs` walks the roads as a made-up person (scripts/lib/made-up-people.mjs) on a phone 390 wide and counts words, links, and times. Section 1 of the plan is its output.
3. `capture.mjs` saves the rendered pages (Compete, Ranked runs, a board, Rating, the leagues, a run ready, a run's card) as plain HTML with their scripts removed.
4. `lib.py` takes a captured page's frame (head, header, the phone's bar) and puts a new main part in it, with the styles and fonts copied from `_site/assets/`. `runs.py` makes a run that can be typed. `screens.py` makes every screen: the two front pages, the competition as made, the page behind its link, the standings, the end, and the results.

The paths at the top of each file name a scratch folder; change them to run again. Every person on the boards is made up. The outer page, which sets the screens in two phones and holds the account of the field with names, is kept on the private page only.
