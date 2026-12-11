---
release: 435
date: 2026-12-11
order: 463
title: "Pages hold still as they load"
labels: [profiles, library, typing-test]
---
- Fixed: On a slow connection, the header and the bar at the foot of a phone's screen now appear whole, never half drawn.
- Fixed: You no longer jumps the first time you open it after the site is updated. Your picture, ribbons, and numbers appear with the rest.
{% if site.accounts.enabled -%}
- Fixed: The leaderboards, the game and endless boards, Ranked, Your cache, and Your public page no longer jump when your place and your items arrive.
{% endif -%}
- Fixed: Pinned keeps room for your pins, so nothing under them moves when they appear.
- Fixed: A myth's picture keeps its room while it loads, so the story no longer jumps down when it arrives.
- Fixed: The page of credits for the myths' pictures uses the whole width of a wide screen again.
- Fixed: The Supply Depot opens without freezing a slow phone, and the end of a run no longer stalls when you have typed for a long time.
