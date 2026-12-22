---
release: 311
date: 2026-12-06
order: 339
title: "Service, the effort board"
labels: [compete, stats, games]
---
- New: Service counts effort, apart from speed: a service point for every second you type, one point off for each percent of accuracy under 100, and none for a run under 85%. Every kind of typing counts, games included, and there is no daily limit.
- New: Every 3,600 service points in a week earn 20 GuerillaCoin, up to 100 coins a week. When a run reaches one, a line on its results card says so.
- New: Stats, under Progress, shows your service points this week, last week and all time, your last run in plain words, such as "+26 time typing, −1 accuracy at 99%", and how far you are from the next milestone.
{% if site.accounts.enabled -%}
- New: The Service board, beside Words on the leaderboards page: this week, last week and all time, with each typist's service points and time typed, and your own week above it.
- New: The top three on the Service board each season earn a season honor, as on the ranked boards.
{% endif -%}
- Better: Typing time is counted one way everywhere: a gap between keys counts one second at most, and a pause counts nothing. Stats, the daily goal,{% if site.accounts.enabled %} Strength in Numbers, the time-typed board,{% endif %} and missions all use it.
{% if site.accounts.enabled -%}
- Fixed: A run of more than two hours counted nothing in Strength in Numbers. A long run now counts every half hour as it goes, and a run begun again or left by closing the page counts the time you typed.
{% endif -%}
