---
release: 243
date: 2026-11-30
order: 271
title: "Numbers that add up"
labels: [profiles, stats, compete]
---
- Fixed: Ranks never rounds your speed up to the next rank. At 29.6 wpm it says 29.6 wpm, with 0.4 wpm to go to Scout.
- Fixed: "Set personal bests" counts each run that sets one, so three bests in a row on one test are three.
- Fixed: When a run earns coins for more than one thing, the results card names each, such as "for today's mission and a drop".
- Fixed: "Finish a run at your usual speed" says when any run counts, as the weak keys task does. A day of practice is a day with a run, in missions and challenges alike, as your streak has it: "Type on 20 days".
- Fixed: Achievements that count runs, such as Fifty perfect runs, count past the last 1,000 runs your profile keeps. The speed achievements ask for a run of 100 characters or more, and say so. A run flagged as faster than a person types sets no lesson best.
- Fixed: The activity grid's weeks run from Monday to Sunday, as missions do. The speed your level comes from has one name everywhere, measured speed, and every level reads as level 13 does: 60 up to 65 wpm.
{% if site.accounts.enabled -%}
- Fixed: The field report counts your runs as missions do, chooses your best run as Stats does, and leaves the games' time out of the time you typed.
- Fixed: Every leaderboard says how long it has left the same way, such as "1 d 23 h", and never drops the hours.
- Fixed: When two of your devices each find a supply drop on the same day, sync keeps the larger one.
{% endif -%}
