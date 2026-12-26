<h2 id="my-data-disappeared">My data disappeared</h2>

Your runs, bests, and settings are kept in this browser, on this device. When they look gone, the cause is usually that you are looking at another profile, another browser, or a browser that was cleared.

### Find out which it is

{% guideFlow "Where your missing data went" %}
start: Your runs or | settings look gone [strong]
a: Is another | profile active?
b: Another browser, | device or window?
c: Was the browser's | data cleared?
d: Switch profile
e: Open the site where | you used it
f: Import your latest | backup
start -> a
a -> b
a -> d
b -> c
b -> e
c -> f
- Another profile may be active. Switch to the one you used.
- A different browser, a different device, and a private window each keep their own data. Open the site where you used it before.
- If the browser's data was cleared, the site cannot bring it back. Import your latest backup.
{% endguideFlow %}

### Another profile is active

Profiles on one browser keep their own runs and settings. Open [Settings, Profile and data](/settings/profile-and-data/), look at **Active profile**, and press **Switch** for the one you used. [Profiles](/guide/profiles/) says what each holds.

### Another browser, device, or window

Each browser keeps its own copy, and a private window forgets its copy when you close it. Switching browsers starts fresh. To bring your data across, press **Export JSON** in the old browser and **Import JSON** in the new one, both in Settings, Profile and data.{% if site.accounts.enabled %} Signed in, your account keeps your profiles, so signing in on the new device brings them back.{% endif %}

### The browser's data was cleared

Clearing a browser's cookies and site data deletes what the site kept there, and the site cannot recover it. Import your latest backup with **Import JSON**. Importing never throws runs away: a profile the browser lacks is added, and one it has is merged. If you have no backup, make one now, and again now and then: the file holds every profile, your highlights, and your notes.

### Older runs are gone but your bests are not

When a browser is nearly full, the site trims the oldest runs from every profile to make room. Your personal bests, totals, streak, and achievements stay whole. See [No room left in this browser](/guide/no-room-left-in-this-browser/).

### The profiles could not be read

If a message says your saved profiles could not be read, see [Your saved profiles could not be read](/guide/your-saved-profiles-could-not-be-read/).
