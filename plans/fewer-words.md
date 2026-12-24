# Fewer words

The owner, December 23, 2026: "the less text we have for the ui/UX the better because it makes getting the site into other languages that much easier/simpler."

## The figure

`npm run words` counts the words of the interface as a translator would meet them: each different string once, with a place for each value (`scripts/lib/count-words.mjs`). Literature, lessons, word lists, the guide, What's new, and the owner's desk are left out. It counted about 77,800 words in 14,500 strings when it was made. The ceiling is in `scripts/lib/words-ceiling.json` and only goes down.

## Three ways to cut, in this order

1. Take the sentence out where the page is clear without it.
2. Draw it, with a short text equivalent.
3. Use the same words for the same thing everywhere, so that one translation serves many places.

Moving a sentence behind an information button saves a translator nothing. A line with a number in it is one string with a place for the number, never a sentence joined from pieces.

## What stays

Names a screen reader needs; what an error says to do next; anything about privacy, what others can see, giving, coins, or deleting; what a teacher or a parent is told; and a button whose picture alone is not plain. The names of achievements, items, and themes stay: they are content, and people know them.

## The order

First the strings that say the same thing in different words, in every area. Then the windows and sheets that open over a page. Then People and groups, Account and settings, and the rest, by the largest gain. Each release lowers this ceiling, and calm's, to what it reaches.
