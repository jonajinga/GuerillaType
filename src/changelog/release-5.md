---
release: 5
date: 2026-11-12
order: 5
title: "A typed word before anything is deleted"
labels: [settings, sharing]
---
- New: Anything deleted for good asks you to type a word first, such as delete or clear, matching the button. The button waits until the word matches.
- Fixed: Deleting a filter preset in the run history asks first. It used to go at once.
- Fixed: Reset letter progress says what starts again.
- New: The share sheet gained Text message.
{% if site.accounts.enabled -%}
- New: With a public profile, Share your profile, on the Account card, shares its address.
{% endif -%}
{% if site.accounts.enabled -%}
- New: On a phone, the bottom bar gained a Compete tab.
{% endif -%}
