<h2 id="missed-words-in-stats">Missed words</h2>

**Missed words** lists the words you mistype most, the highest score first. It shows which words to practice, and a button starts that practice.

### Where the missed words are

Open [Stats](/stats/) and choose **Letters and words**. **Missed words** is at the top. The section waits until you have missed a word. The note beside the heading says how many words the list holds. The list keeps up to {{ site.missedWordsCap | num }}; once it is full it names your {{ site.missedWordsCap | num }} most-missed words.

### How words get on the list and how they leave

A word goes on the list when a wrong key lands in it in a run, even if you fixed it. Mental math and Number pad runs add none. A word you typed through with no wrong key in 3 runs leaves the list, and a miss starts that count again.

### How the words are scored

A word's score is how many times you missed it, halved for every 14 days since you last missed it, so recent misses rank higher. Sort the list by **Score**, **Count**, **Recent**, or **A to Z**. Each row shows the word, a bar for its count, "2 misses" and when you last missed it.

### What to do with your missed words

**Practice these** starts a 25-word test from the list. **Clear** empties it, after you confirm. The "My missed words" word list draws from it; see [Word lists](/guide/word-lists/). [Practice my mistakes](/guide/practice-my-mistakes/) is the same idea for the words of the run you just typed.

### Slow words

When you have slow words, **Missed** and **Slow** appear above the list. **Slow** shows instead the words you pause before. After each run, the pause before each word, from the key that ended the word before it to the word's first key, is read against your usual pause in that run: twice as long or more, and at least 0.2 seconds longer, marks the word slow. A pause of over 3 seconds is a break, not a pause, and a run needs 8 words to compare.

The list shows your 20 slowest. Each slow word shows how many runs it was slow in, and how long you usually pause before it, as times your usual pause. A word typed quickly and with no wrong key 3 times leaves the list. **Practice these** and **Clear** work on the list shown{% if site.accounts.enabled %}, and slow words sync as missed words do, the words of your own texts staying on this device{% endif %}.
