---
release: 124
date: 2026-11-22
order: 144
title: "Many more achievements"
labels: [stats, games]
---
- New: More achievements, {{ achievementCatalog.latest | num }} of them, for {{ achievementCatalog.count | num }} in all: each game and its modes, More modes, dictation, languages and layouts, each stage of the course, and endurance runs.
- New: Achievements for the days, weeks, and hours you practice, and for coming back after time away.
- New: Achievements for speed at full accuracy, consistency, personal bests, the library, collections, and pins.
{% if site.accounts.enabled -%}
- New: Achievements for ranked runs, duels, and races, and for the drill of the words everyone misses.
{% endif -%}
- Better: Every group of achievements holds two or more, and each game has a group of its own. Stats shows {{ achievementCatalog.groups }} groups.
- Better: What your profile already holds counts. A poem typed last month, a game round won, or a hundred days of practice is earned at your next run or round.
- Fixed: No two achievements share a name.
