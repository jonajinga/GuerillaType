---
release: 454
date: 2026-12-12
order: 482
title: "Search finds the page before the guide"
labels: [help, library, profiles, typing-test, friends]
---
- Fixed: Searching for "stats" or "games" finds Your stats or All games first, and the guide's article about it second.
- Better: A book with hundreds of chapters has a lighter page, so it opens a little sooner.
- Fixed: The Supply crates background shows the word KEYS whole on its card in the Supply Depot.
- Better: The quick choices in the menus, such as Time 15, 30, 60, and Custom, are plain words with a thin line between them.
{% if site.accounts.enabled -%}
- Fixed: On Join a family, Find waits until the page is ready, so a code typed early is not lost.
{% endif -%}
