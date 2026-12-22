<h2 id="completion-tracking-and-reset">Completion and reset</h2>

A text you type to its end is marked typed, and a text you read to its end is marked read. The marks show on lists and on a text's page, and each can be taken off.

### When a text is marked typed

{% guideFlow "Does a run mark a quote, idiom, parable, or poem typed?" %}
run: A run of a quote, | idiom, parable or | poem ends
end: Typed to the | very end?
skip: Nothing skipped?
acc: Accuracy 80% | or better?
done: Marked typed [strong]
none: No mark
run -> end
end -> skip
end -> none
skip -> acc
skip -> none
acc -> done
acc -> none
- A run of a quote, idiom, parable, or poem ends.
- The run must have reached the very end of the text, so a run you end early leaves no mark.
- Nothing in it may have been skipped with Skip sentence or Skip paragraph.
- Accuracy must be 80% or better.
- A run that meets all three marks the text typed. Any other leaves no mark.
{% endguideFlow %}

A book paragraph follows a different rule. It is marked typed when your cursor passes its end, with nothing in it skipped, whatever your accuracy. Type part of a page, and the paragraphs you finished are marked, and the rest are not. This holds for a book of the library and for one of your texts typed by chapter.

### When a text is marked read

A text read to its end in the [reader](/guide/reading/) is marked read. The read mark is kept apart from the typed mark: taking one off never takes off the other, except **Clear all marks** on a list, which says it clears both.

### Where the marks show

- On a list of quotes, idioms, parables, or poems, a typed entry has a check, and a read entry has an open book with a check. The count under the list's title says how many are typed and how many are read.
- On a list of books, a book you have typed part of shows its percent typed, and one typed to its end shows **Typed**.
- On a text's page, the typed mark says **Typed** with your speed, and the read mark sits beside it.

### Taking a mark off a quote, idiom, parable, or poem

| What | How |
| --- | --- |
| One text | On its page, open More and choose **Take the typed mark off** or **Take the read mark off**. |
| Every text on a list | **Clear all marks**, on the list. It says how many it will clear, and you type a word to confirm. It also forgets your place in each text. |

### Taking a mark off a book

| What | How |
| --- | --- |
| One paragraph | The eraser on the paragraph, **Reset this paragraph**. |
| One page | **Reset this page**, which takes the typed mark off every paragraph on the page. |
| The whole book | **Reset progress**, in the book's details, which you open from its cover. It takes the typed mark off every paragraph and forgets where you stopped. Your place in the reader and the read mark stay. |
| The read mark | The eraser beside the read mark, in the book's details. |

{% if site.accounts.enabled %}A reset also clears the mark on your other devices, once they sync.{% endif %}

[Your typing](/guide/library/), at the foot of a book's page, shows what you typed, and a reset leaves it as it is.
