---
release: 320
date: 2026-12-06
order: 348
title: "A test is never cut short by an update"
labels: [typing-test]
---
- Fixed: The first visit after the site is updated no longer reloads the page, so a test you begin as the page opens is no longer replaced by a new one.
- Better: A page left open from before an update still moves to the new version, but never in the middle of a test; it waits until you leave the tab.
