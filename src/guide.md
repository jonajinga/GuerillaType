---
layout: layouts/article.njk
title: "User guide"
eyebrow: "How to use the site"
lede: "A complete walkthrough of every mode, every page, every shortcut. Start anywhere, jump around with the table of contents on the left."
description: "How to use GuerillaType: the kinds of practice, lessons, drills, challenges, your own texts, stats, settings and keyboard shortcuts."
cta:
  title: "Skip the guide"
  body: "Prefer to learn by doing? Jump straight in."
  actions:
    - { label: "Take a 30-second test", url: "/practice/?mode=time&duration=30", primary: true }
    - { label: "Open the lessons", url: "/lessons/" }
---

<div class="guide-search">
  <span class="guide-search__icon" aria-hidden="true">⌕</span>
  <input
    type="search"
    class="guide-search__input"
    id="guide-search-input"
    placeholder="Search this guide…"
    autocomplete="off"
    autocapitalize="off"
    spellcheck="false"
    aria-label="Search the user guide"
  >
  <span class="guide-search__count" id="guide-search-count" aria-live="polite"></span>
</div>
<script type="module" src="/assets/js/guide-search.js?v={{ cssVersion }}"></script>

## Quick start

If you want to skip ahead, here are the three fastest ways to begin.

- **Beginner:** open the [lessons](/lessons/), start with Lesson 1. Each lesson restricts the keyboard to a small key set so you can build muscle memory without distraction.
- **Casual:** hit the home page and type today's quote, or run a 30-second test from the top toolbar.
- **Pro:** jump into [adaptive mode](/practice/?mode=adaptive). The engine builds a model from a handful of runs and starts targeting your weakest keys.

The site never asks you to sign up. Everything you do is saved to your browser's localStorage on this device.

## Practice modes

The practice page lives at [/practice/](/practice/). The toolbar above the text lets you switch modes without reloading.

### Time

Type for a fixed duration (15, 30, 60, 120, or 300 seconds). The most common test format. Words come from your current language list (default: English 1k common words).

Use this mode to measure your current speed.

### Words

Type a fixed count of words: 10, 25, 50, or 100. Ends after you finish the last word.

Use this mode when you want a defined finish line rather than a clock.

### Quote

Type a curated literary quote. Buckets: short (under 80 chars), medium (under 200), long (200 and up), or random. One quote rotates per day across all visitors on the home page.

Use this mode when you want a more rewarding text than random words.

### Zen

Untimed and endless. Stops only when you press `Escape` or close the page. No score pressure, no goal.

Use this for warm-ups, recovery runs, or just typing for its own sake.

### Custom

Type your own text. Drop a `.txt`, `.md`, `.epub` or `.pdf`, or paste a chapter into the textarea. Sanitized, split by chapter where headings can be found, and otherwise chunked into ~500-character segments at sentence boundaries. Up to 12 million characters per text and 60 million in total.

Use this when you want to practice on something you actually want to read.

### Adaptive

The engine watches every keystroke you've ever typed on this device and generates words biased toward the keys and bigrams you struggle with most. Cold start (no data yet) falls back to uniform sampling.

Use this once you've done a few runs in any other mode and want to drill your weak spots.

### Tape

Single horizontal line of words that scrolls left as the cursor advances. Reads like a ticker: your eye locks onto the current word and the next one slides into the anchor position. 15-second sprint by default.

Use this when you want a focused, fast-burst run without the visual noise of multi-line wrapping.

### Idiom + Poem

Random English idiom (with meaning and region) or random public-domain poem. Each run draws a fresh item; tap the chevron next to the chip to open a length or era filter.

Use these for literary variety. Typing a Frost stanza or a Shakespearean sonnet beats yet another lorem-ipsum drill.

## Games

Three typing mini-games at [/games/](/games/), all driven by your missed-words list. The picker pulls from your top mistypes (weighted by miss count) so playing is targeted practice.

### Catch the Word

Words fall from the top of the stage. Type each one before it hits the bottom. Three misses ends the round. A streak multiplier (1.5x to 5x) builds with consecutive catches and color-escalates from accent to orange to red.

### Word Shooter

Words drift across the screen from left to right. Type each to shoot it down before it leaves the frame. Plane-crash explosion animation on catch.

### Endless

Same falling-word mechanic as Catch, but no 3-miss cap. Spawn rate ramps faster. Stops when you stop. Personal high score saved per device.

## Test behavior

[Settings → Test behavior](/settings/#test-behaviour) decides how strict a run is. Nothing here is on unless you turn it on.

- **Stop on error** has two strengths. *Letter* holds the cursor until you hit the right key. *Word* lets you keep typing but will not let you leave the word until it is right.
- **Difficulty.** *Expert* fails a run when you leave a word with a mistake in it; *master* fails it on the first wrong key.
- **Minimum speed, accuracy, burst.** A run that drops under the number ends there. Speed and accuracy are judged from the third word on, so the first second of a run cannot fail it; burst is the speed of each single word.
- **Confidence mode** takes backspace away: *on* stops it at the start of the current word, *max* removes it.
- **Lazy mode** lets you type `e` for `é`. **Strict space** makes a stray space always a mistake, even with Space skips words or Forgive errors switched on. **Blind mode** hides right-and-wrong coloring until the results card.
- **Indicate typos** chooses whether a wrong key replaces the letter on screen, appears beneath it, or is not shown.
- **Quick restart.** Choose Tab, Esc, or Enter as a one-key restart. Tab then Enter always works. With Esc chosen, Esc restarts and no longer ends and saves the run; use Stop for that.

A failed run shows its results card with the reason, and is then forgotten: it is not saved, sets no best, clears no lesson or challenge, and cannot be shared.

On time and words tests the practice bar has **Punctuation** and **Numbers** toggles, which add sentence punctuation and numbers to whatever word list you chose. The results card offers **Next test** (or press Enter), **Repeat** (the same text again), **Practice my mistakes** (a short run of the words you hit a wrong key in; after a run with none, **Practice slow words** takes its place) and **Share**. Everything else is under **Details**: the characters, raw speed and consistency, XP, the speed of each word, the keys that slowed you down, tags, a replay of the run, and the other actions, such as **Practice weak keys**, your stats and feedback. Details stays closed until you open it, and stays open on later runs if you leave it open. New achievements are one line on the card; press it to see the ones the run earned.

On the [Custom](/custom/) page, **Word test** turns any saved text into a word list: repeat, random, or shuffle; limit by words, seconds, or sections; filter words with a regular expression. The filter stays on your device.

## Mobile

On phones, the practice toolbar shrinks to two rows: live stats on top, a single "current mode" summary chip below (e.g. `time · 30s · en-1k`). Tap the chip to open a full bottom sheet with every mode, variant, and source on tap-friendly 44 px chips. Tap the chevron next to time, words or quote in the sheet to expand its options inline.

Typing uses the OS soft keyboard (`inputmode="text"` on the input). Runs never pause while you're typing: the engine refuses any pause request within 450 ms of the last keystroke.

## Lessons

Five hundred lessons in twenty-eight stages take you from two-key home-row drills to fluent typing across the full keyboard, then on through numbers, symbols, code, prose, poetry, and speeches.

Early lessons use only the keys they have introduced. Words come either from a filtered dictionary (every letter must be in the lesson's key set) or, for very small key sets, synthetic random groupings, weighted toward the keys you miss. Later lessons are fixed text. A lesson counts as cleared at 90% accuracy and 18 wpm. Nothing is locked: every lesson opens whenever you like.

How the curriculum runs:

1. **Home row:** the foundation. Lessons 1 to 7.
2. **Top and bottom rows:** the rest of the alphabet. Lessons 8 and 9.
3. **Reach, single-key and confusable-letter drills:** one key at a time, then the pairs fingers mix up.
4. **Bigrams, trigrams, common words and phrases:** the building blocks of real text, then speed builders.
5. **Capitals, punctuation, numbers and symbols.**
6. **Code:** more than thirty languages and tools.
7. **Prose, poetry, speeches, historical documents and specialized formats**, ending in a mastery stage.

Open the [lessons page](/lessons/) to see the whole curriculum at once.

## Drills

Drills are short, repetitive, focused practice on a single key cluster or skill. There are seventy-one, in these families:

- **Rows and hands:** home, top, bottom, left hand, right hand, vowels
- **Alphabet:** mixed, A to Z, Z to A
- **Code micro-drills:** brackets, operators, keywords, arrows, decorators, HTML tags, Tailwind, strings, imports, comments, shell prompts
- **Numpad:** rows, mixed, decimals, phone numbers, math, operators
- **Single fingers, bigrams, trigrams:** one finger at a time, then the pairs and triples that make up most English
- **Shift and real-world text:** acronyms, proper nouns, camelCase, emails, URLs, hashtags, file paths
- **Specialty and speed:** Roman numerals, Greek letters, palindromes, tongue twisters, years, prices, speed bursts

Every drill adds extra repetitions of your weakest characters while still showing every word.

Use drills as warm-ups (30 seconds each) or to recover muscle memory after a slump.

## Challenges

Challenges are practice tests with concrete goals. You either hit the goal or you don't. Bests are tracked locally per profile.

- **Sprint:** 60 seconds, 60 wpm, 95% accuracy.
- **Marathon:** 5 minutes, 50 wpm, 96%.
- **100 Words / 500 Words:** endurance.
- **Quote Chase:** type a literary quote at speed.
- **Mountain Climb:** words get progressively harder as you climb.
- **Pangram Run:** every letter in the alphabet, in one sentence.
- **Numbers Gauntlet:** numbers only.
- **Punctuation Gauntlet:** apostrophes, hyphens, periods.
- **Code Mode:** function, const, return.
- **Zen:** no goal, no end.

Open the [challenges page](/challenges/) to see goals and your current bests.

## Your texts

The [your texts page](/custom/) is where you upload, paste, or save text to type. Three input methods:

- **Drop a file:** a `.txt`, `.md`, `.epub` or `.pdf`. Drag it onto the dashed box, or press Choose a file.
- **Paste:** copy text from anywhere, paste into the textarea, click Save.
- **Title:** give it a name so you can find it later.

What happens to your text:

1. **Sanitized:** `<script>` and `<style>` blocks removed. HTML tags stripped. Entities decoded. Control characters removed.
2. **Normalized:** line endings unified. Runs of three or more blank lines collapsed to two.
3. **Chunked:** split into roughly 500-character segments at sentence boundaries (`.`, `!`, `?` plus optional closing quote or bracket). You'll never split mid-word.
4. **Saved:** in this browser. One text can hold up to 12 million characters, and all your texts together up to 60 million.

To type a saved text: click the "Type" button on its card. Each segment is one practice round.

## Tags, presets and favorites

On a results card, open Details and press a tag to put it on that run and press it again to take it off; Settings → Result tags chooses which tags are offered (up to 16). Settings → Presets saves what you have set now into a slot for a test; Apply puts it back, and Apply and open starts that test. On a quote's page or under Details on its results card, ♡ adds it to your favorites and the stars rate it; press the same star again to clear it. The quotes page's Favorites filter lists them, and Type my favorites practices only those.

## XP and levels

XP = correct characters ÷ 5 × accuracy, times 1 + streak days ÷ 100 (at most 2x at a 100-day streak), plus 50 for the first run of the day. Flagged and failed runs earn nothing. Level L needs 49 × (L − 1) + 100 XP to reach the next.

{% if site.accounts.enabled %}## Leaderboards and public profiles

**Ranked runs.** Open Leaderboards and press Play ranked. Ranked runs need an account at least a day old, use the default settings whatever yours are, have no pause, and end without submitting if you press Esc or Stop. Press Submit to leaderboard on the results card to send the run; the card then shows your rank, or why it was refused.

**Public profile.** Settings → Account → Show a public profile. The page shows the profile that was open when you turned it on; use the button beside the switch to show another one instead. A new handle changes the address, and turning the switch off deletes the page.

{% endif %}## Stats

The [stats page](/stats/) summarizes everything you've typed. Six components:

### Lifetime tiles

Total runs completed, best speed, best accuracy, current daily streak.

### Daily activity grid

GitHub-style heatmap with a Year / Month / Week toggle. Cells are bucketed by total practice time that day. Click any cell to drill into that day's run list with an hourly heat strip showing exactly when you typed.

### Speed trend

Last 30 runs plotted as a line chart. Useful for spotting plateaus.

### Keyboard heatmap

Per-key error rate or speed (toggle), rendered on a layout matrix. Pale keys are clean. The darker a key, the slower or more error-prone it was, scaled against the worst key on the board. Keys with fewer than two samples are left unfilled, so hover a key to read its sample count.

### Slowest keys

Top-12 horizontal bar chart sorted by average key-down time. The keys to focus on next.

### Run detail

Under the numbers, the results card draws your speed second by second. The solid line is net speed so far, the dashed line is the raw pace of each second, and a cross marks a second with a wrong key. Hover, touch, or focus the chart and use the arrow keys to read a second. Under Details, a chart of each word's speed, and then each word tinted by its speed; a wavy underline means a wrong key landed in it, and the line beneath says what you typed. The character line, also under Details, counts correct, incorrect, extra and missed characters as the text stood when the run ended, so a letter you backspaced and fixed counts once, as correct; accuracy is where the wrong key shows.

### History

Every run kept on this device, up to 1,000: sort any column, filter by mode, word list, length, dates or personal bests, save up to eight filters, see a speed histogram, and export the rows that match as CSV. Failed runs are never saved, so they are not in History.

### Recent runs

Last 12 with mode, speed, accuracy, and consistency.

## Settings

The [settings page](/settings/) groups everything tunable.

### Profile

- **Active profile:** switch between profiles (multiple per device).
- **New / Rename / Delete:** basic profile management.
- **Export JSON:** download your full profile as a single file.
- **Import JSON:** load a previously exported profile (merges by id).

### Practice

#### Word list

The pool the engine pulls from in **time**, **words**, and **adaptive** modes. Each option is a different vocabulary:

- **English 1k:** the 1,000 most common English words. The default. Best for warm-ups and pure speed.
- **English 5k:** top 5,000. Adds vocabulary like *infrastructure*, *paragraph*, *generally*. More variety, slightly slower.
- **English 10k:** top 10,000. Includes rarer words. Realistic prose-like distribution; harder for raw speed but better for sustained reading-speed typing.
- **Other languages:** twenty of them: Spanish, Portuguese, French, German, Italian, Dutch, Polish, Swedish, Danish, Norwegian, Finnish, Czech, Hungarian, Romanian, Turkish, Indonesian, Tagalog, Vietnamese, Russian and Ukrainian. Each list holds that language's 1,000 most common words, and fourteen also come as 5,000. The words were counted from sentences written by the contributors of Tatoeba (CC BY 2.0 FR).
- **Code: JavaScript:** real JS tokens. `function`, `const`, `=>`, `return`, `=== null`. Includes braces, semicolons, indentation.
- **Code: Python:** `def`, `if __name__`, `lambda`, `import`. Pythonic syntax with colons, decorators, indentation.
- **Code: HTML:** tags, attributes, common patterns. `<div class="...">`, `<a href="...">`.
- **Code: seventeen more:** TypeScript, CSS, SQL, Bash, Rust, Go, C, Java, C#, Kotlin, Swift, PHP, Ruby, Lua, Dart, YAML and JSON.
- **Punctuation:** focused drill on `. , ; : ? ! ' " ( ) [ ] { } -`. Use this if your error rate spikes on quotes and parentheses.
- **Numbers:** focused drill on the digit row. Phone numbers, mixed integers, decimals.

Quote, your-text, lesson, drill, and challenge modes ignore this setting: they use their own source.

#### Keyboard layout

Thirty-one layouts and a numpad, grouped as QWERTY, national, Cyrillic, Dvorak, Colemak and alternative layouts. The layout decides how the heatmap, the on-screen keyboard and the finger report are drawn, and which finger each key belongs to.

**Emulate this layout** (off by default) goes further: each physical key types the chosen layout's character, whatever your operating system is set to, so you can learn Dvorak or Colemak on a QWERTY machine without installing anything. It covers the plain and Shift layers and composes the layout's dead keys. AltGr characters, phone keyboards, input methods and the games keep using your system layout.

With emulation off, typing uses whatever your system produces, so set this to the layout your system uses and the heatmap will match your fingers.

#### Other

- **Cursor style:** Line, Hairline, Thick, Block, Outline, Box, Underline or Dot.
- **Allow forward typing past errors:** when off, you must correct mistakes before advancing.
- **Show live speed during test:** toggle the live counter in the toolbar.
- **Smooth cursor motion:** the cursor glides between characters, at the speed set in Cursor glide speed. Off feels lower-latency, and a system set to reduce motion gets the instant cursor anyway.
- **Pace cursor:** a second, fainter cursor that moves at your average, your best, or a speed you choose. Race it; it is never recorded.

### Theme

Light / dark toggle, sixty color themes in the header picker (type to filter; arrow keys preview), and the same list under Settings → Preset. Auto-respects `prefers-color-scheme` on first visit; your choice is remembered.

### Danger zone

- **Reset model:** clear per-key and bigram data while keeping runs and bests.
- **Clear all data:** delete everything from this device.

## Keyboard shortcuts

### Practice page

| Shortcut | Action |
| --- | --- |
| `Tab` then `Enter` | Restart current test. Tab arms a "press Enter to restart" prompt; Enter within 2 seconds confirms; any other key cancels |
| `Esc` | End the run, save it, return to the toolbar |
| `Backspace` | Rewind one character |
| `Ctrl + Backspace` | Rewind whole word |
| any printable key | Refocus the typing input |

### Site (works anywhere)

| Shortcut | Action |
| --- | --- |
| `Shift + ?` | Open the keyboard shortcuts overlay |
| `Ctrl + /` | Open the keyboard shortcuts overlay (alternate) |
| `Ctrl + K` | Open site search |
| `Esc` | Close any open overlay or modal |
| `Alt + T` | Toggle day / night theme |

### Quick navigation (Alt + letter)

| Shortcut | Action |
| --- | --- |
| `Alt + H` | Home |
| `Alt + P` | Practice page |
| `Alt + L` | Lessons |
| `Alt + D` | Drills |
| `Alt + C` | Challenges |
| `Alt + Q` | Quotes |
| `Alt + B` | Library |
| `Alt + S` | Stats |
| `Alt + U` | User guide |
| `Alt + X` | Your texts |

`Alt + R` (the legacy restart shortcut) was retired because it collides with overlay tools like NVIDIA GeForce. Use `Tab` then `Enter` instead.

## Fullscreen

There's a fullscreen toggle in the site header (immediately right of the Settings cog). It calls the standard browser Fullscreen API and works on the home page, practice page, library, and any other page. `F11` is also honored by the browser.

## Contribute hub

The [contact page](/contact/) is where you report a problem, suggest an idea or something to type, leave a review, say thanks or ask a question. It is one form: choose what you would like to do, and it shows only the fields that choice needs. It sends through Web3Forms straight to me, with no signup and no captcha, and an email address is asked for only if you want a reply.

- **Suggest something to type:** a quote, a poem, an idiom, a parable, a book or a drill. Texts must be in the public domain.
- **Leave a review** or **say thank you:** they appear on [the reviews page](/reviews/) or [the thanks wall](/thanks-wall/) only if you tick the box that allows it.

Every list in the library has a "Suggest a..." button that opens the contact page at the matching choice, and "Send feedback" on the practice page opens it with your test filled in.

## Completion tracking and reset

When you finish typing a quote, idiom, parable, poem, or book paragraph it gets marked complete on your profile, but only if you actually typed all the way through (`endCursor >= targetLen`) at 80%+ accuracy. The two-condition gate prevents partial runs from racking up false ✓ marks.

- In the library's lists, completed rows show a green ✓, a "Type again" button, and a per-row "Reset" action.
- A summary at the top of each list shows total completed and offers a "Reset all (N)" affordance when applicable.
- On book detail pages, a "Reset progress" button next to "Continue typing" deletes all paragraph progress for that book.

All confirmation prompts use the styled modal system (focus-trapped, theme-aware, cancel button auto-focused on destructive actions).

## Profiles

Multiple profiles per device. Each profile has its own:

- Settings (theme, layout, language, freedom, cursor style)
- Lifetime totals (runs, characters, time, best speed, streaks)
- Per-key and per-bigram timing model
- Run history (last 1,000)
- Daily activity buckets
- Achievements
- Saved texts

Switch profiles in Settings. The practice page reads from and writes to the active profile.

To move profiles between devices: Export JSON on device A, then Import JSON on device B. Profiles merge by id; new ones get appended.{% if site.accounts.enabled %} Or sign in on both and add the profile to your account, and it stays the same on each.{% endif %}

## Privacy

{% if site.accounts.enabled %}Signed out, nothing leaves your device unless you press Share. Signed in, your profiles also go to your own account.{% else %}Nothing leaves your device unless you press Share.{% endif %} The one thing running in the background is aggregate page-view analytics, which carries no personal data and nothing you typed.

- {% if site.accounts.enabled %}Accounts are optional, and signing in needs no password: Google, GitHub, or a link sent to your email.{% else %}No accounts. No signup. No email collection.{% endif %}
- {% if site.accounts.enabled %}No cookies for tracking or fingerprinting. Signed in, one cookie holds your session; the [privacy page](/privacy/#if-you-sign-in) says what else signing in involves.{% else %}No cookies for tracking, sessions, or fingerprinting.{% endif %}
- I count visits with Umami, which uses no cookies, collects no personal data, and does not follow you from site to site.
- Share links: numbers and a public content id in the address; the words of one of your texts, a keystroke replay when a run has one, and the practice settings the run used, only after the `#`, which browsers never send to this site. The link carries them wherever you send it, and anyone with the link can read it.

See [Privacy](/privacy/) for the full breakdown.

## Troubleshooting

### The practice text is blurry

Click the text or press any key. The input has lost focus. The blur is intentional so you know to refocus.

### Paste doesn't work

Paste is intentionally blocked. Pasting would let you "type" thousands of words instantly and skew your stats.

### My run was flagged as "suspect"

Runs over 250 wpm are flagged and excluded from "best" totals. If you're genuinely that fast, [tell me](/contact/).

### The heatmap shows the wrong keys

Set Settings → Keyboard layout to the layout your operating system uses. With emulation off, what you type is whatever your system produces, and the layout setting only decides where the heatmap and the on-screen keyboard draw each key. With **Emulate this layout** on, the setting also decides what each key types.

### My data disappeared

Browser data clears can delete localStorage. Always Export JSON if you want a backup. Switching browsers also means a fresh start (bring your JSON across).

### The site won't load

Try a hard refresh (Ctrl+Shift+R). If that doesn't help, open dev tools, check for errors, and [file a bug](/contact/) with the error text and your browser version.

## Where to go next

- New here? Open [Lesson 1](/practice/?lesson=1).
- Looking for a quick warm-up? [30-second test](/practice/?mode=time&duration=30).
- Concerned about privacy? [Privacy](/privacy/).
- Found a bug? [Contact form](/contact/).
