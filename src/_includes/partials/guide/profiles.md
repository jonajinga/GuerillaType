<h2 id="your-profiles">Profiles</h2>

A profile is one person's settings, runs, bests and progress in this browser. You can keep several, one for each person who uses the computer or for each purpose, and the test always uses the profile you have open.

### Switch, add and rename

Everything is under **Profiles** in [Settings, Profile and data](/settings/profile-and-data/#profiles).

1. To change profiles, choose one in the [Active profile](/settings/profile-and-data/#profile-select) list and press **Switch**. The page reloads, and every page then shows that profile.
2. To add one, press [New profile](/settings/profile-and-data/#profile-add), type a name, and press **Create profile**. The new profile is empty, and it opens at once.
3. To rename the one that is open, press [Rename this profile](/settings/profile-and-data/#profile-rename).

A run going in another tab blocks a switch, and the page says so. Finish the run, then switch. A run is always saved to the profile it began in.

{% if site.accounts.enabled %}### Several people on one computer

Make a profile for each person. With an account signed in, each profile chooses whether it speaks for that account.

- **One that speaks** counts for the account. Others see its picture, rank and runs, its points and coins are the account's, and its runs go on the boards.
- **One that does not** keeps its runs, bests and coins to itself. A page where that matters, such as Ranked runs or Race, says so and offers to change profile.

When you make a profile, the site asks whether it is for you or for someone else. Yours speaks, and someone else's does not. If you have a profile for each language or keyboard, turn them all on. The switches are under **Profiles that speak for your account**, on [You → Account](/you/account/#speaks), once this browser has two profiles.

If you had several profiles before the site asked, the one your public page comes from speaks, and a notice shows once with a switch for each of the others.

This does not lock the account. While it is signed in, anyone at this computer can read its messages, write to its friends and change its settings, whichever profile is open. Sign out when that matters. A child can join a [family](/guide/families/) from their own profile without the account.

{% endif %}### Delete a profile

[Delete this profile](/settings/profile-and-data/#profile-delete) deletes the profile that is open, with its runs, achievements, settings, highlights and notes, and its background picture and font file. It asks you to type "delete" first, and it cannot be undone. Make a [backup](/guide/backups/) before you delete a profile you may want again. If it was your only profile, the site makes a new empty one named Default.

{% if site.accounts.enabled %}A profile in your account is deleted everywhere. The page says so before you confirm, and each of your other devices drops it the next time it syncs.{% endif %}

### Moving a profile to another device

To move profiles between devices: Export JSON on device A, then Import JSON on device B.{% if site.accounts.enabled %} Or sign in on both, and it stays the same on each (see [Accounts](/guide/accounts/)).{% else %} There is no sync between devices, by design.{% endif %} [Backups](/guide/backups/) says how the file works.

### What lives in a profile

[What a profile holds](/guide/what-a-profile-holds/) lists what each profile keeps. Your picture, which shows in the header and on the runs you share, belongs to the profile too: see [Your picture](/guide/your-picture/).
