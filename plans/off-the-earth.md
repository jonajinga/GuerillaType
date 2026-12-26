# Off the Earth

A game that tells of people in space, a line for each event, a chapter at a time. The owner approved it on December 24, 2026, with names of the public record in its own files. The code is `src/assets/js/games/off-the-earth.js` and its parts; the tools that paint its pictures are in `art/off-the-earth/`; the gate is `npm run off-the-earth`.

## The chapters

1. The first ones, 1957 to 1969. Built.
2. On the Moon, 1969 to 1972. Built.
3. Houses in the sky, 1971 to 2001
4. The shuttles, 1981 to 2011
5. The space station, from 1998
6. Every nation's sky

A chapter is told on its own, and the page offers the next one not told (`?chapter=moon` asks for one). The page lists two chapters as two rows. From the third on, the list must not make the first screen busier: draw it as one strip of pictures with the name of the one chosen, or something as quiet, and show it first (plans/quiet.md). What is learned from a chapter that is live goes into those after it. A chapter has seventeen lines, give or take two where the history asks it (the owner, December 26, 2026).

## How it tells

- **Each event is what was done, and by whom.** There is no race and no winner. Every line carries its date, and nothing says "today", "the latest", or "still". A flight joins a chapter when a year has passed.
- **The dead.** Everyone lost in flight, or in training for it, in a chapter's years has one line together: a light for each, and a name beside it, over a still sky. While it is typed no key sounds, a wrong key does nothing, and neither its letters nor its time are in the score. The next line waits until every name has been seen: 4 seconds, and a quarter of a second for each name. No scene shows an accident.
- **The living** are named as the record of a flight names them, with what they did there and nothing more. A person is a figure and never a likeness.
- **Animals** have their lines too, told plainly, and are never comic.
- **Every line is read against its page** by somebody who did not write it. `art/off-the-earth/sources.json` has the page for each line, date, and name, and the day of the second reading.

## The pictures

`solid.mjs` paints a thing told as distances, lit by one Sun, the Earth's light from below, and in the beach's scene by the rocket. A coat is laid hair by hair. `models.mjs` has every craft, person, and animal; `grounds.mjs` the Earth, the Moon, the field, and the beach. The Moon's ground is NASA's measured heights, by the tools of `art/moon/`. The second chapter stands on it: `stand.mjs` paints the ground at eye height, the true hills behind and made-up dust before them, `grounds-two.mjs` has the places, and `models-two.mjs` the craft, the suits, and the things that were left there. The lands of the whole Earth are Natural Earth's shapes, which are in the public domain.

    node art/off-the-earth/cast.mjs belka,strelka      paint these again
    SMALL=0.6 OUT=/tmp/look node art/off-the-earth/cast.mjs laika

They are served from the data host, in `img/off-the-earth/` (`docs/data.md`). A picture that is painted again takes a new number, `V` in `off-the-earth-sky.js` and in `save.mjs`. When the host does not answer, each scene still has its date, whose it was, its line, and a plain ground.

No page gives the colors of the Soviet hulls or of the dogs' coats. They were chosen, and the guide says so. Nothing is to scale, and the guide says that too.

## Names

The rule that the repository names no person has one exception for this game (`CLAUDE.md`, `docs/rules.md`). The files are listed one by one under "people of the public record" in `scripts/lib/public-clean-terms.json`, and a name in any other file fails `npm run public-clean`. Add a chapter's names, and its file, there in the same commit.
