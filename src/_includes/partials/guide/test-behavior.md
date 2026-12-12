## Test behavior

[Typing test](/settings/#typing-test), in Settings, decides how strict a run is. Most of it is off until you turn it on. Three start on: **End on the last letter**, **Show a wrong key** (under the letter), and **Restart paragraph** (Tab). Each profile keeps its own choices. In Settings a row shows a setting's name and its value; what each one does is written here, and the information button beside its title opens the first paragraph of each of these parts, with **More in the guide** for the rest.

### Rule levels

A test is typed at one of five levels, and each level keeps its own personal bests, so a best set with help is never compared with one set without.

| Level | The rules behind it |
|---|---|
{% for l in ruleLevels %}| {{ l.name }} | {% if l.id == "standard" %}No assists, Normal difficulty, Opposite-hand Shift off.{% elif l.id == "assisted" %}Any assist on, whatever else is set.{% elif l.id == "strict" %}Opposite-hand Shift on, and no assists.{% elif l.id == "expert" %}Difficulty at Expert, and no assists.{% else %}Difficulty at Master, and no assists.{% endif %} |
{% endfor %}

**Test rules**, beside a test, shows the five levels as one choice: open it from Options in the test bar, which a lesson, a drill or a book has too. Choosing a level sets the rules behind it: it turns the assists off, sets the difficulty, and turns Opposite-hand Shift on for Strict alone. Assisted can be chosen only while an assist is on, because which assist you want is yours to say. **Customize** opens Settings at Typing test, where each rule lives. **Level**, at the top of the rules there, is the same choice, and a rule changed under it moves the level to match. A change starts the test again. Stop on error, Delete on error, and the rest of Mistakes do not change the level.

<h3 id="test-assists">Assists</h3>

Help that makes a test more forgiving. Any assist makes a test assisted.

- **Forgive errors.** Miss a letter and type the next one, and the test counts the miss and carries on.
- **Space skips words.** A space in the middle of a word jumps to the start of the next word.
- **Ignore capitalization.** `A` and `a` count as the same key. It turns Opposite-hand Shift off.
- **Skip punctuation.** The marks `.` `,` `;` `:` `?` `!` `'` `"` in the text are typed for you, and so are hyphens, dashes, the minus sign, and curly quotes.
- **Accents optional** (once Lazy mode). `e` counts for `é`. The text keeps its accents.

### Difficulty and minimums

What fails a test. A failed run shows its results card with the reason, and is then forgotten: it is not saved, sets no best, clears no lesson, and cannot be shared.

- **Difficulty.** *Expert* fails a run when you leave a word with a mistake in it. *Master* fails it on the first wrong key. Each keeps personal bests of its own.
- **Opposite-hand Shift** counts a capital only when you hold the Shift on the other hand from its letter, the way touch typists are taught: the right Shift for A, the left Shift for J. A capital typed with Caps Lock counts as wrong. The hand is the one your keyboard layout gives the letter, the emulated layout when emulation is on, and only a physical keyboard is judged. A test with it is *strict*, unless it is assisted, expert, or master; under expert or master a wrong Shift fails the test as any wrong key does. The results card says how many capitals used the wrong Shift.
- **Minimum speed, accuracy, and burst**, under **Minimums**. A run that drops under the number ends there. Speed and accuracy are judged at the end of each word from the third word on, so the first second of a run cannot fail it. Burst is the speed of each single word. Empty, or 0, is off.
- **Burst for long words.** With *Flex*, a word longer than five letters may be 10 percent slower than the minimum burst for each letter over five, down to half of it. *Fixed* holds every word to the same number.
- **Also in practice.** Difficulty and the three minimums always apply to tests. Turn on a kind of practice to have them apply there too: {% for g in ruleGroups %}{% if loop.last %}or {% endif %}{{ g.noun }}{% if not loop.last %}; {% endif %}{% endfor %}. None is on at first, so a lesson, a drill, or a book page never fails for a test's minimum unless you choose it. A lesson still needs {{ course.passAcc }}% accuracy, and its stage's speed, to pass. The other rules here, the assists included, apply to practice as they do to tests. A challenge never uses your difficulty or minimums: it is judged by its own rules and goal. {% if site.accounts.enabled %}A ranked run uses the default settings. {% endif %}A lesson, drill, or other practice that fails also says that you chose to have your difficulty and minimums apply to it.

### Mistakes

What a wrong key does, and how it shows.

Several of these settings touch the same moment, the wrong key, so this table says what each one does and which one wins when two meet.

| Setting | What it does | When it meets another |
|---|---|---|
| **Stop on error** | *Each letter* holds the cursor until you press the right key. *Each word* lets you type on, and the space that would leave a word with a mistake in it does nothing until the word is right. | It wins over Forgive errors and Space skips words: neither can leave a mistake behind you. |
| **Delete on error** | A wrong key counts as a mistake and then erases itself, so you type it again. *Letter* erases the wrong letter; *Letter and the one before* erases the letter before it as well; *Word* erases the word typed so far. The *hard* choices go further on a word's first letter: they also take back the space before it, so the cursor is at the end of the word before. | Forgive errors and Space skips words do nothing while it is on. With Stop on error at Each letter the cursor still waits where it is. |
| **Forgive errors** (an assist) | A missed letter is counted and passed over. | Off while Stop on error is at Each letter, and while Delete on error is on. It never forgives a space when Space inside a word is a mistake. |
| **Space inside a word is a mistake** (once Strict space) | A space typed inside a word is always a mistake on that letter. | It wins over Space skips words, over Forgive errors, and over Ignore a space before a word. |
| **Backspace** (once Confidence mode) | *Allowed* is the usual key. *Inside the word* stops it at the start of the word you are typing. *Off* takes it away. | Set to Inside the word, or to Off, it keeps the hard choices of Delete on error from going back into the word before. |

The rest of Mistakes:

- **Show a wrong key** (once Indicate typos) chooses how a wrong key looks: *In place of the letter* shows what you typed where the letter was; *Under the letter* keeps the letter and shows what you typed beneath it; *Both* shows what you typed in the letter's place and the letter under it; *Color only* shows neither.
- **Hide mistakes while typing** (once Blind mode) gives no right-or-wrong coloring while you type. Mistakes are still counted, and the results card shows them.
- **Ignore a space before a word.** A space typed before a word's first letter does nothing. Off, it is a mistake.
- **Lock words typed right.** Backspace stops at the start of a word when the word before it was typed right, so you can go back only into a word with a mistake in it.
- **End on the last letter** (once Quick end), on at first. A word test, a quote, or any other text ends as soon as you type its last letter, right or wrong. Off, when the last word has a mistake the cursor waits at the end: Space finishes the run as it is, and Backspace lets you put it right.
- **Hide extra letters.** A letter typed where a space belongs is not drawn under the space. The space still turns red, and the mistake still counts.

One control now does what two older ones also did: "Stop cursor on error" and "Allow forward typing past errors" are Stop on error, set to Each letter or to Off.

### Restart keys

The keys that start a test again, and what a restart does in a long text and in a quote.

- **Quick restart.** Tab, then Enter always restarts a test. Choose Tab, Esc, or Enter to restart with one key. With Esc chosen, Esc restarts and no longer ends and saves the run; use End test, which shows while you type, for that.
- **Restart paragraph.** In a book, a poem, or one of your texts, Tab takes the cursor back to the start of the paragraph you are typing and keeps what you typed before it; Tab, then Enter still restarts the whole text. Shift+Enter skips a sentence, and Ctrl+Enter (Cmd+Enter on a Mac) skips a paragraph, whichever you pick. Choose Off to have Tab work there as Quick restart says. See [Restart and skip in a long text](#restart-and-skip-in-a-long-text).
- **Repeat quotes.** Off at first. On, a restart in the middle of a quote brings the same quote back. Off, a restart picks another quote. A finished quote always moves on.

On time and words tests, Options in the test bar has **Punctuation** and **Numbers** switches, which add sentence punctuation and numbers to whatever word list you chose. A finished run is saved to this profile, and your stats and adaptive practice include it at once. The results card says what the run was, shows your speed in large type, and under it your accuracy, your raw speed and your mistakes, then a chart of the run. Two buttons follow: **Next test** (or press Enter) and **Share**. Under them are **Repeat** (the same text again), **Practice my mistakes** (a short run of the words you hit a wrong key in; after a run with none, **Practice slow words** takes its place), and **More**, which holds **Edit this card**, to choose what the card shows. Everything else is under **More about this run**, which opens **Details**: the time and your time typed today, the characters, consistency, XP, the speed of each word, the keys that slowed you down, tags, a replay of the run, and the other actions, such as **Practice weak keys**, your stats and feedback. Details stays open on later runs if you leave it open. New achievements are one line on the card; press it to see the ones the run earned. On other kinds of test the first button says what comes next: **Next quote**, **Next poem**, **Next idiom** or **Next parable** for another piece, **Drill again**, **New words** for a lesson, **Try again** for a challenge, and **Continue** in a book, a story, a speech, a Wikipedia article or a text of yours in parts: on from where you stopped, or on to the next page when you typed to the end of this one. Where only the same text can come next, a lesson that sets its own text or a text of yours in one part, the first button is **Repeat**.

**Share** shows the card of your run as others will see it: your speed and every other number, a line of your speed through the run, the test, and your name and picture unless you share without your name. Choose Wide, Square, or Story, the tall size for a story, which also carries a QR code to the run. On a computer Share copies a link to the run at once; on a phone, press Share again to open your phone's share menu with the card. **Copy the image** and **Save the image** are under More ways to share. A run of a public text, such as a word list, a quote, or a lesson, may get a short link, which keeps the run on this site for a year; **Delete this link**, in the share sheet or beside the run on your stats page, deletes it sooner. A run of one of your texts keeps the long link, with its words after the #.

In [Your texts](/texts/), **Word test**, under **Ways to type** on a text's page, turns any saved text into a word list: repeat, random, or shuffle; limit by words, seconds, or sections; keep only the words that match a pattern you type under **Only words that match**. The pattern stays on your device. To type a list of your own words in an ordinary time or word test, make one under [Your word lists](#your-word-lists).
