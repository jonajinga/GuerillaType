# Coming to Light

The owner's idea (December 24, 2026): "a typing game using the background photos. Like a story of the photo is told and the picture takes shape as they type". And, having played the sketch: "give folks both options and blended and also make sure at the end the entire picture is clear".

## What it is

A person types a true story, a line for each part of a picture, and the picture comes up out of blank paper.

- **Three ways to take shape**, chosen by three drawings on the start screen: both together (first), the darkroom, and part by part. A look, kept with the profile (`preferences.lightWay`). It changes no rule and no score.
- **At the end the whole picture stands clear**, whichever way was chosen and whatever keys were wrong: the picture's own file, whole, in its own colors, with nothing over it. It stays until the person goes on. The gate compares it with the file point for point in each way.
- **Mistakes may stay blurred**, if a person asks (`preferences.lightBlur`, off at first; the owner, December 24, 2026: "they should leave blurred as an option that'd be cool because then they could go back and corect it to see those parts clearly"). The end then says in words how many are left, brings each word back in its sentence, and clears its part. The score, the best and the day are settled before that. One press shows the picture clear without it. A wrong key is never typed in this game, so a word with one in it is a word to correct.
- **Every sentence is true.** A line rests on the picture's own page or another public page that was opened, and a second reader who did not write it checks it (`art/coming-to-light/sources.json`). No name of a living photographer, no picture with a face that can be told.
- **The day's story** is one for everyone, dealt from the game's own deck. The first twenty are dealt from December 24, 2026; the thirty that came after join them on January 13, 2027, with the second deck. Today names it. It is not always the picture behind the page: the background goes through the whole library, and only some of it has a story. Where it has one, its credit in Settings says "Type its story".

## How it is made

- `games/light.js` joins the parts; `games/light-sheet.js` is the sheet. Every part lies on it before the first key, and a key changes only how strongly one shows.
- The rules are Star by Star's (`constellations-rules.js`), and so is the way the day is dealt.
- The slowest key of a round took 37 to 77 ms of the page's own work on a phone four times slowed, and was on the screen in 53 to 100 (December 26, 2026, six rounds of 383 keys with the forest). In the two rounds where it was looked for, it was the last key: half its time is styles and layout, as the end is written and the page finds its new size. The first key came next, at about 40, and none between took more than 22. The middle key is on the screen in 17.
- The parts' outlines are worked out in the count of three, and when the picture comes its parts are cut and laid down one at a time while the page is idle. Laid down all at once, a picture that came after the typing had begun held a key 688 to 888 ms on a computer four times slowed, in 7 rounds of 40; now the slowest of forty is 216 (December 26, 2026, 480 kbit/s, by turns). Where the picture comes in time the two are alike: 88 ms for the slowest key, the middle of forty whole rounds each.
- A story's outlines are numbers in `games/light-stories.js`, on a grid 900 wide and 562.5 high, painted in order, so that a later part covers an earlier.
- The list under the start screen shows nineteen pictures and **Show all**, which opens the rest, so more stories never make the page longer. The rest have a sheet of their own (`list-2.avif`), fetched only then.
- The site keeps a small copy of each picture (960 px, and 320 for the list), made by `scripts/light-pictures.mjs`, so the game needs no data host, and every round opens with it.
- A screen that draws more than 960 points of the picture asks the data host for one of 1,600, cut from the photograph's own file by `scripts/light-large.mjs` and never scaled up (the owner, December 25, 2026, asked for every game at full sharpness). It is decoded away from the page's own thread and laid in one part at a time, only at a line's end or after a second without a key, and never within 300 ms of one. A round with no such gap keeps the 960 to its end, and the finished picture takes the large one. A phone, and a device that asks to save data, keep the 960.
- The library's own wide cut, 1,920 px, was the large one before. It is made to lie behind a page, so it is blurred a little and pressed hard: at the 1,112 points a common laptop draws, it keeps 0.44 of the original's fine detail, the new one 0.80, and the 960 0.20 (the middle of thirteen pictures, December 26, 2026). A dense screen that draws 2,216 points gets 0.10 from it and 0.26 from the new one.
- A child's place has the whole game: every picture is of land, sea, sky, animals, or a painting fit for anyone, and every story is written to be. "Use as my background" is one of a child's own settings.

## Not yet

- A board for the day.
