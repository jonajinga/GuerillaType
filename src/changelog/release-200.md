---
release: 200
date: 2026-11-29
order: 222
title: "Your picture opens your menu"
labels: [profiles, settings, look-and-sound, accessibility]
---
- New: Your picture, at the top right of every page, opens your menu. It holds search, Settings and Sound, then Yours{% if site.accounts.enabled %}, People{% endif %} and Gear, and Everything in You. On a phone it rises from the bottom of the screen.
- New: Settings in the menu opens a small window with Theme (Light, Dark, or System), Keyboard layout, Word list, Typing font and Live speed, and All settings at its foot.
- New: Sound in the menu opens a small window that turns every sound on or off and sets the key sound, the background sound, and their volumes.
- Better: Search is the field at the top of the menu. Press / on any page to open it, ready to type.
- Better: The header holds only your picture at the right, and the test bar no longer has a sound button.
- Better: The menu works from the keyboard. Esc closes it, and you are back on your picture.
{% if site.accounts.enabled -%}
- New: The menu starts with who you are: your picture, codename, rank, flag, level, and coins.
{% endif -%}
