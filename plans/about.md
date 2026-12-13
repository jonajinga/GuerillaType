# The About page, and the home page's link to it

The owner asked on December 13, 2026 for a small link on the home page, "What is GuerillaType?", leading to a more standard home page for people who are curious; the link shows to everyone, and a design board came first. The board is the owner's private page, https://claude.ai/artifact/Bfz5k3tSwrRbfYXEyiEqfb . This note records its questions and the owner's answers, relayed by the coordinating session that day: build it with every recommendation, and keep the pictures on phones.

## What was decided

1. **The home page's ceilings rise by the link alone:** three interface words and one control in the first screen, at 390 and 1440, in both builds. Nothing else on the home page changes; it stays one screen, and it stays the test.
2. **/about/ is a page again.** It reverses the part of the decision of November 8 that folded the about page into the guide; the guide's "Who it is for" stays, and the old redirect goes.
3. **Stats and Coach are pictured with a made-up year of runs,** since both are empty for a new visitor, at a learner's speed (the picture tool's `seed`, half the speed of the profile the speed gate uses).
4. **The Duels row needs a picture made with the account service answered for.** Not built yet: the row stands with its words alone until the picture tool can answer for the service.
5. **The site's standing link-preview card,** not a card of its own.
6. **The typing test is the first row.**
7. **The page's length on a phone is accepted,** with the pictures kept there, each cut to the top of its page.
8. **One row, About, in the footer's The site group,** and so an entry in search. Not in the header, the bar or your picture's menu.
9. **The gift line shows under the promises** once giving is switched on (plans/support.md), with the heart beside the words.
10. **The comparison** is plans/compare.md.

## How it is built

- `src/about.njk` and `pages/about.css` (a stylesheet bundle of its own, `about`, shared with the comparison pages). The prose is the page's content for the calm gate; headings, links and the button are interface.
- The pictures are the guide's (`scripts/lib/guide/shots.mjs`), through the shortcode `siteShot`: the phone's picture under 768 px and the computer's from there, in the theme in use. `npm run guide-shots` makes them and `npm run guide-media` holds them.
- Every count on the page is worked out from the data.
- The link is `.tt-about` in the typing shell, on the home page only: a 44 px target under the key hints on a computer, under Take the tour on a phone, and out of sight while a test runs.
