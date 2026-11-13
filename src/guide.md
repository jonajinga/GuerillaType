---
layout: layouts/article.njk
title: "User guide"
description: "How to use GuerillaType, and what it is: every kind of practice, the lessons, drills, challenges and games, the library, your own texts, stats, settings, sharing, privacy, and answers to common questions."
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
- **Casual:** open the [home page](/) and start typing. The first test is 30 seconds, timed; the mode bar above the text changes it, and your last choice is kept for next time.
- **Pro:** jump into [adaptive mode](/practice/?mode=adaptive). The engine builds a model from a handful of runs and starts targeting your weakest keys.

The site never asks you to sign up. Everything you do is saved to your browser's localStorage on this device.

<h2 id="about">About this site</h2>

<h3 id="who-it-is-for">Who it is for</h3>

Anyone who types and wants to type better: a beginner learning the home row, a typist trying to break 70 wpm, a programmer practicing code, a writer warming up, a student getting ready for a typing test, or someone curious how fast they are. The site does not ask who you are or what you are working toward. Pick a test, type, see where you stand, and type another.

<h3 id="why-it-exists">Why it exists</h3>

Typing is one of the most used skills there is and one of the least taught. Most free typing tutors are either dated or tied to platforms that collect data they do not need. GuerillaType is meant to be the one worth using: a test that starts with your first key, lessons in order, practice that adapts to your weakest keys, and any text you bring to type. It is calm and fast, and {% if site.accounts.enabled %}signed out, {% endif %}nothing leaves your device unless you press Share, look up a Wikipedia article, or choose a background picture from another site.

<h3 id="free">Free</h3>

- **Free, with no payments of any kind.** Every feature is there for every visitor, and there is no advertising.{% if site.accounts.enabled %} An account is optional and locks nothing.{% endif %}
- **In the public domain.** The site's own words (this guide, the lessons and drills it wrote, and the rest of its copy) are dedicated to the public domain under CC0 1.0, so you may copy, change and use them for anything. The books, word lists, fonts, recordings and pictures keep their own licenses, listed on the [license page](/license/).
- **Nothing hidden.** The [privacy page](/privacy/) says exactly what is recorded, every text names its source, and your profile exports as plain JSON whenever you like.
- **The best support is feedback.** Tell the site what works and what does not, through the [contact page](/contact/).

<h3 id="site-accessibility">Accessibility</h3>

Everyone who types should be able to use this site. It is not all the way there yet, so here is where it stands.

- Text meets the contrast the accessibility guidelines ask for (WCAG 2.2, level AA) in every theme, and every build checks it. In a few themes, typed and untyped text are still too alike; those are being fixed.
- Every page has a link that skips straight to the main content, and a visible ring shows where the keyboard is.
- You can use the site with the keyboard alone, and you can always leave the typing area with Escape.
- If your system asks for less motion, the site's animations stop. In the games the words still fall and the cars still move, since that is the game, but nothing else does. Some scrolling does not follow it yet.
- Settings has high-contrast light and dark themes, and fonts made for easy reading, such as Atkinson Hyperlegible and Lexend.
- [Spoken words](/settings/#spoken-words), in Settings under Accessibility, has your browser read the text aloud as you type, in a voice on your device. With it on, a screen reader is told only when a test starts and ends, so two voices never talk at once.
- The typing test is built so a screen reader can follow it, and the site's own checks of it pass. Testing with real screen readers is still to come; if you use one and something gets in your way, say so through the [contact page](/contact/).

<h2 id="new-to-touch-typing">New to touch typing</h2>

<h3 id="where-to-start">Where to start</h3>

1. **Find the home row.** Put your left index finger on F and your right index finger on J; both keys have a small bump you can feel. The other fingers rest on D, S, A, and on K, L, and semicolon, and your thumbs rest on the space bar. After every reach, your fingers come back to these keys.
2. **Take Lessons 1 to 9 in order.** [Lesson 1](/practice/?lesson=1) uses only F and J, and each lesson after it adds a few keys: the home row first, then the top and bottom rows. Pass each with 90% accuracy at 18 wpm. Both numbers are low on purpose: they ask whether your fingers know the keys, not whether you are fast. If you catch yourself looking at the keyboard, slow down.
3. **Take a one-minute test.** When those nine lessons feel easy, run a [one-minute timed test](/practice/?mode=time&duration=60). The number at the end is your starting speed, and [stats](/stats/) keeps every run after it.

Type a little every day. Twenty minutes a day for two weeks does more than four hours on a Saturday, and the streak on the stats page counts the days for you.

<h3 id="posture-and-the-keyboard">Posture and the keyboard</h3>

- **Sit upright with your feet flat.** If they do not reach the floor, use a footrest or a stack of books.
- **Put the screen at eye level.** The top of the screen should be about level with your eyes when you sit up straight. On a laptop that usually means raising the screen and using a separate keyboard.
- **Hold your hands above the keys.** Keep your forearms level or sloping slightly down and your wrists straight. Let your hands hover while you type; a wrist rest is for the pauses between runs.
- **Rest your index fingers on F and J.** Find the bumps without looking and your hands are in place.

Pain in the wrists, forearms or fingers usually means bent wrists, raised shoulders, or too long without a break. Stop, stretch, fix the chair or the screen, and come back. Pain that returns the next day, or lasts more than a few hours, is worth a visit to a doctor.

Take breaks. Every twenty minutes, look at something twenty feet away for twenty seconds. Every hour, stand up and walk for a minute.

<h3 id="accuracy-before-speed">Accuracy before speed</h3>

Every key you press practices something. At 88% accuracy you practice the wrong motion on about one key in eight, and it becomes a habit. So slow down until the mistakes stop, and let speed come back on its own.

Aim for 96% accuracy or better. The [stats page](/stats/) shows the accuracy of every run; while yours is below 96%, make the next run slower. To make each mistake cost you at once, set **Stop on error** to *Letter* in [Settings → Typing test](/settings/#test-behaviour): the cursor will not move past a wrong key until you type the right one.

## Practice modes

The [home page](/) and the [practice page](/practice/) hold the same test. The mode bar above the text sets it up: the mode (time, words or quote, and after a thin line zen, adaptive and letters, which are practice), the length for that mode, a custom length of your own, punctuation and numbers, the word list, and the rules, named in one word: standard, assisted, strict, expert, or master. Press that word to change the rules in **Test rules**. Beside them sit Restart and More, which holds pause, end test, auto-advance, tape, search, test rules, typing settings, this guide, and feedback.

More also holds **Quick settings**: the theme, the background picture, the sound (the key sound and the background sound, each with its volume), the typing font and size, the live readouts, the on-screen keyboard, how the text looks, and the pace cursor. Each opens a short list in its place, with the common choices; Settings has all of them. A choice there is the same setting as in Settings, saved and shown at once. Quick settings is in the menu before and after a run, not during one, so nothing moves under your fingers. With the keyboard, the right arrow opens a list, Escape closes it, and Escape again closes the menu.

The address follows your choice, the word list, punctuation and numbers included, so a test can be bookmarked or sent to someone and opens the same. The rules never go in the address. An address opens its test without changing your own choices; choose a list or switch punctuation or numbers in the bar to keep that choice. Your last mode and length are kept for your next visit.

While you type, the bar fades and only the time or the words left stay above the text; move the mouse and it comes back, with **Pause** and **End test** in place of the mode choices, beside Restart. Pause stops the clock until you press a key; End test shows your results, as `Esc` does; Restart starts again, as `Tab` then `Enter` does. The mode choices come back when the run ends. A lesson, drill, book, text of your own, challenge or ranked run has no mode choices, only Restart and More.

### Tests and practice

A timed, word or quote test chosen in the mode bar is a test, and a test keeps a personal best. Everything else is practice: zen, adaptive, letters, lessons, drills, challenges, books, your texts, poems, idioms, parables, Practice my mistakes, and Type this test on a shared run's page. Practice is saved and counts toward your stats, XP, and streak, but it never sets a personal best. Difficulty and the minimums in **Test rules** apply to tests only, unless you add a kind of practice to them (see Test behavior, below).

A test sets a personal best only when you type it to its end, it is at least 15 seconds or 10 words long (a quote may be any length), and you did not pause it. A timed test with no key in its last 5 seconds sets none, and neither does **Repeat**, which types the same words again. A test that sets no best is still saved, and the results card says why.

Each setup keeps its own personal best. A setup is the kind and length of the test, its word list, punctuation and numbers, British spelling, its rules, and your keyboard layout: a 60-second test on English 1k with punctuation is one setup, and the same test without punctuation is another. The rules are one of five words. A test is *assisted* when any assist is on (forgive errors, space skips words, ignore capitalization, skip punctuation or lazy mode); otherwise it is *expert* or *master* by its difficulty; otherwise *strict* with Opposite-hand Shift on, or *standard*. When a test beats the best for its setup, the results card says **New personal best**, and the stats page lists every best under **Personal bests**. Every best kept before November 1, 2026, was removed, because those were kept by mode and length alone and runs that were not tests could set them. A word test longer than its list repeats the list in a new order, so it always has every word you asked for.

A quote also keeps a best of its own, for each set of rules and each layout. The same rules decide it, with one difference: **Repeat** may set it, since typing the same quote again is how you beat your time on it. The results card says your best on the quote, and the stats page lists each quote's best under **Quotes**, by its first words and its author.

### Time

Type for a fixed duration: 15, 30, 60 or 120 seconds, or a custom length from 5 to 3,600 seconds. The most common test format. Words come from your current language list (default: English 1k common words).

Use this mode to measure your current speed.

### Words

Type a fixed count of words: 10, 25, 50 or 100, or a custom count from 1 to 1,000. Ends after you finish the last word.

Use this mode when you want a defined finish line rather than a clock.

### Quote

{% if held.passages %}Type a curated literary quote. Lengths: short (under 80 characters), medium (under 200), long (under 400), very long, or any. **Very long** is a passage of 400 to about 2,000 characters from a book, a story or a speech on this site, chosen to read well on its own; **any** is a short, medium or long quote.{% else %}Type a curated literary quote. Lengths: short (under 80 characters), medium (under 200), long (under 400), or any.{% endif %} One quote a day is the same for everyone: Today's quote, in the Practice menu.

**Previous quote** and **Next quote** sit beside Restart, and on a phone in a row over the quote. Previous quote goes back through the quotes you have had in this tab, and Next quote goes on again; past the newest, Next quote picks a new one of the length you chose, as Restart does. The card's Next quote does the same, and Details has Previous quote.

**Search quotes**, the magnifying glass beside them (or "search quotes" in Search), finds a quote by its words, its author, its work or its year, with a length filter and **Only my favorites**. Choose one and it starts at once. From the box, Down moves into the list, Up and Down move along it, Enter types the quote, and Esc closes.

A restart picks another quote of your length. With Settings → Restart → **Repeat quotes** on, a restart in the middle of a quote brings the same quote back instead, as a fresh try that can set a best; before the first key, or once the quote is finished, a restart still moves on.

Use this mode when you want a more rewarding text than random words.

### Zen

Untimed and endless. Stops only when you press `Escape` or close the page. No score pressure, no goal.

Use this for warm-ups, recovery runs, or just typing for its own sake. Zen is practice, so it sets no personal best.

### Custom

Type your own text. Paste a chapter, or add a plain-text, Markdown, Word, OpenDocument, RTF, web page, EPUB or PDF file. It is split by chapter where headings can be found, and into segments of about 500 characters at the ends of sentences. Up to 12 million characters per text and 60 million in total.

Use this when you want to practice on something you actually want to read.

### Adaptive

The engine watches every keystroke you've ever typed on this device and generates words biased toward the keys and bigrams you struggle with most. Cold start (no data yet) falls back to uniform sampling.

Use this once you've done a few runs in any other mode and want to drill your weak spots. Adaptive is practice, so it sets no personal best.

The model keeps a rolling average of your speed and errors for every character and every pair of letters, and a key with few samples is smoothed toward the average so one slip does not dominate. After a few runs the heatmap on the [stats page](/stats/) shows the keys you struggle with, and adaptive words lean on those keys.

### Letters

[Letter practice](/practice/?mode=letters) teaches the keyboard a letter at a time. You start with six letters and type words made of those letters alone. When every unlocked letter is fast and accurate enough, the next letter unlocks and joins the words. The letter you are least sure of, the *focus letter*, is in every word, so it gets the most practice. A run lasts about 45 seconds at first: as many words as your unlocked letters take that long at your own speed, and **Lesson length** in Settings changes it. Its results card says which letters gained confidence this time and how many still stand between you and the next letter, and **Next lesson** starts the next one. Letters is practice, so it sets no personal best; it counts toward your stats, XP and streak like any other run, and shows in [Stats](/stats/) as Letters.

- **The order.** The letters unlock in the order your language uses them most, read from its word list. The first six are the common letters that make the most real words together, with a little preference for the home row of your keyboard layout, so the order differs between QWERTY, Dvorak and Colemak.
- **The words.** Most are made up: each letter follows the two before it the way it does in the language's own words, so they sound like the language. Once enough real words use only your unlocked letters, real words join them. Every word goes through the same word filter as the word lists.
- **Confidence.** Under the text, each unlocked letter has a bar for its confidence: its speed as a share of your target speed, held back when its accuracy is under your target accuracy. A full bar means the letter is ready. A letter needs 25 presses before it is judged, and the last 60 presses of each letter count, the newest most. The focus letter is underlined; the locked letters are faint.
- **The target.** 35 wpm and 95% accuracy for every letter at first. Change them in [Settings](/settings/#letters), in your own speed unit. There too, **Unlock every letter** unlocks them all at once, and **Reset letter progress** starts again from six.
- **Language and layout.** Progress is kept for each language and each layout in each profile, and syncs with your account if you have one. The word list in the mode bar picks the language; a list that is not a language, such as code or numbers, uses English.

The results card says when a letter unlocks, which letter is next, and lists each unlocked letter's speed, accuracy and confidence under **Each letter**.

### Tape

A single line of words that scrolls left as the cursor advances, like a ticker. It is a way of showing a test, not a test of its own, so it is in More (and in the phone's sheet, under Display), and it is remembered. It works for every test but a ranked run: a timed or word test, zen, adaptive or letter practice, a quote, a lesson, a drill, a challenge, a book page, a poem, idiom or parable, and your own texts, whose paragraphs run on along the line. An older link with `?mode=tape` still opens a timed test on tape.

### Idioms and poems

An idiom (with its meaning) or a public-domain poem is typed from its page: press Type on any entry on the [idioms](/idioms/) or [poetry](/poetry/) page.

## Dictation

The [dictation page](/dictation/) has a voice on your device read a quote or a list of words aloud, a part at a time, while the text stays hidden. You type what you hear. A letter shows once you type it right, and a wrong letter shows as a red mark, without the letter. Choose a sentence at a time, with a long one cut every 12 words, or a few words at a time, five at most; a word list is always read a few words at a time.

**Say it again**, or <kbd>Shift</kbd> <kbd>Enter</kbd>, repeats the part. **Show the word**, or <kbd>Ctrl</kbd> <kbd>Enter</kbd>, shows the word you are on, for a word you cannot make out or one that sounds like another. At the end the card shows the whole text, with each word that had a mistake underlined and each word shown to you in italics, and counts the words typed with no mistake.

A voice says neither punctuation nor capitals, so both are passed over for you unless you choose to type them. With them passed over, the run counts as assisted and keeps bests of its own. The speed counts the time you spend listening. The key hints on the keyboard and the hand guide stay off while the text is hidden. Only voices that run on your device are used, so the text never leaves it; choose the voice and its speed under [Spoken words](/settings/#spoken-words). A browser that cannot speak, or has no voice for the text's language, says so and shows the text instead.

## Endurance

The [endurance page](/endurance/) starts a long run: 5, 10, 20, 30 or 45 minutes, 1, 2, 4, 8, 12 or 24 hours, or until you stop. The words come from the word list chosen in the test bar, without end. Every minute of typing gives a split, that minute's speed and accuracy, and a quiet line under the text says how the last one went against the one before. Paused time never counts, and hiding the tab pauses the run. The screen stays on while you type, where your browser allows it.

Take a break whenever you need one, for food, sleep or a wash, and for as long as you like: press Pause, or close the page. The run is saved in this browser every few seconds, and opening the same length again within seven days offers **Resume**: the run goes on from the same character with the time it had left, and its card counts the whole run. Every hour of typing, the line under the text says a break is welcome. The card shows each minute as a bar and in a table, and says whether your second half was faster than your first, a negative split.

Your endurance best for each length is set by a run typed to its end, breaks and all, since only typing time is measured; the card says how long you typed and how many breaks you took. A run you stop before its end is still saved and counts toward your stats.

## Games

The [games page](/games/) holds the site's four typing games, and each keeps your personal best in every mode. It is in the Learn menu, with the lessons, drills, and challenges. Press **Play a random game** there if you cannot choose.

- **Catch the Word:** words fall; type each before it lands. The first letter you type picks the word. Classic has three lives, Sprint lasts 60 seconds, and Defuse gives you one word at a time with a bar that runs out.
- **Typing Race:** race a ghost that types the same text at 40, 60, 80 or 100 wpm, or at the speed of your fastest win.
- **Boss Battle:** five bosses in a row. Type each word before the boss's bar fills, or lose one of your three hearts. Normal or Hard.
- **Punctuation Storm:** fragments full of punctuation fall in lanes; type each exactly. Mixed, Prose or Code.

In every game a wrong key is counted and not typed, so there is nothing to delete; accuracy is your right keys out of all your keys, and speed counts the time from a word's first letter to its last (in Typing Race, the whole race). Press <kbd>Escape</kbd> or Pause to stop; leaving the page or closing your phone's keyboard pauses too. On a phone the game fills the screen above the keyboard, and the site's own typing keyboard works in the games when it is turned on (Settings, Keyboard). A round with fewer than 10 right keys is not kept. Games keep their own personal bests and achievements, and add nothing to your level or XP. Stats, under Games, shows each game and mode: your best score, the rounds you kept, your wins and when you last played.

Catch the Word, Typing Race and Boss Battle use the common words of your word list's language, so with Spanish 5k chosen the words are Spanish. A list that is not a language's, such as code or numbers, means English, and so does a language whose list has too few words of the lengths a game needs{% if held.rtl %}, or one written right to left{% endif %}; the game's start screen says when that happens. In these games a plain letter types its accented form, so `e` types `é`, and the accented key works too. Punctuation Storm has its own fragments.

## Test behavior

[Settings → Typing test](/settings/#typing-test) decides how strict a run is. Nothing here is on unless you turn it on. The same rules, and the assists, are one press from a test in **Test rules**: press the rules word in the mode bar, or choose Test rules in More. A change there is a change in Settings, and the test starts again with it.

- **Stop on error** has two strengths. *Letter* holds the cursor until you hit the right key. *Word* lets you keep typing but will not let you leave the word until it is right.
- **Difficulty.** *Expert* fails a run when you leave a word with a mistake in it; *master* fails it on the first wrong key.
- **Minimum speed, accuracy, burst.** A run that drops under the number ends there. Speed and accuracy are judged from the third word on, so the first second of a run cannot fail it; burst is the speed of each single word.
- **Difficulty and minimums in practice.** Difficulty and the three minimums apply to tests. Check a kind of practice to have them apply there too: {% for g in ruleGroups %}{% if loop.last %}or {% endif %}{{ g.noun }}{% if not loop.last %}; {% endif %}{% endfor %}. Nothing is checked at first, so a lesson, a drill, or a book page never fails for a test's minimum unless you choose it. A lesson still needs {{ course.passAcc }}% accuracy at {{ course.passWpm }} wpm to pass. The other rules here, the assists included, apply to practice as they do to tests. A challenge never uses your difficulty or minimums: it is judged by its own rules and goal. A ranked run uses the default settings.
- **Confidence mode** takes backspace away: *on* stops it at the start of the current word, *max* removes it.
- **Delete on error** makes a wrong key erase itself, so you type it again: *Letter* erases the wrong letter, *Letter and the one before* the letter before it as well, and *Word* the word typed so far. The *hard* choices go further on a word's first letter: they also take back the space before it, so the cursor jumps back to the end of the word before; confidence mode keeps the word before. The key still counts as a mistake. With Stop on error set to *Letter*, the cursor still waits where it is; Forgive errors and Space skips words do nothing while it is on. It does not change the rules' word.
- **Opposite-hand Shift** counts a capital only when you hold the Shift on the other hand from its letter, the way touch typists are taught: the right Shift for A, the left Shift for J. A capital typed with Caps Lock counts as wrong. The hand is the one your keyboard layout gives the letter, the emulated layout when emulation is on, and only a physical keyboard is judged. A test with it is *strict*, with bests of its own, unless it is assisted, expert or master; under expert or master a wrong Shift fails the test as any wrong key does. The results card says how many capitals used the wrong Shift. Ignore capitalization turns it off.
- **Lazy mode** lets you type `e` for `é`. **Strict space** makes a stray space always a mistake, even with Space skips words or Forgive errors switched on. **Blind mode** hides right-and-wrong coloring until the results card.
- **Indicate typos** chooses whether a wrong key replaces the letter on screen, appears beneath it, does both (what you typed in the letter's place, the letter under it), or is not shown. **Hide extra letters**, under More settings, stops a letter typed where a space belongs from being drawn under the space.
- Under More settings too: **Ignore a space before a word** makes a space typed before a word's first letter do nothing, as other typing tests do unless their strict space is on (strict space here overrides it); **Lock words typed right** stops Backspace at the start of a word when the word before it was typed right; and **Quick end**, on at first, ends a word test, a quote or any other text on its last letter, right or wrong. Turned off, when the last word has a mistake the cursor waits at the end: Space finishes the run as it is, and Backspace lets you put it right.
- **Minimum burst for long words:** with *Flex*, a word longer than five letters may be 10 percent slower than the minimum burst for each letter over five, down to half of it.
- **Quick restart.** Choose Tab, Esc, or Enter as a one-key restart. Tab then Enter always works. With Esc chosen, Esc restarts and no longer ends and saves the run; use End test, in More, for that.
- **Repeat quotes.** Off by default. On, a restart in the middle of a quote brings the same quote back.
- **Restart paragraph.** In a book, a poem, or one of your texts, Tab takes the cursor back to the start of the paragraph you are typing and keeps what you typed before it; Tab then Enter still restarts the whole text. Choose Off to have Tab work there as Quick restart says. See [Restart and skip in a long text](#restart-and-skip-in-a-long-text).

A failed run shows its results card with the reason, and is then forgotten: it is not saved, sets no best, clears no lesson, and cannot be shared. A lesson, drill, or other practice that fails also says that you chose to have your difficulty and minimums apply to it.

On time and words tests the practice bar has **Punctuation** and **Numbers** toggles, which add sentence punctuation and numbers to whatever word list you chose. The results card offers **Next test** (or press Enter), **Repeat** (the same text again), **Practice my mistakes** (a short run of the words you hit a wrong key in; after a run with none, **Practice slow words** takes its place), and **Share**. Everything else is under **Details**: the characters, raw speed and consistency, XP, the speed of each word, the keys that slowed you down, tags, a replay of the run, and the other actions, such as **Practice weak keys**, your stats and feedback. Details stays closed until you open it, and stays open on later runs if you leave it open. New achievements are one line on the card; press it to see the ones the run earned. On other kinds of test the first button says what comes next: **Next quote**, **Next poem**, **Next idiom** or **Next parable** for another piece, **Drill again**, **New words** for a lesson, **Try again** for a challenge, and **Next page** or **Next paragraph** in a book. Where only the same text can come next, a lesson that sets its own text or a text of yours in one part, the first button is **Repeat**.

**Share** copies a link to the run on a computer, and opens your phone's share menu on a phone. A run of a public text, such as a word list, a quote, or a lesson, may get a short link, which keeps the run on this site for a year; **Delete this link**, in the share sheet or beside the run on your stats page, deletes it sooner. A run of one of your texts keeps the long link, with its words after the #.

On the [Custom](/custom/) page, **Word test** turns any saved text into a word list: repeat, random, or shuffle; limit by words, seconds, or sections; filter words with a regular expression. The filter stays on your device. To type a list of your own words in an ordinary time or word test, make one under [Your word lists](#your-word-lists).

## Test modifiers

{% if held.modifiers %}A modifier changes a test's words, its view, its keys, or how the words reach you. Press the wand after the rule word in the mode bar, or choose **Modifiers** in More; [Settings → Typing test → Modifiers](/settings/#modifiers) has the same switches. Several can be on at once. A run with any modifier on is labeled with it on its card and in your history (**with backward, mirrored**), sets no personal best and earns no speed achievement. Its share link carries the modifiers, so **Type this test** types it under them, and the address carries them too.{% else %}A modifier changes a test's words, its view or its keyboard layout. Press the wand after the rule word in the mode bar, or choose **Modifiers** in More; [Settings → Typing test → Modifiers](/settings/#modifiers) has the same switches. Several can be on at once. A run with any modifier on is labeled with it on its card and in your history (**with backward, mirrored**), sets no personal best and earns no speed achievement. Its share link carries the modifiers, so **Type this test** types it under them, and the address carries them too.{% endif %}

{% for g in modifiers.groups %}- **{{ g.title }}:** {% for m in g.items %}{% if loop.last and not loop.first %}and {% endif %}{{ m.name if loop.first else m.name | lower }}{% if not loop.last %}, {% endif %}{% endfor %}. {{ g.sub }}
{% endfor %}
Each switch says what it does beside it.

{% if held.modifiers %}Some cannot be on together, because one undoes the other or together they would hide every word: growing and shrinking words; one word at a time with next words hidden, read ahead or memory; next words hidden with read ahead or memory; read ahead with memory; any two that make all of a test's words, such as random letters, binary or poems; any two that set the case of every letter, such as all capitals and alternating case; Morse code with anything that changes case, marks or numbers; hear each word with listen only; no spaces with underscores; mirrored keys with layout cycling; and swaying, turning and shaking text with one another. Turning one on turns the other off, and the dialog says so. A modifier that does nothing in a test says why, such as a words modifier on a quote.{% else %}Some cannot be on together, because one undoes the other or together they would hide every word: growing and shrinking words; one word at a time with next words hidden, read ahead or memory; next words hidden with read ahead or memory; read ahead with memory. Turning one on turns the other off, and the dialog says so. A modifier that does nothing in a test says why, such as a words modifier on a quote.{% endif %}

{% if held.modifiers %}Layout cycling reads your keys through each layout's key map, whatever your computer's own layout is, and the on-screen keyboard and the line under the text follow each change. Mirrored keys reads each key as the key across the keyboard from it, on the layout you use. Mixed languages takes two to four word lists, and a letter held back leaves out the letter with or without an accent. The word filter still reads every word a modifier makes from a word list, in its list's language. Poems and Wikipedia type a text as it was written, word by word, and the line under the text names the poem or the article; the next run goes on where the last one stopped. Wikipedia fetches a vital article through this site, as the [Wikipedia](/wikipedia/) page does, and credits it under the text. Hear each word and Listen only use only your device's own voices, so the words are not sent anywhere; a device with none says nothing. No restart refuses the restart keys and buttons during a run, but Esc and End test still end it, so you can always stop.{% else %}Layout cycling reads your keys through each layout's key map, whatever your computer's own layout is, and the on-screen keyboard and the line under the text follow each change. Mixed languages takes two to four word lists, and a letter held back leaves out the letter with or without an accent. The word filter still reads every word a modifier makes, in its list's language.{% endif %}

{% if held.modifiers %}Nothing in a modifier flashes. The five under **Motion** move the text or the page all through a run, which can make people with vestibular disorders or motion sickness dizzy or ill, so each is off until you turn it on, under a warning, and none moves while your device is set to reduce motion. Words that fade, and the words Memory hides, go over a short fade, and at once with reduced motion. A screen reader hears the modifiers before the run starts, and its line of words still names the word to type, however the text is drawn.{% else %}Nothing in a modifier flashes or shakes. Words that fade, and the words Memory hides, go over a short fade, and at once with reduced motion. A screen reader hears the modifiers before the run starts, and its line of words still names the word to type, however the text is drawn.{% endif %}

## Mobile

On a phone or a tablet narrower than a laptop, the mode bar folds into one button that names the test, such as **Time · 30 s**. Tap it for a sheet with the same choices as large rows; a choice, a swipe down or the back gesture closes it. On a phone that button, the way back, Restart, and More sit in the header, beside the mark, and stay there while you type, so the text starts right under the header and nothing moves when a run begins. Tap the text and your keyboard opens. While you type, the button that names the test gives way to Pause and End test, beside Restart, and comes back when the run ends; a phone has no Esc key. Where the bar sits above the text instead (on a tablet, or a phone held sideways), and with Hide UI on, an End test button sits beside the time left while you type.

On a phone held upright, a bar at the bottom of the screen holds Practice, Learn, Library, You, and Menu. Learn opens a short list of Next lesson, Lessons, Drills, Challenges, and Games, and Library a list of its collections; a tap outside the list, a swipe down or the back gesture closes it.

Typing uses your phone's own keyboard, unless you turn on the **typing keyboard** (Settings, Keyboard, This device, or On-screen keyboard under More): the site's own keyboard, in the layout you chose, across the bottom of the screen. With it you can practice Dvorak, Colemak or a language your phone has no keyboard for. A key types the moment you touch it, or, if it has accented letters under it, when you lift your finger. Shift once gives one capital, a second tap locks capitals, and a third turns them off. 123 opens the digits and symbols, and #+= the rest; ABC goes back to the letters. Hold a key with a small dot for its accented letters, then tap one, or slide to it and let go; they are on the last symbol page too. Hold Backspace to delete more than one. Return ends a paragraph, and elsewhere is the Enter key. Every character the text needs has a key. Your phone's keyboard stays closed while it is up, and a keyboard you connect still types. **Close**, above the keys, brings your phone's keyboard back in one tap. It is kept on this device, and starts off on a computer too.

Runs never pause while you're typing: the engine refuses any pause request within 450 ms of the last keystroke.

## Lessons

Five hundred lessons in twenty-eight stages take you from two-key home-row drills to fluent typing across the full keyboard, then on through numbers, symbols, code, prose, poetry, and speeches.

Early lessons use only the keys they have introduced. Words come either from a filtered dictionary (every letter must be in the lesson's key set) or, for very small key sets, synthetic random groupings, weighted toward the keys you miss. Later lessons are fixed text. A lesson counts as cleared at 90% accuracy and 18 wpm. Nothing is locked: every lesson opens whenever you like.

The [lessons page](/lessons/) offers two ways to learn: **Course**, these lessons, and **Training**, which builds each lesson from your own letters, as [letters](#letters) does. Training's page draws your keyboard with each letter as the focus letter, unlocked with its confidence, or still locked, and **Start training** begins a lesson. You can switch between them at any time and lose neither; both count toward your stats, XP and daily goal alike.

How the curriculum runs:

1. **Home row:** the foundation. Lessons 1 to 7.
2. **Top and bottom rows:** the rest of the alphabet. Lessons 8 and 9.
3. **Reach, single-key and confusable-letter drills:** one key at a time, then the pairs fingers mix up.
4. **Bigrams, trigrams, common words, and phrases:** the building blocks of real text, then speed builders.
5. **Capitals, punctuation, numbers, and symbols.**
6. **Code:** more than thirty languages and tools.
7. **Prose, poetry, speeches, historical documents, and specialized formats**, ending in a mastery stage.

Open the [lessons page](/lessons/) to see the whole curriculum at once.

{% if held.handGuide %}In the lessons that teach where the keys are (the home row, the other rows, the single keys, each letter and digit, and the reach drills), two hands under the text show which finger types the next key. The **hand guide** is described under Settings, Keyboard; it can show in every test, or not at all.{% endif %}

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

Each drill runs in words mode with its own word set. Use drills as warm-ups (30 seconds each) or to recover muscle memory after a slump.

## Challenges

Challenges are practice tests with concrete goals: each has a target speed and accuracy, and you clear it by reaching both. Each challenge keeps its own best, on this device and for each profile; a challenge is practice, so it sets no personal best for a test. {% if site.accounts.enabled %}Challenges are scored on this device, just you against your own bar; the public boards are separate, on [Leaderboards](/leaderboards/).{% else %}There are no leaderboards and no online scoring: just you against your own bar.{% endif %}

- **Sprint:** 60 seconds, 60 wpm, 95% accuracy.
- **Marathon:** 5 minutes, 50 wpm, 96%.
- **100 Words / 500 Words:** endurance.
- **Quote chase:** type a literary quote at speed.
- **Mountain climb:** words get progressively harder as you climb.
- **Pangram run:** every letter in the alphabet, in one sentence.
- **Numbers gauntlet:** numbers only.
- **Punctuation gauntlet:** apostrophes, hyphens, periods.
- **Code mode:** function, const, return.
- **Zen:** no goal, no end.

There are {{ challenges.length }} in all. The rest include five speed tiers, each 60 seconds, from Bronze (40 wpm at 92%) to Diamond (130 wpm at 98%); endurance runs as long as the Hour of power; and precision runs such as Perfect 100, Stop on error and No backspace. If you are new to them, start with Sprint. Then work the precision runs while your accuracy is under 95%, the speed tiers once it is steady, and the endurance runs when a one-minute test goes well but a five-minute one does not.

### The month and the year

Above the list, the challenges page has a goal for the month and three ladders for the year, the same for everyone. The month's goal is a number of words, hours or days of practice, and it changes on the first of each month. The year's ladders are words typed ({% for n in periodic.tiers.words %}{% if loop.last %}and {% endif %}{{ n | num }}{% if not loop.last %}, {% endif %}{% endfor %}), hours typed ({% for n in periodic.tiers.hours %}{% if loop.last %}and {% endif %}{{ n | num }}{% if not loop.last %}, {% endif %}{% endfor %}) and days practiced ({% for n in periodic.tiers.days %}{% if loop.last %}and {% endif %}{{ n | num }}{% if not loop.last %}, {% endif %}{% endfor %}). Each says how long it has left, by your own calendar.

They count everything you type and every round of a game, once, from the day it was typed; a run flagged as faster than a person types counts toward nothing. A word is five characters, as in wpm, and a day of practice is a day with at least one saved run or round in it. Nothing is lost by missing a day, and each year stays readable under **Earlier years** at the foot of the page. Meeting a month's goal and reaching each tier of the year earn achievements. Stats shows the same numbers under **This year**.

The **text of the year** is one passage from the books, stories and speeches, the same for everyone all year. Type it as often as you like; your best run of it in the year is kept, by the same rules as a quote's own best.

Open the [challenges page](/challenges/) to see goals and your current bests.

## Your texts

The [your texts page](/custom/) is where you add a text to type. One box takes it in three ways:

- **Paste:** copy a text from anywhere and paste it into the box. A paste from Word or Google Docs keeps its paragraphs, and so does text copied out of a PDF viewer: its lines are joined back into paragraphs and words broken at the end of a line are joined up.
- **Choose a file**, or drop one on the box: plain text, Markdown, Word (`.docx`), OpenDocument (`.odt`), RTF, a saved web page, EPUB or PDF. A whole book is fine, and the page says how far it has got while it reads one.
- **Title:** taken from the file, or from the first line of a paste. Change it if you like.

Before you save, the page shows what you will type, exactly as the practice page will ask for it, by chapter or by segment, and lists everything it changed on the way and why: special spaces and tabs made into ordinary spaces, invisible characters taken out, emoji taken out (no key types them), and, in a scan, the marks a text-recognition app left behind. Under Chapters you can join a chapter to the one before it, rename one, read the whole text as one, or leave out what comes before the first chapter, such as a contents list.

Saved texts stay in this browser. One text can hold up to 12 million characters, and all your texts together up to 60 million. {# The longest book in the library and how many there are, from the data (src/_data/books.js leaves out the books held back), so the sentence stays true as books come and go. #}{% set longest = books | sort(true, false, "charCount") | first %}That is about {{ (12000000 / longest.charCount) | round }} times the length of *{{ longest.title }}*, the longest of the {{ books.length }} books in the library, so whole books are fine: nothing is trimmed. The limit is measured on the text, not the file: a 6 MB PDF full of fonts and pictures often holds only a few hundred KB of prose. The texts are kept in the browser's database (IndexedDB), with only a small record of each (its title, its parts and where you stopped) in localStorage. If a browser refuses the site a database, as some locked-down private windows do, a text can hold 512 KB at most; a longer one is cut at the end of a sentence, and the page says by how much. If a new text would not fit, the page asks before it deletes your oldest texts to make room.

Each saved text can be typed two ways, and its card always offers both:

- **Segments:** one segment per run. Press Type, or Choose segment to start somewhere else.
- **Chapters:** the text split at its own headings and shown six paragraphs to a page, with your place kept paragraph by paragraph, as in a [library](/library/) book. **Resume** goes on from the very character where you last typed, in whichever chapter that was, even one you left part way; opening a chapter without typing in it does not move it. An EPUB, a Word or OpenDocument file, a web page and a Markdown file bring their own chapters. In a plain text, lines such as `CHAPTER I`, `Part 2` or `Chapter One` start a chapter. A text with no headings is read as one long chapter. When you add a text, the page says how many chapters it found.

**Save as lesson** pins a text to the bottom of the [lessons page](/lessons/), so you can work through it over many days.

A PDF added as a file loses its running heads and page numbers. Text copied out of a PDF loses the page numbers between its lines, but a running head stays, so take it out of the box before you save. A scanned PDF with no text in it cannot be read: run it through a text-recognition (OCR) app first and add the result.

The text stays on your device unless you share a run of it. There is no upload, no sync, no telemetry. The one way the words travel is a share link you build yourself: the words ride in the part of the link after the #, which browsers never send to this site. The link carries them wherever you send it, and anyone with the link can read them, so share a text only if you would publish it.

### Your word lists

Above the saved texts, **Your word lists** makes a list of your own words or phrases to type in a time test or a word test, like any of the site's word lists. Type or paste the words, or add a plain text file, and choose:

- **What stays together:** nothing (each word on its own), each line, or the words between `|` signs, as in `good morning | thank you | see you soon`. A phrase kept together counts as one in a word test.
- **Order in a test:** shuffled (each once, then shuffled again), random (any of them at any time), or in order (as written, from the start).

Each list's card has **Type for 30 seconds** and **Type 25 words**; after that, the list is under **Word list** on the practice page, in **Your word lists**, with every length, punctuation and numbers, the rules and the modifiers. Each list keeps its own personal bests, setup by setup, and its runs count toward your stats. **Edit** changes a list and **Delete** deletes it. A list holds up to 10,000 words or phrases, and this browser keeps up to 50 lists.

Your word lists stay in this browser. A run you share on one keeps the long link, with its words after the #, as a run of one of your texts does. The word filter never reads them: your words are your own.

## Library

The [library](/library/) holds {{ books.length }} public-domain books to type. Each book is split into chapters, and each chapter into pages of about the same length, whole paragraphs to a page.

- **Continue typing** opens the first paragraph you have not typed yet.
- **Type this page** types the page in front of you, and clicking a paragraph types just that one. You can skip ahead; any paragraph you finish is marked, in any order.
- **Reset progress** clears your typed place in that book, and **Reset page** clears one page. Neither touches your place in the reader or the read mark; the eraser beside the read mark takes that off.

Books are long. A chapter or two at a sitting is plenty.

### Authors and sources

An author's name is a link wherever it shows, when they have two texts or more here: under the title of a book, a story, a speech or a poem, under a quote or a book on the practice page and in the reader, and in the lists of quotes, poems, stories, speeches, songs, rhymes and self-talk. It opens their entry on the [authors](/authors/) page, with every book, short story, poem and speech of theirs and links to their quotes, songs, rhymes, fables and self-talk lines. The authors page lists them all, with a search; Browse by author on the library page opens it too.

Where a quote, a poem or a self-talk line names the work it is from, and that work is here, the work's title is a link to its page. A source that is not here stays plain. Following one in the middle of a run pauses the run first.

### How long a text takes

A book's page says how long it takes to read and to type, and so do the pages of stories, speeches, poems and parables, the reader, the lists of books, stories and speeches, your texts and the Wikipedia articles you opened. Under the page you are on, a book also gives the time for that page and its chapter.

The reading time is at 240 words a minute, an ordinary pace for reading to yourself. The typing time is at your own recent speed: the middle speed of your last 20 runs, of any kind, so one fast or slow run does not swing it, and it goes up as you get faster. Until you have 3 runs it is at 40 wpm, and the page says so. Once you have typed part of a text, the time is the time left from your place. Every time is rounded ("about 3 hours"), and the speed is shown in the unit you chose in Settings. On the lists of books, stories, speeches, poems, parables, songs and rhymes, **Shortest first** and **Longest first** sort by length, which is the same as sorting by time.

{% if held.similar %}
### Similar books and recommendations

Under a book's page, **Similar books** lists up to six others like it: by the same author, on the same subjects (from the Standard Ebooks edition's own subject tags), of the same genre, from the same years, or of a like length. Each row says the reason that counted most. They are worked out when the site is built, from the books alone, so they are the same for everyone. Stories and speeches have the same list of stories and speeches.

At the top of the [library](/library/), **Recommended for you** starts with a few short, well-known books. Once you have typed part of a book or read one to its end in the reader, it lists books like those instead, the most recent counting most, and leaves out any you have started or read. Your browser works this out from your profile; nothing about what you read or type is sent anywhere.

{% endif %}

### Covers, larger

Click a book's or a story's cover, or a fable's picture, to see it larger, with its title, the artist, and why it may be shown here. On the item's own page the cover is a button, so `Enter` opens it too. Close it with the X, `Esc`, a click outside the picture, or a swipe down on a touch screen.

### Restart and skip in a long text

In a book, a poem, a parable, an idiom, or one of your texts, three actions help with a long text. Each has a key, and each is a button beside Restart (on a phone, in a row over the text):

- **Restart paragraph** (`Tab`) takes the cursor back to the start of the paragraph you are typing. What you typed before it stays. `Tab` then `Enter` restarts the whole text, and a second `Tab` moves on through the page. Settings → Restart paragraph can give Tab back to Quick restart.
- **Skip sentence** (`Shift + Enter`) moves on to the next sentence without typing the rest of this one.
- **Skip paragraph** (`Ctrl + Enter`, or `Cmd + Enter` on a Mac) moves on to the next paragraph.

In a poem each line is a paragraph, and a sentence ends at the end of its line at most. A skipped part shows struck through and counts toward nothing: not your speed, your accuracy, or your keys. A paragraph with a skipped part is not marked typed, a poem or parable with one is not marked done, and the results card says how much you skipped. Backspace, or Restart paragraph, brings a skipped part back to type. Confidence mode, which takes backspace away, takes Restart paragraph away too.

### First lines and last lines

The [first lines](/first-lines/) page gives the first sentence of {{ bookLines[0].rows.length | num }} of the books, and the [last lines](/last-lines/) page the last sentence of {{ bookLines[1].rows.length | num }}. Each is taken from the book's first or last paragraph as the text stands here, so a few are an epigraph or a heading, and a last line may give the ending away. Plays and books of verse are left out. Search the lines, titles and authors, filter by genre or length, or press **Random line**. A line leads to its book, and **Type** opens the paragraph the line belongs to, which counts toward the book.

### Today's picks

Under the test on the [home page](/), **Today** names a book, a passage, a fact and a speech. They change each day at midnight UTC and are the same for everyone. The same date brings the same four each year, until the library changes.

## Short stories

The [short stories](/stories/) are {{ stories.length }} public-domain stories, each whole, from Poe and Chekhov to O. Henry and Katherine Mansfield. Search them by title or author, or keep one author or one length. A story is typed the way a book is: a page at a time, with **Continue typing**, **Type this page** and your place kept paragraph by paragraph. A story in numbered parts keeps them, and the list above the page moves between them.

Each story's page says where it first appeared and which edition its text is typed from, with a link. Stories are typed as their authors wrote them.

## Speeches

The [speeches](/speeches/) are {{ speeches.length | num }} speeches from every age: orations of Greece and Rome, sermons, speeches in parliaments and from the dock, and the inaugural addresses and State of the Union addresses of the presidents of the United States. Every one was published before 1930, or was given by an official of the United States government in office, whose words in office the government does not copyright. Each speech's page says which, says who gave it, when and where, and names and links the edition its text is typed from.

Search them by title, speaker, year, occasion or any word in the text, or keep one age, one country, one speaker, one kind or one length. A speech is typed the way a book is: a page at a time, with **Continue typing**, **Type this page** and your place kept paragraph by paragraph. A speech over 2,500 words is split into parts of about 2,000 words each, and the list above the page moves between them.

What you type is the speaker's words as the edition prints them, in its paragraphs. The edition's own headings, notes and footnotes are left out, and so are its notes of what the audience did, such as "(Applause.)". Where the edition prints only part of a speech, the speech's page says so. In your history a speech is its own mode, Speech, and it counts toward your totals, your streak and your XP like any other run.

## Songs

The [songs](/songs/) are {{ songs.length | num }} songs to read and type, every one published in 1930 or earlier: ballads, folk songs, sea songs and shanties, popular songs from Robert Burns to the Elizabethan song-books, Gilbert and Sullivan, and patriotic songs. Search them by title, writer, first line or their words, or keep one kind, time, country, writer or length.

- A song has no page of its own. Its title opens it in the reader, and **Type** types it on the practice page, a page at a time, verse by verse. Your place is kept to the character, as in a book, and a song you typed or read to its end is marked on the list.
- What you type is the song's words as a dated printing gives them. Verse numbers, the word "Chorus" and directions to the singer are left out, and a chorus is typed as often as the printing gives its words. The [license page](/license/#songs) names the collections.
- A run of a song is its own mode, Song, in your stats. It counts toward your totals, your streak and XP, and sets no personal best.

## Self-talk

[Self-talk](/self-talk/) holds {{ selfTalk.lines.length | num }} short lines to say to yourself when you need steadying or courage, from writers published in 1930 or earlier: Marcus Aurelius, Epictetus, Ralph Waldo Emerson, James Allen, Samuel Smiles and others. Search them by their words, writer or book, or keep one writer, one theme (calm, courage, persistence, focus, kindness or growth) or one length.

- A line has no page of its own. The line opens it in the reader, where **Next** and **Previous** go on through the list, and **Type** types it on the practice page.
- Every line is word for word as a dated printing gives it, never rewritten. The [license page](/license/#self-talk) names the books and their printings, and the results card's Details names the book after a run.
- A run of a line is its own mode, Self-talk, in your stats. It counts toward your totals, your streak and XP, and sets no personal best.

## Facts

[Facts](/facts/) holds {{ facts.list.length | num }} short facts about space, the human body and the natural world, each one or two plain sentences that I wrote and checked against a source. Search them by their words, or keep one topic or one length.

- A fact has no page of its own. It opens in the reader, with a link to its source and the day it was checked, and **Type** types it on the practice page. The results card's Details names the source too.
- The facts are written to stay true: no records that someone may break, no counts that change from year to year. If you find a mistake, [tell me](/contact/).
- A run of a fact is its own mode, Fact, in your stats. It counts toward your totals, your streak and XP, and sets no personal best.
## Rhymes and tongue twisters

The [rhymes](/rhymes/) are {{ rhymes.length | num }} nursery rhymes, limericks, nonsense verse, counting-out rhymes and riddles in verse, and the [tongue twisters](/tongue-twisters/) are {{ twisters.length | num }} tongue twisters, every one printed in 1930 or earlier. Search them by title, writer, first line or their words. Keep one kind of rhyme, one collection, one writer or one length; keep the tongue twisters that drill one sound, worked out from their words.

- Like a song, a rhyme or a tongue twister has no page of its own. Its title opens it in the reader, and **Type** types it on the practice page, with your place kept to the character.
- A riddle's answer is not part of what you type. In the reader, **Show the answer** shows it; on the practice page the results show it once you have typed the riddle to its end.
- What you type is the words as a dated printing gives them. The [license page](/license/#rhymes) names the books.
- A run of a rhyme is its own mode, Rhyme, in your stats, and a run of a tongue twister is Tongue twister. Each counts toward your totals, your streak and XP, and sets no personal best.
- The **Tongue twisters** drill on the [drills page](/drills/) is a short run of a few well-known twisters' words, apart from this list.

## Wikipedia

The [Wikipedia](/wikipedia/) page reads and types articles from English Wikipedia. Search for one (press Enter or Search), open today's featured article, or press **Random article** for one of Wikipedia's vital articles, the topics its editors count most important. The articles you open are listed under **Recent articles**, newest first, with **Delete** beside each.

- An article opens in the reader, its sections as its pages, with its lead picture when the picture's license allows it. Everything in Reading, below, works for it as for a book, with page where a book says chapter.
- **Type this article** types it from the paragraph you are reading, a page at a time. A long page is typed in parts, and the practice page says which: "Page 3 of 12, part 2 of 4". **Type the introduction** types just its first page, in one run.
- Your place is kept to the character. **Type** (or **Continue**) under Recent articles and **Continue typing** in the reader go on from the very character where you stopped. Recent articles, the reader and the practice page say how far you are, such as "page 3 of 12, 41% typed", and the reader marks the paragraphs you typed.
- What you type is what Wikipedia wrote. References, tables, pictures, lists, pronunciation guides, glosses in other scripts, formulas a keyboard cannot type and the sections of sources and links are left out; a simple formula is written out ("a² + b² = c²"), and so are common signs ("20 degrees Celsius", "plus or minus"). Any other sign no key types, such as a Greek letter, stays as written, and the cursor passes over it as you type, counted neither right nor wrong. The line under each article says what was left out of it.
- You read the version you started on, kept on this device, so an article opens offline too. When Wikipedia has a newer version, the reader says so, and **Get the newer version** moves you to it at the same place when it can find it.
- A run of an article is its own mode, Wikipedia, in your stats. It counts toward your totals, your streak and XP, and sets no personal best.
- Wikipedia never sees your address: this site asks Wikipedia for you. The [privacy page](/privacy/#wikipedia-articles) says how.

## Quotes, idioms, parables, and poems

The [quotes](/quotes/), [idioms](/idioms/), [parables](/parables/) and [poetry](/poetry/) pages list every one the site has, all in the public domain, with a search box and a Random button. Open an entry to read it whole.

- **Type** starts a test with exactly that text.
- **Save** adds it to [your texts](/custom/), so you can type several in a row or come back to one later.
- An entry you have typed is marked as done, and one you have read to the end in the reader is marked read. The eraser beside each mark on an entry's page takes that mark off, and **Clear all marks** on a list takes off every typed mark and every read mark on it.
- **Collections**, on the quotes page, are your own playlists of quotes: type them in sequence, reorder them, or keep a daily warm-up set.

## Reading

Every book, quote, idiom, parable, and poem can be read as well as typed. A quote opens in the reader from its list; for the others, **Read**, the open book beside Type this on its page (and beside Continue typing on a book's page), opens the reader: the text as plain prose, in your theme, about 65 characters to a line.

- The bar at the top holds a book's chapters, **Type this book** (or poem, parable, quote or idiom), **Highlights and notes** and **Zen**. The text size is in Settings, Reading.
- **Type this book** opens the practice page typing from the paragraph you are reading: the one at the top of the window, or the one you are reading alone. Restart there begins the text from the top.
- A book is read a chapter at a time. Choose a chapter in the list at the top, or use Previous chapter and Next chapter at the end.
- Click or tap a paragraph (a stanza of a poem), or press `Enter` on it, to read it alone, with nothing above it but a thin line that shows how far through the chapter you are. **Previous paragraph** and **Next paragraph**, or `←` and `→` (`K` and `J` too), go on through the chapter and into the next one, one paragraph for each press; **Whole chapter**, the open book, or `Escape` goes back to the chapter at that paragraph. With the keyboard, `Tab` reaches the paragraph you are at, and `↑` and `↓` move between paragraphs.
- On a phone or a tablet, swipe left to go on and right to go back: one paragraph when you read one alone, a chapter (a page of a Wikipedia article, a part of a song) when you read a whole one, and past the end of a quote, idiom, parable, poem or song the next one in its list, as **Next quote** (or poem, and so on) under the text goes: in the list's own order, or in the order it showed when you last searched, filtered or sorted it. A book's, story's or speech's own page turns its pages the same way, and the page of an idiom, parable or poem goes to the one either side. A swipe that starts at the very edge of the screen is left to the browser, and scrolling up and down works as before. Swipe to turn pages in Settings, Reading turns it off.
- **Zen**, or `Z`, leaves only the text: the site's header, menus and footer go, and the browser shows the page full screen where it allows it (an iPhone does not; there the site's own parts still go). Your theme, text size and background picture stay. `Escape`, or the X in the corner, leaves it. The X shows when Zen begins and whenever you scroll up, and goes while you scroll down, so it stays out of the way while you read; `Tab` reaches it too. It is kept on this device until you leave it.
- The reader keeps your place: the paragraph at the top of the window, or the one you read alone, in each text you read, and in a book its chapter too. Open the reader again and it is where you left it; the page's address keeps the paragraph too.
- It also marks where you stopped typing, with a line under the word, and in a book the paragraphs you typed, with a check. When you typed after you last read, it opens where you stopped typing, and **Type this book** (or poem, parable, quote or idiom) types from that very character when its paragraph is the one you are reading.
- A text you read to the end is marked read, with an open book and a tick, apart from the typed mark. Reading never counts as typing: it sets no best, earns no XP and counts toward no achievement.

### Highlights and notes

Select words in the reader, or on the practice page before a run starts or after it ends, and a small bar offers four styles, **Note** and **Copy**. Each style is a soft tint of your theme's colors with a line of its own (solid, double, dotted or wavy), so they are told apart in any theme. On a phone the bar sits at the foot of the screen, clear of the selection and its handles.

- A highlight can run across paragraphs, within one chapter. Selecting over part of one makes one highlight of the two.
- Press a highlight to change its style, write or read its note, copy it with its source, or delete it. Delete has Undo for a few seconds. In the reader, a highlight with a note has a small mark at its end: point at it to see the note, or press it to open it.
- A note can be as long as you like, in Markdown: **bold**, *italic*, lists, quotes and links. Links open in a new tab; nothing in a note can load a picture or run a script.
- **Highlights and notes** in the reader's bar lists this text's highlights in reading order, each a button that goes to it, with one note on the whole text above them, and exports them as Markdown or plain text.
- With the keyboard: `H` highlights the selected words, or the paragraph with focus; `N` adds a note; `S` selects by word: `←` and `→` move a word, with `Shift` they select, `Enter` opens the bar and `Escape` stops. They follow the switch for one-key shortcuts in Settings → Accessibility.
- On the practice page, highlights are hidden during a run, so they never mix with the colors of typed and untyped text. Settings → Reading can show them as a thin underline instead.
- When a text changes (a book is corrected, say), each highlight is found again by its words. One that cannot be found is kept, listed under **Not found in the current text** with **Find it again**, which opens the text so you can select the passage it belongs to.
- **Highlights and notes**, under You, lists every one in the profile, grouped by text, with a search over the words and the notes, filters by kind of text and by style, and export as Markdown or plain text.
- They are kept in this browser, with the profile, and in its backup file.{% if site.accounts.enabled %} Signed in, those on texts from the library and on Wikipedia articles go to your account with the profile; those on your own texts stay on the device they were made on.{% endif %} Nobody else can see them.

### Read on the practice page

On the practice page, a text from the library has **Read** in the bar above it. Press it before you start, or after a run ends, and the text shows to read, from where the cursor is, with your place marked. While you read, the bar keeps only its way back and Read: the test's own buttons step aside until you type again. On a touch screen a swipe goes to the next or previous paragraph, or chapter, as in the reader. Press Read again, or Escape, and you type on from that same place; Type this poem (or book, and so on) at the top types from the paragraph you are reading. Read waits while a test is going: end the test (Esc, or End test), and Read opens where you stopped.

## Tags, presets and favorites

On a results card, open Details and press a tag to put it on that run and press it again to take it off; Settings → After a run → Result tags chooses which tags are offered (up to 16). Settings → Profile and data → Presets saves what you have set now into a slot for a test; Apply puts it back, and Apply and open starts that test. Under a quote in the reader or under Details on its results card, ♡ adds it to your favorites and the stars rate it; press the same star again to clear it. The quotes page's Favorites filter lists them, and Type my favorites practices only those.

## XP and levels

Your level measures skill, not time spent. It is your effective speed: how fast you would type everyday text in your language. It comes from the last few thousand keys you pressed, with each mistake counted as the time it takes to fix.

Each level is 5 wpm wide. Level 13 is 60 to 65 wpm. You keep a level until you fall below it by more than 2 wpm or 3 percent of your speed, whichever is larger, so one run does not change it.

**What counts.** Every word list, in every language, and also code, books, quotes, lessons and your texts. Your level is measured in the language you type most on a layout. Each keyboard layout has its own level, as do typing on a touch screen and typing in Cyrillic or Greek.

**What does not.** Runs with assists or modifiers, flagged runs, failed runs, runs under 10 seconds, and runs in an alphabet other than Latin, Cyrillic or Greek. Only runs of 30 seconds or longer set your speed.

**XP.** XP adds three things: your effective speed (100 for each wpm), the speed of each key and of each word in your language's 1k list (10 for each wpm of the average), and your consistency (5 for each point). It rises when you improve and falls when you slip. One bad run moves it a little. Time away changes nothing.

**Solid keys and mastered words.** A key is solid, and a word mastered, when it is as fast as the floor of your next level, at 95 percent accuracy or better. Spaces between words count, as they do in a run's speed. A word's speed comes from the pairs of letters in it, so a word you have not typed can count once its pairs are fast. These counts grow as you near the next level and start lower again when you reach it.

Stats, under Level and XP, shows what changed in your last run, which keys are solid, and how many words of each list you have mastered.

{% if site.accounts.enabled %}## Accounts, leaderboards and public profiles

**Accounts.** Signing in is optional, needs no password (Google, GitHub, or a link sent to your email), and locks nothing. Your handle is made for you; you never type one. Settings → Account signs you in and out. Once signed in you can add a passkey there, and after that sign in with your fingerprint, face or screen lock, in any browser that supports passkeys. An account holds up to 10. If you lose the device, sign in with the emailed link, Google or GitHub, and remove its passkey.

**Sync.** Sign in on both devices and add a profile to your account; it is kept the same everywhere you sign in. Your typing is saved in the browser first and uploaded afterwards, so nothing waits on the network. Keystroke replays and imported texts stay on the device they were made on. Export JSON still works, and is still the backup to keep.

**Ranked runs.** Open [Leaderboards](/leaderboards/) and press Play ranked. A ranked run is typed against a text the server picks, with the default settings whatever yours are, and no pause; an account has to be a day old before it can play one. When the run ends, nothing is sent. Press Submit to leaderboard if you want it on the board; the card then shows your rank, or why it was refused. Esc or End test ends a ranked run without submitting it. A ranked run counts on its board, not here: it is saved like practice and sets no personal best on this device. Your personal bests stay on your device either way, and they remain the measure that helps you actually type better.

**What the boards show.** Every number on a board was measured by the server, which replays the run's keystrokes against the text it picked. Each person's fastest run on each board is kept, and anyone can watch the replay of any entry.

**Public profile.** Settings → Account → Show a public profile. It is off until you turn it on. It shows your level with the keyboard layout it is on, its XP, your current streak, best speed for timed and word-count tests, each with the accuracy of that run, how many achievements you have, and how many runs you typed on each of the last 365 days, with your handle, when you joined, any badges, and leaderboard runs the server replayed. Never your email, your profile's name or anything you typed. Numbers from your browser are labeled as recorded there, because the server never reads your synced data; only replayed leaderboard runs are labeled verified. The page shows the profile that was open when you turned it on; use the button beside the switch to show another one instead. A new handle changes the address, and turning the switch off deletes the page at once.

**Friends.** Type someone's handle exactly under Settings → Account → Friends to follow them. When they follow you back you are friends, and the leaderboards' friends filter shows you both. There is no search for handles, and nobody is told when you follow or block them.

{% endif %}## Stats

The [stats page](/stats/) shows everything you have typed, in eleven parts: This month, Level and XP, Accuracy, Totals, This year, Progress, Keys and fingers, Letters and words, Runs and bests, Games and Achievements. On a wide screen the parts are listed on the left, and the one you are reading is marked. On a phone or tablet, **Sections**, in the bar under the header, names the part you are in and opens the list.

Choose Stats from the You menu, the phone's menu, a results card, or with `Alt + S`. It opens over the page you are on. A test you were typing is paused, not ended, and goes on with your next key. Close, Escape or Back returns you to it. The address /stats/ opens the page on its own, and so does a middle click or a Ctrl click.

### Lifetime tiles

Four numbers: runs completed, best speed, average accuracy and your streak. Best speed counts only tests that could set a personal best.

### This month

Your average speed and accuracy over the runs of this month, the time and words you typed, and the days you practiced, each beside last month's. Months follow your own calendar, and a word is five characters, as in wpm. A flagged run enters none of these.

**Summary in words**, under Settings → After a run, adds a few sentences above them, once this month has five runs: how its speed and accuracy compare with last month's, and the key you miss most often. It is off at first.

### Accuracy

A best accuracy says little once one run is perfect. Stats shows how you type from run to run instead.

- **Average accuracy** is the mean of your last 30 counted runs, with its change from the 30 before.
- **Clean runs** is the share of those runs with no error left in the text.
- **Errors per 1,000 keys** counts every mistake, corrected or not, over those runs and over every run kept.
- **Accuracy at speed** compares your runs at or above your median speed with the slower ones. It shows whether going faster costs you accuracy.

A flagged run enters none of these.

### Totals

Characters typed, time typed, runs started, runs finished and restarts, for the profile you are on. A run starts with its first key and finishes when it ends without being stopped early. A restart is a run you began again before its end. A profile counts these from the day it first saw this version.

### This year

The month's goal and the year's three ladders from the [challenges page](/challenges/): words, hours and days of practice, each with its next tier.

### Daily goal

Today's count against your daily goal, with a thin bar, when you have set one under Settings → After a run → Daily goal.

### Daily activity grid

A heatmap of the days you typed. The darker the square, the more you typed. Buttons show a year, 12 weeks or 2 weeks. Choose a day to see its runs and an hourly strip of when you typed.

From the keyboard, Tab reaches the grid once. The arrow keys move a day (up and down) or a week (left and right). Home and End go to the first and last day. Enter opens the day.

### Speed trend

Your last {{ site.trendRuns }} runs as a line. It helps you see a plateau. A flagged run (over 250 wpm) is left out. The note by the heading says how many were, and how many runs the chart holds until it has {{ site.trendRuns }}.

### Progress over time

The average speed of your runs in each day, week or month, as a line, from the runs the profile keeps. A ring marks a period in which a test set a new personal best. **Show as a table** gives each period's runs, speed and accuracy.

### Lesson trends

Speed and accuracy for each lesson you have practiced, one panel each, for your 24 most recent. Every panel uses the same speed scale, so the panels compare.

### Keyboard heatmap

Each key's error rate or speed, as you choose, drawn on your layout. A pale key is clean. A darker key is slower or less accurate, scaled against your worst key. A key with fewer than two samples is left unfilled. Point at a key to read its sample count.

### Slowest keys

Up to 30 keys as bars, slowest first, by average press time. These are the keys to work on next.

### Keys at a glance and per-finger errors

Point at, tap or focus a letter for its average speed, samples and error rate. The per-finger chart gives each finger's error rate and average key time, so you can see which one needs work.

### Character report

Every character you have typed, with its samples, errors, error rate and average time. Sort by any column.

### Bigram chord

Each ribbon is a pair of letters you have typed. It leaves the key you pressed first and lands on the key you pressed next. Its width is the number of samples the adaptive model holds for the pair. Its color is how often you got the pair wrong. Choose a ribbon to see the trigrams it leads into.

The counts are recent, not lifetime: the model keeps about the last 100 samples of each pair. The space bar is left out, because every word boundary passes through it.

### Missed words

The words you mistype most, weighted by how often and how recently you missed them. **Practice these** starts a 25-word test from them, and **Clear** empties the list. The "My missed words" word list draws from it.

### Personal bests

One for each setup of a timed, word or quote test: its length, word list, punctuation and numbers, rules and keyboard layout. They are grouped as timed tests, word tests and quotes, and ordered by length. Each quote you have typed keeps a best of its own. A run sets a best only if it counts: not practice, an early end, a pause, a repeat, a run from a link, a run under the minimum length, or a flagged run.

### Run detail

The results card draws your speed second by second. The solid line is net speed so far. The dashed line is the raw pace of each second. A cross marks a second with a wrong key. Hover, touch or focus the chart and use the arrow keys to read a second.

Under Details you will find a chart of each word's speed, and then each word tinted by its speed. A wavy underline means a wrong key landed in the word, and the line beneath says what you typed. The character line counts correct, incorrect, extra and missed characters as the text stood when the run ended. A letter you backspaced and fixed counts once, as correct.

### Timeline of records

Each new personal best among the runs the profile keeps, in the order you set it, and each achievement on the day you earned it, newest first.

### History

Every run kept on this device, up to 1,000. Sort any column. Filter by mode, word list, length, dates or personal bests, and save up to eight filters. A histogram shows your speeds. Export the rows that match as CSV.

The Setup column gives a run's extras and rules, such as **punctuation · assisted**, or **standard** when there is nothing to add. A run from before these were kept says **not kept**. Failed runs are never saved, so they are not here.

### Recent runs

Your last 60 runs, each with its mode, length, speed, accuracy and Share. For a timed test the length is the time you chose; for any other, the time it took. Sort by date, speed, accuracy or duration.

### Games and achievements

For each game and mode: your best score, the rounds you kept, your wins and when you last played. Games keep their own bests and add nothing to your level or XP. Achievements shows a tile for each one.

## Settings

The [settings page](/settings/) puts everything you can change into categories, in the order you meet them: Typing test, Modifiers, While you type, Look, Reading, Text and cursor, Sound, Keyboard, After a run, Accessibility, and Profile and data{% if site.accounts.enabled %}, then Account{% endif %}. {% if site.accounts.enabled %}Settings are kept in this browser, and in your account for each profile you add to it.{% else %}Settings are kept in this browser, in its localStorage, and nowhere else.{% endif %}

Settings opens over the page you are on, as Stats does: from the Settings button at the top right of the header, the menu on a phone, More's Quick settings or the search, it fills the screen and leaves the page underneath as it was, with a test paused, not ended. The theme, the background picture, the typing font and the sounds change on that page at once. Under a typing test the rest of a change shows when you close Settings: a test you have not begun starts again with the same words and the new settings, and a paused test keeps the rules it began with until the next one. Close, Escape or Back closes Settings. The address /settings/ still opens it as a page of its own.

- **Search.** Type in **Search settings**, or press `/` on the page (unless the one-key shortcuts are turned off), and only the settings whose name, explanation or choices match stay on the page, with the words marked. Enter takes you to the first one; Escape clears the search.
- **Categories.** On a wide screen they are listed on the left, each with its groups under it, and the one you are reading is marked. On a phone or tablet, **Sections** beside the search names the one you are in and opens the list, with **Show only changed** under it.
- **Start here**, at the top, shows your theme, keyboard layout, word list, typing font, live speed, and key sound, and takes you to each.
- **Changed settings.** A setting you have changed from its default has a bar down its left edge and a **Reset** button that puts it back. **Show only changed** lists only those, with how many there are.
- **More settings.** In each group, the settings few people change are folded under **More settings**. A search opens the fold when something in it matches.
- **A link to any setting.** Each setting has its own address: /settings/#set-layout opens the keyboard layout, for example, and the page scrolls to it and marks it.

### Typing test

What you type and how strict a test is. Stop on error, difficulty, the minimums, confidence mode, the assists, and quick restart are described under Test behavior, above.

#### Word list

The pool the engine pulls from in **time**, **words**, **zen**, **adaptive** and **letters** modes (letters takes the language from it). Each option is a different vocabulary:

- **English 1k:** the most common English words, counted from everyday sentences. The default. Best for warm-ups and pure speed.
- **English 5k and 10k:** more of the same everyday words, for variety and longer runs.
- **English 20k, 50k and advanced vocabulary:** rarer words still. The 20k and 50k are ranked across books, news, subtitles, Wikipedia, and the web. The advanced list is hand-picked hard words such as *perspicacious* and *zephyr*.
- **British spelling**, under the word list, shows an English list's words in British spelling in timed, word, zen, and adaptive tests: `colour`, `organise`, `centre`, `travelled`. A word whose spelling depends on its meaning, such as `practice` or `check`, stays as it is. A test in British spelling is a setup of its own, with its own personal bests. The spellings come from VarCon, by Kevin Atkinson and Benjamin Titze.
{#- The count, the names and the number with a 5k come from src/_data/languagesShown.js: lists held back are not counted. -#}
{%- set fiveK = [] -%}{%- for l in languagesShown -%}{%- if l.lists.length > 1 -%}{%- set fiveK = (fiveK.push(l.code), fiveK) -%}{%- endif -%}{%- endfor %}
- **Other languages:** {{ languagesShown.length }} of them: {% for l in languagesShown %}{{ l.name }}{% if loop.revindex == 2 %} and {% elif not loop.last %}, {% endif %}{% endfor %}. Each list holds that language's 1,000 most common words, and {{ fiveK.length }} also come as 5,000. Most were counted from sentences written by the contributors of Tatoeba (CC BY 2.0 FR). Where Tatoeba has too few sentences, a list is ranked by wordfreq or FrequencyWords (CC BY-SA 4.0), as its page says, and a few lists are held back until a good enough source is found. Arabic, Hebrew, Persian and Urdu are written right to left, and the test runs that way for them: the words start at the right, and the cursor moves left.
- **Code: JavaScript:** real JS tokens. `function`, `const`, `=>`, `return`, `=== null`. Includes braces, semicolons, indentation.
- **Code: Python:** `def`, `if __name__`, `lambda`, `import`. Pythonic syntax with colons, decorators, indentation.
- **Code: HTML:** tags, attributes, common patterns. `<div class="...">`, `<a href="...">`.
- **Code: seventeen more:** TypeScript, CSS, SQL, Bash, Rust, Go, C, Java, C#, Kotlin, Swift, PHP, Ruby, Lua, Dart, YAML, and JSON.
- **Punctuation:** focused drill on `. , ; : ? ! ' " ( ) [ ] { } -`. Use this if your error rate spikes on quotes and parentheses.
- **Numbers:** focused drill on the digit row. Phone numbers, mixed integers, decimals.
- **Collections:** pangrams, commonly misspelled words, Latin phrases, countries, capitals, and a Scrabble trainer.
- **My missed words:** the words you mistype most, drawn from your recent runs. The more often you miss a word, the more often it comes up.

Quote, your-text, lesson, drill, and challenge modes ignore this setting: they use their own source.

#### Training

The target every unlocked letter must reach before the next one unlocks in [letters](#letters) and Training: 35 wpm and 95% accuracy at first, the speed in your own unit. **Lesson length** is how long one lesson lasts, about 45 seconds at first. Under them, the progress for the word list's language on your keyboard layout, with **Unlock every letter** and **Reset letter progress**. A reset asks first, and keeps your runs, stats and XP.

Every word list leaves out swearing, slurs and words you would not want on a classroom screen, in every language, and so do the lessons, drills, games, letter practice, and facts. The books, short stories, speeches, songs, rhymes, tongue twisters, self-talk lines, quotes, poems, idioms, and parables are typed as their authors wrote them, and so are your own texts. The [word lists page](/wordlists/) shows every list and every word in it.

**Allow forward typing past errors** (under More settings, beside Stop on error): when off, you must correct mistakes before advancing.

### Modifiers

{% if held.modifiers %}The switches that change a test's words, its view, its keys, or how the words reach you, the same as in the mode bar's wand. They are described under [Test modifiers](#test-modifiers), above.{% else %}The switches that change a test's words, its view or its keyboard layout, the same as in the mode bar's wand. They are described under [Test modifiers](#test-modifiers), above.{% endif %}

### While you type

- **Speed unit:** wpm (words per minute) by default, or cpm (characters per minute), wps (words per second), cps (characters per second) or wph (words per hour). A word is five characters. Every speed the site shows you uses it: the readout above the text, the results card and its charts, your stats, history and its CSV, your personal bests, achievements, the goals of lessons and challenges, the games, {% if site.accounts.enabled %}the leaderboards and public profiles, {% endif %}and a run someone shares with you. What you share stays in wpm for whoever reads it: the text, the picture and the video. Runs are kept the same way whatever you choose, so a new unit changes nothing recorded. This guide gives speeds in wpm.
- **Show live speed during test:** shows your speed above the text while you type. It starts off, so only the time or the words left show. Live accuracy and burst can show beside it.
- **Recent average:** your average speed, accuracy or both over your latest runs in the same mode, up to ten, beside the timer while you type.
- **Timer and live numbers color:** the theme's accent, the text color or its faint text color, for the numbers, their bars and the timer bar. **Timer and live numbers strength** shows them at 100%, 75%, 50% or 25%, so they catch the eye less; a high contrast mode always shows them in full. Quick settings offers both under Live readouts.
- **Readout style:** Text shows the numbers with their labels. Bar puts each number over a short bar: the time bar fills as the test goes, the speed bar toward your best speed in that mode, and the accuracy bar shows the percent. Corner shows small numbers at the right end of the line above the text. On a narrow screen with several on, the numbers take two or three lines, each one whole.
- **Pace cursor:** a second, fainter cursor that moves at your average, your best, your last run, your average today, your best among the runs that carry a result tag you choose, or a speed you choose, each measured in the mode you are typing. Race it; it is never recorded. With no run to measure yet, it moves at 40 wpm.
- **Race your last try on Repeat:** when you press Repeat on the results card, a pace cursor moves at the speed of the try you just finished, for that run only. It starts off.
- **Pace cursor style:** Line, Thick, Block, Outline, Underline or Dot. It keeps a faint color of its own, so it is never taken for your cursor.
- **Hide UI** hides the whole bar above the text: the mode, Restart, and More.
- **Caps Lock warning:** a line above the text, in place of the numbers there, while Caps Lock is on. It starts on.
- **Live burst measures** the last two seconds, or the last word you finished.
- **Flash the timer** hides the timer during a run and shows it for a moment at each mark: every 15 seconds of a timed test, every 10 words of a word test, every quarter of any other text.
- **Out-of-focus warning**, off at first, says so above the text if the text loses the keyboard during a run. **Key tips**, on at first, is the line of keys under the text.
- **Frame rate**, under More settings, draws the live numbers, the timer bar and the pace cursor at most 60, 30 or 15 times a second, for an old or busy computer. It is kept on this device.
- **Show ticker** adds a strip below the text that flashes green or red with each key and shows your speed over the last five seconds.

### Look

The sun or moon in the header opens a small theme panel: Light or Dark, which keeps the theme you last chose for each; Follow my system; the theme for each side, with your favorites and recent themes first; a search of every theme; and Random theme after each run. The speaker beside it opens the same kind of panel for sound: the key sound and its volume, the error sound, and the background sound with Play or Pause and its volume. On a phone, the menu has a Dark theme switch, and Sound and Theme open the two panels from the bottom of the screen. Esc or a click outside closes a panel. The first visit follows your system's light or dark setting; your choice is remembered.

Settings → Look → Theme shows all {{ themes.length }} color themes as a grid. Each card has a small preview of the theme: its background, typed text, the cursor in its accent color, text still to type, and its accent and second color as two small squares. Press a card to use that theme; the one in use has a heavier frame, and the line above the grid names it. From the keyboard, the arrow keys move between the cards and Enter or Space chooses one. Show Light, Dark or Favorites to narrow the grid, or type part of a name to find a theme. Reset, beside the theme's name once you have chosen another, puts the site's own Light or Dark back.

- **The star** on a card adds that theme to your favorites, and pressing it again takes it off. Favorites are saved with your profile.
- **Follow my system** switches to your light theme or your dark theme when your device switches between light and dark. It starts off.
- **Random theme after each run** changes to a theme picked at random each time a run is saved: any theme, a light one, a dark one, or one of your favorites. With Follow my system on, it picks only themes of the kind your system shows. It starts off.

**Background**: **Picture behind the page** puts a painting, a print, a textile or a decorated paper behind every page of the site: one of {{ backgrounds.length }}, all in the public domain, from {% for m in backgrounds.sources %}{% if loop.last %}and {% endif %}the {{ m.name }}{% if not loop.last %}, {% endif %}{% endfor %}. They are shown as small pictures, None first and then under {{ backgrounds.groups.length }} headings by kind. Then comes Space: {{ spaceBackgrounds.length }} pictures of nebulae, galaxies, planets and the Earth from the James Webb and Hubble space telescopes and from NASA, each credited under the grid when you choose it, as its source asks. After them come the covers on the site, any of which can be the picture behind the page too: {{ coverSheets.counts["book-covers"] | num }} book covers, {{ coverSheets.counts["story-covers"] | num }} covers of the collections the short stories come from, and {{ coverSheets.counts["fable-pictures"] | num }} pictures of the fables, each with its book's or fable's title beside it. Light pictures or Dark pictures narrows the grid, as does typing part of a title, an author's name or an artist's, or the name of a nebula or galaxy. Point at a picture or move to it to see its title and artist; press it, or Enter or Space, to choose it, and the arrow keys move between them. It starts off, and no picture is downloaded until you pick one, apart from the small pictures, which load as they come into view. **Random picture after each run** changes the picture each time a run is saved, to one picked at random from any picture, the light ones, the dark ones, one kind, the Space pictures, the covers, or the pictures and the covers together, even when None is chosen; the dimming and blur stay as you set them. Quick settings offers it too. **Dimming** sets how much of the page color covers the picture. At Strong, Medium and Light, faint text and the cursor turn a little brighter, or darker on a light theme, where they need to, so every word stays easy to read. None shows the picture at full strength and gives the words a thin edge of the page color; text can be harder to read over a busy part of the picture. **Blur** softens the picture. **Brightness**, **Saturation** and **Opacity** make it darker or brighter, grayer or richer, and let the page color show through it; the text keeps its contrast whatever you choose, as it does with the dimming. The picture is left off when you print, and when your system uses a high contrast mode.

**Your picture**, the first card in the grid, puts a picture of your own behind the page: a {{ backgrounds.ownTypes }} file from your device, of up to {{ backgrounds.ownMaxMb }} MB. Your browser makes it smaller, to at most {{ backgrounds.ownMaxSide | num }} pixels on its long side, and keeps it in its own storage for this profile. It is never uploaded and never synced, and backups and the settings file leave it out, so on another device the profile has no picture until you choose one there. The dimming, blur, brightness, saturation and opacity work on it as on any picture, and the colors of the text are fitted to its own lightest and darkest parts. **Choose another picture** replaces it, and **Delete your picture** deletes it from the browser; the file on your device stays. A random picture after each run never picks it.

**Fit** chooses how any picture fits the window: Cover fills it and cuts off what does not fit, Contain shows the whole picture with the page color around it, and Stretch fills it out of proportion. **A picture from an address** uses a picture from another site, if you paste its address and press **Use this picture**. It is off unless you do, and Settings says what it costs: your browser loads the picture from that site on every page, so that site sees your IP address and when you visit. The picture is asked for with no referrer, and this site never sees it.

**Your own theme** builds a theme from eight colors, and the whole site changes as you pick them. It warns you when the text and the background have less than the 4.5:1 contrast that body text needs. Save the theme, copy it as JSON to share, or paste someone else's to import it.

### Text and cursor

A **preview** shows a few words in your typing font and size, with your cursor, the way the text looks and a mistake marked the way you chose. Press **Play** to watch the cursor move.

- **Typing font:** the face the practice page uses, JetBrains Mono unless you pick one of the other {{ typingFonts.length - 1 }}, each free to use and share: monospace fonts, fonts made to be easy to read (Atkinson Hyperlegible, Lexend, OpenDyslexic, Andika and more), sans serif and serif fonts, and a few that look handwritten. They are listed under those headings, and the box above the list narrows it as you type a name or a kind, such as serif or Cyrillic. Only the one you pick is downloaded, and System mono downloads nothing. While it downloads, the text is drawn in a font on your device made as wide as the one you picked, so it does not move when the font arrives. A font that has no letters for your word list's language is replaced by one that has, for that list, and the practice page says so. **Your font file** is a font of your own: choose a WOFF2, WOFF, TTF or OTF file of up to 10 MB, and your browser keeps it for this profile. It is never uploaded or synced, and backups and the settings file leave it out. **Delete your font file** deletes it from the browser; the file on your device stays. Under More settings, **Local font** uses a font installed on your computer, by its name.
- **Text layout**, for the text you type and the text you read in the reader, each starting as the page has it: **Justify** makes both edges of each line straight, as in a printed book; **Paragraph indent** starts the first line of each paragraph of a long text in from the edge; **Line height**, **Paragraph spacing** and **Letter spacing** are sliders, with **Automatic** to go back to the page's own. Poems, songs, rhymes, tongue twisters, quotes and a fable's moral keep their own shape. None of them changes what you type, and the cursor stays on its letter, in a word test, a book, the tape and the reader alike.
- **Whitespace mark** shows each space as a small bar or a dot.
- **How the text looks**, seven choices that each start off, and none of which moves the text (a system set to reduce motion gets no sliding, fading or glow): **Smooth line scrolling** slides the lines up at a new line instead of jumping; **Highlight** puts the word you are typing on a soft band, and, if you choose, the next one, two or three words with it; **Flip the colors** makes the text still to type bright and the typed text dim; **Colorful words** gives the bright text the theme's accent color, or the nearest color that is still easy to read; **Typed letters** fades each letter into its typed color or makes each right letter glow for a moment; **Show all lines in word tests** shows every line of a word test at once, as a quote does; **Finished words** does something to each word once you type the space after it: *Fade* dims it, *Hide* clears it and keeps its place, *Dots* turns each letter into a dot, *Burn* makes it glow like an ember and burn away, *Explode* bursts it into letters that fly apart, *Float away* lets it drift up and fade, and *Shrink* shrinks it to nothing. A word with a mistake keeps its error color, and where the others vanish it stays faintly in view; Backspace brings a word back. A system set to reduce motion gets Fade, without its easing, in place of the four that move, and a high contrast mode keeps every word readable but those you chose to hide. Quick settings, in the test's More menu, has it too. The replay of a shared run shows the words as they were typed.
- **Cursor style:** bars (Line, Hairline, Thick, I-beam, Double bar), shapes around the character (Block, Half block, Outline, Box, Brackets, Soft glow), marks under it (Underline, Dot, Wedge, Spark), or None, where the colors of the text alone show where you are.
- **Cursor color:** the theme's accent, the text color, the error color, or a color of your own. Every theme keeps its own three easy to see. A color of your own is checked against the page: Settings says how easy it is to see, and where it would be hard to see, on the page or over a background picture, the practice page draws the cursor in the nearest color that is easy to see.
- **Cursor blink:** Normal, Slow, Fast, Fade or Off. The cursor holds still while you type and starts to blink again a second after your last key; a system set to reduce motion gets no blinking.
- **Smooth cursor motion:** the cursor glides between characters, at the speed set in Cursor glide speed. Off feels lower-latency, and a system set to reduce motion gets the instant cursor anyway.
- Under **More settings**: **Cursor thickness**, from 1 to 6 pixels, for the bars, the I-beam, the outline, the box, the brackets, and the underline; **Cursor height**, the text's height, the full line or a capital letter's height, for the bars and the shapes around the character; **Color the next character**, which gives the character under the cursor the cursor's color, or the nearest color to it that is easy to read, with any style, None included; **Show a mistake in the cursor**, the error color while the word you are typing holds a mistake; **Cursor trail**, a faint copy of the cursor left behind at each move, which fades away (none with reduced motion); and **Cursor place on the tape**, where the cursor stays on the tape, from 10 to 90 percent of the width; the words start there and slide past it. **How the tape moves** slides the line with each letter, or once for each word, with the cursor walking along the word.
- The cursor keeps its shape in a high contrast mode, drawn in your system's highlight color, and a filled shape becomes an outline so the character in it stays readable.

### Reading

- **Text size in the reader**, from Smallest to Largest, kept on this device.
- **Font for books and long texts**: the site's own (EB Garamond in the reader, Inter for a book, a quote or a poem on the practice page), or your typing font in both.
- **Text width in the reader**, from Narrow to Wider, kept on this device. The line height, paragraph spacing, justify and indent are under Text and cursor, in Text layout.
- **Open the reader in Zen**, the same as the reader's Zen button and `Z`, kept on this device.
- **Swipe to turn pages**, on at first: on a touch screen, a swipe left or right goes to the next or previous page, paragraph or text wherever you read.
- **Highlights and notes**: the four styles as they look in your theme, and **Highlights while typing**, hidden during a run unless you choose a thin underline.

### Sound

- **Sound theme** and **Error sound** set what a correct key and a wrong key sound like. Sound starts off. {{ soundThemes.synthCount }} of the themes are made in your browser and download nothing. The other {{ soundThemes.recordedCount }} are recordings: real keyboards, a typewriter, switches, buttons, clicks, poker chips, and a light tap on wood, a plate or glass. Each downloads one small file from this site the first time you choose it, and Settings names who made the recording. Press **Play a sample**, or type in the box under the picker, to hear a theme before you keep it.
- **Background sound** plays a steady sound under your typing and reading: noise, rain, a fan or waves made in your browser, recordings of real places, or music, one piece or all of it shuffled. It has its own volume, 30% at first, apart from the key sounds'. It never starts by itself: press **Play** in Settings, choose it in More's Sound list, or press the sound button beside More, which shows while a sound is chosen. With **Start with my first key** on, the first key of a test starts it instead; that switch starts off. The sounds made in your browser download nothing and work offline; a recording downloads from this site the first time you play it.
- **From page to page**, the sound goes on from where it was. Chrome and Edge let it go on by itself when you follow a link. Firefox and Safari wait for your first key, click or tap on each new page, as any browser may after an address you typed; then it goes on from the same spot. On a page with no sound button of its own, a small one sits in the bottom left corner while the sound plays, so you can pause it anywhere. Paused, it stays paused from page to page. In Zen reading the button sits in the top left corner.
- **Error sound with the key sounds off** plays the error sound even with the sound theme Off, so only mistakes make a sound. The error sounds are Thud, Buzz, Tick and Drop.
- **Buzz on a mistake** gives a short buzz when you press a wrong key, on a phone that can buzz, with or without sound. It starts off.

### Keyboard

#### Keyboard layout

{{ layouts.length - 1 }} layouts and a numpad, grouped as {% for f in layoutFamilies %}{% if f != "Pad" %}{% if loop.revindex == 2 %}and {% endif %}{{ f if f in ["QWERTY", "Cyrillic", "Greek", "Hebrew", "Dvorak", "Colemak"] or f == "Arabic script" else f | lower }}{% if loop.revindex > 2 %}, {% endif %}{% endif %}{% endfor %} layouts. BÉPO, Neo and Bone are among the alternatives. The layout decides how the heatmap, the on-screen keyboard, and the finger report are drawn, and which finger each key belongs to.

**Emulate this layout** (off by default) goes further: each physical key types the chosen layout's character, whatever your operating system is set to, so you can learn Dvorak or Colemak on a QWERTY machine without installing anything. It covers the plain and Shift layers and composes the layout's dead keys. AltGr characters, phone keyboards, input methods, and the games keep using your system layout.

With emulation off, typing uses whatever your system produces, so set this to the layout your system uses and the heatmap will match your fingers.

#### On-screen keyboard

- **On-screen keyboard** draws a keyboard below the text and marks the next key. It starts off and is turned on here, not in the test bar; turn it on for the first weeks, then off again so your eyes stay on the text.
- **What the keyboard lights:** the next key to press and the finger for it, as at first; each key for a moment as you press it; or nothing, for a plain keyboard.
- **Keyboard size** draws the keyboard from half its full width to all of it. It is kept on this device, like the typing font size.
- **Keyboard shape** draws the keys in staggered rows, as on most keyboards, split in two halves, in straight columns (an ortholinear board), split in straight columns, as an Alice board (split, each half turned inward), or as a steno board: the keys a stenography program such as Plover uses, in staggered rows or straight columns. It changes the drawing only, not what a key types.
- **Layout the keyboard draws** is the keyboard layout unless you choose another. Choose Dvorak while you type on QWERTY, for example, to see where each key you press sits on Dvorak. The keyboard lights each key where the drawn layout has it.
- **Key labels:** lowercase, capitals, blank keys for practice without reading them, or labels that follow the Shift key, showing each key's Shift character while you hold Shift.
- **Keys to draw:** letters only, the smallest and easiest to read on a phone; letters and the number row, as at first; or the full keyboard, with Tab, Caps Lock, Shift, Enter, and Backspace. On the full keyboard a capital lights the Shift key of the other hand too.
- **Color-code keyboard by finger** tints each key with the color of the finger that types it.
{% if held.handGuide %}- **Hand guide** draws two hands under the text and lights the finger that types the next key. The finger moves from where it rests toward the key, and the key is named above it; a capital or a Shift character lights the other hand's little finger too, which holds Shift. At first it shows only in the lessons that teach the keys; choose every test, or off, here or under On-screen keyboard in Quick settings. It shows with or without the on-screen keyboard and follows your layout, the one-handed Dvoraks and the numpad included. If your device asks for less motion, the finger is lit where it rests and does not move. On a phone it is drawn small, and it steps aside for the typing keyboard.{% endif %}

The keyboard shows on phones and tablets too, drawn to the width of the screen under the text. While the typing keyboard (under Mobile, above) is up, it takes this drawing's place. It is drawn from the same table that Emulate this layout types from, so every layout, the national, Cyrillic, Greek, Arabic and Hebrew ones among them, shows what its keys type.

### After a run

**Auto-advance** skips the results card and goes straight into the next run, with one switch for each kind of practice. **Result tags**, chosen here too, are described under Tags, presets and favorites, above.

**Daily goal** is off until you choose one: minutes of typing, words typed (five characters to a word, as in a speed) or runs finished, each day. With one set, a quiet line under the test, on the results card and on Stats says how far today has come, such as "Daily goal: 6 of 10 minutes today." Everything you type counts: tests, lessons, drills, challenges, books, stories, speeches, Wikipedia, your texts, and the rounds of the games. A run that fails a rule is not saved and does not count. The day starts at midnight by your device's clock. There is no streak to keep and nothing is said about a day you miss.

{% if held.teasing %}**Teasing remarks**, off at first, puts a short joke about the run under the numbers, by how it went; it teases the run, never you. {% endif %}**Results in the console**, off at first, hides the speed, accuracy and chart on the card and writes them to your browser's console instead; the run is saved as usual.

**Show decimals on the results card** shows speed, raw speed, accuracy and consistency with the one decimal each run is saved with, such as 71.5 wpm; the stats page rounds the same number to 72. **Speed charts start at zero**, on at first, starts the scale of the speed charts on the results card and on the stats page at 0 wpm; turned off, each chart starts a little under its slowest speed.

### Accessibility

**Read the test aloud** sets what a screen reader says during a test.

**Spoken words** has your browser read the text aloud as you type, in a voice installed on your device, on the practice page: tests, lessons, drills, quotes, books and your texts. It can read each word as you reach it; each key and the finger that types it ("f, left index"), in lessons and drills only or in every test; or each sentence before you type it. A word list has no sentences, so it is read twelve words at a time. Choose the voice for the language of your word list, how fast it speaks and how loud, and press **Hear a sample**. Only voices that run on your device are offered, so nothing you type leaves it. When your browser has no voice for a text's language, the page says so and the voice stays silent. Pause, the end of a test, opening Settings or Stats over the page, and leaving the page all stop it. Your browser may wait for your first key or tap before it speaks.

If you use a screen reader, the words come through one of the two, never both. With Spoken words on, the screen reader is told only when a test starts and ends, and the words, the keys and, if you chose every mistake under Read the test aloud, the mistakes come from the browser's voice. To have the screen reader read everything, leave Spoken words off.

**Turn off the one-key shortcuts** stops `?` and `/` from acting when you are not typing. **Command line list** sets how the command line in Search lists settings: one list that filters as you type, or menus, the sections of Settings first, then their settings, then a setting's choices. Under **Easier to read** are links to the typing font, size, and line width, the high-contrast themes and smooth cursor motion.

### Privacy

**Count my visits**, on at first, covers what this site counts: visits, through Umami, with no cookie and nothing you type{% if site.accounts.enabled %}, and the anonymous count of each run for the [site totals](/totals/){% endif %}. Turned off, your device does not load Umami at all{% if site.accounts.enabled %} and sends no count of its runs{% endif %}. The section also says what is kept on your device and what is not. This site sets no tracking cookie, so it asks for no consent, and it has no ads.

### Profile and data

- **Profiles:** switch between profiles (several per device), and make, rename or delete one.
- **Presets** save your test settings into a slot; see Tags, presets and favorites, above.
- **Export JSON** downloads every profile as a single file, and **Import JSON** loads one back (merging by id).
- **Export settings** and **Import settings:** the settings alone, as a small file, without runs or stats. Load one on another device or another profile, or keep it to come back to. Saved themes are not in it; Your own theme copies those.
- **Reset settings:** puts every setting back to its default, the theme included. The keyboard layout, Emulate this layout and This device has a physical keyboard stay as they are, and so do your runs, personal bests, presets, result tags, and saved themes.
- **Forget weak keys:** clears what the site has learned about the keys and letter pairs that give you trouble. Your runs and personal bests stay.
- **Delete everything:** deletes everything this site keeps in this browser.

## Keyboard shortcuts

### Practice page

| Shortcut | Action |
| --- | --- |
| `Tab` then `Enter` | Restart current test. Tab arms a **press Enter to restart** prompt; Enter within 2 seconds confirms; any other key cancels, and a second Tab moves on through the page |
| `Tab` | In a book, a poem, or one of your texts, go back to the start of the paragraph; Tab then Enter still restarts the whole text |
| `Shift + Enter` | In a book, a poem, or one of your texts, skip the rest of the sentence |
| `Ctrl + Enter` | In a book, a poem, or one of your texts, skip the rest of the paragraph (`Cmd + Enter` on a Mac) |
| `Esc` | End the run and save it |
| `Enter` | On the results card, start the next test |
| `Backspace` | Rewind one character |
| `Ctrl + Backspace` | Rewind whole word |
| any printable key | Refocus the typing input |

### Site (works anywhere)

| Shortcut | Action |
| --- | --- |
| `Shift + ?` | Open a short list of the keyboard shortcuts, when you are not typing |
| `Ctrl + /` | Open the same list, even while you type |
| `Ctrl + K` | Open site search |
| `/` | Open site search whenever no test or game is going, the typing test included (no text begins with `/`); in Settings, search the settings |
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

On a Mac, use Option for Alt. In a text box or on the practice page, Option and a letter types the letter (that is how accents are typed on a Mac) instead of going anywhere.

The `/` key opens search whenever no test or game is going: before the first key, while a test is paused, and on the results. No text begins with `/`; one of your texts that does starts after it, and says so. During a run `/` types, since code and some books hold it. The `?` key works only when you are not typing: not in a text box or the typing test, and not while a test or a game is going. Neither works in another text box. If they get in your way, or you use speech input, turn them off under [Settings → Accessibility](/settings/#pref-singleKeyShortcutsOff); `Ctrl + /` and `Ctrl + K` still work. On a Mac, `Command + /` and `Command + K` work as well.

## Fullscreen

Your browser's own full screen works on every page: `F11` on Windows and Linux, `Control` + `Command` + `F` on a Mac.

## Offline and installing

Every page you open while you are connected is kept in your browser, with what it needs to run, so you can open it again without a connection. That includes the word lists, lessons and books you have used. Pages you have never opened need a connection, and so do sharing a result and sending a form. Back online, each page you open is fetched fresh, so an old copy never stands in for a new page. To get ready for a trip, open the pages you will want while you still have a connection.

You can install the site as an app: in Chrome or Edge on a computer, with the install button in the address bar; in Safari on an iPhone or iPad, with Share and then Add to Home Screen; on Android, from the browser's menu. In browsers that allow it, the site also offers to install itself after you finish a test. Firefox on a computer cannot install it, but offline use still works there.

## Contact and suggestions

The site is free, and the best way to support it is feedback: what works, what does not, and what you would like to type. The [contact page](/contact/) takes all of it in one form: report a problem, suggest an idea or something to type, give feedback on a test, suggest a game, leave a review, say thanks or ask a question. Choose what you would like to do, and it shows only the fields that choice needs. It sends through Web3Forms, with no signup and no captcha, and an email address is asked for only if you want a reply. A question is matched against this guide as you type it, and the sections most like it are offered first.

- **Suggest something to type:** a quote, a poem, an idiom, a parable, a short story, a book or a drill. Texts must be in the public domain.
- **Leave a review** or **say thank you:** they appear on [the reviews page](/reviews/) or [the thanks wall](/thanks-wall/) only if you tick the box that allows it.

Every list in the library has a **Suggest a…** button that opens the contact page at the matching choice, and **Send feedback** on the practice page opens it with your test filled in. Nothing is published on its own: a suggestion's source is checked before it is added, and a review or a note is added by hand, only if its writer asked.

Especially welcome:

- A native speaker's eye on the word lists. Most of the non-English lists were counted from Tatoeba's sentences, and a person who speaks the language will spot what a count cannot.
- Keyboard layouts that are still missing.
- Word lists for languages not covered yet.
- Bug reports with the steps that make the bug happen.

[Why contribute](/why-contribute/) says why the site is worth building together.

## Completion tracking and reset

A quote, idiom, parable or poem is marked done on your profile when you type all the way through it at 80% accuracy or better, so a run you end early leaves no mark. A book paragraph is marked when your cursor passes its end, whatever your accuracy: type part of a page and the paragraphs you finished are marked, and the rest are not.

- In the library's lists, an entry you have typed is marked done, with Type again and Reset beside it.
- A summary at the top of each list shows total completed and offers **Reset all**, with the number, when there is something to reset.
- On book detail pages, a **Reset progress** button next to **Continue typing** deletes all paragraph progress for that book.
- A text read to its end in the reader is marked read, which is kept apart from typed: clearing one never clears the other, except Clear all marks on a list, which says so and clears both.

All confirmation prompts use the styled modal system (focus-trapped, theme-aware, cancel button auto-focused on destructive actions).

## Profiles

Multiple profiles per device. Each profile has its own:

- Settings (theme, layout, language, freedom, cursor style)
- Lifetime totals (runs, characters, time, best speed, streaks), and a personal best for each setup
- Per-key and per-bigram timing model
- Run history (last 1,000)
- Daily activity buckets
- Achievements
- Saved texts

Switch profiles in Settings. The practice page reads from and writes to the active profile.

To move profiles between devices: Export JSON on device A, then Import JSON on device B.{% if site.accounts.enabled %} Or sign in on both and add the profile to your account, and it stays the same on each (see [Accounts, leaderboards and public profiles](#accounts-leaderboards-and-public-profiles)).{% else %} There is no sync between devices, by design.{% endif %}

### Backups

Your profiles are kept in this browser's storage, so clearing your browser data deletes them. Export JSON, under Settings → Profile and data, saves every profile in one file: make one now and then, and before you change browsers or computers. The file holds your highlights and notes too. It does not hold your texts or keystroke replays, which stay in the browser they were made in. Importing never throws runs away: a profile this browser does not have is added, and one it already has is merged with the file, keeping the runs and bests of both.{% if site.accounts.enabled %} A profile you add to your account is kept the same on every device you sign in on. That is a convenience, not a backup: delete the profile and it is deleted everywhere. Keep making the file.{% endif %}

## Search

The [search page](/search/) looks through the whole site at once: pages, quotes, books, short stories, speeches, songs, rhymes, tongue twisters, self-talk lines, facts, idioms, parables, and poems. `Ctrl + K` opens a quick search on any page, and so does `/` whenever no test or game is going. On a computer, Search is also in the header, at the right beside the light and dark switch, Settings, and You. On a phone it is in the Menu at the bottom of the screen, and on the typing test it is in More. A page, a book, or a poem opens its own page, where you can read it and type it; a quote, a song, a rhyme, a tongue twister, a self-talk line, or a fact opens in the reader. The [site map](/sitemap/), at the foot of every page, lists every page and section in one place.

Search is also a command line. Type a setting's name or one of its values, and the result says what Enter will do: "dark" offers **Theme: Dark**, "dvorak" offers **Keyboard layout: Dvorak**, "blind" offers **Turn on blind mode**, "60" starts a 60-second test and "words 50" a 50-word test. Enter makes the change at once, as Settings would, and a note at the foot of the page says what changed, with **Undo**; "undo" in Search does the same. Type a setting's name alone, such as "theme" or "keyboard layout", to list its choices, or "open" and its name to go to it in Settings. On the typing test it also restarts or repeats the test and opens Test rules and Modifiers. During a run, Search pauses nothing, and a setting you change there waits until the run ends.

## Sharing a run

**Share**, on a results card or beside a run on the stats page, offers a link to the run, a picture of its card, and, for a run with a keystroke replay, a video of it. Whoever opens the link sees the run's card and can watch it typed again and press **Type this test** to type the same words. Nothing is shared until you press Share.

**What is in a link.** Two parts, and the difference is the whole privacy story. Before the `#` come the numbers and a public id: wpm, raw wpm, accuracy, consistency, duration, character counts, the mode, the word list, the keyboard layout, whether it was a personal best, whether a challenge was cleared, the date, a version number for the link format, and which quote, book page, poem, idiom, parable, lesson, challenge or drill you typed. That part is in the address, so a server sees it. The page that opens a share link loads no analytics at all, so nothing about the run is counted or reported.

After the # comes anything the site cannot look up for itself: the words of one of your texts, the keystroke replay when a run has one, and the eight practice settings the run used (stop cursor on error, space skips words, forgive errors, ignore capitalization, skip punctuation, lazy mode, strict space, quick end), so the same keys replay into the same screen. Browsers never send that part to this site. It is decoded in the browser of whoever opens the link, and it travels with the link, so it goes wherever you send it.

So a long link never shows this site your words. Where you send the link is your choice, and whoever opens it sees everything in it. A share link is public.

**Short links.** A run of a public text, such as a word list, a quote or a lesson, may get a short link instead: guerillatype.com/s/ and ten letters and digits. To make it, Share sends this site the whole run, the part after the `#` included, and the site keeps it for a year so that the short link can open it. It holds no account and no address. **Delete this link**, in the share sheet or beside the run on the stats page, deletes it sooner. A run of one of your texts never gets one.

**Your own texts.** The words travel in the part of the link after the `#`. The site keeps no copy of your text, so the link is the only thing carrying it, and it is read back in the browser of whoever opens it. A run of your own text never gets a short link. The preview image that social apps show is built ahead of time from public content, so it can never contain your text; a picture you save of the card is made on your device. Anyone with the link can read the whole text, so do not share a text you would not publish.

## Privacy

{% if site.accounts.enabled %}Signed out, nothing leaves your device unless you press Share, look up a Wikipedia article, or choose a background picture from another site, apart from an anonymous count of each run for the site totals. Signed in, your profiles also go to your own account.{% else %}Nothing leaves your device unless you press Share, look up a Wikipedia article, or choose a background picture from another site.{% endif %} The one thing running in the background is page-view analytics, which carries no personal data and nothing you typed, and which Settings, under Privacy, turns off for your device.

- **Where your data is.** Profiles, runs, daily activity, your texts: all in your browser's localStorage on this device{% if site.accounts.enabled %}, and in your account as well if you sign in and add a profile to it; the [privacy page](/privacy/#if-you-sign-in) lists exactly what that includes{% else %} only{% endif %}. Clearing browser storage clears your data, so export to JSON first if you want a backup.
- **Wikipedia.** An article you look up is asked of Wikipedia by this site, without saying who asked.
- **Sharing.** A share link carries numbers and a public content id where a server can see them, and anything else after the `#`, which browsers never send to this site; a short link keeps a run of a public text on this site for a year. [Sharing a run](#sharing-a-run), above, has the whole story.
- {% if site.accounts.enabled %}**Accounts** are optional, and signing in needs no password: Google, GitHub, or a link sent to your email. No cookies for tracking or fingerprinting. Signed in, one cookie holds your session; the [privacy page](/privacy/#if-you-sign-in) says what else signing in involves.{% else %}**No accounts.** No signup. No email collection. No cookies for tracking, sessions, or fingerprinting.{% endif %}
- **Page views.** The site counts page views with Umami, cookieless and without personal data, and it does not follow you from site to site.

The [privacy page](/privacy/) says exactly what each of these records.

## Troubleshooting

### The practice text is blurry

Click the text or press any key. The input has lost focus. The blur is intentional so you know to refocus.

### Why is paste blocked?

Pasting would let you "type" thousands of words instantly and skew your stats, and the keys you actually press are what builds the adaptive model. So the typing test refuses a paste. To type a text of your own, paste it on the [your texts page](/custom/) instead.

### My run was flagged as "suspect"

Runs over 250 wpm are flagged and excluded from "best" totals. If you're genuinely that fast, [tell me](/contact/).

### The heatmap shows the wrong keys

Set Settings → Keyboard → Keyboard layout to the layout your operating system uses: if your system is set to Dvorak, set the layout to Dvorak too. With emulation off, what you type is whatever your system produces, and the layout setting only decides where the heatmap and the on-screen keyboard draw each key. Or leave your system on QWERTY and switch on **Emulate this layout**: then the site types Dvorak, or any other layout in the list, from your physical keys, and the heatmap matches by construction.

### My data disappeared

Browser data clears can delete localStorage. Always Export JSON if you want a backup. Switching browsers also means a fresh start (bring your JSON across).

### The site won't load

Try a hard refresh (Ctrl+Shift+R). If that doesn't help, open dev tools, check for errors, and [file a bug](/contact/) with the error text and your browser version.

<h2 id="faq">Questions and answers</h2>

### How do I type a long dash or a curly quote?

With the key you already have. The books, stories, poems, and quotes keep the dashes and curly quotation marks their authors used, and their letters with accents. A hyphen types a long or a short dash, ' and " type curly quotes, and in a library text the plain letter types one with an accent (the accented key works too). One key is still one character, so your speed and accuracy count as before. If you are used to typing two hyphens for a dash, that works too: the second one is set aside. An ellipsis is typed as three periods. Texts you import keep their dashes and quotes the same way.

### Why did my run set no personal best?

Only a test chosen in the mode bar sets one, typed to its end, at least 15 seconds or 10 words long, and not paused, and each setup keeps its own. [Tests and practice](#tests-and-practice), above, has the whole rule, and the results card says why a run set none.

### Does it work offline?

Once a page has loaded, yes: the test, your stats and your saved texts work without a connection. [Offline and installing](#offline-and-installing), above, says what needs one.

{% if not site.accounts.enabled %}### Why no leaderboards?

Two reasons: (1) leaderboards require accounts, which require a backend, which breaks the privacy model; (2) leaderboards reward a different game than what helps you actually type better. The local personal best tracking does the same job without the noise.

{% endif %}### Can I message other people?

No. There is no messaging and no free text from people anywhere on the site.

### Why an editorial style instead of pure mono?

Reading speed for long-form content, such as the lessons and this guide, is highest with serif display headers and a generous line-height. The practice page stays in monospace because typing tests need characters of equal width. The hybrid is intentional.

## Where to go next

- New here? Open [Lesson 1](/practice/?lesson=1).
- Looking for a quick warm-up? [30-second test](/practice/?mode=time&duration=30).
- Concerned about privacy? [Privacy](/privacy/).
- Found a bug? [Contact form](/contact/).
