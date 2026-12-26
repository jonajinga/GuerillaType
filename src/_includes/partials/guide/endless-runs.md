## Endless runs

An endless run is a sequence you type for as long as you can keep it right: the digits of pi, the numbers counting up, or the alphabet. [Pi](/practice/?mode=pi) is one. Each is typed in the typing test, with no time limit and no length.

{% guideTabs "Device" %}

{% guideTab "On a phone" %}

{% guideShot "pi-run", "phone", "Pi on a phone: the live count reads 0 digits and 0:00, with three lines of pi's digits in groups of ten, an End the run button, and the site's keyboard open at its numbers.", "Pi on a phone, before the first key." %}

{% endguideTab %}

{% guideTab "On a computer" %}

{% guideShot "pi-run", "computer", "Pi on a computer: the bar reads Pi, Shown, From memory, and Options with Stop on error; the live count reads 0 digits and 0:00, and three lines of pi's digits in groups of ten.", "Pi on a computer, before the first key." %}

{% endguideTab %}

{% endguideTabs %}

### How to start an endless run

In the typing test, the button at the start of the test bar names the mode and opens every mode. Choose a run, and it starts at once. [Every mode](/guide/more-modes/) lists them all, and so does the [Every mode page](/modes/).

The text sits in the typing area, the cursor's line second, and scrolls a line at a time as you go. Above it are how far you have come and the time. Press <kbd>Esc</kbd> to end the run, or **End the run** on a phone, and <kbd>Tab</kbd> to start it again.

### The runs, in three groups

- **Numbers that never end**: pi, e, the golden ratio, and the square root of 2, from the first digit, as in `3.14159`. The digits are drawn in groups of ten; the gaps are only drawn, and you type no space. [Pi and the other constants](/guide/pi-and-the-other-constants/) tells more.
- **Counting**: [count up from 1](/practice/?mode=count); [Roman numerals](/practice/?mode=roman) from I to MMMCMXCIX, which is {{ endless.romanEnd | num }}, where they end; count in binary from 0, and in hexadecimal from 0, with capitals for A to F; [the primes](/practice/?mode=primes), shown or from memory; the powers of two; and the Fibonacci numbers. A space goes between numbers.
- **Sprints**: [the alphabet](/practice/?mode=alphabet), forward and backward; the phonetic alphabet, `Alfa Bravo Charlie` to `Zulu` as the international aviation list spells it, forward and backward (choose **Forward** or **Backward** in the test bar); the keyboard's rows, each row of letters on your own keyboard layout left to right and then right to left; the pangram, "The quick brown fox jumps over the lazy dog."; [the periodic table](/practice/?mode=periodic), the {{ endless.elements | num }} elements from hydrogen to oganesson; and Countries A to Z, the {{ endless.countries | num }} countries and territories of the international standard list, ISO 3166-1, in their common English names.

### How a sprint ends

A sprint has a finish: its last item ends the run, and its best is the fastest finish. The periodic table and the countries are long, so a run that stops short counts the elements or countries reached.

Capitals and accents do not count, so `aland islands` types *Åland Islands*.

### Two rules for an endless run

An endless run has two rules, **Stop on error** and **Sudden death**, in place of the five levels of a test. [Endless rules](/guide/endless-rules/) tells how each works.

<h3 id="endless-card">How far you came, and your best</h3>

The results card is the test's card, and its large number says how far you came, in digits, numbers, letters, words, elements or countries, or for a finished sprint its time in seconds. Under it are the time, from your first key to your last right one; your speed, in your speed unit; and how many corrections you made.

Your best of each run is the farthest, and the faster of two that came as far. A sprint's is its fastest finish. The keyboard's rows keep a best for each layout. Pi from memory and each rule keep a best of their own. Your bests are kept on this device{% if site.accounts.enabled %}, and with an account they sync to your other devices{% endif %}. An endless run is not saved to your history, so it keeps only your best.

**Ghost of your best** shows a faint second cursor where your best run was at the same moment, so you can race it. It is on until you turn it off under **Options**, and it shows once you have a best.
{% if site.accounts.enabled %}
Signed in, a finished run also goes to its board. See [Endless boards](/guide/endless-boards/).
{% endif %}
