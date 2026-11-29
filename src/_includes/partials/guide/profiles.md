<h2 id="your-profiles">Profiles</h2>

Multiple profiles per device. Each profile has its own:

- Settings (theme, layout, language, freedom, cursor style)
- Lifetime totals (runs, characters, time, best speed, streaks), and a personal best for each setup
- Per-key and per-bigram timing model
- Run history (last 1,000)
- Daily activity buckets
- Achievements
- Saved texts

Switch profiles in Settings. The practice page reads from and writes to the active profile.

**Your picture.** You → Your picture: a character with a face and a bandana, or a background picture or a book cover. The characters are the site's gorilla, a female gorilla, plain or with a tuft, an orangutan, with or without cheek pads, and a chimpanzee; each takes every face and bandana. Only the gorilla can be the whole mark, carrying its keyboard; the others are a head. Ink and paper follow your theme, and only the bandana and the orangutan's orange hair keep their color. Until you choose, your picture is the gorilla's head, in a bandana color picked for your profile once the site has saved it, at your first run or setting. **No picture** leaves you with none. Your picture shows in the header, where it opens your menu, at the top of You and of Stats, and beside a new personal best, and a run you share carries it.{% if site.accounts.enabled %} Signed in with no picture, the header shows the first letter of your codename. Your account keeps your picture, and your friends see it beside your codename wherever they see you. Anyone else sees it only while your public page is on, there and on the leaderboards, and on a run you share.{% endif %}

To move profiles between devices: Export JSON on device A, then Import JSON on device B.{% if site.accounts.enabled %} Or sign in on both, and it stays the same on each (see [Accounts, leaderboards and public profiles](#accounts-leaderboards-and-public-profiles)).{% else %} There is no sync between devices, by design.{% endif %}

### Backups

Your profiles are kept in this browser's storage, so clearing your browser data deletes them. Export JSON, under Settings → Profile and data, saves every profile in one file: make one now and then, and before you change browsers or computers. The file holds your highlights and notes too. It does not hold your texts or keystroke replays. Importing never throws runs away: a profile this browser does not have is added, and one it already has is merged with the file, keeping the runs and bests of both.{% if site.accounts.enabled %} A profile in your account is kept the same on every device you sign in on. That is a convenience, not a backup: delete the profile and it is deleted everywhere. Keep making the file.{% endif %}
