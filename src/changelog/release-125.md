---
release: 125
date: 2026-11-22
order: 145
title: "Every menu link two presses away"
labels: [help]
---
- Better: Every link in a menu is two presses from the bar again: the tab, then the link. On a phone, a section's page lists all of its links, one to a row, under their groups' titles, as Settings does. Library and Play scroll a little.
- Better: Library's first group is now called Browse: Today, Shelves{% if site.accounts.enabled %}, and This season's book{% endif %}.
- Better: On a computer, the menus in the header work as before: the groups on the left, and the links of the group you point to on the right.
- Fixed: An old address of a menu's group, such as one saved as a bookmark, opens its section's page at that group.
- New: Take the tour is a button on the home page, under the daily goal. Its x puts it away for good.
{% if site.accounts.enabled -%}
- Better: Site totals is in the footer of every page.
{% endif -%}
