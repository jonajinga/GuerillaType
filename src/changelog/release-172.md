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
{% if site.accounts.enabled -%}
- Fixed: A GuerillaCoin purchase or a trade made on one device now shows at once in the Supply Depot and the Cache on another, with the right count of coins.
{% endif -%}
