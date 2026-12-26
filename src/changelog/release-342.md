---
release: 342
date: 2026-12-07
order: 370
title: "One line for what a run earned"
labels: [typing-test, stats, profiles]
---
- New: What a run earned is one line on the results card, such as "Earned 34 coins, 48 XP, and 2 achievements." Each part shows only when the run earned some.
{% if site.accounts.enabled -%}
- New: Service points join that line when your run earns them.
{% endif -%}
- New: Press the line and it opens a new Earned section of More about this run. It lists where the coins came from, the XP, the achievements, and your balance before and after.
- Better: More about this run is six sections: Earned, Words, Chart, Keys, Compared with you, and This run. Each opens and closes on its own, and the card remembers your choice. Settings, under After a run, can hide any of them.
- Better: The supply drop's crate still falls and opens, and its coins now count in the line.
{% if site.accounts.enabled -%}
- Better: The card's first line shows you as you dressed yourself, with the nameplate you wear in place of the plain codename and rank.
- Better: Your flag stands close beside your picture everywhere it shows, as it does on your You page.
- Fixed: A flag you wear stays on its pole beside your picture, and no longer jumps to a second pole once your gear has drawn.
{% endif -%}
- Fixed: The results card holds still when you set a personal best. Lines that arrive a moment later fill a space kept for them, and the celebration plays over the card without moving it.
