---
release: 172
date: 2026-11-24
order: 195
title: "Clear corners in Zen, honest accuracy, and a new footer line"
labels: [library, profiles]
---
- Better: The line at the foot of every page says what GuerillaType is: a free maximalist typing website.
- Fixed: In Zen reading on a phone, the text no longer runs under the sound and close buttons. It starts below them and scrolls out of sight before it reaches them.
- Fixed: Accuracy on the results card rounds down, never up, so 94.6% shows as 94%. A run under 95% no longer shows 95% beside the line that says it was under.
- Fixed: On a ranked run's results, the board's name and the daily run's picture sit centered, in line with the rest of the card.
- Fixed: Choosing 100% for the timer and live numbers keeps them at full strength while you type.
{% if site.accounts.enabled -%}
- Better: On the first page of the leaderboards, each leader's speed sits on its own line under their codename, with the run's accuracy and time beside it, all on one line.
- Fixed: A GuerillaCoin purchase or a trade made on one device now shows at once in the Supply Depot and the Cache on another, with the right count of coins.
{% endif -%}
