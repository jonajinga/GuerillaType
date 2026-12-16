# The comparison with other typing sites

The owner asked on December 13, 2026, while the About page was on its design board, for "a 'comparison' table with other major typing sites so they can see where we stand compared to them", with "the small table on this new about page and the exhaustive comparison page on another", and a page for each site. Asked about the standing rules it runs against, the owner answered: "We can certainly relax those rules and I can give you permissions to access those sites, permission given now." Monkeytype, TypeGG, Typersguild and TypeLit were named as sites that must be in it.

Nothing here is on main. It is drawn on `task/about-board` with the About page, for the owner to see on the board first.

## The rule, as relaxed

- The names of other typing sites may be written in the comparison's own files and nowhere else: `src/compare.njk`, `src/compare-site.njk`, `src/_data/compare.js`, `src/_data/compareSites/`, the About page (for its small table), this plan and CLAUDE.md. `npm run public-clean` lets the names through in those files alone (`compare` in `scripts/lib/public-clean-terms.json`) and fails them everywhere else, as before.
- The comparison's pages are in the sitemap, like every page meant to be found (the owner, December 16, 2026: "I want the comparison pages on the sitemap"). So the built lists of every address, `_site/sitemap.xml` and `_site/indexnow/pages.json`, carry each site's slug inside its `/compare/<slug>/` address. public-clean lets a name through there only as part of such an address, and names the two files in its own code (`COMPARE_LISTS`), so the allowance reaches no other file.
- A paid plan may be named, with what it adds, because a comparison is not honest without it. No price is written: a price changes without notice, and the site still does not talk about money.
- Every other rule holds. Above all: every sentence is true, a count is worked out from the data or left out, the voice is plain, and nothing is copied from another site.

## How it is kept true

- **This site's column** is `src/_data/compare.js`: counts from the data, and each line true in the build it is in.
- **Another site's column** is one file, `src/_data/compareSites/<slug>.json`. A cell holds a mark (yes, no, partly, unknown), a short line, and the address it was seen at. It holds only what was seen on that site itself, by a visitor without an account, on the day in `checked`. "No" means the place it would be was looked at and it was not there. A cell that could not be checked is "unknown", shown as "Not checked", and is never guessed.
- The page says the day it was checked, says that sites change, and asks for corrections through the contact form.
- No answer is colored good or bad, and each site's own page opens with what that site does well.

## The first check (December 13, 2026)

Eleven sites were visited, each by its own researcher with one written brief (31 rows, a source and quoted evidence for every answer). The findings were then cut to short cells by a second pass that could add nothing, and read by the session before they were drawn.

- Ten sites are in the table. Of their 300 cells, a little under two thirds were checked; the rest say "Not checked", mostly because the answer sits behind a sign-in, which no researcher did, or on a host the session could not reach.
- **Nitro Type is left out.** It refused every automated request, and the block was not worked around.
- **TypingClub is thin.** Only its front page could be read; its lessons, plans and privacy pages are on a second host that also turns automated visitors away.
- A row for other parties' scripts was researched and then dropped: with ad and consent hosts blocked in the session, the lists were incomplete, and an incomplete list of that kind is unfair to publish.

## Open

1. Who checks again, and how often. A cell is true on its day only. Recommended: every three months, and whenever someone writes in.
2. The cells behind a sign-in (history, stats for each key, export). Recommended: the owner checks them by hand with accounts of the owner's own, or they stay "Not checked".
3. Nitro Type and TypingClub. Recommended: the owner fills them by hand, or they stay out.
4. Where the pages are listed (the footer, search, the sitemap) and the gates that follow from a new kind of page.
