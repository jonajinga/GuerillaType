## Endless runs

Endless runs are sequences you type for as long as you can keep them right, in the typing test, as any test is typed. [Pi](/practice/?mode=pi) is one; the button at the start of the test bar names the run and opens every mode, and a row starts it at once. The text sits in the typing area, the cursor's line second, and scrolls a line at a time as you go.

- **Numbers that never end**: pi, e, the golden ratio, and the square root of 2, from the first digit, as in `3.14159`. The digits are drawn in groups of ten; the gaps are only drawn, and you type no space. Each comes shown, with the digits ahead of the cursor, or from memory, with nothing ahead but what you type: choose **Shown** or **From memory** in the test bar. The site holds {{ endless.digits | num }} digits of each after the point, and loads them as you go. Digits are counted after the point.
- **Counting**: count up from 1; Roman numerals from I to MMMCMXCIX, which is 3,999, where they end; count in binary from 0, and in hexadecimal from 0, with capitals for A to F; the primes, shown or from memory; the powers of two; and the Fibonacci numbers. A space goes between numbers.
- **Sprints**: the alphabet, forward and backward; the phonetic alphabet, `Alfa Bravo Charlie` to `Zulu` as the international aviation list spells it, forward and backward (choose **Forward** or **Backward** in the test bar); the keyboard's rows, each row of letters on your own keyboard layout left to right and then right to left; the pangram, "The quick brown fox jumps over the lazy dog."; the periodic table, the {{ endless.elements | num }} elements from hydrogen to oganesson; and Countries A to Z, the {{ endless.countries | num }} countries and territories of the international standard list, ISO 3166-1, in their common English names. A sprint has a finish, and its best is the fastest finish. The periodic table and the countries are long, so a run that stops short counts the elements or countries reached.

<h3 id="endless-rules">The rules</h3>

A wrong key shows as wrong in the cursor's place, and the cursor does not move. Nothing further goes in until you put it right: type the right key, or press <kbd>Backspace</kbd> and then the right key. A right key is never taken back. Capitals and accents do not count, so `aland islands` types *Åland Islands*.

The run has no time limit and no length. Press <kbd>End</kbd> or <kbd>Esc</kbd> when you want to stop, or **End the run** on a phone; <kbd>Tab</kbd> starts the run again. A minute with no key ends it too, and so does a sprint's last item; the run keeps what you typed right, so it never ends on a mistake.

The live numbers above the text are how far you have come and the time. Under **Options**, **Test rules** offers an endless run two rules in place of the levels of a test: **Stop on error**, the rule above, and **Sudden death**, where one wrong key ends the run at once. The run keeps what was right before that key. Each run and its sudden death keep their own best.

<h3 id="endless-card">The card and your best</h3>

The results card is the test's card, and its large number says how far you came, in digits, numbers, letters, words, elements or countries, or for a finished sprint its time in seconds. Under it are the time, from your first key to your last right one; your speed, in your speed unit; and how many corrections you made. Your best of each run is the farthest, and the faster of two that came as far; a sprint's is its fastest finish. The keyboard's rows keep a best for each layout. Your bests are kept on this device, and sync with an account.

**Ghost of your best** shows a faint second cursor where your best run was at the same moment, so you can race it. It is on until you turn it off under **Options**, and it shows once you have a best.

<h3 id="pi-day">Pi Day</h3>

March 14 is Pi Day. On that day, by your own calendar, one quiet line on the home page links to a pi run.{% if site.accounts.enabled %} Signed in, a pi run begun that day, by the world's clock (UTC), also goes on that year's Pi Day board, which stays to be seen afterward.{% endif %}
{% if site.accounts.enabled %}
<h3 id="endless-boards">Endless boards</h3>

Signed in, a run posts itself to its board when it ends, as a game round does, unless you have turned off Post my runs to the boards. Every run and its sudden death has a board on [Endless boards](/leaderboards/endless/), and the Endless runs group of the leaderboards page shows each group's leader. A board is kept for this week and for all time, and your best run in each is your entry there. The most reached ranks first, and the faster run on a tie, so a sprint's finish ranks by its time. Only a finished run goes on a sprint's board, except the periodic table's and the countries'. The keyboard's rows have one board, for the QWERTY layout.

The server plays each run's keys again, on the same rules and against the same digits, numbers and names, and puts its own count on the board, never the page's. A run with fewer than 10 right keys, or faster than a person types, or with a computer's even timing, is not posted, and the card says why. The board keeps your handle, how far you came, the time and the count of corrections; it never keeps your keys.
{% endif %}
