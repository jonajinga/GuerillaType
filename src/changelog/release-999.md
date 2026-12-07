---
release: 999
date: 2026-12-07
order: 999
title: "Typing without lag"
labels: [typing-test, look-and-sound]
---
- Fixed: The cursor, the ghost cursor and the letters kept pace with fast typing only on a fast computer. The timer and the progress line redrew the whole test sixty times a second, even when nothing on them had changed; now they redraw only when a number changes, and the cursor's paint waits on nothing else.
- Fixed: With a long history, each key read the whole profile twice to ask whether background sound should start. It reads it once, until something changes.
- Better: The cursor's glide is shorter at every speed, so the cursor lands on each letter before the next key, even inside a fast word.
