---
release: RATING-P4B
date: 2026-12-21
order: RATING-P4B-ORDER
title: "Measured speed, not XP"
labels: [stats, typing-test]
---
- Better: Your level now comes with the speed it measures, such as "Level 13, 62.40 wpm measured speed". The word XP is gone, since that number rose and fell like a speed but read like a count. Nothing was lost: XP is now called measured speed.
- Better: The results card's Earned section shows how far your measured speed moved in a run, such as "+0.40 wpm", or "−0.40 wpm" when it fell.
- Better: In Settings, the results card's number once called XP is now called Measured speed.
- Better: Stats shows the level and its measured speed, without the sum of points beside them.
{% if site.accounts.enabled -%}
- Better: The Skill board now ranks by measured speed, highest first, and shows it as "62.40 wpm measured speed" with your level beside it. Its order may shift.
- Better: A public profile says the measured speed in its level line, and the XP row is gone.
{% endif -%}
