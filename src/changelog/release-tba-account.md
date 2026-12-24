---
release: tba-account
date: 2026-12-24
order: 9862
title: Fewer words in Account and Settings
labels: [settings, profiles]
---

- Better: Messages in Settings are shorter, and still say what happened and what to do next.
{% if site.accounts.enabled -%}
- Better: When your account cannot be reached, the page says so in the same words as every other page.
{% endif -%}
