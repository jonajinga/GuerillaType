---
release: 1056
date: 2026-12-26
order: 1098
title: "A run is kept when the connection drops"
labels: [typing-test, stats]
---
- Fixed: If your connection dropped while you typed, the end of that run could be lost. It is now kept in your browser, and counts once, for the day you typed it, when you are online again.
- Better: On a slow connection the typing test is ready sooner.
