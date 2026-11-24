# Open decisions, with recommendations (24 November 2026)

Kept out of the build. Answer by ID; an unchanged recommendation stands as the default.

Gathered from TODO.md, every file in plans/, the unfinished work in notes/wip/, notes/handoff-2026-11-24.md, and this session's discussions.

- Each item gives the question and my recommendation (**Rec**).
- IDs (A1, B3 …) let you answer briefly, for example "A1 yes, A2 no."
- Where a file still lists something as open but it looks settled, it says "confirm settled."
- Part Z suggests which to answer first.

---

## A. Current work: More modes, releases 182 to 185 (blocks shipping)

- **A1.** Practice menu calm ceilings. Already allowed by plan decision 18; they will be written from a measured run. **Rec:** nothing to decide; listed for completeness.
- **A2.** /modes/ calm ceilings. Board A puts nearly every row in the first screen, which will exceed today's ceilings (19 controls, 332 words without accounts). **Rec:** allow one measured raise for /modes/. The whole point of the page is to show the modes.
- **A3.** First ceilings for the new pages (/endless/, /leaderboards/endless/, modes-quiz, practice-pi, practice-capitals), and the raise for /leaderboards/ from the Endless group. **Rec:** yes, written by measured runs.
- **A4.** Endless boards row in Compete's menu. **Rec:** no row. Reach it from the Leaderboards page, which keeps Compete's cap.
- **A5.** The ICAO list spells X-ray with a typed hyphen. **Rec:** keep "X-ray". It is the official spelling, and the hyphen is a plain key.
- **A6.** Quiz countries: the 193 UN members only, or also Vatican City, Palestine, Taiwan, and Kosovo. **Rec:** the 193 UN members plus the two UN observer states (Vatican City and Palestine), each with a one-line note, as Israel's has. Leave Taiwan and Kosovo out. That follows one public standard and avoids drawing lines yourself.
- **A7.** Capitals: the seat of government (The Hague, La Paz) or the constitutional capital (Amsterdam, Sucre). **Rec:** accept both where they differ, and show the other one after the answer.
- **A8.** Spelling bee sound-alikes. **Rec:** read a short sentence after the word, so "their" and "there" are clear.
- **A9.** Elements: all 118, or the first 36 to start. **Rec:** offer both, with the first 36 as the default.
- **A10.** Ship order. **Rec:** finish 183, build 184, check all four in a browser, and ship 182 to 185 together, as the handoff says.

## B. Supply Depot redesign (24 decisions, all open; art/depot/depot-redesign-board.md)

Each decision is a single proposal. **Rec:** approve 1 to 16 as drawn. They make the Depot one page around your character, with trying on in place of a separate Buy dialog.

- **B1.** Large character at the top, with the coin balance and one line.
- **B2.** Missions and The Cache rows under it.
- **B3.** Two columns on a computer.
- **B4.** Fixed section order and renamed headings (Hats, Neck, Back, Flags, Looks).
- **B5.** Sections as shelves, rows that scroll sideways.
- **B6.** Whole card is a try-on button; no Buy on cards; unowned items first.
- **B7.** Sections close themselves when everything is owned or nothing is on sale.
- **B8.** See all turns a shelf into a grid, with "Not on sale today" listed under it.
- **B9.** Flags open with "Find a flag".
- **B10.** Unstocked slots shown as "Coming later".
- **B11 to B15.** Trying on: a dashed ring marks the preview; the price, what it replaces, and your balance after; Buy and Not now; leaving restores everything; Buy buys at once; when you are short of coins, Buy points to Missions.
- **B16.** Items you own open "In your Cache", with Take off and Sell back.

Selling back (B17 to B24) is a real change to the coin economy. **Rec:** approve, with two cautions.

- **B17.** Refund half of what you paid, rounded down. **Rec:** yes.
- **B18.** Never sold back: the owner's beret, earned items, items still in their cooldown, items listed or offered. **Rec:** yes.
- **B19 and B20.** The confirmation, and the result line; no undo. **Rec:** yes.
- **B21 and B22.** How a sale is recorded: in the browser, or by the account service once the Trading Post has started. **Rec:** yes.
- **B23.** Rules so that selling and buying again can never make coins (each purchase its own record, and so on). **Rec:** yes. This is required. Build B23 and its gate before the Sell button appears.
- **B24.** One new line in the Depot help sheet. **Rec:** yes.

## C. The 72 new items (art/depot/items-board-2.json)

- **C1.** Approve the board as a whole: 42 Standard, 23 Rare, 5 Unique, and 2 Revolutionary items. **Rec:** yes, after C2 to C5.
- **C2.** Berets. Today's guard refuses anything named "beret", and three new berets are drawn to look clearly unlike yours. **Rec:** narrow the guard to your beret's own id, so the olive, navy, and sand berets can be sold and traded. The rule "nobody else can choose or send the owner's beret" still holds.
- **C3.** The machete sheath (Back slot). **Rec:** replace it with a canteen or a map case. Schools and children use the site, and a blade is the one item a teacher might object to.
- **C4.** Revolutionary feats: Signal flare frame for a 100-day streak; Aurora effect for reaching Legend rank. **Rec:** yes, both. Keep feats distinct from those in quarters (100 wpm, Year of practice).
- **C5.** Rare and Unique gear is not sold today (Standard only). **Rec:** decide this together with D1 (below).
- **C6.** Quill and earring fit gorilla heads only. **Rec:** draw them for all ten heads, or mark them gorilla-only in the Depot.
- **C7.** Not a decision: reconcile `check-depot-fit.mjs` when the items are built.

## D. Quarters (boards 1 and 2)

- **D1.** Decision 61: should the Depot sell Rare and Unique quarters things? **Rec:** yes, and for gear too (C5). Rotate Rare and Unique stock weekly, so there is always something to aim for. Revolutionary things stay earned only.
- **D2.** Confirm that board 2's other decisions (49 to 60, 62 to 79) are approved. Your "good to go" came before board 2 was drawn. They cover kinds, styles, furnishings, places, views, seasonal sets, motion, celebrations, and the release order. **Rec:** approve as drawn, including the Celebrations switch that replaces "Fireworks on a new best".

## E. Art direction (notes/wip/vector-best)

- **E1.** Eyes in the dark theme. Option a: white eyes in both themes, which bends the ink-and-paper rule. Option b: an eye built for dark under the rule. **Rec:** option b.
- **E2.** The far eye (a sliver past the brow, at 128 px and up). **Rec:** keep the mark one-eyed. Offer the far eye as a choice for large pictures only.
- **E3.** New body slots, Torso and Keyboard (keycaps, plates, artisan keys). **Rec:** yes, after the 72 items. The keyboard as a collectible suits a typing site.
- **E4.** Logo rules: clear space, minimum sizes, a chip over photographs, seasonal logos only on their dates. **Rec:** yes.
- **E5.** Order of the remaining steps: the 16 px mark, garments and stance, quarters and camp mocks, tones on the site, then your last pass. **Rec:** this order.
- **E6.** A master logo good enough to print, and confirmation of where the original art came from (its source had a watermark). **Rec:** do this before any trademark or goods step. It is the riskiest open item legally.

## F. Accounts, people, and counts (TODO.md)

- **F1.** People who hid their public page before 23 November left no record, so their page comes back. **Rec:** run the one-line migration to keep every account made before 23 November without a public page private. Respecting what people chose at sign-up matters more than reach.
- **F2.** Add the orangutan's hair color line (#B0521F) to CLAUDE.md. **Rec:** yes.
- **F3.** With thousands of accounts as your friends, pages that read the whole friends list may slow down. **Rec:** yes, page them (about 100 at a time) before they are slow.
- **F4.** Weekly hour top ten: show it at any size from the next hour on. **Rec:** yes, with a line saying codenames now show at any size.
- **F5.** Floors for teams (3 typists) and the group league (5 members). **Rec:** remove both, in keeping with "real counts". Members chose to join.
- **F6.** The 2, 5, and 10-minute boards' texts end for typists over about 262 wpm. **Rec:** yes, longer texts under new board ids.
- **F7.** Popular passages say "N times", not "N people". **Rec:** keep "times". It is what is counted, and true.
- **F8.** Let the calm gate leave fixed bars out of the crowding test. **Rec:** yes.
- **F9.** Early adopter badge cutoff (now January 1, 2027). **Rec:** keep it.
- **F10.** People online: hide below 5. **Rec:** keep 5.
- **F11.** Should a shared link for the letters mode carry the mode? **Rec:** yes.
- **F12.** Your-texts sample: stop storing it on a first visit and show it without saving. **Rec:** yes; it is the one break in "a visit stores nothing".
- **F13.** Profile preview images. **Rec:** draw them in the browser where possible; per-profile server cards only if you move to the paid plan.
- **F14.** Kipling's "If—" keeps its dash. **Rec:** keep.
- **F15.** The terms' phrase "a gift to the site's maintainer" becomes "a gift to me". **Rec:** leave the legal wording as it is unless a lawyer says otherwise.
- **F16.** Check post 12's title before the accounts seed moves it to Live. **Rec:** yes, an owner step.
- **F17.** Look at two merged changes: the boss page's new address, and the vote page's breadcrumb. **Rec:** confirm both are acceptable.
- **F18.** Menu rows for Teams, Group league, Brackets and relays, and the Boss (Tier 10). **Rec:** confirm settled by release 76.
- **F19.** Votes: each needs you to write it. **Rec:** a new vote every two weeks. I can draft candidates for you to pick.
- **F20.** Authors' dates for On this day: 35 entries waiting for your review. **Rec:** review them. A short, pleasant task.

## G. Teaching, lessons, and challenges (plans/)

- **G1.** Lessons grading. **Rec:** one to three stars (pass, target, beat it).
- **G2.** Lesson targets. **Rec:** as the plan proposes: Foundation 95% at 10 to 25 wpm; punctuation and numbers 95% at 20 to 30; fluency 96% at 30 to 40.
- **G3.** Layouts first. **Rec:** QWERTY, Dvorak, Colemak, Colemak-DH, Workman, AZERTY, and QWERTZ.
- **G4.** Numbering. **Rec:** "Unit 3, lesson 4".
- **G5.** The 475 fixed passages. **Rec:** keep about 100 of the best in specialized tracks; archive the rest.
- **G6.** Languages after English. **Rec:** the most-practiced languages by analytics, two at a time.
- **G7 to G18.** Challenges and drills decisions 1 to 12. Partly built already. **Rec:** confirm the plan's recommendations as built:
  - assists off in challenges;
  - tiers named by goal;
  - daily and weekly challenges the same for everyone;
  - a drill is done at 95% over 20 keys;
  - positional drills follow the person's layout and are hidden on phones;
  - Zen out of challenges;
  - family ladders;
  - no XP for clearing;
  - keep the suggestions form;
  - about 540 challenges and 2,300 drills;
  - languages with 5,000-word lists first.
- **G19.** Endurance boards. **Rec:** 10 and 30 minutes only.
- **G20.** Streak badges. **Rec:** based on the longest streak ever, so a missed day never costs a badge.
- **G21.** Easter eggs. **Rec:** keep.
- **G22.** Achievement catalog size. **Rec:** 150 to 180, every one earnable.
- **G23.** Rarity ("earned by 4 percent"). **Rec:** yes now, counted from aggregate data. It fits "real counts" and reveals nothing personal.
- **G24.** Choosing Assisted turns on Forgive errors the first time. **Rec:** no. Keep the two choices separate and plain.

## H. Content and library (plans/content-modes.md and others)

- **H1.** Religious and sacred texts. **Rec:** decide all or none for fairness. My lean is none for now, consistent with leaving out hymns. Revisit with a "sacred texts" shelf that treats every tradition the same way.
- **H2.** LibriVox audio. **Rec:** host the chapters you use on R2, rather than streaming from the Internet Archive. That avoids a third-party host and works offline.
- **H3.** Import from a web address. **Rec:** not now. It fetches pages on people's behalf, can be abused, and works only with accounts. Pasting covers most needs.
- **H4.** Children's path. **Rec:** ages 7 to 11, with its own entry from Learn, simpler words, and larger keys. Schools would value it.
- **H5.** The features page. **Rec:** confirm retired; there is no template for it now.
- **H6.** Quote copyright audit: 204 quotes to remove, 40 to check, plus misattributions. **Rec:** approve the removals. The note ranks this first, and it is a legal risk.
- **H7.** Webster's words for the word filter (slurs and sexual terms in the 20k and 50k lists). **Rec:** add all of them. They have no place in typing practice for schools.
- **H8.** The 22 November ideas list. **Rec:**
  - Build first: Pagefind full text, the book-style index, the flags, NATO, and periodic-table modes (they ride on 182 to 185), and Quick links in search.
  - Later: Map mode, Piano mode, the survivors game, Sketch look (rough.js), and the fireworks game, cursor, and every-key effect (fireworks on every key conflicts with the quiet standard; offer it only as an opt-in effect).
  - Not: mermaid Diagram mode (niche).
  - Free type: check how it differs from Zen first.
- **H9.** More and better-looking badges (13 November). **Rec:** fold into the vector art pass.

## I. Design, accessibility, and icons

- **I1.** Text floor. **Rec:** the quiet standard's 12 px minimum stands; reading text at 16 px.
- **I2.** High contrast. **Rec:** yes. Follow the system's request for more contrast when the person has not chosen a theme.
- **I3.** An outside accessibility audit by disabled testers. **Rec:** yes, after the screen reader hand tests. It is the strongest proof of "best in class".
- **I4.** Games that cannot be made accessible. **Rec:** keep them and label them honestly.
- **I5.** Self-host fonts instead of fonts.bunny.net. **Rec:** yes. Faster and more private, and it lets the `look` gate run anywhere.
- **I6.** Icon stroke. **Rec:** compare 1.75 with 2 on a board first; I lean to 1.75 for the quiet look.
- **I7.** Share-sheet logos. **Rec:** plain text labels.
- **I8.** Arrows in link labels. **Rec:** only on links that leave the site.
- **I9.** Style guide location (notes/style-guide/, never published). **Rec:** yes.
- **I10.** Settings on a phone: with accounts on, its group list measures 1.1 screens because of the tour row. **Rec:** move Take the tour into Help, so the list fits one screen.
- **I11.** Mark pages `"final"` in the calm gate, and make a list for you to try on a real phone. **Rec:** yes, once 182 to 185 ship.
- **I12.** Confirm settled: the mark (gorilla), the 55 borrowed themes, navigation from 1024 px, and Apple-sitewide's three choices.

## J. Compete, games, Trading Post, flags, and camps (plans/boards.md)

- **J1.** Weekly hour card on Compete instead of the hour's page. **Rec:** yes.
- **J2.** This season's book stays under Library. **Rec:** yes.
- **J3.** Compete's row order. **Rec:** keep it unless something feels wrong in use.
- **J4.** The Desk row: a copy, or a menu row shown only to you. **Rec:** a row only you see.
- **J5.** Friends filter on the Time and Skill boards. **Rec:** yes.
- **J6.** Shared boss picture. **Rec:** draw each boss in the vector style, later.
- **J7.** Reports on game entries. **Rec:** widen the existing flags table; no new route.
- **J8.** Typing Golf's long course. **Rec:** give the Worker the frozen list of 90 quotes.
- **J9.** Seeded words for action games. **Rec:** no; it would change what people with other lists type.
- **J10.** Hub's "best place this week" counts game boards. **Rec:** yes.
- **J11.** Calm raises for the hub and the games page. **Rec:** allow one measured raise each.
- **J12.** Trading Post listings visible when signed out. **Rec:** yes, read only. It helps people discover the Post.
- **J13.** Take it: instant, or confirmed by the trader. **Rec:** keep instant. Listing is the trader's consent.
- **J14.** Trading Post caps (5 listings, 10 offers, 1 to 10,000 coins, 24-hour cooldown, import floor January 1, 2025). **Rec:** keep.
- **J15.** Standard gear tradable. **Rec:** no. Trade Rare and above only; Standard can be bought by anyone.
- **J16.** Flag beside a codename on public pages and shared runs. **Rec:** yes; can be turned off.
- **J17.** Require a Trading Post ledger before a flag shows to others. **Rec:** no; trust the browser.
- **J18.** Flag in the picture id when gear goes public. **Rec:** yes.
- **J19.** Teams versus camps. **Rec:** one word. If teams are the competing side of a camp, fold them into camps and retire "team". If they are different things, keep both and define them in the glossary.
- **J20.** A member's own time beside their codename in a camp. **Rec:** yes; can be turned off.
- **J21.** Rename the `?grouprace=` and `?group=` queries to `?camprace=` and `?camp=`, still reading the old ones. **Rec:** yes.
- **J22.** Radio live stream and station idents. **Rec:** later. Idents in your own voice would be charming.
- **J23.** The mandrill. **Rec:** wait for a drawing that reads at a glance.
- **J24.** Territories. **Rec:** hold off, as you said; fold into the map in L.

## K. Rules and the business

- **K1.** The App Store app (handoff question 5). **Rec:** decide how it relates to the site's standing rules, and write that into CLAUDE.md before any app work starts.
- **K2.** Goods with the logo (TODO section 5a). **Rec:** not now. Register the name and logo as trademarks first (after E6), and change CLAUDE.md's rules before the site mentions any.
- **K3.** Future art license: keep CC0, or reserve the logo and characters from now on. **Rec:** reserve the logo and key characters if goods are likely. Code stays CC0.
- **K4.** The transcription idea needs a ruling on the free-text rule. **Rec:** allow it. It is literature from public-domain scans, accepted by three typists agreeing, and never shown from one person to another.
- **K5.** Workers paid plan. **Rec:** only when a free limit is reached or when cards drawn on request are wanted.

## L. Live play with Durable Objects (decided in principle; the order is open)

- **L1.** Build order. **Rec:**
  1. your account in step on every device;
  2. live duel;
  3. live group race and watching;
  4. live inbox and presence;
  5. races with no waiting and fair starts;
  6. the teacher's live view;
  7. one-step trades and purchases;
  8. camp grounds with people on them;
  9. shared moments;
  10. the map and landmarks.
- **L2.** Which far-end ideas to keep on the list (living jungle, saga, world races, race the streamer, school against school, type along, co-op puzzles, tug-of-war, race the record, live globe). **Rec:** keep all; the first to plan are race the streamer and typing that helps (K4).
- **L3.** Presence visible by default (who is typing now). **Rec:** on by default, can be turned off, and the privacy page says how, per your rule.

## M. Tools and improvements (discussed today)

- **M1.** Turnstile on email sign-in (also TODO section 4). **Rec:** yes, first.
- **M2.** Card fonts fault (Čapek, Rashōmon, Greek, Cyrillic, Vietnamese letters vanish). **Rec:** fix now, one small release.
- **M3.** Edge caching for public reads. **Rec:** yes.
- **M4.** Responsive images with eleventy-img. **Rec:** yes.
- **M5.** A smaller D3 build. **Rec:** yes; no visible change.
- **M6.** View Transitions. **Rec:** yes, soft and brief.
- **M7.** Popover policy. **Rec:** use it for everything new that floats; move the More menus when next touched; leave the header panels and Tippy.
- **M8.** Search. **Rec:** keep your search and add Pagefind for full text ("In the texts").
- **M9.** Keyboard Map API and Keyboard Lock. **Rec:** yes.
- **M10.** Hyphenopoly in the reader. **Rec:** yes.
- **M11.** axe-core gate. **Rec:** yes.
- **M12.** Workers Analytics Engine for published learning results. **Rec:** yes, once there is something to publish.
- **M13.** Queues and Workflows. **Rec:** later, if slow jobs appear.
- **M14.** Tone.js rhythm mode, Picture-in-Picture, and the Badging API. **Rec:** later; small and pleasant.
- **M15.** Hand tracking (MediaPipe). **Rec:** a trial board first; the boldest idea.
- **M16.** Lightning CSS browser targets and esbuild bundling. **Rec:** targets yes; bundling only if `typing-perf` shows a gain.
- **M17.** Base UI. **Rec:** no.

## N. Characters in motion (Rive)

- **N1.** Rive or anime.js 4 for character motion. **Rec:** try the Rive trial (blink plus the bandana that shows speed, on the results card) and compare it with the same thing in anime.js. Choose on item swapping, theme colors, size, and typing speed.
- **N2.** Allow this session to reach rive.app, and confirm whether the tool needs your Rive login. **Rec:** yes when you want the trial.
- **N3.** Rive's plan beyond the free one. **Rec:** only after the trial works and you want it on the site.

## O. Importing your texts and the dictation voice

- **O1.** Which file or output looked bad. **Rec:** send one example; I start there.
- **O2.** Keep structure (italics, verse, quotations, notes in popovers) so your texts read like library books. **Rec:** yes; the largest gain.
- **O3.** Clean automatically, listing every change with an undo. **Rec:** yes.
- **O4.** Text recognition for scans and photos (Tesseract.js). **Rec:** yes, after O2 and O3.
- **O5.** Kokoro voice on the device, and library audio generated once. **Rec:** yes.
- **O6.** How "on by default" applies to the voice download. **Rec:** download on first use of dictation, after a line giving its size; at once on computers with WebGPU.

## P. Being best in class

- **P1.** When to run the audit against the eight areas. **Rec:** right after 182 to 185 ship.
- **P2.** Priority among the eight. **Rec:** adaptive drills and published results, then the certificate, then schools; accessibility throughout.
- **P3.** A verified typing certificate. **Rec:** yes. It is the strongest way for people to find the site.

## Q. Steps only you can do (no decision needed, just doing)

Several may already be done, since the account service now deploys from main. Check them off.

1. Cloudflare:
   - purge the cache;
   - turn off managed robots.txt;
   - short links (KV `guerillatype-short-runs` bound as `SHORT_RUNS`, retry the deploy, add a WAF rate limit on POST `/s/`);
   - set preview branches to None;
   - delete the `WEB3FORMS_KEY` variable;
   - keep Browser Cache TTL on "Respect existing headers".
2. Secrets:
   - the VAPID keys for push (never set as of 21 November);
   - `OWNER_ACCOUNT`;
   - check that `TURNSTILE_SECRET`, `OWNER_ALERT_TO`, `RESEND_API_KEY`, `REPLY_TO`, `STATE_SECRET`, and the OAuth ids and secrets are set.
3. Seeds and checks:
   - the past-releases board seeds;
   - rerun the account gates against the live service (sync-e2e, public-profile, social, leaderboards).
4. GitHub:
   - delete 13 merged branches;
   - turn off Issues, Discussions, Wiki, and Projects;
   - limit outside pull requests.
5. On devices:
   - turn on Duels on your Field Post;
   - iPhone checks (the mode button strip, the Story card's QR code);
   - a push test;
   - try a Daily and Share on a phone and a computer;
   - look at the 15 and 16 November fixes;
   - read each Planner draft before posting.
6. Elsewhere:
   - run `npm run release-check` on your machine, and the offline gate on a non-Windows machine;
   - screen reader hand tests (NVDA, JAWS, VoiceOver, TalkBack);
   - a lawyer reads the "Are you 13 or older?" question;
   - confirm the logo's origin and rights (E6).

## Z. Suggested order of answering

1. **A2 to A10:** unblocks More modes, which is nearly done.
2. **H6, H7, and E6:** the legal and safety risks.
3. **M1 and M2:** a real weakness and a visible fault; small.
4. **C2 to C5, D1, and D2:** unblock the 72 items and quarters.
5. **B1 to B24:** the Depot redesign, which the items will live in.
6. **F1, F4, F5, and F12:** privacy and counts.
7. **K1 to K3:** the business rules, before any app or goods work.
8. **L1, O1, O2, and P1:** set the next big projects.
9. Everything else whenever convenient. Each recommendation stands as the default unless you change it.
