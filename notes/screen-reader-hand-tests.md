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

## What to send back

For each screen reader: the browser and version, any step where what you heard was different from what is written here, and anything you would change. A short line per step is enough.
