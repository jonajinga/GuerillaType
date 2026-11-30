---
release: 252
date: 2026-11-30
order: 280
title: "One insignia for each person"
labels: [profiles, compete, friends]
---
- Fixed: On You, your rank's insignia shows once, before its name. Before, it showed on your picture as well.
{% if site.accounts.enabled -%}
- Fixed: Wherever a rank is written beside a person, its insignia shows once, before the rank's name, and their picture has no patch: a leaderboard entry, a public page, your picture's menu, the results card, the Field Post, friends lists, and your study partner.
- Fixed: On a phone, a screen reader says the rank in each leaderboard row again.
- Better: A flag on its pole stands to the left of a person's picture, not the right.
{% endif -%}
