---
release: 314
date: 2026-12-06
order: 342
title: "One count for a run, its replay and its chart"
labels: [typing-test, stats, compete]
---
- Fixed: A replay of a run shows the same speed and accuracy as the run's own card, to the last digit shown.
- Fixed: Accuracy on the results card is rounded down, as everywhere else, so 96.97% reads 96.9% and never 97.0%.
- Better: A run typed to its end stops its clock on the last key, so its speed is exactly what you typed, on any device.
- Fixed: A replay's clock starts at the test's own length, so a 30-second test reads 30 seconds left, not 31.
{% if site.accounts.enabled -%}
- Fixed: A board run that said 100% on its card and 99% in its replay now says the same in both.
- Fixed: A board's accuracy is rounded down, as everywhere else, so 99.96% reads 99.9% and never 100%.
- Better: A board run's link made before today says that it rounded its accuracy up, instead of saying the replay differs.
{% endif -%}
- Better: "Matches the shared numbers" now means the same numbers, to the last digit shown, and not close to them.
- Better: A link made before speeds showed two decimals says so, instead of claiming a match: "Made before release 257; its numbers were counted the old way."
- Better: The character line adds how many wrong keys you fixed, when there were any, so it accounts for every error the chart marks.
