# A game of constellations

The owner asked for it on December 23, 2026: "also perhaps a constellation game as a separate game where the users type something related and they send fireworks up that make the points of constellations."

**State.** A playable sketch and the boards. The true sky waits: the file of measured stars was taken off this branch on December 23, 2026, until its terms have been read and allow any use. In its place the sketch has five figures of our own, placed by hand (a gorilla, a key, a beret, a typewriter, and a crow), in `art/constellations/page/ours.js`. The eight true constellations described below are written (`stories.js`) and drawn (`drawings.js`), and come back with the file. Nothing is in the site, and nothing goes in until the owner has chosen. The sketch is in `art/constellations/page/`, and `node art/constellations/page/build.mjs <file>` builds it into one file.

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
2. **A night's sky.** Dusk to dawn in five minutes. The sky turns as it truly does for the season, so figures rise in the east and set in the west, and the player types what is up. It asks for one thing, north or south, and opens with the present season. Dawn ends the run. The score is the number of stars placed, with one best for the north and one for the south. A figure half made at dawn keeps its stars, and nothing is taken away.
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

- **Positions, brightness, and color**, if its terms allow it: the Bright Star Catalogue, 5th revised edition (Hoffleit and Warren, 1991), read by `art/constellations/stars.mjs` from a JSON copy of it (`bsc5-orig.json` in the YaleBrightStarCatalog repository, whose own code is under the MIT license).
- **Checked against the Fireworks data.** Of 173 stars that both have, every place agrees to about a hundredth of its figure's size. In brightness 161 agree to a tenth of a magnitude, and the farthest apart differ by 0.43. Two stars that look like one to the eye are joined here.
- **The catalogue's license is not confirmed.** Its own notes, which were read, say only that it was made available for the data center's disc. A search summary says that a United States government data site lists it as a government work. That page could not be opened from here. **Nothing uses it until terms that allow any use have been opened and read.** They are on hosts this work could not reach: `heasarc.gsfc.nasa.gov`, `data.nasa.gov`, `cdsarc.cds.unistra.fr`, and `tdc-www.harvard.edu`. The fallback is Wikidata, whose structured data is CC0 (its copyright page, read on December 23, 2026) and whose star data has not been seen.
- **One star file serves both games**, this one and Fireworks. Its head and `THIRD-PARTY-NOTICES.md` will name the source, where its terms stand, and the day they were read.
- **The Hipparcos catalogue**, which the constellations of Fireworks were read from, is, by a search summary, under a license that forbids commercial use. That page could not be opened either. The session that owns Fireworks has been told.
- **The lines** were chosen here for all 88, by each star's letter. There is no official set of lines.
- **The drawings** are our own: eight true constellations, and the five figures of the sketch.

## The stories, and the second reading

`art/constellations/page/stories.js` holds every line with its source. Each source was opened and read. A second reader who had not written them then opened every source again and read all 73 lines and 8 closing texts against it.

- **65 stood as they were.** One of those lines gained a second source.
- **16 were changed**, each to what its passage says, mostly in the second reader's words. Among them: the name Shaula had been typed on the wrong star, the pointers to the North Star were on a paw, a room had been invented for Arion to walk into, and the Māori had not been named.
- **None was left without a source.**

| Constellation | What the lines rest on |
|---|---|
| Orion | Hesiod, *The Astronomy*, fragment 4 (walking on the sea, the threat to every beast, the scorpion, Zeus); *Star-Names and Their Meanings* (Bellatrix); NASA (Betelgeuse, Messier 42); the *Odyssey*, book 11 |
| The Great Bear | *The Celestial Bear*, Journal of American Folk-Lore 13, pages 92 to 95 (the Mi'kmaq story: the seven hunters, the robin, the maple, the winter den); NASA (the pointers) |
| The Lion | Theocritus, Idyl 25 (the arrows, the club, the lion's own claws); *Star-Names* (Regulus, Denebola); NASA (the sickle) |
| The Southern Cross | *Primitive Culture*, chapter 9 (the canoe and its anchor); *On the Astronomy and Mythology of the Aborigines of Victoria*, page 139 (the emu); NASA (the south pole, the flags); *Star-Names* (the fifth star) |
| The Scorpion | Hesiod, fragment 4; *Star-Names* (the claws, the dragon, the Great Fire, the sting); the Victoria paper (the falcons); NASA (Antares, Messier 4) |
| The Lyre | The Homeric Hymn to Hermes, lines 24 to 61; *The Romance of the Milky Way* (the weaver); NASA (Vega) |
| The Swan | Ovid, *Metamorphoses*, book 2; NASA (Deneb, Albireo, the Milky Way) |
| The Dolphin | Herodotus, book 1, chapters 23 and 24 |

**Stories of living peoples.** The Mi'kmaq, Māori, and Boorong lines rest on books from 1858, 1871, and 1900, written by outsiders. They are sound for a sketch. Before release each should agree with a newer source written by or with that people. If none can be found, the line goes.

## What was measured

On the sketch while it had the true constellations, with a browser that draws without a graphics chip. The five figures use the same bursts; the note under the table gives what was measured on them.

| What | Result |
|---|---|
| Flashing, at 200 wpm, Orion, the Swan, the Dolphin, and the Southern Cross | Small spots, such as one bursting star, change quickly, up to five and a half times in a second. No more than 1.8 percent of the picture on a computer and 2.6 percent on a phone changes at one moment, which is below the area at which flashing counts as harmful (21,824 points together). The engine lights the air at most once in 0.36 seconds. |
| A key to the next frame, on a processor slowed four times | 24 ms at the median and 115 ms at the slowest twentieth. On a slow device the hill is drawn less often, so that the rocket is not kept waiting. |
| Text cut off, at 320, 390, and 1440 points wide, every line and every card | None |
| Less motion | No rocket and no bursts. The ring fills, and the star appears. |

With the five figures, at 200 wpm, no more than 1.6 percent of the picture on a computer and 2.2 percent on a phone changes at one moment, and no text is cut off at any of the three widths. The key delay was not measured again.

**Not measured:** a real phone, a real phone's keyboard inside the private page, how it sounds, a screen reader, and whether a story read a second time still pleases.

## Rules this bends, for the owner to decide

1. **Five colors to a stage.** The sky, the hill, the lake, the people, and the bursts use many more, as the new Fireworks scenery does. The two should have one allowance.
2. **A picture that is not the mascot or a story.** The hill has a few small people who look up. They are part of the scenery.
3. **A start screen's one line and one stepper** holds, with nothing added.

These hold: no emoji, icons and drawings our own, words that are never cut off, sound on and low with a switch, no reward bought, and no free text between people.

## Decisions for the owner

1. What is typed: the story, a line for each star. **Recommended.**
2. A mistake leaves a star in haze, and nothing is lost. **Recommended.**
3. Modes: one constellation, then a night's sky, then the day's. **Recommended**, with no endless one.
4. The name: **Star by Star.**
5. Drawings for all 88, by hand, in eight groups. **Recommended.** The other choice is lines alone for the smaller ones.
6. The colors, as above.
7. Stories of living peoples, as above.
8. The catalogue's license, to be settled first.
9. The sound, by the owner's ear.

## Phases, once the owner has chosen

1. **The page and one constellation**, with these eight stories, the chart, the bests, and the gates: every line has a source and a second reading, every star exists, every drawing covers its stars, flashing, key delay, text, and both themes.
2. **The other 80**, ten at a time, each with its story, its drawing, and its second reading.
3. **A night's sky.**
4. **The day's constellation**, and its board.
5. **One sky together**, after its own plan.

The hanging stars are drawn by the sketch itself. In the site they should be part of the shared engine, with one new field for how clearly a star is seen.
