---
release: 145
date: 2026-11-23
order: 168
title: "A calmer home page"
labels: [typing-test, profiles]
---
- Better: The home page is the typing test alone again. The three large cards under it are gone, and the daily goal and Take the tour sit under the text as before.
- Better: On a phone the footer's links get smaller type, so they all fit on one line.
{% if site.accounts.enabled -%}
- Fixed: Your own rank is the same everywhere you see your codename. It follows the level on You, which can be newer than the one the account service last heard.
{% endif -%}
