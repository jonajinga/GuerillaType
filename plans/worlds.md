# World by World

The owner asked on December 24, 2026: "I wonder if we could the make a planet offshoot of that game where a story about the planet is told and perhaps its moons/satellites etc. , thoughts?" They saw Saturn as a playable sketch and said: "yes build it whole". Built whole means the Sun, the eight planets, our Moon, Pluto, and the great moons, such as Titan, Europa, and Triton, each with a story, and one long trip from the Sun to Pluto.

**State, December 24, 2026.** Built: the page, the engine, and seventeen worlds, ten lines each: the Sun, the eight planets, our Moon, six more of the great moons, and Pluto; and the long way out, twelve lines from the Sun to Pluto with the light. December 26, 2026: six walks on the Moon, ten lines each.

## The game in short

A dark sky. A line of a story appears, and what it speaks of comes as it is typed: the ball out of the dark, its clouds from the pole down, a ring laid round piece by piece, a moon shown large and then sent to its orbit, a craft with a trail. The last key of the line finishes it. After the last line the world stands whole for as long as a person looks.

It is Star by Star's other half, and shares its rules (`games/constellations-rules.js`) and its line (`games/story-line.js`). One line, one thing. A wrong key moves nothing, and its line's thing stays in haze. The score is the speed.

## The parts

| File | What it holds |
|---|---|
| `games/worlds.js` | The round, for the shell |
| `games/worlds-scene.js` | The sky, and how a thing comes. Its top says what a world says of itself |
| `games/worlds-art.js` | The balls, the rings, the haze, drawn dot by dot in small jobs |
| `games/worlds-pencil.js` | What more than one world draws: the craft, small clouds, a spray, our Earth |
| `games/worlds/<name>.js` | One world: its story, and a thing for each line |
| `games/worlds-trip.js` | The sky of the long way out (`games/worlds/outward.js`): one world after another, and a strip with every average distance to scale |
| `games/moon-walk.js` | The sky of a walk on the Moon: a picture for each line, and the light that goes over it |
| `art/moon/moon.mjs`, `art/moon/make.mjs` | Paint those pictures from the ground's measured heights |
| `games/worlds-chart.js` | The worlds under the start screen |
| `art/worlds/index.mjs` | Writes the index and the list of stories; run it after a world is added |
| `art/worlds/sources.json` | Where each line was read, and the second reading |
| `scripts/check-world-by-world.mjs` | The gate |

**To add a world:** write its file, add it to ORDER in `art/worlds/index.mjs` and run that, add its lines to `sources.json`, have a reader who did not write them open every page again, and run the gate with `FLASH=all` for that world.

## What was learned

- **The last key.** In the sketch the last key took 0.6 to 0.8 seconds on a slow phone. The end card gives the sky a new size, and every ball was drawn again for it. Now the pictures are made once, a slice of about 9 ms in each frame, while the 3, 2, 1 goes by, and a new size only lays them down larger or smaller. The gate counts how often they are made, and times the last key.
- **Fine ground must not slide.** Craters that move under a still eye flash. A view stands still or draws back once, and a moon grows small before it travels.
- **A ring is laid whole behind the ball, and its near half again only over the ball.** Two halves that meet show a seam.
- **Chance needs a real source of chance.** Dots placed by fixed steps (0.618 for one number and 0.377 for the next) fall into rows. `strew` in `games/worlds-pencil.js` gives numbers that do not.
- **What is true and what is not** is said in the guide, under "What is to scale, and what is not".

## What comes next

Nothing is owed: every world the owner asked for is here.

The story of people in space, one chapter at a time.
