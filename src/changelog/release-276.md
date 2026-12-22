---
release: 276
date: 2026-12-05
order: 304
title: "Exact speeds in shared links"
labels: [typing-test, stats]
---
- Fixed: A link to one of your own runs, shared from Stats, now shows the same exact speed as the results card. Before, it kept a speed rounded to a tenth.
{% if site.accounts.enabled -%}
- Fixed: A run's sheet on the leaderboards lays out its picture and name side by side, as it was drawn to.
- Fixed: Watching a run from the leaderboards shows its exact speed, as the board does. Before, the replay rounded it to a whole number.
{% endif -%}
