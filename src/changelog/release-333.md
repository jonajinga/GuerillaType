---
release: 333
date: 2026-12-07
order: 361
title: "Typing without lag"
labels: [typing-test, look-and-sound]
---
- Fixed: At a fast pace the cursor, the ghost cursor, and the letters fell behind on slower computers. The timer and the progress line no longer redraw the test when nothing on them has changed.
- Fixed: With a long history, each key read the whole profile twice to ask whether background sound should start. It reads it once, until something changes.
- Better: The cursor's glide is shorter at every speed, so the cursor lands on each letter before the next key, even inside a fast word.
