# The typing page's speed on a phone

Written December 24, 2026. Approved the same day. Step 0, the gate, comes first and changes nothing of the site. Steps 1 to 5 follow, one release each.

The front page and `/practice/` are one page, the typing test, so all of this holds for both.

## What is wrong

The page asks for 326 scripts before it is at rest. When it scored 99 to 100 on a phone ([app.md](app.md), section 5) it had 72. No single release did this: each new thing on the results card, each game of words, each part of a keyboard brought a file or two, and they are all asked for at once.

What it costs, on a local build of December 24 with accounts on, over HTTP/2, on a phone slowed four times (the middle of three visits, first paint and words of the same visits):

| Line | First paint | Words on the screen | Typing engine starts |
|---|---|---|---|
| 1.6 Mbps, 150 ms | 1.2 s | 1.7 s | 6.9 s |
| 9 Mbps, 60 ms | 0.5 s | 1.7 s | 2.5 s |

A person does not lose what they type before the engine starts. The page keeps each key with its time, and the engine types them in when it comes. This was tried on the slow line: 455 letters in six runs, typed straight through the engine's start, with slips and Backspaces, on a phone and a computer, in timed tests, a quote, and a word test. Every letter counted, in its place, and the clock started at the first key. What is missing until the engine starts is everything else: the live speed, the keyboard under the text, and the sounds of the keys.

## The rules for every step

1. A thing loaded later is never late at the moment it is asked for. It is fetched as soon as the engine has started and the page is quiet, and not first when it is wanted. If it is wanted sooner, the page waits for it and shows nothing broken.
2. A key typed early is never lost, moved, or counted twice.
3. Nothing moves on the page when a part arrives.
4. A person whose choice needs a part at the start, such as a keyboard under the text or a puzzle in the address, gets it at the start.
5. With the line gone after the page has loaded, a run still ends with its whole card and is still kept. So a part that has not come yet must not stop a run from being saved.
6. Each step is one release, measured in turn against the build before it, and can be taken out alone.

## The steps, by what they save

Counted from the import lines of the built site, each file compressed as the host sends it. The page's scripts and all they import are 282 files and 647 KB today. The rest of the 326 are asked for by the scripts as they run. The table takes one step after another.

| Step | What loads later | Files left | KB left |
|---|---|---|---|
| | Today | 282 | 647 |
| 1 | What the end of a run needs | 218 | 490 |
| 2 | Puzzles, dictation, endurance, and speech | 201 | 459 |
| 3 | The pieces: quotes, dialogue, dictionary, lessons, challenges | 188 | 428 |
| 4 | The keyboard under the text, the hands, and the keys on the screen | 151 | 343 |
| 5 | Modifiers' window, sharing a test, tags, pins, background sound | 139 | 324 |

Step 1, built on December 26, 2026, left 235 files and 520 KB, not 218 and 490: the depot, what is worn, and a few others are wanted at the start by the keyboard and the picture, and stayed.

Step 2, built on December 26, 2026, left 228 files and 502 KB. Speech stays in the first load, since the test reader is there for every screen reader and the rest shares its files.

These are what the import lines allow at most. A file that turns out to be needed at the start stays, and the table is corrected.

At 1.6 Mbps, 157 KB takes about 0.8 seconds to send and 323 KB about 1.6. That is the gain to expect in when the engine starts. It is arithmetic and not a measurement.

### Step 0. The gate, before anything moves

`first-load`, new, over HTTP/2:

- a ceiling on the number of scripts and their KB asked for before the engine starts, for the timed test, a quote, a lesson, a puzzle, and a book. It only goes down, as the ceilings of `calm` do;
- keys typed from the moment the words show, straight through the engine's start, on the slowed line: each counts, in order, and the clock starts at the first;
- the cases not tried yet: a ranked run, a book taken up again at its place, a signed-in person, and a page whose engine draws another text than the first paint did.

### Step 1. The end of a run

**What:** achievements, percentiles and boards, missions, the depot's coins, coaching, the results card's parts, the fireworks of a best, breaks, and what is sent when a run is over (34 imports, 64 files, 157 KB). They become one part, `pages/practice-end.js`.
**First wanted:** when a run ends. The shortest run is a few words, so it is fetched once the engine has started, before anybody could finish.
**What a person would notice:** the engine starts sooner. On a very slow line a run of a few words might wait a moment for its card.
**The hard part:** saving. The run must be kept before the card's part is needed (rule 5), so what saves a run stays in the first load. Some of these files are also asked for elsewhere at the start: the depot is, by the keyboard's parts.
**Held by:** `first-load`, `results-card` and its parts, and a run of three words finished on the slowed line and with the line cut.

### Step 2. Puzzles, dictation, endurance, and speech

**First wanted:** when a mode or the address asks for one, or a screen reader's level is on.
**What a person would notice:** choosing a puzzle for the first time on a slow line takes a moment. The address of a puzzle loads it at the start, as now.
**Held by:** the gates of those modes, each opened by its address and by the bar.

### Step 3. The pieces

**First wanted:** when a quote, a dialogue, a word of the dictionary, a lesson, or a challenge is chosen or named in the address.
**What a person would notice:** nothing on the timed test. In a piece's own page nothing changes.
**Held by:** `early-paint`, which compares the first paint with the engine's text in each mode.

### Step 4. The keyboard under the text

**First wanted:** at the start by whoever has it on; otherwise when it is switched on.
**What a person would notice:** a keyboard that is on must keep its room on the page while it loads.
**The hard part:** the colors of the fingers and the keyboard's sound share these files.
**Held by:** `practice-shift`, for the room, and the keyboards' own gates.

### Step 5. The small parts

**First wanted:** when their button is pressed, or a sound is on.
**What a person would notice:** nothing, if they are fetched when the page is quiet.
**The hard part:** the first key's sound. It must be ready with the engine, so the keys' sounds stay where they are unless a trial shows otherwise.

## What else holds the page

- `pages/practice-boot.js` alone is 83 KB as sent, an eighth of all the scripts. The steps above make it smaller only where code moves out with its imports. Dividing it further is work for later, and its own plan.
- About 123 scripts come with every page of the site, from `main.js` and the layout: `/about/` asks for that many. Search and sharing are 28 KB of them and are wanted only when they are opened. That would help every page, and it belongs to a second plan once this one has shown its worth.
- Joining the files into fewer was tried in haste on December 24, and the trial page did not run, so nothing is known of its gain. The site has no bundler by choice ([architecture.md](../docs/architecture.md)), and this plan does not need one.

## Decided, December 24, 2026

1. **After a run of a few words on a very slow line, the lower parts of the card may come a moment late.** Speed, accuracy, and the actions show at once, and the rest has its room kept, so nothing moves. The parts are asked for as soon as the engine is ready and the line is quiet. If a part cannot be fetched at all, the run is still saved whole, with its coins, missions, and achievements counted once and no more. A check holds this with the line cut after the last key.
2. **The aim:** the engine starts within 5 seconds on the slow line and 2 on the faster, and `lighthouse` gives 95 for the page on a phone. It is an aim and not a promise. Each step reports what it truly gave, and if the five fall short, the scripts that every page loads come next.
