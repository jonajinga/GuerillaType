---
release: 371
date: 2026-12-09
order: 399
title: "Your menu begins with you"
labels: [profiles, accessibility]
---
- Better: The menu your picture opens begins with who you are: your picture, your level, and your coins. The coin opens the Pay book and the logbook the Service book.
- Better: Stats, Personal bests, and Achievements are together under Progress, and Dispatches moved up beside them, to the top of the list.
{% if site.accounts.enabled -%}
- Better: Signed out, Sign in is at the top of the menu, where your codename stands once you are in. It was the last row.
- New: Signed in, Account is in the menu, beside Everything in You.
- Fixed: Signed out, the menu no longer offers the Field Post or Friends, which need an account.
{% endif -%}
