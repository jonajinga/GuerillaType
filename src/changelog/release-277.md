---
release: 277
date: 2026-12-05
order: 305
title: "Exact speeds, everywhere"
labels: [typing-test, lessons, games, compete]
---
- Fixed: Achievements, a lesson's pass mark and missions go by your exact speed, so a run that shows 79.97 wpm no longer earns an achievement for 80 wpm.
- Better: Your best in a lesson, a drill, a challenge, an endurance length and each mode keeps your exact speed, so of two close runs the faster is the one kept.
- Better: Typing Race keeps your exact speed as your score, so A win at 120 wpm asks for 120 wpm, and the Your best ghost types at the speed of your fastest win.
{% if site.accounts.enabled -%}
- Better: Your devices agree on which of two close runs is your best.
- Better: Typing Race's boards show each speed to two decimal places, and rank two close speeds by them. A race posted before today shows its whole speed, such as 87.00 wpm.
{% endif -%}
