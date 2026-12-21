<h2 id="morse-mode">Morse code</h2>

Morse code mode shows or plays words in International Morse Code, and you type their letters. It is practice for reading the code by eye or by ear.

{% guideTabs "Device" %}

{% guideTab "On a phone" %}

{% guideShot "morse-run", "phone", "Morse code on a phone: five words drawn as dots and dashes with the first one marked, a Show the word button, and five empty lines for the letters.", "Five words in Morse code, on a phone." %}

{% endguideTab %}

{% guideTab "On a computer" %}

{% guideShot "morse-run", "computer", "Morse code on a computer: five words drawn as dots and dashes with the first one marked, a Show the word button, and five empty lines for the letters.", "Five words in Morse code, on a computer." %}

{% endguideTab %}

{% endguideTabs %}

### How to type Morse code

Press **Mode** in the typing test's bar and choose **Morse code**, or [open Morse code](/practice/?mode=morse). Five common words are shown in code, and you type their letters, with a space between words. The words come from English 1k.

Choose **Letters** under **Code for**, and eight single letters are shown instead.

### Show it, play it, or both

Under **Show or play**, choose **Show**, **Show and play**, or **Play**. With sound, each word plays as the cursor reaches it. **Play it again**, or <kbd>Shift</kbd> <kbd>Enter</kbd>, plays it once more. Where the browser waits for a key before it plays, the first key starts the sound and is not typed.

The speed of the tones is **Speed of the sound**, under **Options**: {% for s in puzzleBar.morse.speeds %}{{ s.id }}{% if loop.revindex == 2 %}, or {% elif not loop.last %}, {% endif %}{% endfor %} words a minute. It starts at 10.

### How the code is timed

The code is the International Morse Code. Its timing follows the standard word "PARIS". A dash lasts three dots, and the gap inside a letter is one dot. The gap between letters is three dots, and between words seven.

### What the card says, and what a run counts for

Capitals do not count, so a run is assisted. **Show the word**, or <kbd>Ctrl</kbd> <kbd>Enter</kbd>, shows the word you are on. The card counts it, and the run sets no best. The card lists each word with its code. **Next set of Morse** brings another.

A screen reader reads the shown code as dots and dashes. When the code is only played, it hears the word's place instead, such as "word 1 of 5".

A Morse run is practice: saved, counted toward your stats, measured speed, and streak, and kept as its own mode in your history. Each choice of **Code for**, **Show or play** and speed keeps its own best, your fastest run typed to its end. See [Personal bests](/guide/personal-bests/) for how test bests are kept.
