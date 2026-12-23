---
release: tba
date: 2026-12-23
order: 825
title: "A new picture behind the page each day"
labels: [look-and-sound, settings]
---
- New: A picture stands behind the page, and a new one comes each day.
- New: The typing test, the games, and the races stay plain until you choose a picture yourself. One you choose stands on every page.
- New: To have none, open Settings, Look, Picture behind the page, and turn A new picture each day off, or press None. If you had chosen a picture, yours stays.
{% if pictureLibrary.on -%}
- New: {{ pictureLibrary.count }} more pictures to choose from: mountains, seas, night skies, birds, old maps, and the Earth from above.
{% endif -%}
- Better: The pictures are sorted by kind, one row of each, with a search that finds a title, a maker, a place, or a kind.
