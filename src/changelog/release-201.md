---
release: 201
date: 2026-11-29
order: 223
title: "Who typed it, time, and coins on the results card"
labels: [typing-test, profiles]
---
{% if site.accounts.enabled -%}
- New: Signed in, the results card opens with you: your picture, your codename, your rank, and your flag if you wear one.
{% endif -%}
- Better: A new personal best shows on its own line above the test's name on the results card.
- Better: Time takes the place of mistakes among the three numbers under your speed. Mistakes is now the first row of More about this run.
- New: When a run earns coins, a line under the numbers says how many and why, such as "+10 for today's mission". The number counts up and the coin turns once. With less motion, the line shows at once and stays still.
- Better: Every amount of coins shows the GuerillaCoin drawing, in the Supply Depot{% if site.accounts.enabled %}, the Trading Post{% endif %} and the results card.
- Better: In letter practice, a new letter is one centered block: its name, every letter of the alphabet in even rows, and one short line. What Each letter held is now a row of More about this run.
