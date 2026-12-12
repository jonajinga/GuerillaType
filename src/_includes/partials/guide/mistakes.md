<h2 id="mistakes">Mistakes</h2>

A mistake is a key that is not the one the text asks for. These settings decide what a wrong key does, how it shows, and what you may do about it.

### What counts as a mistake

A wrong key counts when you press it. Fixing it with Backspace does not take the mistake back, so your accuracy counts it and the results card shows it. A space typed inside a word is a wrong key for that letter, and so is a letter typed where a space belongs. With Opposite-hand Shift on, a capital typed with the wrong Shift is a wrong key too.

The settings are in [Typing test](/settings/typing-test/), under Mistakes. **Advanced**, under Show a wrong key, opens the rest.

### Stop on error

**[Stop on error](/settings/typing-test/#pref-stopOnErrorMode)** says what a wrong key stops. It starts at Off.

| Choice | What it does |
|---|---|
| Off | The cursor moves on past a wrong key. |
| Each word | You type on, and the space that would leave a word with a mistake in it does nothing until the word is right. |
| Each letter | The cursor stays at a wrong key until you press the right one. |

It wins over the assists: with Each letter or Each word, neither Forgive errors nor Space skips words can leave a mistake behind you. Two older controls, **[Stop cursor on error](/settings/typing-test/#pref-stopOnError)** and **[Allow forward typing past errors](/settings/typing-test/#set-freedom)**, are this one set to Each letter or to Off.

### Delete on error

**[Delete on error](/settings/typing-test/#pref-deleteOnError)** counts a wrong key as a mistake and then erases it, so you type it again. It starts at Off.

| Choice | What it erases |
|---|---|
| Letter | The wrong letter. |
| Letter and the one before | The wrong letter, and the letter before it in the same word. |
| Letter, hard | The same, and on a word's first letter it also takes back the space before it, so the cursor is at the end of the word before. |
| Word | The word typed so far. |
| Word, hard | The word typed so far, and on a word's first letter the space before it. |

Forgive errors and Space skips words do nothing while Delete on error is on. With Stop on error at Each letter, the cursor still waits at the wrong letter.

### Backspace

**[Backspace](/settings/typing-test/#pref-confidenceMode)** has three choices. *Allowed* is the usual key. *Inside the word* stops it at the start of the word you are typing. *Off* takes it away. Under Inside the word or Off, the hard choices of Delete on error do not go back into the word before.

**[Lock words typed right](/settings/typing-test/#pref-lockCorrectWords)** stops Backspace at the start of a word when the word before it was typed right, so you can go back only into a word with a mistake in it.

### How a wrong key looks

**[Show a wrong key](/settings/typing-test/#pref-indicateTypos)** starts at Under the letter.

- *In place of the letter* shows what you typed where the letter was.
- *Under the letter* keeps the letter and shows what you typed beneath it.
- *Both* shows what you typed in the letter's place and the letter under it.
- *Color only* shows neither.

**[Hide mistakes while typing](/settings/typing-test/#pref-blindMode)** gives no right or wrong coloring while you type. The mistakes are still counted, and the results card shows them. **[Hide extra letters](/settings/typing-test/#pref-hideExtraLetters)** stops a letter typed where a space belongs from being drawn under the space. The space still turns red, and the mistake still counts.

### Spaces in a test

**[Space inside a word is a mistake](/settings/typing-test/#pref-strictSpace)** makes a space typed inside a word a mistake on that letter even when Space skips words or Forgive errors is on. It wins over both, and over Ignore a space before a word.

**[Ignore a space before a word](/settings/typing-test/#pref-ignoreLeadSpace)** makes a space typed before a word's first letter do nothing. Off, it is a mistake.

### The end of a text

**[End on the last letter](/settings/typing-test/#pref-quickEnd)** is on at first. A word test, a quote, or any other text with an end finishes as soon as you type its last letter, right or wrong. Off, a last word with a mistake in it keeps the cursor at the end: Space finishes the run as it is, and Backspace lets you put the word right. A timed test ends on the clock either way.
