---
release: tba
date: 2026-12-22
order: 0
title: "Steadier games and races"
labels: [games]
---
- Fixed: On a slow phone, the clock in a game no longer falls behind the real time.
- Better: Typing Race shows your speed as a whole number you can read as you type. The exact speed is on the card at the end.
- Better: At the end of a round your score counts up, and only your score.
- Better: In Keep the Fire, a creature you throw back moves away smoothly, and the word you are typing goes with it.
{% if site.accounts.enabled -%}
- Better: In a live race, the other racer's cursor moves smoothly instead of hopping.
- Fixed: At the end of a live race, Race again stays where it is, and a replay shows the right places before you play it.
{% endif -%}
