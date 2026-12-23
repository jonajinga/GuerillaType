# The footer: his keyboard

Written December 23, 2026, on `task/plan-footer`. A plan with live boards. Nothing is built in the site until the owner chooses.

The owner's words (December 23, 2026): "the footer is very underwhelming at this time - based on what we've done get back to me with a world class/best in class/sky is the limit footer".

The boards are `art/footer/`: `node art/footer/board.mjs` writes `board.html`, one page where the three directions stand at four widths, in both themes, and in every state, to point at, press, and type in. The owner has it as a private page.

## What the footer is for

A person at the end of a page wants three things: where to go next, given the page they are on; what is new; and a reason to smile. Today's footer gives the first as a list and nothing of the third.

## The three directions

1. **His keyboard (recommended).** The mark is a gorilla whose body is a keyboard in the shape of a G. The footer is that keyboard grown to the width of the page. Its rows are the five groups, its keys are the links, its space bar holds a line to type each day, and one key beside it says where to go next. The release plate stands between his feet, on a line of its own, and the owner's closing line runs under the ground he stands on. On a phone he is close to the mark's own shape, with five closed keys and the space bar.
2. **The camp.** A scene in ink that follows the visitor's hour and month. The fire is laid until the person types that day, lit after a run, and high once they meet their goal. The directory stays in columns under it.
3. **The last line.** One line in large type, new each day, typed in place, above the directory.

Direction 1 takes in the idea of direction 3. Direction 2 is left out of it on purpose: two pictures would fight.

**Why 1.** It is made of the site's own mark, so it could stand nowhere else. The phone's bar is keys already, and the header is being drawn as keys on `task/header-keys`, so the page begins and ends as one keyboard. And it is a directory first: every link the footer has now is on it, one press away on a computer.

## How it is drawn

- **One drawing, at any size.** `art/footer/foot.js` reads the mark's own paths (`lib/og/picture.js`) and lengthens them: points to the right of the back and below the belly move, and the rest stay. The head, the face, and the bandana keep their shapes. The back has a dip and a rise added, since a straight one read as a table.
- **The G.** The board's upper right corner is the mark's own arc, and the notch under it stands beside the second row, as in the mark. The rows shorten to make way for both.
- **The keys** are the phone bar's: the same cap, front edge, plate, press, and time (`--key-cap`, `--key-side`, `--key-plate`, `--key-on-side`, `--t-key`). The page a person is on is the key held down. Words on a dark key fall under 4.5 to 1 in three dark themes, as the header's work found, so the keys take its `--key-word` once that lands. The header's boards (`task/header-keys`, `art/header-keys/`) use the same tokens and the same 10 px corners. The header has three versions and no choice yet; the footer follows the phone bar, which is settled.
- **Ink and paper** follow the theme. The board and its keys are an object, so they carry the bar's tones.
- **No icons on the keys.** Twenty-five words with twenty-five icons is a crowd, and the words are enough.

## How it behaves

- **On a phone** every group is closed until a person opens it. It opens in place as keys, two across, and the body grows with it. The page keeps the bottom bar's room under it, as now.
- **The line.** It takes nothing until the person presses it. Tab goes past it as past any button. Then it is typed in place; Escape leaves it. A wrong letter is struck through and reversed, so color is never the only sign. At the end it names the author and gives the speed and accuracy. Curly quotation marks take the plain key.
- **The lines** are the site's own short quotes, chosen by hand: 277 of the quotes are of the right length today. The build writes them as one small file for each month.
- **Next** is one link, chosen at the build by the page's section. A page may name its own, such as the next lesson.
- **During a test** the home page hides the footer, as now.
- **A child's place** loses the same links as today, and the rows close up. The key for where to go next never names a page a child may not have.
- **Without scripts** the board stands alone with every group open, and the room for the line is kept and empty.
- **In forced colors** the drawing goes, and each key has an edge.

## What it costs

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

## The releases

Each is on its own branch, in both builds, with its What's new entry.

1. **The board.** The rows as keys, the plate, the closing line, and the new markup and style in place of today's. No drawing, so it can be judged as a footer alone. The footer's own stylesheet comes here. Gates: `menu-coverage`, `calm`, `no-cut`, `theme-grid`, `screen-reader`, `keyboard-paths`, `bottom-bar`, `small-details`, `support`, `changelog`.
2. **The gorilla.** `assets/js/foot.js`, asked for when the footer is within 600 px of the window. Gates: `pictures`, so that his paths never drift from the mark's, `theme-grid`, `no-cut`, and the layout-shift figures.
3. **The line.** The months of lines and the typing. Gates: `keyboard-paths`, `screen-reader`, `calm`, `voice`.
4. **Next.** The key, and the pages that name their own. Gates: `menu-coverage`, `calm`, `icons`.
5. **He nods and winks,** only if the owner says so. Gates: the motion switch and the device's own setting, both still.

A new gate, `npm run footer`, grows from `art/footer/check.cjs`, and measures the built pages.

**Gates that must change with it.** `menu-coverage` reads `.site-footer`, its toggles, and the release as the last link, and allows no address twice in the footer; the key for where to go next needs one named exception. `support` looks for `site-footer__links`. `small-details` compares the plate with the one in What's new. `calm` holds a ceiling of words and screens on each page, and a ceiling only goes down: the line and the Next key add about 15 words by my estimate, and the height adds about a third of a screen on a phone, so the owner's yes to this plan must cover that one rise, or room must be found on each page. Keeping today's class names in release 1 spares most of this.

## Decisions for the owner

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
