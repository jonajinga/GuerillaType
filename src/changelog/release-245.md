---
release: 245
date: 2026-11-30
order: 273
title: "Your data, kept safe"
labels: [profiles, your-texts]
---
- Fixed: A run is saved to the profile it was begun in, even if another tab switches profiles before it ends. Switching profiles while a run is going on in another tab now says to finish the run first.
- Fixed: Two tabs typing in one profile no longer erase each other's key timing.
- Fixed: If the profiles saved in this browser cannot be read, they are kept as they were, and every page offers them as a file to download. Before, the next save wrote over them.
- Fixed: An older copy of the site left open in a tab no longer makes the newer one repeat its upgrades.
- Fixed: A book or document that unpacks to more than 100 MB of text is refused with a message that says so, instead of stopping the page.
{% if site.accounts.enabled -%}
- Fixed: Your collections, saved outfits, saved themes and saved history filters are settled one by one between your devices. A collection made on each of two devices is kept on both, and one you delete stays deleted.
- Fixed: A backup restored on a device and typed in before you signed in keeps those runs in your totals.
- Fixed: A device whose clock is wrong no longer wins every change between your devices, or clears what you did on the others.
{% endif -%}
