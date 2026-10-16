---
layout: layouts/article.njk
title: "Features"
eyebrow: "What ships"
lede: "Everything that's built into GuerillaType today. No paywalls, no premium tier — every feature is available to every visitor on every device."
description: "Complete feature list: practice modes, adaptive engine, custom text, stats dashboard, profiles, themes, keyboard layouts."
cta:
  title: "Try it now"
  body: "All features are available immediately. No signup, no install."
  actions:
    - { label: "Start a quick test", url: "/practice/", primary: true }
    - { label: "Take a lesson", url: "/lessons/" }
---

## Practice modes

Pick one from the toolbar above the typing surface, or land directly via deep-link from anywhere on the site. On mobile, tap the "current mode" summary chip to open the full picker as a bottom sheet.

- **Time** — type for 15, 30, 60, 120, or 300 seconds. The most common test format. Punctuation and Numbers toggles in the practice bar work on any word list.
- **Words** — type a fixed count of 10, 25, 50, or 100 words, with the same two toggles.
- **Quote** — type a curated literary quote in short, medium, or long length buckets, or let it pick at random.
- **Tape** — single horizontal line of words that scrolls left as the caret advances. 15-second sprint by default; reads like a ticker.
- **Idiom** — random English idiom with attribution.
- **Poem** — random public-domain poem.
- **Zen** — untimed, endless. Stop when you stop. Good for warm-ups.
- **Adaptive** — generates words biased toward the keys and bigrams you struggle with most.
- **Custom** — type your own text. Drop a `.txt`, `.md`, `.epub` or `.pdf`, or paste a chapter.

## Test behaviour

Make a run as strict as you like, from one card in [Settings](/settings/#test-behaviour). Every default is the forgiving behaviour the site started with.

- **Stop on error** — Letter holds the caret until you press the right key. Word lets you keep typing but will not let you leave the word until it is right.
- **Difficulty** — Expert fails a run when you leave a word with a mistake in it. Master fails it on the first wrong key.
- **Minimums** — set a minimum speed, accuracy, or per-word burst, and a run that drops under it ends there.
- **Confidence mode** — takes backspace away, either past the current word or entirely.
- **Lazy mode, strict space, blind mode** — type e for é; make a stray space always count as a mistake; hide right-and-wrong colouring until the results card.
- **Quick restart** — choose Tab, Esc, or Enter as a one-key restart. Tab then Enter always works.

A run that breaks a rule you set is shown as failed and then forgotten: not saved, no personal best, nothing cleared, nothing shared. The results card can repeat the same text, or start a short run of the words you missed or typed slowest.

## Games

When drills start to feel like chores, the games give your fingers the same work in another form. Each game keeps your best score in this browser.

- **Catch the Word family** — classic, endless, shooter, asteroids, bomb, tower, combo sprint, and stroop. Words fall or drift; type each before it gets away. Power-ups: type `freeze` to stop time, `clear` to wipe the screen.
- **Race** — beat a ghost typist at 40, 60, 80, or 100 wpm.
- **Boss Battle** — every word deals damage, every miss heals the boss.
- **Hangman Speedrun**, **Word Snake**, **Word Tetris**, **Memory Type**, **Story Mode**, **Punctuation Storm**, **Bigram Drill**.

Visible combo multiplier (1.5x at 5 caught, 2x at 10, 3x at 20, 5x at 40) and score-pulse animation on every catch. "New best!" overlay at round end when you beat your record.

## Lessons

Five hundred lessons in twenty-eight stages, from the home-row anchors through the full keyboard, numbers and symbols, common bigrams and trigrams, then code in thirty languages, prose, poetry, speeches, and specialised formats. Early lessons restrict the typing surface to a focused key cluster and generate drills or filtered words from those keys only, weighted toward the ones you miss. Clear 90% accuracy at 18 wpm to mark a lesson done; nothing is locked.

## Drills

Seventy-one drills: finger rows, alphabet runs, single-finger and bigram drills, numpad, code micro-drills, Shift work, real-world text (emails, URLs, file paths), and speed bursts. Each adds extra repetitions of your weakest characters. Targeted muscle-memory exercises in 30 seconds.

## Thirty-eight challenges

- **Sprint / Marathon** — 60 s at 60 wpm, 95%; 5 min at 50 wpm, 96%.
- **50 / 100 / 200 / 500 / 1000 Words** — endurance tests.
- **Lightning 15, Blitz 30, Two Minutes, Ten Minutes, Hour of Power** — timed runs.
- **Perfect 100, Precision Run, Stop on Error, No Backspace, The Comeback** — accuracy under constraint.
- **Bronze to Diamond speed tiers** — 40 to 130 wpm.
- **Quote Chase, Long Quote, Poetry Run, Famous Speech, Pangram Run, Mountain Climb** — curated text.
- **Numbers Gauntlet, 100 Numbers, Punctuation Gauntlet, Symbols Only, Code Mode, Code Marathon, Uppercase Sprint, Alphabet Sprint, Numbers + Alphabet, Zen** — the specialist set.

Bests are tracked per profile.

## Adaptive engine

A rolling per-character and per-bigram model. Every keystroke records:

- error rate (Laplace-smoothed for low-sample keys)
- average key-down time normalized against your overall average
- bigram timing for transition pairs (`th`, `er`, `qu`)

The word picker uses a weighted roulette-wheel sampler against a 1k/5k/10k common-word list, biasing toward words that contain your weakest keys and bigrams.

Cold start (no data yet)? Falls back to uniform sampling.

## Custom text

Drop a `.txt`, `.md`, `.epub` or `.pdf` file, or paste any text into the textarea. Sanitized (HTML and scripts stripped, smart punctuation normalised, OCR artefacts cleaned on request), split by chapter where headings can be found, and otherwise chunked into ~500-character segments at sentence boundaries. Up to 12 million characters per text and 60 million in total, held in IndexedDB. Any saved text can also be used as a word test: in order, random, or shuffled; limited by words, seconds, or sections; with an optional filter on which words are drawn.

## Stats dashboard

D3-driven visualizations, lazy-loaded; hand-rolled SVG fallback if D3 fails to fetch.

Every results card, and every shared run with a replay, draws the run second by second (net speed, raw pace and the seconds with a wrong key), counts the characters as correct, incorrect, extra and missed, and tints each word by how fast it was typed. History, on the stats page, holds every run kept on the device, up to a thousand, in a sortable table with filters, up to eight saved filters, a speed histogram and a CSV export made in your browser.

- **Lifetime totals** — sessions, characters typed, total practice time, best wpm, best accuracy, daily streak.
- **WPM trend** — last 30 sessions as a line + area chart with rolling-mean overlay.
- **Daily activity** — Year / Month / Week toggle. Click any day cell to drill into that day's session list with hourly breakdown.
- **Keyboard heatmap** — per-key error rate or speed, toggleable.
- **Per-finger errors** — error rate × avg key time for all 10 fingers.
- **Per-key bars** — slowest keys, sortable.
- **Character report** — sortable per-character table: samples, errors, error %, avg ms, last seen.
- **Lesson trends** — WPM line per lesson across attempts.
- **Missed words** — top 20 words you struggle with most. "Practice these" CTA routes to the adaptive picker over missed-only.
- **Recent sessions** — last 30 with mode, wpm, accuracy, sparklines.
- **Achievements grid** — every achievement, earned or still to come, for speed, accuracy, streaks, volume, endurance, variety, mastery, time of day, and a few surprises.
- **Mode bests** — personal best wpm/accuracy per mode + duration.

## Profiles

Multi-profile per device. Each profile has its own settings, stats, model, and progress; custom texts are shared by every profile on the device. Switch via the settings page; export the full dataset to JSON; import on another device.

## Languages

Word lists in twenty languages besides English: Spanish, Portuguese, French, German, Italian, Dutch, Polish, Swedish, Danish, Norwegian, Finnish, Czech, Hungarian, Romanian, Turkish, Indonesian, Tagalog, Vietnamese, Russian and Ukrainian. Each has its 1,000 most common words, and fourteen have 5,000, counted from sentences written by the contributors of [Tatoeba](https://tatoeba.org) and shared under CC BY 2.0 FR; each list's page credits them. Twenty code lists sit beside them, from JavaScript, TypeScript and Python to YAML and JSON. Ignore capitalization folds case the way each language does, so Turkish keeps its dotted and dotless i apart.

## Themes &amp; layouts

Light + dark + system preference, with a no-flash inline script in `<head>`, sixty colour themes (each checked for contrast at build time) with a searchable picker in the header, and a custom theme builder with a contrast check. Twenty-nine typing fonts, many with Cyrillic and Vietnamese letters, or any font installed on your computer; a font size and a line width; eight caret shapes with an adjustable glide; a pace caret to race; live speed, accuracy and burst readouts; ten synthesised key sounds, error sounds and a time warning.

Thirty-one keyboard layouts and a numpad: QWERTY and its national variants (UK, AZERTY, QWERTZ, Spanish, Italian, Brazilian ABNT2, Nordic, Danish, Norwegian, Polish, Czech, Hungarian, Turkish Q), Russian and Ukrainian, Dvorak with its left-handed, right-handed and programmer variants, Colemak and Colemak-DH, Workman, Norman, and the newer alternatives: Halmak, Engram, Graphite, Canary, Gallium, Sturdy and Semimak. The heatmap, the on-screen keyboard and the finger report follow the layout you choose, and fingers are counted by physical key, so on Dvorak an o counts for the left ring finger. Typing uses whatever your system produces, unless you switch on **Emulate this layout**: then each physical key types the chosen layout's character, so you can practise Dvorak on a QWERTY machine. Emulation covers the plain and Shift layers and the layout's dead keys; AltGr characters, phone keyboards and input methods keep your system layout.

## XP, profiles and leaderboards

Every saved run earns XP, more for accuracy and for a long streak, plus a daily bonus, and your level shows on the results card, the stats page and the menu.{% if site.accounts.enabled %} Signed in, you can turn on a public profile at your handle's address with your level, streak, bests and activity, numbers only and off until you choose; and play ranked runs on four leaderboards, a daily one among them, where every number is measured by the server from the run's keystrokes, every entry has a public replay, and one button takes all your entries down.{% endif %}

## Tags, presets and favourites

Tag runs from a fixed list of words and filter your history by them. Save up to eight settings presets. Favourite and rate quotes, then type only your favourites. Announcements arrive in an inbox with an unread count on the menu. All of it lives in your profile{% if site.accounts.enabled %}, and syncs with it if you sign in. Follow people by their exact handle; mutual follows are friends{% endif %}.

## Privacy by default

{% if site.accounts.enabled %}No account needed, and nothing is locked behind one. Signed out there is no database entry for you and no cookie: everything lives in your browser's localStorage on this device. Signed in, the profiles you choose are kept in your account as well, so they follow you between devices.{% else %}No accounts. No database. No cookies. Everything lives in your browser's localStorage on this device.{% endif %} The site runs [Umami](https://umami.is/) for cookieless aggregate analytics. What you type never leaves your browser unless you press Share, and a share link carries numbers and a public content id where a server can see them; a custom text's words ride after the `#`, which browsers never send to this site. [Privacy](/privacy/) spells it out.

## Mobile

- World-class toolbar: stats row + "current mode" summary chip that opens a bottom-sheet picker covering every mode, variant, and source.
- OS soft keyboard typing on practice + games (`inputmode="text"`, never `inputmode="none"`).
- Pause guard at the engine level — soft-keyboard taps can never pause mid-typing.
- Service-worker auto-update: new builds reach phones without manual cache clears.

## Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| `Tab` then `Enter` | Restart current test (two-key combo, 2-second arming window) |
| `Esc` | End the session, save it, return to the toolbar |
| `Backspace` | Rewind one character |
| `Ctrl + Backspace` | Rewind whole word |
| `Ctrl + K` | Open site search |
| `Shift + ?` | Show full shortcut overlay |
| `Alt + T` | Toggle day / night theme |
| `Alt + H` / `P` / `L` / `D` / `C` / `Q` / `B` / `S` | Quick-jump to Home / Practice / Lessons / Drills / Challenges / Quotes / Library / Stats |
| any printable key | Refocus the input on practice screens |

## Library + per-paragraph book progress

The `/library/` corpus ships full Project Gutenberg books split into ~500-character paragraphs. Per-paragraph progress is tracked locally — open a book days later and "Continue typing" picks up where you left off. Reset button per book wipes that book's progress without touching the rest of your data.

## Completion tracking

Every quote, idiom, parable, poem, and book paragraph you type all the way through (at 80%+ accuracy) gets a green ✓ on the corpus list pages. Per-row "Reset" undoes individual completion; "Reset all (N)" clears every completion for that kind. Esc-bailing partway through never marks an item complete.

## Contribute hub

Eight Web3Forms-backed forms at [/contribute/](/contribute/) let users suggest content (quotes, books, parables, idioms, poems, drills) or send feedback (testimonials, thanks notes). No signup, draft autosave, URL-param prefill from corpus pages. Approved testimonials appear on [/reviews/](/reviews/), approved thanks notes on [/thanks-wall/](/thanks-wall/).

## Blog + RSS

Notes on building GuerillaType at [/blog/](/blog/) — feature announcements, design decisions, the occasional rabbit hole. Atom RSS feed at [/feed.xml](/feed.xml). Each post has a sticky TOC, reading-progress bar, social-share row, prev/next nav, and a drop cap on the first paragraph.

## Fullscreen

A fullscreen toggle button sits next to Settings in the site header. Uses the standard browser Fullscreen API; `F11` works too.

## Accessibility

I want everyone who types to be able to use this site. It is not all the way there yet, so here is where it stands.

- Text meets the contrast the accessibility guidelines ask for (WCAG 2.2, level AA) in every theme, and every build checks it. In a few themes, typed and untyped text are still too alike; I am fixing those.
- Every page has a link that skips straight to the main content, and a visible ring shows where the keyboard is.
- The site is built to work with the keyboard alone, and you can always leave the typing area with Escape, or by pressing Tab twice.
- If your system asks for less motion, the site's animations stop. Some scrolling and the games do not follow it yet.
- Settings has high-contrast light and dark themes, and fonts made for easy reading, such as Atkinson Hyperlegible and Lexend.
- Screen readers can read the site's pages, but not yet the typing test itself. That is the next large piece of work.

If anything gets in your way, please tell me on the [contact page](/contact/).
