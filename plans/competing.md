# Competing, made the best there is

The owner, December 25, 2026: bring competing to the level of the best in the field and past it, and make a competition "extremely easy" to make and to join. This plan covers what is measured over many runs or many days: runs against boards, a quote and its board, one text after the next, the rating, seasons, leagues, a competitor's page, and competitions that anyone can make. What happens inside one live room belongs to the racing plan, written beside this one. Making and joining is one design shared by both; the racing plan leads on it.

Nothing here is built. The design boards are a private page: https://claude.ai/artifact/UjxyrFrKmL1XX8SFgmvGkN This file is the first step: the walk through the site as it is, the one shape, and the outline of the releases. The account of the field and the boards follow.

Measured on main at 60939512 (release 975), December 25, 2026, on the live site signed out, and on a build of the same commit with the repository's local test service and its made-up people, signed in, on a phone 390 wide.

## 1. What is there, measured

A great deal is built, and built well. The faults are of finding and of joining, not of substance.

| Road | Today | Target |
|---|---|---|
| Any page to a rated run, on a phone | 2 presses: Compete in the bar, then a length. 2 pages load. | 1 press |
| Any page to a rated quote | Compete, Ranked runs, down to Another run, Test, Quote, a length, its button. To be counted exactly. | 1 press |
| The result of a rated run | The card comes with its verdict in the same moment (13 ms after it on the local service): the place on the board, the Verified mark, and "+40 to your rating, your best run". 67 words. | The same, and the next thing to beat, by name |
| The next text | One key, Enter. A new text is ready in under a second. | Kept. Add one key to type it again and one to race the run just above |
| Finding where one stands | 15 pages under Compete hold a standing of some kind. The front page of Compete holds 23 links, 49 words, and no figure of the person's own. | One page says it all in one screen |
| Making a competition for anyone | Not there. The nearest are a duel (two people), a live race by code (one sitting), and a camp's bracket (members of a camp). | 1 press, and its link is ready |
| A link to one's first run in it | Not there. | 1 press |

What the walk showed besides:

- **Fair play works.** A script that typed at an even pace was refused twice by the replay's judge, with a plain sentence. An honest run posted at once.
- **The rating reads at a glance** on its page ("1,149, 7th of 13", then the runs that count), and moves on the card after a run. It is not on the front page of Compete, and no page shows how it moved over the season.
- **The standing systems are many.** The rating; a board for each test, period, language, and layout; a board for each quote; the Daily; the Weekly challenge; the text of the year; weekly leagues; the weekly hour; most improved; a rival; Service; Flags; game boards; endless boards; teams; the camp league; brackets and relays; season honors. Each is sound. Together they are a list a newcomer cannot hold.

## 2. One shape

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
- **The rating** is the season's sum of those runs, as decided (the best 250). **The weekly league is the rating's week**, not a separate ladder: the same points, counted Monday to Sunday.
- **A competition** is a set of texts, a window of time, and who may enter. The Daily, the Weekly challenge, the weekly hour, and the text of the year are competitions the site makes. A camp's bracket begins with one. A person's own is the same thing with a link.

What joins what:

| Today | Becomes |
|---|---|
| Ranked runs (a page of cards) | The front page of Compete: Play, and the list On now |
| Daily, Weekly challenge, weekly hour, text of the year | Rows of On now, each a competition |
| Most improved | A column of the league's week |
| Your rival | The person just above you, on every board and in the league; the pairing stays under You |
| Service, Flags, game boards, endless boards | More boards, as they are: they do not measure rated skill |
| Teams, the camp league, brackets, relays | Stay with Camps |

No address is lost: each old page keeps its address or an alias.

## 3. Releases, in the order of what a player gains

Each stands whole and can go live alone. Costs and tests are filled in with the boards; the outline is fixed here.

1. **Play.** One press from any page starts a rated text, by default a mix of rated quotes near the person's level, and remembers the kind last chosen. A page and a menu row; no new table.
2. **The result names the next thing.** Under the verdict, the run just above on this text, by codename and by how much, with one key to race its recording, one to type the text again, and Enter for the next.
3. **The front page of Compete.** The rating and how it moved, the league's place, and On now, in one screen.
4. **A competition, made in one press.** Good defaults (five texts, one day, anyone with the link), the link ready to copy at once, everything changeable after. Two new tables.
5. **Joining from a link.** The link's page shows the texts, the time left, the standings, and one button that starts the first text.
6. **Standings and the end.** Standings that move while it runs; at the end a painted stand with each person's own character, every counted run with its replay, and a mark kept on the page of each who placed.
7. **The site's own events as competitions.** The Daily, the Weekly, the hour, and the year's text are stored and shown the same way, and a weekly set drawn from the library.
8. **A young board made worth it.** A text nobody holds says so, and the first true run takes it; firsts, podiums, and top tens are counted on a competitor's page; a board of few shows places, never percents; a person's own earlier runs stand beside the others, marked as theirs. No person and no number is ever made up.
9. **A competitor's page, and two side by side.** The season's rating as a line, the best runs, firsts, and a page that sets two people beside each other.
10. **The season's championship.** An open qualifier, which is a competition, then a bracket seeded from it, on a painted stage.
11. **A rating for each language.**

Left out, and why: boards by country (the site keeps no place of living, by its promise); likes and comments on texts (free text between people); a live qualifier (the racing plan's); anything that would hold a feature back from anyone.

## 4. What a cheater would try

A script at the keys (the judge of timing, there now); a log sent twice (its fingerprint, there now); many accounts to fill a small competition (a competition's place earns a mark, never coins or rating beyond the runs' own points); a maker who knows the texts by heart (texts come from the rated pools by a seed drawn when the window opens, unless the maker picks them, and then it says so on the page); a window cut short after the maker's own run (the window cannot shorten once a run stands).

## 5. Questions for the owner

To come with the boards, as few as can be. The first, already plain: whether a person with no account may type in a competition under a codename made for the visit, as a guest may in a room today. Recommended: yes, shown in the standings and marked as a guest, with no place kept after the window closes.
