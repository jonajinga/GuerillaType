---
release: 242
date: 2026-11-30
order: 270
title: "Stats that add up"
labels: [stats]
---
- Fixed: From now on, your average speed and accuracy in Stats count every run of the time you choose, past your last 1,000 runs too. A time that reaches back before then says "From your last 1,000 runs.", and a comparison with a time not fully kept is left out.
- Fixed: The time ranges count calendar days, so the week after the clocks change holds seven days. Endurance leaves a last part minute out of your best stretches, and a run of more than four hours keeps its later minutes.
- Fixed: Your streak holds after you fly west, and the timeline of records no longer calls a run a new best when a faster one is no longer kept.
- Fixed: A day in Activity leaves a flagged run out of its figures and says when its runs are no longer kept. A time with no runs shows "None yet" for speed.
- Better: The time switch reads 7 days, 30 days, 12 months and All time, and This month names its month. The charts give each day, week, or month its place, with a gap where you did not type.
- Better: A change in accuracy is in points, and the summary compares only when each time has 5 runs. Accuracy says how many runs it is from, to one decimal in Totals too.
- Better: Totals counts the days you practiced, and Activity the days of the month shown. Habits names a fastest hour once it has 10 runs and a clear lead.
- Better: At 500, the missed words are your 500 most-missed words, and Games lists retired games under Retired, so its rounds add up.
{% if site.accounts.enabled -%}
- Better: People like you says "up to" its number of typists when a later week has fewer.
{% endif -%}
