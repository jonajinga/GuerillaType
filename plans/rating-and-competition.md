# The rating and competition, rebuilt

The owner's decisions of December 19 and 20, 2026, in conversation with the coordinating session: the rating rebuilt (A), long facts (B), songs and other works from 1931 (C), one meaning for each standing system (D), matchmaking by rating (E), and seasons as they are (F). This plan puts them in phases, each a release-sized piece, in the order recommended. Nothing here is built. The design board, a private page, shows each screen at phone and computer widths, with each decision beside what it affects (the twelve below were decided on December 20, 2026): https://claude.ai/artifact/XLKcthoDx7YwysHhgjUUsC

The owner's twelve further items of December 20 (races, replays, boards, and stats) are planned in plans/race-and-replay-polish.md; two of them, a rated run's line on the results card and difficulty on profile best runs, wait for P1 below.

Measured on main at 146d6c19 (release 571), December 20, 2026. Every count below comes from the data or the code named beside it.

## What is there today

- **The rating** (release 37; `src/assets/js/engine/rating.js`, `workers/api/src/lb/rating.ts`, migration 0017). Rated runs are quotes and passages only: the three quote boards, a quote's own board, the Weekly challenge and the text of the year. A run's points are its net speed. A season's rating is the average of the best run on each of ten best texts, a missing text counting as nothing. Tiers by fixed points: Bronze 0, Silver 70, Gold 90, Platinum 110, Diamond 130. Show my rating starts on. There is no `check-rating` gate; `workers/api/test/rating.test.ts` holds the Worker's half.
- **The rated quotes** (`engine/ranked-quotes.js`, frozen): 1,671 of the 8,026 quotes (395 short, 907 medium, 369 long), only those typed with plain ASCII keys. 3,325 more quotes under 400 characters are left out today only for a curly quote, a dash or an accented letter. The Weekly challenge draws from 252 frozen book passages (`engine/ranked-passages.js`).
- **The replay.** `verifyRun` (`engine/verify.js`) calls `analyseRun` with no mode. Tested on December 20 with the ranked settings: curly quotes typed with `'` and `"` replay at 100% accuracy, and an em dash typed with a hyphen at 100%, exactly as the page does (`plain-keys.js`, `typesAs`, applies `plainKey` whatever the mode). An accented letter typed plain does not: "café" typed "cafe" replays at 89%, where the page counts it right in a library text (`LIBRARY_MODES`). An ellipsis glyph cannot be typed with three dots (22%). So the server accepts plain keys for curly quotes and dashes as the page does, and does not yet accept plain letters for accents.
- **Weekly leagues** (release 55; `engine/leagues.js`, `lb/leagues.ts`): the five leagues are the rating's tiers by name. Boards of about 30, cut by the average speed of last week's ranked runs; the score is the week's best ranked run; the top 5 move up and the bottom 5 down.
- **Rank and level** (`engine/rank.js`, `engine/skill.js`): 17 ranks over levels of 5 wpm; a rank is earned by ten qualifying runs at its first level and kept for good; the level moves with the measured speed. **XP** is 100 × measured speed + 10 × the average key's speed + 10 × the average word's speed + 5 × consistency. It falls as well as rises. "XP" appears 231 times in 108 text files under `src/`, 51 of them guide parts, plus a results-card number and an Earned row in Settings.
- **Service** (release 311; `lb/service.ts`): one point a second typed, less a point for each percent under 100; milestones earn coins. It stays as it is.
- **Race now** (release 540; `workers/api/src/live/now.ts`): four seats; your speed is the average of your last ten ranked runs; the band is 15% (at least 6 wpm), then 30%. Empty seats are filled at once with **recordings**, real counted runs on the same text, from today's Daily or a words board of 10, 25 or 50 in the last 30 days, marked with a clock icon and the word Recording. So a race already never waits for people.
- **Reports** (`POST /lb/report`, `lb_flags`, release 89): three reasons (bot, impossible, other), kept 180 days, read only by the owner. The desk has a review queue for runs over the review speed (`/desk/review`), but no list of reported runs. "Verified" is already the site's word for a replayed leaderboard run (guide, What others can see).
- **Season honors** (release 270; `lb/honors.ts`): the top three of each ranked board and of Service at a season's close. They stay (F).
- **Facts** (`scripts/lib/facts.json`): 388 short facts from 63 sources, 6 to 30 words (median 15), 32 to 152 characters. 190 are on space, 92 on animals. None is 40 words or more.
- **Songs** (`scripts/lib/songs.json`, `src/data/songs/`): 1,054 songs, the newest published in 1921; only 18 from the 1920s. 254 ballads, 319 folk, 300 popular, 106 sea, 62 stage, 11 patriotic, 2 anthems. In them, 8,240 distinct stanzas of 120 to 600 characters, from 996 songs (7,203 under 250 characters, 940 under 400, 97 longer).
- **Dialogue** (release 266; plans/dialogue.md): about 350,000 exchanges found across 1,579 books and 665 stories, served by place, never by words; 9,383 kept before release 266.
- **The public-domain year**: "1930" or "1931" is written by hand in 43 files outside the data (gates, import scripts, guide parts, page templates, `src/license.md`).

The owner chose these ideas on December 20, 2026: weighted best runs, difficulty, and past runs in empty seats. Every number below was worked out here, from our data.

## The model, worked with numbers

### Difficulty of a text

1. **The prior, from the text.** Each character costs, in units of a plain lowercase letter: a common letter 1.0, a rare letter (j, q, x, z, k, v) 1.4, a capital 2.2, a digit 2.4, a comma or period 1.5, any of `' " - ; : ? !` 2.2, another symbol 2.8, a space 0.9. A curly quote or a dash costs what its plain key costs, and an accented letter what its plain letter costs, since one key types it (`plain-keys.js`). The mean cost is multiplied by 1 + 0.06 × (average word length − 4.7). The prior is that over the same measure of the language's own reference text (its frozen 1,000 words as running text, `ranked-words/<code>.js`), so each language is measured against its own words. It is held between 0.80 and 1.40, and pulled toward 1.00 for a short text: prior = 1 + (raw − 1) × min(1, characters ÷ 200), because a capital and a period in 22 characters say little.
2. **Measured on our texts** (scratch script, December 20): the English 60-second text 0.99; punctuation and numbers 1.10; all 8,026 quotes from 0.88 to 1.72, median 1.00, nine in ten between 0.95 and 1.07; the 388 short facts median 1.03; the songs median 1.02; code from 1.02 (HTML) to 1.16 (TypeScript), and SQL 2.07, because its keywords are capitals. SQL shows why the prior is held at 1.40 and why results must correct it.
3. **Calibrated by results.** For a person with at least five rated runs this season, their base is the median of speed ÷ D over their runs on other texts. For a text, each such run gives base ÷ speed; the observed difficulty is the median of those. With n runs, D = (n × observed + 25 × prior) ÷ (n + 25), held between 0.70 and 1.60. A text needs about 25 runs before results weigh as much as the text. The weekly sweep recomputes D.
4. **A fixed text** (a quote, a passage, a dialogue passage, a long fact, a song verse, the Daily, the Weekly) has its own D, kept by text key. **A timed test** draws fresh words on every run: its prior is taken over the characters the run reached, and the calibration is kept per board (one K for `time-15`, one for `time-60-pl` and so on), so D = prior × K. A 15-second burst that is always faster than 60 seconds gets a K under 1.00 from the results themselves.

### Points for one run

points = net speed × D × L, where L = 1 − 0.2 × (1 − min(1, characters typed ÷ 600)).

| Run | Characters | D | L | Speed | Points |
|---|---|---|---|---|---|
| Short quote, "Failure is impossible." | 22 | 1.02 | 0.807 | 80 wpm | 65.8 |
| Long quote (Marcus Aurelius, 272 characters) | 272 | 0.98 | 0.891 | 70 wpm | 60.8 |
| 60 seconds, English | 360 | 0.96 | 0.920 | 72 wpm | 63.8 |
| 15 seconds, English | 106 | 0.97 | 0.835 | 85 wpm | 69.1 |
| 60 seconds, punctuation and numbers | 300 | 1.10 | 0.900 | 60 wpm | 59.3 |

Without the pull toward 1.00 and with a gentler L, the short quote scored 82.7, more than any honest long run; that is why both guards are in. Accuracy counts through net speed alone; the replay's floors (`VERIFY_LIMITS`) still refuse a sloppy run. Points are kept to a tenth.

### The rating

rating = the sum of the points of your best 250 runs, where the run in place n counts 0.97 to the power n − 1, but never less than 0.01, rounded to a whole number (owner, December 20, 2026: up to 250 runs; this replaces the earlier 50 at 0.95). So the best run counts in full, the second 0.97, the tenth 0.76, the sixtieth 0.17, the hundredth 0.05, and every run from the 153rd to the 250th counts a hundredth, so each still adds something. The weights of 250 places add to 33.99: 250 runs at 67 points make 2,277; 120 runs at 67 make 2,176; 50 make 1,746; 20 make 1,019. The best ten carry 25.8% of a full rating and the best fifty 76.7%; runs 151 to 250 carry 2.9%. The weight is our own: a run's weight falls by 3% a place and stops at a hundredth, written fresh here and in `engine/rating.js`. A text counts once, by its best run (the text key of release 37); each timed run is its own text.

- **Caps.** One kind supplies at most 75 of the 250 (so no kind is more than 30% of a full rating's runs), and 15-second runs at most 15. A full rating so needs at least four kinds.
- **The kinds** (the profile's breakdown): Quotes and passages (the quote boards, a quote's own board, the text of the year); Dialogue; Long facts; Songs; Tests (15 s, 60 s, 50 words, the Daily, the Weekly, in every language); Punctuation and numbers; Code; Races and duels. Not rated: your own texts, lessons, drills, games, zen, endless, and any run with a modifier or an easing setting (the share mask must be 0, as for every ranked run).
- **One rating**, worked out over every layout; the layout stays a filter on the Rating page's list, as on the boards.
- **The place**: "2,180, top 8%", where 8 is your place ÷ everyone with a rating this season, rounded up to a whole percent (top 1% at best). Until 30 people have a rating, the place is shown as "12th of 19" instead, since a percent of a few people misleads.
- **Seasons** stay quarters, and every rating starts at nothing on a season's first day (F). Season honors stay as they are, and the rating's season adds a top three to them.

## Phases, in the order recommended

Release numbers are the coordinating session's to give; P0 is release 572. Each phase ships alone, with its What's new entry and CHANGELOG line.

### P0. The public-domain year in one place (before January 1, 2027)

Being built by another session as release 572 (coordinating session, December 20, 2026). This plan leaves P0 to it; what follows is the plan it was given.

- Add `lib/public-domain.js`: `PD_LAST_YEAR` (1930 today) and `pdLastYearFor(date)` = the year − 96. Every one of the 43 files that writes 1930 or 1931 reads it instead; the site's words become `{{ publicDomain.lastYear }}` ("published in 1930 or earlier").
- New gate `check-public-domain.mjs`: fails if `PD_LAST_YEAR` is later than `pdLastYearFor(today)` (a work may never ship early), warns once it is behind; checks that no data file holds a work later than `PD_LAST_YEAR` (the poetry, songs, quotes, plays, stories, speeches, rhymes and lessons checks call one helper).
- Touches: the 43 files, `src/_data/publicDomain.js`, `src/license.md`, the guide's songs, quotes, self-talk, rhymes, speeches, plays and correspondence parts. Gates: the new one, `songs`, `quotes`, `poetry`, `plays`, `rhymes`, `self-talk`, `speeches`, `letters-myths`, `voice`, `anchors`. Calm: no change in words a visitor counts.
- On January 1, 2027, one commit sets 1931; P9 then adds the works.

### P1. The replay fix and the rating engine

- `verify.js`: pass `plainLetters` for a library text's board (quotes, passages, dialogue, facts, songs), so a plain e types é on the server as on the page. Ellipsis glyphs stay untyped: every rated pool leaves out a text that has one (`typedOk`, `util/typeset.js`).
- `engine/rating.js`: the prior, L, points, the weighted sum, kinds, caps, place; `TIERS` removed. `engine/ranked.js`: `isRatedBoard` from the kinds' list; the timed and word boards of the list above become rated.
- Migration `0102_rating_v2.sql`: `rating_runs` (season, user, text_key, kind, board, layout, wpm, chars, d, points, at), `text_difficulty` (text_key or board, prior, n, observed, d, updated), `ratings` gains `place` and `of`; `rating_public` (unread since November 23) is dropped. Back-fill this season from `lb_entries` (board and seed rebuild each text), so the few runs already posted count; `rating_texts` is then dropped.
- `lb/rating.ts`: record, recompute weekly in the sweep, `GET /rating/me` with the breakdown, `GET /rating` with place.
- New gate `check-rating.mjs`: node half pins every number in the table above, the caps, the weights and the place; browser half the Rating page. `rating.test.ts` rewritten; `check-verify` gains the accent case.
- The Rating page rebuilt (board, "Rating"), with this line to visitors: "Your best 250 runs count. Each counts a little less than the one before it, and none counts less than a hundredth." Guide `rating.md`; privacy, "The rating"; calm ceiling `rating.json` (new words, one segmented control for This season and Last season).

### P2. The rating everywhere

- Profile (`u.njk`, `u-boot.js`): rank, rating with its breakdown, and Service together, one block (board, "Profile").
- **The Performance card** (owner, December 20, 2026): one card on the profile that gathers the numbers a competitor looks for, each with a Lucide icon beside its word, no glow, and every word wrapping rather than cut off. On the board at 390 and 1440 px in both themes.
  - **Rating** (Lucide `trophy`): the best 250 runs, weighted as above, "2,180". Beneath it, the best single run, "Best run: 82.1 points, long quote, December 14", a link to that run's replay.
  - **Measured speed** (`gauge`): "62.4 wpm". Beneath it, the personal best, "Personal best: 81.3 wpm, 60 seconds". Measured speed is not the rating's points: it is the speed the skill model predicts on the language's fixed reference text, so a hard or an easy text does not move it, which is the job a difficulty-adjusted typical speed does elsewhere. The card says "measured speed", the site's word, and never calls it difficulty-adjusted.
  - **Accuracy** (`target`): the average over the rated runs counted, "97.8%".
  - **Place** (`list-ordered`): "12th of 19" until 30 people have a rating, then "top 8%" (Decisions, 6).
  - **Place by flag** (`flag`), only while the person wears a flag and Show my flag beside my codename is on: "3rd of 11 flying this flag". The site keeps no country; a flag is a Shop item anyone may fly, and the privacy page says it says nothing about where a person lives. So the line counts flags, never countries, and the privacy page gains the one sentence given in plans/race-and-replay-polish.md, S3, which covers this line and the Flags board together. Decided with the Flags board (owner, December 20, 2026; plans/race-and-replay-polish.md, decision 4): shown, worded by flag as above, never "country", reading the same rows as that board.
  - Show my rating hides the whole card, as it hides the rating everywhere. Signed-out visitors see it when the switch is on. Files: `u.njk`, `u-boot.js`, `profile/routes.ts` (`publicRating` grows the best run, accuracy and place). Gates: `public-profile`, `profile-null`, `no-cut` at 390 and 1440, `screen-reader`, `calm` (profile).
- Beside names: race lobby, race results, duel results, the Rating page, profiles. One switch, Show my rating, starts on, and hides all of these; the privacy page says so.
- Gates: `public-profile`, `profile-null`, `live`, `screen-reader`, `no-cut`, `voice`, `calm` (profile, race-live).

### P3. Verified and Report

- A rated run shows a Verified mark (Lucide `badge-check` beside the word Verified, never the icon alone) on its results card and on its row; the guide links it to How ranking works.
- Report on any rated run, including a race and a duel run: the same three reasons. The desk gains Reported runs: each run with its reports, Watch (the proof replay), Clear and Remove, as `/desk/review` does. A removed run leaves the rating at the next recompute.
- Migration `0103_reports_rated.sql`: `lb_flags` gains `run_kind` and `run_id` for runs off the boards. Gates: `voice`, `screen-reader`, `live`, `privacy` words; Worker tests.

### P4. One meaning for each standing system

- Tiers dropped from the rating (P1 removed the data; this removes the words). The speed challenges keep Bronze to Diamond, which become theirs alone.
- Weekly leagues renamed and placed by rating: each league's boards cut by rating at the start of the week (last season's final rating in a season's first week, for anyone with fewer than five rated runs); the score is the week's best rated points, not raw speed, so a hard text is no handicap. Names: Decisions, 3.
- XP renamed (Decisions, 4): "Level 13, 62.4 wpm measured speed". The results card's Earned row says "+0.4 wpm measured speed"; Settings' number "XP" becomes "Measured speed" (its stored value stays `xp`, so no setting is lost, and `anchors` keeps the old id).
- Touches: `engine/leagues.js`, `lb/leagues.ts`, `leagues.njk`, guide `weekly-leagues.md`, `xp-and-levels.md` and the 51 guide parts that say XP, `stats/xp-view.js`, `util/results-card-view.js`, `settings-copy.js`, privacy (what sync stores). Gates: `leagues`, `xp`, `xp-levels`, `skill`, `ranks`, `anchors`, `voice`, `calm` (leagues, stats), `screen-reader`.

### P5. Matchmaking by rating

- Race now matches by rating, not by the average of ten ranked runs: the band is 15% of your rating's per-run average (the rating ÷ the sum of the weights of the runs it counts, so a typist with few runs is not matched low), then 30%. With no rating yet, the speed of today's rule.
- Recordings: drawn from rated runs near your rating, on rated texts (quotes and passages first, then the Daily and the words boards), so every Race now run is itself rated. A race never waits: when the 10 seconds end, every empty seat is a recording, as today.
- Live races and duels become rated, kind Races and duels, with the same points as any run; no bonus for a win (Decisions, 7). No missions for races (owner, December 15).
- Touches: `live/now.ts`, `live/room.ts`, guide `race-now.md`, `live-group-races.md`. Gates: `live`, `race-first-frame`, Worker `live.test.ts`, `voice`.

### P6. Rated dialogue

- `scripts/build-ranked-dialogue.mjs` writes a frozen pool, `engine/ranked-dialogue.js`: 1,200 passages, 400 of each length (short under 250 characters, medium under 500, long up to 900), drawn by the fair pick of `engine/dialogue.js` with a fixed seed, every character typeable.
- The read: each passage is read once before it is frozen, and one unfit to set before every racer (cruelty aimed at a people, slurs, sexual content, gore) is left out by id, with its reason, in `notes/rated-dialogue-left-out.md`. The books are never edited, and the passage stays in the Dialogue page.
- Boards `dialogue-short`, `dialogue-medium`, `dialogue-long`, the seed picking a passage. Gates: `dialogue`, new rated-pool checks in `check-rating`, `public-clean`.
- Done (release 594): the 1,200 were read and frozen; 60 were left out by id, with their reasons, in `notes/rated-dialogue-left-out.md`. One of them, `the-nigger-of-the-narcissus.0.2`, is clean in itself but comes from a book whose title is a slur, which a board shows beside the text. The owner's decision (December 21, 2026): the library keeps the British title as published, and nothing changes in the library; the passage stays out of the rated pool. Public-domain works keep their own words and titles; leaving a passage out of a rated pool is a separate choice, about what is put before every racer. The question is settled and is not raised again.

### P7. Rated songs

- `engine/ranked-songs.js`, frozen: one verse or one chorus a run, from the 8,240 stanzas of 120 to 600 characters (a chorus that repeats counts once). Board `song`, the seed picking a verse. A verse of a song published in 1931 joins in a new frozen file, so a board's old runs still replay.
- Done (release 595), as the owner decided on December 21, 2026: a frozen pool of 1,200 stanzas, 400 in each of three bands, 120 to under 250 characters, 250 to under 290, and 290 to 600, drawn fairly with a fixed seed (each song once, then one of its stanzas). The bands were cut where each can hold 400: the songs hold 7,204 distinct typeable stanzas under 250 characters, 940 of 250 to under 400, and only 97 of 400 to 600, so bands at 250 and 400 could not be filled. Every stanza was read before freezing by the dialogue's rule; 65 were left out by id, with their reasons, in `notes/rated-songs-left-out.md`, seven of them notes or broken text in the songs' data rather than verses. Every song stays on the Songs page as it is.
- Gates: `songs`, `check-rating`.

### P8. Long facts, the pipeline, and the trial batch

See "Long facts" below. The first release ships the pipeline, the gate and the trial batch of 50 on space, unrated. A batch is rated once it is signed off.

### P9. Works published in 1931 (from January 1, 2027)

See "The yearly step" below.

## Long facts

- **The data.** `scripts/lib/long-facts/<batch>.json`: { id, topic, band, text, article (the Wikipedia article and its revision id), source (what the article cites for the fact: title, publisher, https address), checked (the day), year (for a fact that can go stale) }. Built to `src/data/long-facts/<n>.json` by `scripts/import-long-facts.mjs`. A rated batch is frozen in `engine/ranked-facts/<batch>.js`, never rewritten.
- **The rules.** One subject, two to four sentences, 40 to 100 words, 200 to 550 characters. Bands: short 200 to 299 characters, medium 300 to 424, long 425 to 550. No bundling. Written fresh in the site's voice: no sentence is copied, so Wikipedia's license does not apply; the source named is the one the article cites. A fact about something that changes carries its year ("In 2024, ...").
- **The batches.** About 200 facts a batch, by topic; 25 topics make about 5,000. The trial: 50 on space (15 short, 20 medium, 15 long).
- **The gate**, `check-long-facts.mjs`, offline: length and band; sentence count; voice (the `voice` rules, no dash, American spelling); no shared run of 8 words or more with the article's text at its revision (kept in `.cache/long-facts/`, never in the repository; the import fetches it once); no near duplicate among long facts or against the 388 short facts (shared 4-word runs over 30%); every number in a fact found in the cited source's snapshot, as written or converted; the stale words of `check-facts` need a year; every character typeable; the word filter, as for the short facts; every batch has its sign-off.
- **The comparison** (December 22, 2026). The gate finds every number in the cited source, but the Wikipedia article may give another. Before a sample is drawn, each fact is read beside its article (`npm run long-facts -- --compare=<batch>`): every number in it is looked for there too, and so is any claim of who, when, first, or most. Where the two differ, the difference is settled from the source, or the figure is left out, before the sample is drawn. A figure that is only rounded is not a difference. A cause or an origin is read the same way: where the article gives more than one account, or says that it is not known, the fact does not state one flatly.
- **Correcting a batch that is live.** If no run, log, waiting run, rated run, ticket, duel or race stands on its board, the words are changed and the file frozen again, the new checksum pinned with the reason and the day (space-1, December 22, 2026). A run typed on a page from before the change gets the error `old_text`, which asks for a reload. If a run stands on the board, the words cannot simply change, since a run keeps its seed and the service makes its text from that. Then the frozen entry keeps its old words beside the new; a run sent is replayed against the new words and, if they do not fit, the old; the run is stored with the wording that fitted, and the rating, the review and the replay read it. That needs a column in the entries and in the waiting runs, so a migration. Not built.
- **The read.** `npm run long-facts -- --sample=<batch>` prints 20 facts drawn by a seed from the batch id. The verdict on each goes in `notes/long-facts/<batch>.md`; the gate builds no batch without it. The owner approved the first six batches, and on December 22, 2026 gave a standing answer for the rest: "Yes, you no longer need to ask me for facts approvals". Since then the coordinating session reads the sample and signs, and the note says that it did, never that the owner read it. The session that wrote a batch does not sign it. A batch with more than one fault in 20 is read again in full. How to write a batch, and what the readings taught, is in `notes/writing-long-facts.md`.
- **The page.** /facts/ gains a segmented control, Short and Long; a long fact types on the practice page with its source on the results card. The 388 short facts stay, unrated; one may grow into a long fact, keeping its id.

## The yearly step

- Each January 1: one commit sets `PD_LAST_YEAR` to the new year − 96; `check-public-domain` refuses it a day early. The same day, batches of the year's works may ship: songs, books, poems and quotes share the rule.
- **1931 songs.** Project Gutenberg adds works as they open; many 1931 songs were printed only as sheet music. Decided: allow a scan of the 1931 printing at a library (the Library of Congress or HathiTrust full view, which opens on January 1), typed by hand and checked by the owner, with the scan's address in `songs.json` as `source`. Each song still names its writers, its year and why it is free.
- A list of candidates is drawn up in December each year in `notes/public-domain-<year>.md`: the title, writers, year of publication, the printing to type from. Renewal never matters for a 1931 work after January 1, 2027.
- The site's words read the year from the data, so nothing says "1930" a day after it stops being true, and nothing says "1931" before.
- A gap worth filling first: the songs stop at 1921, so 1922 to 1930 are open now.

## Decisions

The owner approved all twelve recommendations as written on December 20, 2026, through the coordinating session. Each below is decided; the reason given is the one the owner approved. The four decisions in plans/race-and-replay-polish.md are still open.

1. **Back-fill this season's rating from posted runs.** Decided: yes; the runs are verified, the boards and seeds rebuild their texts, and nobody loses a run.
2. **When D changes.** Decided: recompute every rating each Monday with the new D and freeze at the season's close; between Mondays a rating moves only by new runs. The alternative, points frozen at the run, makes two equal runs worth different points.
3. **League names.** Decided, lowest first: Lowland, Foothill, Ridge, Highland, Summit, a climb that shares nothing with the ranks or the speed challenges. Alternative: Clearing, Thicket, Canopy, Ridge, Summit.
4. **XP.** Decided: retire the word and show "Level 13, 62.4 wpm measured speed". XP is a sum of speeds that falls as well as rises, and a reader takes XP to be a count that only grows. The alternative keeps the number and calls it a skill score, which is a third number beside level and rating.
5. **250 runs, 3% less a place with a floor of a hundredth, caps of 75 and 15.** Decided by the owner on December 20, 2026 ("For our rating use up to 250 entries too"), replacing the earlier decision of 50 runs at 0.95, caps of 15 and 3. At 0.95 a run past about the sixtieth counted under 5%; at 0.97 with the floor, all 250 count. Worked above.
6. **The place before 30 people.** Decided: "12th of 19", then "top 8%".
7. **A win bonus in races.** Decided: none; points measure the run, and a win against slow seats proves little.
8. **"Recording" or "ghost".** The site already says Recording, with a clock icon. Decided: keep it; one word for one thing.
9. **1931 sources beyond Project Gutenberg.** Decided: allow a library scan of the 1931 printing, as above.
10. **When a long-fact batch is rated.** Decided: as soon as its sample is signed off, by the owner for the first six batches and by the coordinating session since ("The read", above).
11. **The 3,325 quotes left off the boards** for a curly quote, a dash or an accent. Decided: after P1, a second frozen file adds them as rated quotes, with new board ids.
12. **The weekly typing hour.** Not in the owner's list. Decided: rated as a Test, since it is a 60-second run on the ranked words.
