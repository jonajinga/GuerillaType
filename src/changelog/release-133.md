---
release: 133
date: 2026-11-22
order: 156
title: "Achievements that match what you did"
labels: [games, profiles, stats]
---
- Fixed: A game's round lists only the games' achievements it earned. Achievements about your tests, lessons, and streaks no longer appear on a game's card.
- Fixed: When the site adds achievements that your past practice has already earned, they are added quietly. The next card says how many in one line, with a link to Achievements, instead of listing every one.
- Better: Where two achievements asked for the same thing, one of them is retired. If you earned it, you keep it, and it still shows in Achievements.
- Fixed: Some achievements could never be earned, and now can: Every finger, Drill explorer, and the library's First chapter, Bound volume, and Full novel. First take asks for a run with no Backspace, as it says; before, any run of 100 characters earned it.
- Fixed: Lesson graduate asks for a lesson of the course's last stage, Polyglot for three languages rather than three word lists, Back on track for a good run after a poor one, Library reader for a paragraph of the library, and Comeback for the days you were away.
- Better: Curator tells authors apart by their full names, so John Adams and John Quincy Adams are two authors. The month's goal and the year's ladders say "type or play", since a game's round counts toward them.
- Better: A run is flagged as faster than a person types over 285 wpm, up from 250. A flagged run stays in your history, marked, and counts toward nothing: no achievement, and none of your totals on Stats.
{% if site.accounts.enabled -%}
- Better: The leaderboards accept runs up to 285 wpm, the same limit.
{% endif -%}
