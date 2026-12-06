---
release: 999
date: 2026-12-06
order: 999
title: "One count for a run, its replay and its chart"
labels: [typing-test, stats, compete]
---
- Fixed: A replay of a run now reads the same speed and accuracy as the run's own card, such as 83.77 wpm beside 83.77, and not 83.76.
{% if site.accounts.enabled -%}
- Fixed: A board run that said 100% on its card and 99% in its replay now says the same in both.
- Fixed: A board's accuracy is rounded down, as everywhere else, so 99.96% reads 99.9% and never 100%.
{% endif -%}
- Better: "Matches the shared numbers" now means the same numbers, to the last digit shown, and not close to them.
- Better: A link made before speeds showed two decimals says so, instead of claiming a match: "Made before release 257; its numbers were counted the old way."
- Better: The character line adds how many wrong keys you fixed, when there were any, so it accounts for every error the chart marks.
