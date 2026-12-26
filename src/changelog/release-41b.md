---
release: "41b"
date: 2026-11-15
order: 52
title: "Your picture and your name"
labels: [profiles, sharing]
---
- New: The You button shows your picture, in the tab bar on a phone and in the header on a computer. It is drawn with the page, so it never flashes.
- New: The top of the You page shows your picture, your level, and your streak, once you have them. The picture there opens the picture page.
- New: A run you share carries your picture, if you chose one.
- Better: A shared run that stopped part way shows and compares only what was typed.
{% if site.accounts.enabled -%}
- New: Signed in, a run you share names you, with your handle. Share without my name, on the share sheet, leaves the name out.
{% endif -%}
{% if site.accounts.enabled -%}
- Better: Friends see your picture always, not only while your public page is on.
{% endif -%}
