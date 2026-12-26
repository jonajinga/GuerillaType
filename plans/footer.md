# The footer: the camp

Written December 23, 2026, on `task/plan-footer`. The owner approved it the same day: "i approve the plain to seen and the footer plans entirely". Every decision below stands as recommended. It is built on `task/footer-camp`, in two releases, which take in the six that follow: first the camp itself, whole (release 840); then what is a person's own (release 847).

The owner's words: first, "the footer is very underwhelming at this time - based on what we've done get back to me with a world class/best in class/sky is the limit footer"; then, of the three directions shown, "the camp, but i want it world class/best in class/sky is the limit there."

The board is `art/footer/camp/`: `node art/footer/camp/board.mjs` writes `board.html`, with a slider for the hour and lists for the day, the weather, who is looking, the width, the theme, and the motion. The owner has it as a private page.

## What it is

The page ends at a camp by a lake, where the gorilla keeps a fire. The links are the camp's signs, and the day's line to type is the next log for the fire.

**The light.** `light.js` works out every color from the hour, the month, the weather, and the theme. Sunrise and sunset are by the month, and the moon stands at its true age. The tent is lit after dark. Dark theme takes the same scene in a lower light.

**The day.** The date chooses the weather, by odds that suit the season, and one visitor: an owl, a fox, a canoe, a balloon, a deer, a kite, a line of bandanas, or a shooting star. It is the same for everybody. It is never presented as the weather outside, which the site does not ask for. The camp keeps the new year, late December, Halloween, and June 23, the typewriter's day.

**The person.** The fire is laid until they type that day, lit after a run, and high once they meet their goal. Someone who has been here long sees the keyboard they own on a crate, their own character in place of the gorilla, in what their picture wears, their flag, and up to two friends in blankets, as in a camp's own picture. Someone new sees a whole camp, and no word says that anything is missing.

**The links.** Each group is a post and each link a board nailed to it. The board of the page a person is on is lit, bold, and carries a lantern, so color is never the only sign. Two woods, light by day and dark by night, keep the words plain at every hour. From 1340 px the camp stands among its signs; below that the signs stand in front of it; on a phone they are five boards, closed until opened.

**The log.** It takes nothing until it is pressed. The letters burn as they are typed, a wrong one is struck through and reversed, and Escape leaves it. A finished log lights the fire or feeds it, and names the author, the speed, and the accuracy.

**The plate and the closing line** stand on the near ground, the plate on a line of its own.

**The standard of the art** (the owner, December 23, 2026: "The quality standard for the art in this footer should be the same art quality found in the fireworks game session"). The country and the camp's goods are painted plane by plane on canvases (`foot/paint.js`), by the ways of that game's places: a paint for each thing, which the hour lights and the distance fades; lamps that throw a pool of light on what is near; water that shows what stands over it; and leaves, grass, and snow made of many small marks. The sky, the gorilla, the fire, and whoever comes by stay drawings. The planes are painted one at a time with a rest between, so that no key waits, and again only when the light, the day, or the width changes. The code is the footer's own, since the game's kit is not on main; once it is, the two may share one.

**The motion** (the owner, December 24, 2026: "Yes but is it animated nicely?", and then "yes and make sure things like the flag is also animated with motion"). The fire is drawn frame by frame in a worker (`foot/fire.js`). Whatever would move in life moves, each thing about the point it hangs by or stands on and in a slow time of its own, so that nothing beats together: leaves, lamps, lanterns, kettle, tent, grass, reeds, ripples, boat, smoke, clouds, and flag. The day's weather is the wind (`windOf`). Nothing flashes. The gorilla breathes and blinks, slow and small ("yes definitely"), and nods and winks as before.

**Depth.** The layers part as the page scrolls. The browser does it from the stylesheet, and a browser that cannot simply shows them still.

## What stays true

- Every link is there, one press away on a computer. Without scripts every group is open and the picture is absent.
- Nothing is loaded until the footer is within 600 px of the window. Its room is set by the stylesheet, so nothing moves when it comes. It stops when it leaves the window.
- The home page hides it during a test.
- With motion off, by the switch or the device, the scene is one still picture.
- A screen reader hears the signs, the state of the fire, the line, the closing words, and the plate. The picture is hidden from it.
- A child's place has no friends and no flag on the pole, and the same links as today. A child's own character sits there in what it wears (the owner, December 25, 2026; before that it had no beret): it comes from that computer alone, and nobody else sees it.
- In forced colors the picture goes and each sign has an edge.
- With accounts off there are no friends and no flag.

## What it costs

Measured on December 23, 2026, with `node art/footer/camp/cost.mjs`, on a build with accounts:

| | Today | The camp |
|---|---|---|
| HTML on every page, the row script with it | 5,392 bytes | 2,867 bytes |
| The About page, gzip | 28,627 | 28,485 |
| Stylesheet | in `global.css` | its own, 10,259 bytes, 3,369 gzip |
| Script and drawing, near the footer only, gzip | none | 17,587 |
| Friends and the beret, only where they show, gzip | none | 3,825 |
| Height at 390, 768, and 1440 px, all closed | 398, 499, 476 | 857, 1,002, 838 |

`theme-grid` holds `global.css` under 44 KB gzip and it has little room, so the footer's rules stand in a file of their own, linked just above it. That is not yet tried in a build.

The scene is about 800 elements. An hour's change takes some 7 ms on the build machine and 28 ms with its processor slowed four times; it happens once when the scene is drawn.

**Smoothness.** Everything that moves is a whole layer moved or faded, which the browser does without drawing it again; only the small fire is redrawn. There are five embers, and a second layer of snow only under 1024 px. Measured for 150 frames each, by the time of a middle frame, a slow one (the 95th in a hundred), and the main thread's share:

| | Middle | Slow | Main thread |
|---|---|---|---|
| 1440 px, clear night | 17 ms | 17 ms | 7% |
| 1440 px, snow | 17 ms | 33 ms | 6% |
| 1440 px, snow, processor slowed four times | 17 ms | 33 ms | 21% |
| 390 px, clear, snow, or rain, slowed four times | 17 ms | 17 ms | 21 to 26% |
| Out of view | 17 ms | 17 ms | 1 to 4% |

Before this work the slowed phone in snow took 35 percent, and 1440 px in snow had a middle frame of 33 ms. Every loop stops when the camp leaves the window and when the page is hidden. The script watches 20 frames, one in about eight; if more than a quarter are late, the scene stands still and the visit remembers it. On this machine, which has no graphics chip, it does so in snow at 1440 px. A real phone is still to be tried.

`node art/footer/camp/check.cjs` holds the board to this: 13,824 lights, where the lowest contrast of any word is 5.51 to 1, and 300 states, with no word cut, no sign over another, every target 44 px or more, every group closed at the start, no move when the drawing comes, and no letter taken unasked.

Those are the board's figures. As built, with the painted country, the scripts are about 21 KB gzip and the longest pause was 83 ms on a page the size of a phone with the processor slowed four times.

Not yet tried: a real phone, a screen reader by hand, and Safari and Firefox.

## The releases

1. **The signs.** The markup, the stylesheet, the signs, the closing line, and the plate, on plain ground. Gates: `menu-coverage`, `calm`, `no-cut`, `theme-grid`, `screen-reader`, `keyboard-paths`, `bottom-bar`, `small-details`, `support`, `changelog`.
2. **The camp, still.** The light, the seasons, the moon, the weather, and the gorilla. Gates: `pictures`, `theme-grid`, `no-cut`, and the layout-shift figures.
3. **The log and the fire.** The lines, the typing, and the fire that knows the day. Gates: `keyboard-paths`, `screen-reader`, `voice`, `calm`.
4. **It moves.** The flames, water, weather, and depth, after a reading on real phones. Gates: the motion switch and the device's setting.
5. **The visitors and the days it keeps.**
6. **What is yours.** The keyboard, medal, beret, and flag, then friends; and from December 25, 2026, the person's whole character (the owner: "the gorilla should reflect the users profile with what it's wearing its type etc."). The privacy page says so. Gates: the ones for accounts, in both builds.

A new gate, `npm run footer`, grows from `check.cjs` and measures the built pages. `icons` is not touched: the signs carry words alone.

## Decisions for the owner

The owner said yes to all ten, as recommended, on December 23, 2026. The first five bend a standing rule, and `docs/rules.md` records them.

| | Question | Recommended |
|---|---|---|
| C1 | Full light, or a dozen flat colors? Both are drawn. The rule for a camp's picture is about a dozen flat colors, and the art standard allows no gradient over a whole form. | Full light, for the sky, the glow, and the haze |
| C2 | May the scene move without end while in view? Nothing in the interface does. | Yes |
| C3 | May he nod at each word and wink at the end? He acts only in one game and on the bridge of a class's lesson. | Yes, in a later release |
| C4 | May he have an edge at night, so that he is not lost? Drawn two ways: moonlight on the side away from the fire and firelight on the side that faces it, or paper all round. His ink and paper stay as they are. In dark theme he is light already and needs none. | Yes, the moonlight and firelight |
| C5 | May the calm ceilings rise once? | Yes, by the measured amount |
| C6 | Is this the right height? | Yes on a computer; decide for the phone on a real one |
| C7 | May friends sit at the fire, only from what the browser already holds, and only those who show themselves? | Yes, last |
| C8 | Should the seasons turn over in the south, by the browser's time zone? | Yes |
| C9 | Does a typed log count in Stats or toward the goal? | No |
| C10 | Which days should the camp keep, and has the site a birthday? | The four drawn |

---

## Set aside: his keyboard

Written December 23, 2026, on `task/plan-footer`. A plan with live boards. The owner chose the camp instead that same day. What follows is kept as it was written; the gates named in it apply to the camp too.

The owner's words (December 23, 2026): "the footer is very underwhelming at this time - based on what we've done get back to me with a world class/best in class/sky is the limit footer".

The boards are `art/footer/`: `node art/footer/board.mjs` writes `board.html`, one page where the three directions stand at four widths, in both themes, and in every state, to point at, press, and type in. The owner has it as a private page.

### What the footer is for

A person at the end of a page wants three things: where to go next, given the page they are on; what is new; and a reason to smile. Today's footer gives the first as a list and nothing of the third.

### The three directions

1. **His keyboard (recommended).** The mark is a gorilla whose body is a keyboard in the shape of a G. The footer is that keyboard grown to the width of the page. Its rows are the five groups, its keys are the links, its space bar holds a line to type each day, and one key beside it says where to go next. The release plate stands between his feet, on a line of its own, and the owner's closing line runs under the ground he stands on. On a phone he is close to the mark's own shape, with five closed keys and the space bar.
2. **The camp.** A scene in ink that follows the visitor's hour and month. The fire is laid until the person types that day, lit after a run, and high once they meet their goal. The directory stays in columns under it.
3. **The last line.** One line in large type, new each day, typed in place, above the directory.

Direction 1 takes in the idea of direction 3. Direction 2 is left out of it on purpose: two pictures would fight.

**Why 1.** It is made of the site's own mark, so it could stand nowhere else. The phone's bar is keys already, and the header is being drawn as keys on `task/header-keys`, so the page begins and ends as one keyboard. And it is a directory first: every link the footer has now is on it, one press away on a computer.

### How it is drawn

- **One drawing, at any size.** `art/footer/foot.js` reads the mark's own paths (`lib/og/picture.js`) and lengthens them: points to the right of the back and below the belly move, and the rest stay. The head, the face, and the bandana keep their shapes. The back has a dip and a rise added, since a straight one read as a table.
- **The G.** The board's upper right corner is the mark's own arc, and the notch under it stands beside the second row, as in the mark. The rows shorten to make way for both.
- **The keys** are the phone bar's: the same cap, front edge, plate, press, and time (`--key-cap`, `--key-side`, `--key-plate`, `--key-on-side`, `--t-key`). The page a person is on is the key held down. Words on a dark key fall under 4.5 to 1 in three dark themes, as the header's work found, so the keys take its `--key-word` once that lands. The header's boards (`task/header-keys`, `art/header-keys/`) use the same tokens and the same 10 px corners. The header has three versions and no choice yet; the footer follows the phone bar, which is settled.
- **Ink and paper** follow the theme. The board and its keys are an object, so they carry the bar's tones.
- **No icons on the keys.** Twenty-five words with twenty-five icons is a crowd, and the words are enough.

### How it behaves

- **On a phone** every group is closed until a person opens it. It opens in place as keys, two across, and the body grows with it. The page keeps the bottom bar's room under it, as now.
- **The line.** It takes nothing until the person presses it. Tab goes past it as past any button. Then it is typed in place; Escape leaves it. A wrong letter is struck through and reversed, so color is never the only sign. At the end it names the author and gives the speed and accuracy. Curly quotation marks take the plain key.
- **The lines** are the site's own short quotes, chosen by hand: 277 of the quotes are of the right length today. The build writes them as one small file for each month.
- **Next** is one link, chosen at the build by the page's section. A page may name its own, such as the next lesson.
- **During a test** the home page hides the footer, as now.
- **A child's place** loses the same links as today, and the rows close up. The key for where to go next never names a page a child may not have.
- **Without scripts** the board stands alone with every group open, and the room for the line is kept and empty.
- **In forced colors** the drawing goes, and each key has an edge.

### What it costs

Measured on December 23, 2026, on a build of 4,941 pages, with `node art/footer/cost.mjs`:

| | Today | Direction 1 |
|---|---|---|
| HTML on every page, the row script with it | 5,392 bytes | 3,353 bytes |
| The About page, gzip | 28,627 | 28,581 |
| The About page, brotli | 23,564 | 23,655 |
| Style, minified | in `global.css` | 6,226 bytes in a file of its own, 2.1 KB gzip; `global.css` falls by about 540 gzip |
| Script and drawing, when the footer comes near, gzip | none | 5,734 still; 6,512 moving |
| A month of lines, gzip | none | 1,160 |
| Height at 390, 768, and 1440 px, all closed | 398, 499, 476 | 710, 604, 684 |

The markup is smaller because five copies of one chevron became one mask in the stylesheet. Direction 2's script and drawing are 5,477 bytes gzip.

**The stylesheet stands alone.** `theme-grid` holds `global.css` under 44 KB gzip (45,056 bytes), and it is 44,226 today. With today's footer rules out and the new ones in, it would be 45,241 and fail, before the header's keys ask for about 0.6 KB. So the footer's rules go in a file of their own, linked just above the footer: the browser waits for it only before it draws what follows, so the page above is not held up and nothing shifts. It is one more small request, kept after the first page. This is a plan, not yet tried in a build.

One drawing takes about half a millisecond on the build machine, and it is made again only when the body's size changes. It moves nothing: its room is padding from the first paint. The height is the real price.

`node art/footer/check.cjs` holds the boards to this in 360 states: no word cut, no key over another or off the board, every key 44 px tall or more, every group closed at the start, no move when the drawing comes, and no letter taken unasked.

Not yet tried: a real phone, a screen reader, the site's other themes, and text at twice its size.

### The releases

Each is on its own branch, in both builds, with its What's new entry.

1. **The board.** The rows as keys, the plate, the closing line, and the new markup and style in place of today's. No drawing, so it can be judged as a footer alone. The footer's own stylesheet comes here. Gates: `menu-coverage`, `calm`, `no-cut`, `theme-grid`, `screen-reader`, `keyboard-paths`, `bottom-bar`, `small-details`, `support`, `changelog`.
2. **The gorilla.** `assets/js/foot.js`, asked for when the footer is within 600 px of the window. Gates: `pictures`, so that his paths never drift from the mark's, `theme-grid`, `no-cut`, and the layout-shift figures.
3. **The line.** The months of lines and the typing. Gates: `keyboard-paths`, `screen-reader`, `calm`, `voice`.
4. **Next.** The key, and the pages that name their own. Gates: `menu-coverage`, `calm`, `icons`.
5. **He nods and winks,** only if the owner says so. Gates: the motion switch and the device's own setting, both still.

A new gate, `npm run footer`, grows from `art/footer/check.cjs`, and measures the built pages.

**When the camp is next touched: friends by the one call.** One call draws a person everywhere (`lib/og/look.js`, `drawLook`; the coordinating session in the owner's place, December 25, 2026), and the disc, the header, and the try-ons use it. The friends at the fire do not yet: `foot/mine.js` draws each head with `markSvg` from a picture's id alone, so a friend sits there without what they wear and without their coat, and does not look as on their own page. The next change to the camp moves them to the one call, with the body and what is worn that the account service names beside a picture. The person's own figure there is a body that acts, and stays with the games' figure.

**Gates that must change with it.** `menu-coverage` reads `.site-footer`, its toggles, and the release as the last link, and allows no address twice in the footer; the key for where to go next needs one named exception. `support` looks for `site-footer__links`. `small-details` compares the plate with the one in What's new. `calm` holds a ceiling of words and screens on each page, and a ceiling only goes down: the line and the Next key add about 15 words by my estimate, and the height adds about a third of a screen on a phone, so the owner's yes to this plan must cover that one rise, or room must be found on each page. Keeping today's class names in release 1 spares most of this.

### Decisions for the owner

| | Question | Recommended |
|---|---|---|
| F1 | Which direction? | 1, his keyboard |
| F2 | May the mark's body grow long? His head, face, and bandana keep their shapes. | Yes, in the footer alone |
| F3 | Should he be still, or may he nod at each word and wink at the end? At present he acts only in one game and on the bridge of a class's lesson. | Still first; the wink as a release of its own |
| F4 | Should a typed line count in Stats? | No |
| F5 | Should one key say where to go next, though it may repeat a link? | Yes, one only |
| F6 | Should the newest release's title stand beside the plate? | No |
| F7 | Does the closing line stay? | Yes. Another to weigh: "GuerillaType is free, and it has more to type than anyone will ever finish. Power to the typists!" |
| F8 | Is 710 px right on a phone? | Yes. If not, drop the Next key there first, which saves 64 px |
| F9 | May the calm ceilings rise once for this? | Yes, once, by the measured amount |
