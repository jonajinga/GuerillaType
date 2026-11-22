---
release: 125
date: 2026-11-22
order: 145
title: "Every menu link two presses away"
labels: [help]
---
- Better: Every link in a menu is two presses from the bar again: the tab, then the link. On a phone, a section's page lists all of its links, one to a row, under their groups' titles, as Settings does. Library's first group is now called Browse.
- Better: Play holds every game, and All games.
{% if site.accounts.enabled -%}
- Better: Compete is back, after Play, with open duels, the leaderboards, ranked runs, the rating, and this week's events. Groups, teams, classes, and families moved to Learn.
{% endif -%}
- Better: On a phone, the bar holds Practice, Learn, Library{% if site.accounts.enabled %}, Play, and Compete{% else %}, and Play{% endif %}; the menu at the top right holds what was under You, and Settings has a button beside it.
- Better: On a computer, a section's button in the header shows all of its groups side by side again, and Settings has a button beside You.
- Fixed: An old address of a menu's group, such as one saved as a bookmark, opens its section's page at that group.
- New: Take the tour is a button on the home page, under the daily goal. Its x puts it away for good.
{% if site.accounts.enabled -%}
- Better: Site totals is in the footer of every page.
- Better: On a phone, a dot on the menu button says something new is in your inbox.
{% endif -%}
