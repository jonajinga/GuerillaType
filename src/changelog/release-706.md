---
release: 706
date: 2026-12-22
order: 738
title: "Smoother sheets, races, and games"
labels: [look-and-sound, typing-test, games, accessibility]
---
- Fixed: A sheet you swiped away on a phone could stay off the screen the next time you opened it. It opens in its place again.
- Fixed: Fireworks for a personal best stop when you start the next test, instead of playing on over the words.
- Fixed: With less motion on, the pace cursor and the ghost move a word at a time and no longer glide, and a change of theme is quicker.
{% if site.accounts.enabled -%}
- Fixed: In a live race, the other racer's cursor no longer leaps ahead in the first second and falls back.
{% endif -%}
- Better: Sheets and dialogs fade as they close, and typing in search is smoother on a slow device.
- Better: Typing Race runs more smoothly on a slow phone, and the boss in Boss Battle holds still while the game is paused.
