---
release: 612c
date: 2026-12-22
order: 648
title: "One run, one speed"
labels: [typing-test, sharing, compete]
---
- Fixed: A run shows the same speed on its card, in its replay, and in a race, a duel, or a leaderboard, to the last decimal.
- Better: A shared run's speed and accuracy come from its own keystrokes, so they always agree with the replay.
{% if site.accounts.enabled -%}
- Better: A shared run says whose name it was shared under, and that the name has not been checked. A run opened with Watch from a public page is checked, and says who typed it.
{% endif -%}
