---
release: 640
date: 2026-12-22
order: 672
title: "Switching modes, once"
labels: [typing-test]
---
- Fixed: After an update to the site, choosing another mode could open it and then take you back to the one you left. It stays where you sent it now.
- Fixed: When you choose another test, the old text goes at once and takes no more letters. Before, on a slow connection, you could begin typing it and then see it replaced.
- Fixed: If you choose two tests quickly, the last one stays.
- Better: When a test is slow to arrive, the page says so.
- Fixed: A custom length chosen in a menu starts once, at that length.
- Fixed: A test left paused in another tab is still there when you come back, even after an update to the site.
- Fixed: The cursors from the Shop stand on the line you are typing, whichever cursor shape you had chosen before. Over Underline, Dot, Wedge, or Spark they hung almost a line too low.
{% if site.accounts.enabled -%}
- Fixed: A live race with one other person says "with 1 other".
{% endif -%}
