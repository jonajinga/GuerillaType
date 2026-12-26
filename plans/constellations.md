# A game of constellations

The owner asked for it on December 23, 2026: "also perhaps a constellation game as a separate game where the users type something related and they send fireworks up that make the points of constellations."

**State, December 23, 2026.** The owner played the sketch and said: "star by star is good to go, keep building it". Phase 1 is built: one constellation at a time, with the chart, at `/practice/star-by-star/`. The night's sky and the day's constellation come next. "What was built" says how the game differs from the sketch this plan was written for.

## The game in short

A dark sky over a hill and a lake. A line of a story appears. Each key lifts a rocket, and the last key of the line opens it where a star belongs. The star stays. When the last star is up, the lines join, the figure shows itself as a drawing, and a sentence or two finishes the tale. The figure is then marked on a chart of all 88 constellations.

## What is typed

Four ways were considered.

| Way | For | Against |
|---|---|---|
| The stars' names | Short, and true to the subject | Few stars have names in use, and a row of names is hard, odd typing |
| One word for a star | Quick, with a firework for every word | Orion is over in ten seconds, and a list of words is not worth reading |
| Words with as many letters as a star has some number | A puzzle | The rule is about counting, not the sky |
| **A story, a line for each star** | The player reads one tale while the sky draws it, and a figure lasts from one to three minutes at 50 wpm | Every line has to be written and checked |

**Recommended: the story.** Lines run from about 20 to 60 characters. Where a star has a name or a place in the figure, its own line speaks of it: Betelgeuse is typed on Betelgeuse, and Antares at the heart. The order of the stars is the order of the tale, so what the figure is comes clear bit by bit.

## What each key does

| What is typed | In the sky | In the ear |
|---|---|---|
| The first key of a line | A rocket leaves the shore | The low thump of a tube |
| Each right key | The rocket climbs, and a ring where the star goes fills | Nothing |
| Each word | The rocket sheds a few sparks | A small note, a step higher than the last |
| A wrong key | The rocket is knocked aside with a puff of smoke, and waits | One soft, low thud |
| The last key of a line | A burst in the star's own color, and the star stays | The star's bell: the brighter the star, the lower the note |
| The last line | The lines join, the drawing comes out of the dark, and fires burn on the shore | The figure's own tune, every star's bell in order |

**A star's size is true, and its clearness is the player's.** The size is the measured brightness, so the sky never lies. A line typed without a slip leaves its star sharp, with four rays. One slip or more leaves it soft, in a wisp of haze. Haze is told by shape as well as by light, so it does not depend on color. Nothing is lost, and typing the figure again clears it.

A wrong key does not move the line on. A space typed after the last mark of a line costs nothing.

## Modes, and how a run ends

1. **One constellation.** One to three minutes at 50 wpm. It ends when the last star is up. The card gives speed, accuracy, and how many stars are clear, and it keeps the best speed for each figure and the most stars clear.
2. **A night's sky.** Nightfall to dawn in five minutes of typing, as a mode for the north and one for the south. The sky is the true one of the day it is played, seen from 40 degrees north or 35 south, and the player types what is up, the first to set coming first. A figure leans as it does at that hour, and stands still while it is told. The score is the number of stars placed, with one best for the north and one for the south. A figure half made at dawn keeps its stars for the score, and nothing is taken away.
3. **The day's constellation.** The same one for everyone, once a day, with a board where accounts are on.

**Not recommended: an endless one.** A story has an end, and the chart is the long game.

The order to build them is 1, then 2, then 3.

## The chart of the sky

Two round maps, north and south, with all 88 constellations. Those found stand out with their lines and their drawing, and the rest are faint. The chart says how many are found and how many of a figure's stars are clear. On a dark page it is the night, and on a light one it is ink on paper. A press on any figure gives its name, and starts it if its story is written.

Finding a constellation gives a place on the chart and nothing else. Nothing on the chart can be bought, and coins are paid as in every other game, if at all.

## The start, the end, and the switches

- **Start:** the name, one rule of twelve words ("Type a line, and a firework leaves a star where it belongs."), one button, and the chart. Sound and Less motion are folded under Options.
- **End:** the drawing stays above, and the card below has the name, the tale's last words, three numbers, and one main button to the next figure.
- **The words are never over the picture.** They have a plain ground of their own under it, which follows the theme.

## Sound

Every sound is made by the shells' own mixer (`fx/shell-sound.js`), low, and starts on, with its switch on the start screen. The site's praised story, The Crow and the Pitcher, sounds only when a word does something, and this keeps to that. Letters alone are silent. A machine made these and cannot hear them.

## What it shares with Fireworks

The engine of the shells, the mixer, the scenery's painter, and one file of star data. It shares no score, no book, and no unlocking: a constellation seen in Fireworks does not fill the chart, and every constellation in Fireworks stays there for everyone. The two are different games. Fireworks is about pace and holding on, and this one is a quiet story.

## Two or more people, for later

One sky and one figure, with a line for each person, on different stars. A star carries a thin ring in the color of whoever placed it until the figure is whole, and then the rings go. A class could fill the chart together over a term. No free text passes between people: only the stars they place, and a wave from a short fixed list. It needs the account service, so it waits for its own plan.

## A name

**Star by Star** is recommended: it says how the game goes. The others are Light the Sky, Join the Stars, Points of Light, and The Night Sky.

## The sky's truth

- **Positions, brightness, and color** come from Wikidata's records of the stars, read on December 23, 2026. Its copyright page says: "All structured data from the main, Property, Lexeme, and EntitySchema namespaces is available under the Creative Commons CC0 License" (https://www.wikidata.org/wiki/Wikidata:Copyright).
- **How they were read.** One star at a time, slowly, at the address that Wikidata's `robots.txt` opens to automated visitors (`art/constellations/gather.mjs`). A star's Wikipedia page gave the number of its record and nothing else. `art/constellations/stars.json` keeps each star's values with that number and the day.
- **592 of 599 stars stand.** Seven are left out, since their records lack a value or give an odd one: Mu Centauri, Omicron Ceti, Nu Draconis, Theta Hydrae, Omega Piscium, Eta Ursae Minoris, and Delta Velorum. A figure's line runs on past the gap. Nothing was filled in from anywhere else.
- **Two stars that look like one** are joined, from the records of their parts, and marked so. Five more records were odd, or needed settling, and were amended from other records of Wikidata's, each with its reason beside it.
- **The checks** (`art/constellations/stars.mjs`) use only the records: that a place and a brightness are possible, that the color is, that the record names the star, that no record is used twice, and that no two joined stars stand more than 27 degrees apart. A value that is wrong and yet likely would pass them, so the 60 brightest were also compared with their articles on the English Wikipedia, from which nothing was taken. All 60 places agree to a tenth of a degree. Six brightnesses differ by more than a tenth: three stars vary, and our value lies in the range given; one figure there is for a single star of a pair; and two were settled from Wikidata's other records (`gather.mjs`, `AMEND`). The other 532 stars were not compared.
- **The Bright Star Catalogue is not used.** NASA's page offers it "solely for the purposes of scientific research" and says that Yale or the authors may still hold the copyright (https://heasarc.gsfc.nasa.gov/W3Browse/catalog/bsc5p.html). An earlier version of the sketch was made from it, and the file was taken away the same day.
- **One star file serves both games**, this one and Fireworks. Its head and `THIRD-PARTY-NOTICES.md` name the source, where its terms stand, and the day they were read.
- **The lines** were chosen here for all 88, by each star's letter. There is no official set of lines.
- **The drawings** are our own, eight so far, each tried over the new places. Every star lies inside its drawing but two that stand apart: the lyre's upper star, and the faint fifth star of the Cross.
- **The faint stars behind a figure** are true ones: 647 more, gathered the same way from the records of the stars that have a letter and a page of their own. They were checked for what is possible and for doubles, and were not compared with any other list. A faint star that is missing has no record we could use. The finest dust in the Milky Way is only dust, and the guide says so.

## The stories, and the second reading

Each constellation is one file, `src/assets/js/games/figures/<its short name>.js`, with its story and its picture. A page fetches a file when it is wanted, and `node art/constellations/index.mjs` writes the three files that know them all. A new figure goes at the end of ORDER there, and into the day's deck from a day after its release (`constellations-day.js`).

`art/constellations/index.mjs` gathers the stories, and `art/constellations/sources.json` holds the source of every line. Each source was opened and read. A second reader who had not written the lines opened every source again and read all of them against it, in three rounds; 36 were corrected. The next ten figures were read the same way, and 13 of their 90 texts were corrected. `npm run star-by-star` fails if a line changes without its source.

**Stories of living peoples wait.** The sketch told stories of the Mi'kmaq, the Māori, and the Boorong from books of 1858, 1871, and 1900 written by outsiders, and a Japanese one from 1905. None is in the game. Each comes back when a newer source by that people, or made with them, agrees (`art/constellations/waiting.md`).

## What was built

- **The page** is the shared game shell with one mode. The start button names the figure it will begin, and the chart stands under the start screen and the end card, with a list of the figures that can be typed.
- **The pictures** were drawn again as an old atlas would have them, with inner lines, folds, and fur, and they come out of the stars. No chart was traced.
- **The sky** has the Milky Way where it is, from its plane and its width, and dust that is plainly dust. Faint true stars are added from the same records.
- **The hill** has lamps, and the light of each burst falls on the people.
- **The chart** is the way round a person sees the sky from below. The sketch's was a mirror of it.
- **The score** is the speed from the first key to the last star.
- **What is kept:** `gameStats.starbystar.figures`, by the figure's short name: the best speed, the most stars clear, and how often it was finished. Two devices join by the better of each.
- **Two achievements:** one constellation found, and eight.

## What was measured

On the sketch, with a browser that draws without a graphics chip. The table was measured before the star file changed; the note under it gives what was measured after.

| What | Result |
|---|---|
| Flashing, at 200 wpm, Orion, the Swan, the Dolphin, and the Southern Cross | Small spots, such as one bursting star, change quickly, up to five and a half times in a second. No more than 1.8 percent of the picture on a computer and 2.6 percent on a phone changes at one moment, which is below the area at which flashing counts as harmful (21,824 points together). The engine lights the air at most once in 0.36 seconds. |
| A key to the next frame, on a processor slowed four times | 24 ms at the median and 115 ms at the slowest twentieth. On a slow device the hill is drawn less often, so that the rocket is not kept waiting. |
| Text cut off, at 320, 390, and 1440 points wide, every line and every card | None |
| Less motion | No rocket and no bursts. The ring fills, and the star appears. |

With the new star file, at 200 wpm, no more than 2.0 percent of the picture on a computer (the Lyre) and 2.7 percent on a phone (the Lion) changes at one moment, and no text is cut off at any of the three widths. The key delay was not measured again.

**Not measured:** a real phone, a real phone's keyboard inside the private page, how it sounds, a screen reader, and whether a story read a second time still pleases.

The table is the sketch's. The gate measures the flashing and the text of the game itself (`npm run star-by-star`). As built:

- **Flashing:** two flashes a second at most in any part of the view on a computer, and none on a phone, at 200 wpm (WCAG 2.3.1 allows three).
- **A key to its paint,** on a phone's page with no graphics chip and the processor slowed four times, in six runs: 32 ms at the median, 40 at the slowest twentieth, and 88 at the very slowest. The Fireworks on the site on December 23, 2026, measured the same way, gave 80 to 88 and 96 to 144. The sky times its own frames during the 3, 2, 1, and a slow device gets a less sharp picture, thirty pictures a second, plainer bursts, and a hill that is drawn seldom.
- **Text,** every line of every story at 320, 390, and 1440 points wide, and with a phone's keyboard up: none cut off.
- **Not measured:** a real phone, a real screen reader, and how it sounds.

## What was settled

The coordinating session settled these by the recommendations above, the owner having left them open: the story as the text, haze for a slip, the order of the modes with none endless, the name, drawings for all 88 in time, more colors than five on the stage, small people on the hill, and a low sound that starts on.

## The day's constellation

Built on December 24, 2026, on a branch of its own.

**What it is.** One constellation a day, the same for everyone, as a fourth mode named Daily, the site's word for such a mode. It changes at midnight UTC, as Ciphers' Daily does. It is typed exactly as in One constellation, and finding it that way puts it on the chart.

**Which one.** A shuffled deck of the figures that have a story, dealt one a day and shuffled again when it is spent, so that none comes twice in a round of the deck. Each figure carries the date from which it may be dealt, always a day after its release, and joins at the next shuffle, so a release never changes a day already dealt. The same few lines work it out on the page and in the account service.

**What puts a person first.** The number of stars clear, and among equals the shorter time to the last star. The board is kept for the day alone, since one day's figure has five stars and another's seventeen. The ranking was chosen for three reasons: it is the game's own idea of a good telling; it rewards care before haste; and it is how every game board already ranks, a score and then the time, so the tables need no change.

**What is posted.** What every game board gets, and nothing more: the ticket, the keys and their times, and the score claimed. No text a person wrote.

**How the service checks it.** By playing the keys again on the game's own rules (`telling` in `constellations-rules.js`), as it does for Ciphers and Typing Golf. The score on the board is the replay's. The checks on timing, on the fastest speed, and on the ticket's age are the ones already there. A round ended before its last star is not posted.

**One round a day.** The first for each account counts, as in the other daily games, and any after it are practice. The story can be typed beforehand in One constellation; that is open to all alike, and I would not hide it.

**A child's place** has no boards (`src/_data/childAway.js`), so Daily is played there with no ticket, no place, and no word about a board. **Signed out**, and in the build without accounts, it is a mode with a personal best and nothing else.

**What a visitor sees.** The tab, the button "Start with" the day's figure, and on the end card one line with the place. The privacy page's paragraph on game boards names each daily game for which the server keeps the day, for three days, so the day's constellation is on that list in the same release.

**Ties share a place.** Two rounds with as many stars clear in the same time stand on the same line of the board. The other boards put the earlier round first in such a case; this one is marked `ties` in `games/game-boards.js`. The time is shown to the thousandth, so that two places that differ are seen to differ.

**The words come from the server's own copy.** The service works out the day's figure from the ticket's day and holds the round to that figure's lines, so a round of another figure, or of other words, is refused. The board keeps what every board keeps, the entry of each account for its day, and never the keys. No table changed, so migration 0128 stays free.

**Settled by the coordinating session, December 24, 2026:** the list under the chart shows what a person has found and the next three, which is built; and the three points above on the server, a child's place, and ties.

## Phases

1. **The page and one constellation.** Built, with eight stories.
2. **The others**, ten at a time, each with its story, its drawing, and its second reading. The first ten are built, on a branch of their own: Andromeda, Perseus, Cassiopeia, Pegasus, the Twins, the Eagle, the Northern Crown, the Ram, the Archer, and the Centaur. Then the Herdsman, the Maiden, Hercules, the Charioteer, the Dragon, the Little Bear, Cepheus, the Sea Monster, the Water Bearer, and the Keel; and the Fishes, the Crab, the Sea Goat, the Scales, the Serpent Bearer, the Serpent, the Little Dog, Berenice's Hair, the Triangle, and the Raven. Forty of the 88 now have a story. Pegasus and Andromeda share the star Alpheratz, and each has a line for it.
3. **A night's sky.** Built, on a branch of its own, with two stories more, since the southern summer had too few figures.
4. **The day's constellation**, and its board. Built, on a branch of its own.
5. **One sky together**, after its own plan.
