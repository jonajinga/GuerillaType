---
release: "41d"
date: 2026-11-15
order: 54
title: "A look round the site"
labels: [library, lessons, look-and-sound, typing-test]
---
- Better: A shelf shows each book's and story's cover beside its title, as the Library does.
- Better: Learn's lesson button reads Start lessons until you pass a lesson, then Next lesson, and Training has a row of its own.
- Fixed: Every dropdown shows its whole value, is at least 44 px tall, and opens in the theme's colors instead of white on a dark theme.
- New: On a tablet or a computer, "Power to the typists" sits in small text under the site's name.
- Better: A typing page keeps the words in view. Its footer waits for the end of the run.
{% if site.accounts.enabled -%}
- Better: Remove my entries, on the leaderboards, moved into More.
{% endif -%}
{% if site.accounts.enabled -%}
- New: A group with a member who is your friend offers Duel and Type a book together.
{% endif -%}
{% if site.accounts.enabled -%}
- Fixed: Books together offers every book of the library, and typing any part of the book counts.
{% endif -%}
{% if site.accounts.enabled -%}
- Better: Signed in, the You pages show you signed in from the first moment.
{% endif -%}
