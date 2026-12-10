---
release: 383
date: 2026-12-10
order: 411
title: "A whole cursor, and a home page that loads once"
labels: [typing-test, help]
---
- Fixed: The cursor shows whole before you start typing. The I-beam, double bar, bracket, and glow cursors were cut in half at the first letter.
- Fixed: The home page no longer loads a second time on its own when you come back to it.
{% if site.accounts.enabled -%}
- Better: Ask the guide is on the typing page on a phone too, when there is room beside the test's controls, and steps aside while you type.
{% endif -%}
