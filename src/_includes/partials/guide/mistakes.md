<h2 id="mistakes">Mistakes</h2>

A mistake is a key that is not the one the text asks for. These settings decide what a wrong key does, how it shows, and what you may do about it.

### What counts as a mistake

A wrong key counts when you press it. Fixing it with Backspace does not take the mistake back, so your accuracy counts it and the results card shows it. With Opposite-hand Shift on, a capital typed with the wrong Shift is a wrong key too.

The settings are in [Typing test](/settings/typing-test/), under Mistakes. **Advanced**, under Show a wrong key, opens the rest.

<h3 id="slips">A slip spoils only its own word</h3>

Typing lines up again at every space, so one slip never makes the rest of a test wrong.

| The slip | What happens | What it counts |
|---|---|---|
| A letter too many | It shows after the word, in red, and the cursor waits for the space. | One wrong key, and the word earns no speed. |
| A letter missed | The letters after it in that word are out of place. Space goes on to the next word. | The keys out of place, and the space that came early. |
| Space pressed early | The cursor goes on to the next word, and the letters left are missed. | One wrong key, and the word earns no speed. |
| Space missed | The next word's letters show after the word you were on. When you press Space, both words fall into place. | One wrong key. Both words count. |
| Space pressed twice | The cursor waits at the next word. | One wrong key, and no word is spoiled. |

Backspace takes back one key at a time, whatever that key did. A speed counts whole right words, so a word you leave with a mistake adds nothing until you go back and fix it. If you skip a whole word or type one twice, the test cannot tell, and you must go back.

<<<<<<< HEAD
[Live races](/guide/typing-race/) and [duels](/guide/duels/) stop at a mistake until you fix it. The number pad and the modes that hide their text compare each key with the text one place at a time. Until January 1, 2027, ranked runs do too.
=======
{% if site.accounts.enabled %}[Live races](/guide/typing-race/) and [duels](/guide/duels/) stop at a mistake until you fix it. Ranked runs, the number pad,{% else %}The number pad{% endif %} and the modes that hide their text compare each key with the text one place at a time.
>>>>>>> origin/task/slips-s3

**[Strict matching](/settings/typing-test/#pref-strictMatching)** does that in every test. One letter too many or too few makes the keys after it wrong until you go back and fix it. Every test worked this way before December 2026. It starts off, and it never changes a test's [level](/guide/rule-levels/).{% if site.accounts.enabled %} From January 1, 2027, a test typed with it on does not post itself to a board.{% endif %}

### Stop on error

**[Stop on error](/settings/typing-test/#pref-stopOnErrorMode)** says what a wrong key stops. It starts at Off.

| Choice | What it does |
|---|---|
| Off | The cursor moves on past a wrong key. |
| Each word | You type on, and the space that would leave a word with a mistake in it does nothing until the word is right. |
| Each letter | The cursor stays at a wrong key until you press the right one. |

It wins over Forgive errors: with Each letter or Each word, it cannot leave a mistake behind you. Two older controls, **[Stop cursor on error](/settings/typing-test/#pref-stopOnError)** and **[Allow forward typing past errors](/settings/typing-test/#set-freedom)**, are this one set to Each letter or to Off.

### Delete on error

**[Delete on error](/settings/typing-test/#pref-deleteOnError)** counts a wrong key as a mistake and then erases it, so you type it again. It starts at Off.

| Choice | What it erases |
|---|---|
| Letter | The wrong letter. |
| Letter and the one before | The wrong letter, and the letter before it in the same word. |
| Letter, hard | The same, and on a word's first letter it also takes back the space before it, so the cursor is at the end of the word before. |
| Word | The word typed so far. |
| Word, hard | The word typed so far, and on a word's first letter the space before it. |

Forgive errors does nothing while Delete on error is on. A wrong key never moves the cursor on, so there is nothing to line up. With Stop on error at Each letter, the cursor still waits at the wrong letter.

### Backspace

**[Backspace](/settings/typing-test/#pref-confidenceMode)** has three choices. *Allowed* is the usual key. *Inside the word* stops it at the start of the word you are typing. *Off* takes it away. Under Inside the word or Off, the hard choices of Delete on error do not go back into the word before.

**[Lock words typed right](/settings/typing-test/#pref-lockCorrectWords)** stops Backspace at the start of a word when the word before it was typed right, so you can go back only into a word with a mistake in it.

### How a wrong key looks

**[Show a wrong key](/settings/typing-test/#pref-indicateTypos)** starts at Under the letter.

- *In place of the letter* shows what you typed where the letter was.
- *Under the letter* keeps the letter and shows what you typed beneath it.
- *Both* shows what you typed in the letter's place and the letter under it.
- *Color only* shows neither.

**[Hide mistakes while typing](/settings/typing-test/#pref-blindMode)** gives no right or wrong coloring while you type. The mistakes are still counted, and the results card shows them. **[Hide extra letters](/settings/typing-test/#pref-hideExtraLetters)** stops a letter typed past the end of a word from being shown. The space after the word turns red instead, and the mistake still counts.

### Spaces in a test

**[Space inside a word is a mistake](/settings/typing-test/#pref-strictSpace)** makes a space typed inside a word a mistake on that letter, and the cursor stays in the word. It wins over Forgive errors and over Ignore a space before a word.

**[Ignore a space before a word](/settings/typing-test/#pref-ignoreLeadSpace)** makes a space typed before a word's first letter do nothing. Off, it is a mistake.

### The end of a text

**[End on the last letter](/settings/typing-test/#pref-quickEnd)** is on at first. A word test, a quote, or any other text with an end finishes as soon as you type its last letter, right or wrong. Off, a last word with a mistake in it keeps the cursor at the end: Space finishes the run as it is, and Backspace lets you put the word right. A timed test ends on the clock either way.
