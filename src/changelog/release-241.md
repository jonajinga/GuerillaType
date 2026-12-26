---
release: 241
date: 2026-11-30
order: 269
title: "Truer numbers after a run"
labels: [typing-test, stats]
---
- Fixed: Speed now counts only what stands at the end of a run. A letter you delete takes back its credit, so a run with many corrections may read a little lower than before. Raw speed still counts every key.
- Fixed: A timed test ends on time. A test left in another tab pauses until your next key, and a key after the bell no longer counts.
- Fixed: A run with fewer than two finished words shows a dash for consistency, not 100%, and the consistency challenges say it measures an even speed word by word.
- Fixed: Accuracy is rounded down everywhere, so 99.6% shows as 99% on the card, in the live numbers, in your history, and in Stats.
- Fixed: A missed minimum or goal shows a decimal where the two numbers would read the same, such as 49.6 wpm under a 50 wpm minimum.
- Fixed: Each word has one speed, its letters and the space after it, in the word strip, the chart of each word, consistency, and the burst minimum, and a word you go back and fix counts once.
- Fixed: Speed in characters per minute and the other units is worked out before it is rounded, on the card and, for runs from now on, in your history and Stats. Raw speed counts the marks Skip punctuation clears for you.
- Fixed: The line under the keys that slowed you down gives the true average of every key.
- Fixed: Dictation says the clock starts at your first key, so the time you spend listening before it does not count.
