---
release: RATING-P4B
date: 2026-12-21
order: RATING-P4B-ORDER
title: "Measured speed, not XP"
labels: [stats, typing-test]
---
- Better: XP is now called measured speed, the speed your level measures, such as "Level 13, 62.40 wpm measured speed". Nothing was lost.
- Better: The results card's Earned section shows how far a run moved it, such as "+0.40 wpm", or "−0.40 wpm" when it fell.
- Better: In Settings, the card's number once called XP has the new name too.
- Better: Stats shows the level and its speed, without the sum of points beside them.
{% if site.accounts.enabled -%}
- Better: The Skill board now ranks by measured speed, highest first, with your level beside it, so its order may shift.
- Better: A public profile says the speed in its level line, and the XP row is gone.
{% endif -%}
