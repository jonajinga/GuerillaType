# GuerillaType

The brief for the maintainer's coding sessions, loaded at the start of each. People should start with `CONTRIBUTING.md`; `docs/rules.md` gives the rules below with their reasons and history, and `npm run rules` keeps the two lists the same.

A free typing tutor at guerillatype.com: an Eleventy 3 static site with pages and data in `src/`, plain ES modules in `src/assets/js/`, and output in `_site/`. Cloudflare Pages deploys `main` on every push. Optional accounts live in `workers/api/` (a Worker) and `functions/` (Pages functions); the live site is built with `GT_ACCOUNTS=1`.

## Start here

- Read `notes/working-method.md`, then the newest `notes/handoff-*.md`.
- `TODO.md` holds decided work in priority order; `plans/` holds each plan, its phases and its open decisions; `docs/` explains the code, the data, the gates and the runbook.
- Plan, review every diff and decide in the session's own model; agents on smaller models write code from exact briefs and run gates. Do small jobs directly.
- Pose questions as the work goes, each with a reason and a recommended choice.
- Keep the handoff current, and show the owner the work with screenshots on a private page.
- In a cloud container, run `npm ci` at the root and in `workers/api`, and set `GT_CHROMIUM_PATH=/opt/pw-browsers/chromium`. Never print the environment's variables or their values (`env`, `printenv`, `set`): test for one by its name, as in `[ -n "$NAME" ]`.

## Commands

- `npm run build` builds everything; `OG_SKIP=1` skips the link-preview cards. `npm run dev` serves it.
- Gates are `scripts/check-*.mjs`, each with an npm script of the same name. Most need a served build: `python3 -m http.server 8765 -d _site`, then `BASE_URL=http://127.0.0.1:8765 npm run <gate>`. See `docs/gates.md`.
- Before a push to main, run only the gates the change needs, in both builds: `npm run release-check -- --only=a,b`. The whole run (`npm run release-check`) is for a change that reaches every page, such as the layout, the build or the engine.
- Work ahead in a git worktree while a gate run reads a tree. `look` needs the real fonts and is skipped where their host cannot be reached.

## Every release

- Work on a `task/<name>` branch, run its gates, then merge to main, which is live within minutes. A commit message says why, not only what.
- For every change a visitor would notice, add an entry to `CHANGELOG.md` and a public What's new entry, `src/changelog/release-<number>.md`, in the same commit: a date, the next `order`, a title, labels from `src/_data/changeLabels.js`, and short lines that start `New:`, `Better:` or `Fixed:`, with nothing behind the scenes. A line true only with accounts sits inside `{% if site.accounts.enabled -%}`; an entry about accounts alone says `accounts: true`; a lettered release goes in `LETTERED` in `scripts/check-changelog.mjs`.
- `npm run calm` holds a ceiling for each page (`plans/quiet.md`); a ceiling only goes down.
- `npm run words` holds a ceiling on the words of the whole interface, each different string once, since the site will be translated (`plans/fewer-words.md`); it only goes down. Say a thing in the words the site already has for it, and make a line with a value in it one string.
- `npm run anchors` fails if an id on Settings or a heading in the guide is lost without an alias. A gate reads a page made of parts through `scripts/lib/page-source.mjs`.

## Rules that never bend

The owner's standing decisions.

- Free, with one gift link to Ko-fi. Giving buys, unlocks and marks nothing, and every feature stays there for everyone. One campaign a year, from Giving Tuesday to December 31, the same for everyone (`plans/support.md`). A child's place on a shared computer is the one exception (the owner, December 23, 2026): it has no boards, strangers, friends, chat, sharing, model's answers, or giving (`src/_data/childAway.js`), and the campaign does not show there.
- Accounts are optional and lock nothing. Handles are generated, never typed. The one typed handle is the founder's in chat, set from the desk, kept in the account service, never the owner's personal name, and never written into the repository or the built site as the founder's. The owner's GitHub account name may stand where it is.
- Every feature and notification starts on, including what shows a person to others. Each can be turned off, and the privacy page says how. The yearly campaign banner has no switch, and neither has the lock on an adult's place while a child's place is on the computer (the owner, December 23, 2026).
- Never copy code from other typing sites or from any GPL or AGPL source; learn from ideas, write every line fresh.
- What's new never names Apple: the design's working name stays in the plans.
- The roadmap and the changelog are public pages. Internal stats, the owner's desk and the owner's notes stay off the public site.
- Every sentence on the site must be true in both builds, with accounts on (`GT_ACCOUNTS=1`) and off.
- A sentence that a gate pins changes in the same commit as the gate.
- Icons are our own only: the family in `art/icons/` (`art/icons/STANDARD.md`). Every link's icon is the one its address has, no two addresses share one, and none is traced from another set or a logo; `npm run icons` checks it. No color emoji anywhere. A drawing that shows something, such as the mascot or a stretch, is a picture and is allowed. For giving, use the family's heart beside the words, never alone, and no Ko-fi logo.
- In games, sounds start on, low, with a switch on every start screen; a stage is painted in full color, to the standard in `plans/games-art.md` (the owner, December 23, 2026), and the words, plates, and marks over it keep to five colors; the mascot may act in Keep the Fire (`docs/rules.md`, December 22, 2026), and so may the player's own gorilla in the redrawn games: Typing Race, Typing Golf, Boss Battle, Boss raid, Tug of War, Skyline Guard, Star Shooter, Catch the Word, Punctuation Storm, and Ciphers (the owner, December 24, 2026). The clearing of Keep the Fire is painted in full color, lit by its fire, and its words and marks keep five colors; its keeper is the player's own gorilla (the owner, December 23, 2026). The bridge in a class's lesson is such a stage: the gorilla crosses it, and it makes no sound (the owner, December 23, 2026). A lesson's place in First keys is such a stage too, painted in full light, and drawn flat where a device falls behind and in print (the coordinating session, in the owner's place, December 26, 2026). A camp's picture may use about a dozen flat colors, its people sit in it as still pictures, and a head may turn to face the fire (the owner, December 23, 2026).
- A picture story (`/picture-stories/`) is drawn in about a dozen flat colors of its own in each theme; it may have a few low sounds, which start on, with a switch on its page; and the gorilla stands on its first page and its last, never between (the owner, December 23, 2026). A unit of a subject (`/courses/`) is drawn and sounded the same way, without the gorilla. It teaches and never advises, and every sentence, term, and question in it is read against its sources by somebody who did not write it (`npm run courses`).
- The footer is a camp at the foot of every page (`plans/footer.md`; the owner, December 23, 2026). Its scene is drawn in full light: its colors blend by the hour, with a glow and a haze, beyond a dozen flat ones. It may move without end while it is in view, and is still with motion off and on a device that falls behind. What would move in life moves there, each thing in a slow time of its own and by the day's wind, and the fire's light never flashes (the owner, December 24, 2026). The gorilla lives there: he breathes and blinks, slow and small (the owner, December 24, 2026), he may nod as a line is typed and wink when it is done, and at night moonlight and firelight edge him. He is the person's own character, in what their picture wears but its frame, in a child's place too (the owner, December 25, 2026), and stands in their own body and stance once they have made one (the owner, December 26, 2026). His ink and paper still follow the theme. Its weather is the date's and is never called the weather outside.
- Avatars and quarters items may take any color the site offers, and every color offered must read in both themes (`art/STANDARD.md`; `npm run palette`). The bandana's eight colors are free. A further color is an item, sold for GuerillaCoin: it is held and never worn, and it colors the bandana, the cloth of a hat, and a scarf; a solid bandana gives its color the same way (the owner, December 13, 2026; the coordinating session in the owner's place, December 25, 2026). The mascot's ink and paper follow the theme; only the bandana and the orangutan's orange hair (#B0521F) keep their color. A coat for a person's own character is a measured pair, a fur for a light ground and one for a dark, and every thing worn is measured on each (`npm run body-worn`); other colors stay as they are (the coordinating session in the owner's place, December 25, 2026).
- The beret (release 135) keeps its red and gold. It is sold as a Unique item at 400 coins and traded like any other, as are the olive, navy and sand berets.
- The repository is public. It names no other typing site, no person and no business, and does not talk about money; `npm run public-clean` checks every file and the built site against `scripts/lib/public-clean-terms.json`. The exceptions:
  - the privacy page names the model provider behind Ask the guide, and the browsers' speech services;
  - Ko-fi's name and the gift wording, only in the files listed under `support`;
  - other typing sites' names, only in the files listed under `compare` (`plans/compare.md`). A paid plan may be named there with what it adds, never its price, and every cell holds only what was seen on that site, with the day it was checked;
  - a site's name in `sitemap.xml` and `indexnow/pages.json`, only inside a `/compare/<slug>/` address;
  - people of the public record, in the files of Off the Earth alone, listed under `exceptFiles` (`plans/off-the-earth.md`): each named for what they did, as an agency's own page names them, and drawn as a figure, never a likeness (the owner, December 24, 2026).
- Partner keyboards are bought or earned with GuerillaCoin only, never money, as every keyboard is, and are open to everyone. A partner's keyboard is one definition (`art/keyboards/schema.json`) kept in the account service and added from the desk. Its name shows on that keyboard's own card and plate, served when the page loads, and never enters the repository or the built site. The terms of a partnership never appear on the site. Examples use a made-up maker.
- Keyboards are owned, not worn in the body: the gorilla always holds the G board. A keyboard a person owns sits on their desk, skins the live keyboard and the key map in Stats, and shows on their profile, in any layout the site offers, by default the one they type on.
- One black button on a page (the owner, December 23, 2026): the filled button is the one thing the page asks for, every other action is quiet, and a bare underlined link that stands as an action is a quiet button. A window over a page keeps its own. `npm run one-button` counts them, and `npm run one-button-signed` on the pages of a person signed in; its list of pages still to come only shrinks.
- Text is never cut off. A name, a title, a caption or a label wraps onto another line, with no ellipsis and no clipping. Only text a person typed into a field may scroll inside it.
- The fewer words on a page, the better, so that the site is easier to put into other languages (the owner, December 23, 2026). Take a sentence out where the page is clear without it, or draw it; say the same thing in the same words everywhere; and never build a sentence from pieces. Names a screen reader needs, what an error says to do next, and what a page says about privacy, giving, coins, or deleting stay.
- The contact form and live chat, while the founder is online, are the only ways to reach the owner. No email address on the site, ever, and nothing that invites people to email.
- Open to contributors. Everything the project made, the code, the words, the name, the mascot and the pictures, is CC0. Issues and pull requests are open; only the maintainer merges. The repository speaks only to GuerillaType's own features and never alludes to another typing site, directly or indirectly, except on the comparison pages and in About's one line.
- The word filter applies to word lists, lessons, drills and games (`src/assets/js/engine/wordfilter.js`). It never touches public-domain books, quotes, idioms, poems or parables, or a person's own texts.

## How the site is written

`plans/copy.md` is the full guide, and `npm run voice` enforces it.

- Plain words in the manner of Strunk and White: short sentences, active voice, no hype, no jargon. Pages speak as the owner ("I"); buttons, labels and messages have no speaker.
- American spelling, the serial comma, "and" rather than "+" or "&", dates as "November 7, 2026". No em or en dashes in the site's own words; literature keeps its real dashes and curly quotes. Straight quotes in `<kbd>`, code and anything the reader types. Titles of works in italics or quotation marks by the Standard Ebooks rule.
- One word for one thing: test or run (never session), cursor (never caret), your texts (never custom text), personal best, stats (never dashboard or insights), and delete only when something is gone for good. Write the person's unit after a number, wpm by default, and "speed" otherwise.
- A count shown to visitors is computed from the data or left out.
- Errors say what happened and what to do next.
