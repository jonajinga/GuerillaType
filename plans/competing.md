# Competing, made the best there is

The owner, December 25, 2026: bring competing to the level of the best in the field and past it, and make a competition "extremely easy" to make and to join. This plan covers what is measured over many runs or many days: runs against boards, a quote and its board, one text after the next, the rating, seasons, leagues, a competitor's page, and competitions that anyone can make. What happens inside one live room belongs to the racing plan (plans/racing.md, on its own branch). Making and joining is one design shared by both, settled between the two plans on December 25, 2026 (section 5).

Nothing here is built. The boards are a private page, playable press by press on two phones, light and dark: https://claude.ai/artifact/UjxyrFrKmL1XX8SFgmvGkN. Their sources are in notes/boards/competing/.

Measured on main at 60939512 (release 975), December 25, 2026: the live site signed out, and a build of the same commit against the repository's local test service with its made-up people, signed in, on a phone 390 wide.

## 1. What is there, measured

A great deal is built, and built well. The faults are of finding and of joining, not of substance.

| Road | Today | Target |
|---|---|---|
| Any page to a rated run, on a phone | 2 presses: Compete in the bar, then a length. 2 pages load. | 1 press |
| Any page to a rated quote | 7 presses: Compete, Ranked runs, then in Another run the test, Quote, the length, its choice, and the button. Counted from the page's controls. | 1 press |
| The result of a rated run | The card comes with its verdict in the same moment (13 ms after it on the local service): the place, the Verified mark, and "+40 to your rating, your best run". 67 words. | The same, and the run just above, by name |
| The next text | One key, Enter. A new text is ready in under a second. | Kept. A key to type it again and a key to race the run above |
| Where one stands | 15 pages under Compete hold a standing. The front page of Compete holds 23 links, 49 words, and no figure of the person's own. | One screen |
| Making a competition for anyone | Not there. The nearest are a duel (two people), a live race by code (one sitting), and a camp's bracket (members of a camp). | 1 press, and its link is ready |
| A link to one's first run in it | Not there. | 1 press |

- **Fair play works.** The walk's own script typed at an even pace and was refused twice by the replay's judge, with a plain sentence. A run typed unevenly posted at once.
- **The rating reads at a glance** on its page ("1,149, 7th of 13") and moves on the card after a run. It is not on the front of Compete, and no page shows how it moved through the season.
- **The standing systems are many**: the rating; a board for each test, period, language, and layout; a board for each quote; the Daily; the Weekly challenge; the text of the year; weekly leagues; the weekly hour; most improved; a rival; Service; Flags; game boards; endless boards; teams; the camp league; brackets and relays; season honors. Each is sound. Together they are a list a newcomer cannot hold.
- Not walked: making an open duel, and a camp's bracket. Neither is a competition for anyone.

## 2. The field, area by area

In neutral words. The account with names, and what was read and what was not, is on the private page. One site's terms forbid a tool to read its pages; only its own public description of its data was read, and nothing is judged that was not seen.

| Area | The best of the field | Here | Better |
|---|---|---|---|
| The first minute | A game from the first screen; an account for standing | A rated run two presses in; the first run can post | Even; ours once Play is one press |
| Quick play and the result between texts | A queue of quotes, one after the next | Enter brings the next text; the card says what changed at once; no way in by one press | The field, by a press |
| The rating | One total from a person's best runs | The best 250 runs, weighted, with difficulty; shown after each run; hidden from Compete's front | Even; ours is hidden |
| Difficulty | Shown on every text, with a calculator from speed to points | From the text and corrected by results; shown on a profile's best runs only | The field, for showing it |
| Boards and finding one's place | Many ways to sort; boards by layout | Your place first, the gap to the next, Find a codename, periods, 40 languages | Here, on a board |
| Texts to compete on | Quotes with their sources | 8,020 quotes each with a board, 1,200 dialogue passages, 1,200 song verses, long facts, code, the day's, the week's, and the year's texts | Here |
| Chasing one's best and the person above | A best on every text | The gap on boards and cards, recordings of any board run to race, a rival; the run above is not named on the result | Here, once it is named |
| Firsts | Firsts, podiums, and top tens counted over all texts | Not counted | The field |
| Seasons and leagues | None seen | Quarter seasons with honors, weekly leagues, most improved | Here |
| Competitions made by anyone | None seen | None | Open ground |
| Daily and weekly events | A day's text with its board | Four events on four pages | Here, scattered |
| Championship | One, with an open qualifier | Season honors; brackets inside camps | The field |
| A competitor's page | Totals, bests, and history | Rating, place, accuracy, best runs with difficulty; no history of the rating | Even |
| Two people compared | None seen | Duel records only | Open ground |
| Replays | A person's keystrokes are given to that person alone | Every board run can be watched and raced by anyone, kept for good | Here |
| Fair play | Rules against automation | Every posted run replayed by the service, timing judged, reports, a review desk | Here, and it shows |
| Languages | Each language has its own boards and totals | Boards in 40 languages; one rating over all | Even; the field's is cleaner |
| Phones; screen readers and color | Not seen | Built phone first; real tables, a sentence for every figure, nothing by color alone | Not judged |
| Open to all | Some features held back | Nothing held back | Here |

**What would make it the best.**

- **The library is the arena.** A weekly set from one author or one shelf; a competition through a chapter; the year's text. The field has quotes. We have the books they came from.
- **Every run can be raced.** The run just above is a recording, one key away, on every text.
- **A board of few is honest and still worth it.** A text nobody holds says so, and the first true run takes it; with 8,020 quotes there is a first place for a newcomer for a long time. Under 30 people a board shows places, never percents. A person's earlier runs stand beside the others, marked as theirs. No person and no number is ever made up.
- **The close is a scene.** Each person's own character stands on the stand, in what their picture wears.

## 3. One shape

```
                               COMPETE

        ┌───────────────────────────────────────────────────┐
        │  PLAY          one black button                   │
        │  a rated text, chosen for you; Enter, the next    │
        └───────────────────────────────────────────────────┘

        Every rated run counts in three places, and only three:

   A PLACE ON A TEXT        THE RATING             A COMPETITION
   one board a text         the season             texts, a window, people
          │                      │                       │
   the run just above       its week is            the Daily, the Weekly,
   and its recording        the league             the hour, the year's text,
                                                   a camp's bracket,
                                                   and any that a person makes
```

- **A place on a text** is the smallest thing: one text, everyone's best run of it.
- **The rating** is the season's sum of those runs, as decided (the best 250). **The weekly league is the rating's week**: the same points, Monday to Sunday.
- **A competition** is a set of texts, a window of time, and who may enter. The site makes some (the Daily, the Weekly challenge, the weekly hour, the text of the year). A person's own is the same thing with a link.

**The front page of Compete** (boards, direction A, recommended): the rating with its place, the season's line, and today's gain; Play in the same card; On now, a list of the events and competitions the person is in or may enter; Make a competition and Have a code?; then Race, Boards, and Everything in Compete. Seven links where there were 23. Direction B opens Compete on a rated text itself; it saves a press and spends the first screen, and a ticket, on a text not yet wanted. Its gain is kept as a key: P starts Play from any page.

**What closes, and where each address leads.**

| Page | Fate | Leads to |
|---|---|---|
| `/menu/compete/` | Stays | The front page above |
| `/ranked/` | Closes | `/menu/compete/`. Its cards are the rows of On now; Another run is Play's chooser |
| `/leagues/` | Closes | `/rating/#week`: the league is a tab of Rating |
| `/most-improved/` | Closes | `/rating/#week`, sorted by gain |
| `/weekly-hour/` | Closes | The hour's own competition page, behind the same address each week |
| `/rating/` | Stays | Gains This season and This week, and the season's line |
| `/leaderboards/` | Stays | Named Boards on the front |
| `/leaderboards/games/`, `endless/`, `flags/`, `service/` | Stay | Leave Compete's menu; reached from Boards |
| `/you/rival/` | Stays | Leaves Compete's menu; under You |
| `/d/`, `/race/` | Stay | The racing plan's; one row, Race |
| `/bracket/`, teams, the camp league | Stay | With Camps |

Every closed address keeps an alias (`npm run anchors`, and a redirect in `_redirects`).

## 4. A competition

- **What it is.** A name the site makes (no free text passes between people; the maker may draw another), up to 20 texts, a window from one hour to 30 days, and who may enter: anyone with the link, friends, a camp, a class, or a family.
- **The defaults**, for the first one a person makes: five medium quotes drawn from the rated pool by a seed, one day, anyone with the link. After that, the settings of last time.
- **The score** is the sum of the person's best points on each text, by the rating's own points (speed, difficulty, length), so a hard text is no handicap and typing more of the texts counts. A tie goes to whoever reached the score first.
- **The rating.** A run in a competition is a rated run like any other when its text comes from a rated pool. A competition on the maker's own texts says so on its page and counts for nothing else.
- **The end.** The stand, with each person's own character; every counted run with its replay; a mark on the page of each who placed in the first three of five or more. No coins for a place. Again makes another with the same settings.
- **A guest**, a person with no account, types under a codename made for the visit and is marked Guest, as in a room today. The row and its replay stay until 30 days after the competition ends, then go. A visitor's own competition takes its settings at making and cannot be changed; its way out is Again.
- **A child's place** sees none of this outside its own class or family.
- **Limits.** Three open competitions a person. For a visitor, by network, as a race's limits are: ten made a day with nothing asked, then the contact form's check, none past sixty; forty guests a day with nothing asked, then the check, none past two hundred. One open competition for a visitor, as first written here, cannot be held, since a visitor has nothing to be known by; it was left out (the coordinating session in the owner's place, December 26, 2026).

## 5. Making and joining, one design with the racing plan

Settled between the two plans on December 25, 2026. The racing plan draws the frame and writes its code first; a competition is built into it.

1. One press makes it, with last time's settings, and puts the maker in. Settings change afterward, until the first run stands; a window may be lengthened, never shortened.
2. The link is ready at once: the share sheet on a phone, copied on a computer, with the code and a square code to scan.
3. One page stands behind every link, with three parts and no press needed: what it is, who is in it, and one black button. The button reads Join. In a competition, Join starts the first text in the same press; for someone already in it reads Next text, and Again when every text is typed. The maker's first button reads Start.
4. Five shared words: Make, Join, Start, Leave, Again. One row: Share, Copy link, Code. One field, Have a code?, for every code.
5. One address and one code alphabet for both kinds (`/d/<code>`); a code is first written in `open_duels`, and the service says in one lookup which kind it is.
6. A competition is rows in the database, not a room: it lasts days. Its standings are one query, cached about 15 seconds for visitors.
7. The link must open in the browser built into another application on a phone, with no account, no pop-up, and no storage it cannot keep.

## 6. Releases, small and whole

In the order of what a player gains. Each can go live alone, with its What's new entry. Query counts are for one call to the account service; the free plan allows 50.

| # | Release | What a player gains | The service | Migration | Tests |
|---|---|---|---|---|---|
| 1 | **Play** | One press, or P, from any page to a rated text; the kind last chosen is remembered | Nothing new: a ticket, as now | None | A gate walks home to a rated run and counts one press; `keyboard-nav`, `menu-coverage`, `one-button`, `calm` |
| 2 | **The result names the run above** | "SwiftOtter214 is 1.20 wpm ahead", with Race, Again (Tab), and Enter | The answer to a posted run adds the entry above it: 1 query | None | `results-ranked` gains the line; `screen-reader`; Worker test for the neighbor and for a board of one |
| 3 | **Compete's front** | The standing first, On now, seven links | One read, about 4 queries. One row written each rated run for the season's line | 1: the rating by day | New gate for the front, signed in and out, at 390 and 1440; `calm` with a lower ceiling than the page it replaces; `no-cut` |
| 4 | **The league as the rating's week** | Rating gains This week; two pages close into it | None new | None | `leagues`, `rating`, `anchors` for the two aliases |
| 5 | **A competition in one press** | Make, the link ready, Start, standings, the texts; signed in | Make: 2 writes. The page: 3 queries. A run in it: 2 more on the post it already makes | 1: competitions and their runs | Worker tests for every refusal; a browser gate against the local service with made-up people, as the rooms gate runs; `one-button-signed` |
| 6 | **Guests, and the end** | A codename for the visit; the stand; marks; Again | The hourly sweep closes what has ended: 1 query to find, 2 for each, and clears guests' rows after 30 days | 1: guests and marks | The gate plays a guest from a link; a test that a guest's row is gone on day 31; `privacy` words |
| 7 | **The site's events as competitions** | The Daily, the Weekly, the hour, and the year's text behind one kind of page; a weekly set from the library; two more pages close | The sweep writes each event's row | 1 | `board-reset`, `daily-result`, `anchors` |
| 8 | **A young board made worth it** | Texts nobody holds; firsts, podiums, top tens; places under 30 people | 2 writes when a first place changes hands | 1: counts by person | Worker tests for a place taken and lost; `public-profile` |
| 9 | **Two people side by side** | A page that compares two competitors, text by text | One read, about 6 queries, cached | None | `public-profile`, `profile-null`, `no-cut` |
| 10 | **The season's championship** | An open qualifier, then a seeded bracket on a painted stage | The camps' bracket, opened to a season; with the racing plan | 1 | `brackets`; the art's own review |
| 11 | **A rating for each language** | One switch on Rating | The rating's key gains the language | 1 | `rating`, Worker tests |

**What may break.** Release 3 changes a page every signed-in person knows: the old links must all still lead somewhere (`anchors`). Releases 4 and 7 close pages that guides, the inbox, and notifications link to; each link is found and changed in the same commit. Release 5 adds two queries to every posted run that is in a competition; the post is already near 20 and must stay under 50, pinned by a Worker test. The 15-second cache must never serve one person's own row to another: the person's part is a separate, uncached read.

**Rows read.** A competition of 200 people and 5 texts is at most 1,000 rows; its standings read them once in 15 seconds, so at most 5.8 million rows a day if watched without pause, which the free plan's 5 million does not allow. So the standings are kept as a table of totals, one row a person, written at each post: a read of 50 rows, 290,000 a day at the worst.

## 7. What a cheater would try

- **A script at the keys.** The judge of timing, there now; it refused the walk's own script.
- **A log sent twice.** Its fingerprint, there now.
- **Second accounts to fill a small competition.** A place earns a mark, never coins, and a mark needs five people.
- **A maker who knows the texts by heart.** Texts are drawn by a seed when the window opens. When the maker picks them, the page says so.
- **A window cut short after the maker's own run.** It can be lengthened, never shortened.
- **Many competitions made to crowd a list.** Limits by person and by network. A competition is found by its link only; there is no public list of strangers' competitions.
- **A guest who types as many guests.** A guest's row counts nowhere but in that competition, and its tag says Guest.

## 8. Left out, and why

- Boards by country: the site keeps no place of living, by its promise.
- Likes and comments on texts: free text between people.
- A public list of everyone's competitions: it would show strangers to strangers and invite crowding. The site's own events are the public ones.
- A door for programs to read the data: later, on a plan of its own.
- Anything held back from anyone.

## 9. Decisions

Each with the recommendation. None is answered yet.

1. **A person with no account may make and join a competition**, as in section 4, kept 30 days after its end. Recommended: yes, by the rule that accounts lock nothing.
2. **A competition's name is made by the site.** Recommended: yes.
3. **The score is the sum of the best points on each text.** Recommended: yes.
4. **Runs in a competition count for the rating when the texts are from the rated pools.** Recommended: yes.
5. **A place earns a mark and no coins.** Recommended: yes.
6. **The limits of section 4.** Recommended: as written.
7. **Four pages close**: Ranked runs, Weekly leagues, Most improved, Weekly hour. Recommended: yes, each in its own release.
8. **The keys on the result**: Enter for the next text, Tab to type it again, R to race the run above. Recommended: yes; Tab already starts a run again elsewhere.
9. **The front page.** Recommended: direction A.
10. **Who writes the shared code.** Recommended: the racing plan first.

**Rules touched.** A competition shows a codename and a score to whoever has its link; it starts on, can be left, and follows Post my runs to the boards. The privacy page's sentence on a guest in a room widens to a room or a competition and gains the 30 days; its ceiling is not raised, since the closing pages take their sentences with them. The words' ceiling is measured before release 1: the closing pages should remove more strings than the new ones add. One black button holds on every screen drawn.
