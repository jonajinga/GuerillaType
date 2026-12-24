# Screen reader hand tests

The automated gate (`npm run screen-reader`) proves that the page holds the right words in the right places. It cannot prove what a real screen reader does with them, because each one reads live regions and descriptions a little differently. These tests are the part only a person can do. Plan on about twenty minutes for each screen reader.

Test with these four:

- **NVDA** on Windows, in Firefox and in Chrome. It is free from nvaccess.org.
- **JAWS** on Windows, in Chrome. The free version runs for forty minutes at a time, which is enough.
- **VoiceOver** on a Mac, in Safari. Turn it on with Command+F5.
- **VoiceOver** on an iPhone and **TalkBack** on an Android phone, each in its own browser.

Before each test, open Settings, find Screen reader, and choose the level the test names. Write down what you hear at each step, word for word where you can, and note anything said twice, said late, or not said at all.

## 1. A timed test, each word (the default)

1. Open `/practice/?mode=time&duration=30`.
2. Move to the typing box (Tab, or the screen reader's own keys).
   You should hear the box, then "Type:" with the first word, and "Next:" with the second.
3. Type the first letter.
   You should hear "Started. Timed test, 30 seconds."
4. Finish the first word and press space.
   You should hear the second word, alone.
5. Type a wrong letter.
   You should hear nothing new. Mistakes are off at this level.
6. Keep typing until the clock runs out.
   You should hear "Test finished:" with your speed and accuracy, and then the heading "Here's how you did".
7. Your speed should never be read out while you type.

## 2. Each word, and every mistake

1. Choose "Each word, and every mistake" in Settings.
2. Open `/practice/?mode=words&words=10` and type a wrong letter early.
   You should hear "Mistake. Expected" and the letter you should have typed.
3. Note whether the mistakes make it hard to keep up at your normal speed. That is the reason this level is not the default.

## 3. Nothing while you type

1. Choose "Nothing while you type".
2. Open `/practice/?mode=words&words=10` and type the whole test.
   You should hear the start, then nothing until the end, then the result.

## 4. A run too short to count

1. Open a timed test, type three letters, and press Escape.
   You should hear "Test ended. Too short to count, so it was not saved."

## 5. A lesson

1. Open `/practice/?lesson=1`.
2. Move to the typing box.
   You should hear the lesson's number and name, its keys with the finger for each ("f: left index finger; j: right index finger"), the pass rule, and then the first word.
3. Note whether all of this is too much to hear each time, or whether it should be shorter.

## 6. Another language

1. Open `/practice/?mode=time&duration=30&lang=es-1k`.
2. Move to the typing box.
   The words should be said in Spanish, not spelled out or said as English.

## 7. Restarting

1. Start a test, then press Tab once.
   You should hear "Press Enter to restart, Tab to leave, or any other key to carry on."
2. Press Enter.
   The test should restart, and the first word should be the one named.

## 8. The home page sprint

1. Open the home page and move to the typing box.
   You should hear the first word and the next.
2. Type until the sprint ends.
   You should hear the result.
3. Press "Run another sprint".
   The new sprint's first word should be named before you type.

## 9. The header's menus (NVDA, JAWS, VoiceOver on a Mac)

1. Open `/about/` and Tab from the top.
   You should hear the skip link, "GuerillaType home", then Practice, Learn, Library and You, each a collapsed button, then Search and "Dark theme", a toggle button.
2. Press Enter on Learn.
   You should hear "expanded". Press Down: "Next lesson, link", in a list named Lessons.
3. Press Escape.
   You should hear Learn again, collapsed.
4. With an unread announcement, move to You.
   You should hear "You, 1 unread announcement".
5. On a test page, start typing, then Shift+Tab back into the header.
   The header should be fully visible again, and nothing should be read while you type.

## 10. The bottom bar and the phone menu (VoiceOver on an iPhone, TalkBack on Android)

1. Open the home page in portrait and swipe to the end of the page.
   You should reach a navigation named Primary with Practice (current page), Learn, Library, You and Menu.
2. Double-tap Menu.
   You should hear "Menu, heading", and swiping should stay inside the menu.
3. Close it with Close, then again with the system back gesture (TalkBack).
   Each time you should land on the Menu tab.
4. Double-tap the typing text.
   The bar should go before the keyboard rises, and come back when the test ends.
5. Open `/quotes/` and double-tap Library in the bar.
   You should hear "Library, heading", then six links, Quotes marked as the current page, and swiping should stay inside the sheet.
6. Close it with Close, with the VoiceOver escape gesture (two fingers, a quick Z), and with the system back gesture (TalkBack).
   Each time you should land on the Library tab, and stay on the quotes page.

## 11. Search (NVDA, JAWS, VoiceOver on a Mac; VoiceOver on an iPhone)

1. On `/about/`, press Ctrl K (Command K on a Mac), or "/".
   You should hear a dialog named Search and "Search the site, combo box, collapsed", in an edit field.
2. Type `frost` and wait a moment.
   You should hear how many results there are, such as "35 results".
3. Press Down twice.
   You should hear each result's title and the line under it ("Quote · Robert Frost"), without leaving the field.
4. Press Escape.
   You should land on Search in the header.
5. On a phone, double-tap Search, type a word, then swipe right through the results.
   The list should end above the keyboard.

## 12. The link back on an item page

1. Open a book, such as `/library/a-christmas-carol/`, and list the landmarks.
   You should find a navigation named Breadcrumb holding one link, "Books", before the main content; the skip link should pass it.

## 13. Highlights and notes (NVDA, JAWS, VoiceOver on a Mac; VoiceOver on an iPhone, TalkBack)

1. Open a poem in the reader, such as `/read/?poem=p-dickinson-hope-is-thing-with-feathers`. Press Tab until you reach a stanza, then press H.
   You should hear "Highlighted" and how many words, and land on a toolbar named for the highlight, on its first style button ("Highlight, solid line, toggle button, pressed").
2. Press Right Arrow along the toolbar, then Escape.
   You should hear each button's name (the other styles, Note, Copy with its source, Delete highlight, Close), and then be back on the stanza, which now ends with "1 highlight."
3. Press N, type a few words with `**bold**` in them, then Tab to Save note and press it.
   You should hear a dialog named Add a note, a text box named Your note with its hint about Markdown, and "Note saved." The stanza should now offer a button named "Note on" and its first words.
4. Press S on another stanza, then Shift with Right Arrow twice, then Enter, then Enter again.
   You should hear the words as they are selected, land on the toolbar named "Highlight the selection", and hear "Highlighted 3 words" (or however many).
5. Tab to Highlights and notes in the reader's row and press it.
   You should hear a dialog named Highlights and notes, then each highlight as a button with its style and words. Pressing one should close the dialog and put you on its stanza.
6. On `/highlights/`, type a word in the search box.
   You should hear how many highlights match, and in how many texts.
7. On a phone, select a few words with a long press and the handles.
   The bar should sit at the foot of the screen; swiping from the selection should reach its buttons, each with a name.

## 14. The chart of a run (all screen readers)

1. Finish a test of ten words or more, press Details, then open Speed. Press Tab to Show, then Enter.
   You should hear Show as a button that is collapsed, then "Speed, switch, on", inside a group named "Lines on the chart".
2. Press Down Arrow, then Space, then Escape.
   You should hear "Raw speed, switch, on", then off, and land back on Show.
3. Press Tab to Table, then to the chart, and press Right Arrow and Left Arrow a few times.
   You should hear a slider named "Speed per second" with a sentence that sums the run up, then each second as "12s: 58.00 wpm, 1 wrong key".
4. Go back to Table and press Enter, then read the table.
   You should hear the button is pressed, then a table named "This run, second by second, in wpm", with the column's name and the time said at each figure.
5. Press Tab to the Speed header, then Enter twice.
   You should hear that Speed is sorted from the largest, then from the smallest, with the focus still on it.
6. Do a one-minute test and open its chart again. Press Tab past the chart to the two handles under it, and press Right Arrow on the first.
   You should hear each as a slider with a name that says which end it is, then its second, and that the chart shows from there.
7. On the chart, press plus, then 0.
   You should hear "Showing 16s to 46s." or the like, then "Showing all of it."

## What to send back

For each screen reader: the browser and version, any step where what you heard was different from what is written here, and anything you would change. A short line per step is enough.
