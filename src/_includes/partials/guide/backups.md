<h2 id="backups">Backups</h2>

A backup is one file that holds every profile in this browser. Your profiles are kept in this browser's storage, so clearing your browser data deletes them: make a backup now and then, and before you change browsers or computers.

### How a backup moves your profiles

{% guideFlow "How a backup moves your profiles" %}
profiles: Your profiles | in this browser
export: Export JSON
file: Backup file | on your device [strong]
import: Import JSON | in any browser
known: Is the profile | already there?
added: Added as it is
merged: Merged: runs and | bests of both
profiles -> export
export -> file
file -> import
import -> known
known -> added
known -> merged
- Export JSON saves every profile in one file on your device.
- Import JSON reads a backup file, in this browser or another.
- A profile this browser does not have is added.
- A profile it already has is merged with the file.
{% endguideFlow %}

### Make a backup

1. Open [Settings, Profile and data](/settings/profile-and-data/#backup).
2. Under **Backup and transfer**, press [Export JSON](/settings/profile-and-data/#profile-export).
3. Keep the file somewhere outside the browser, such as a folder you back up. The file is named for the day you made it.

### What the file holds

The file holds every profile in full, and each profile's highlights and notes. It does not hold your texts or keystroke replays, nor your word lists, your own background picture, or your own font file. [What is kept in this browser](/guide/kept-in-this-browser/) says where those live.

### Your texts as a second file

When you have texts saved, **Export JSON** asks once the profile file is saved whether to save your texts too. **Save texts too** writes them as a second file, and **Profiles only** leaves them out. **Export all** on the [Your texts](/texts/) page makes the same file. The [Add a text](/texts/add/) page reads it back, and a text already there is left as it is.

### Put a backup back

1. Press [Import JSON](/settings/profile-and-data/#profile-import-button) and choose the file.
2. The page says what it did and reloads.

Importing never throws runs away: a profile this browser does not have is added, and one it already has is merged with the file, keeping the runs and bests of both. A file that is not a backup is refused, and nothing changes. If this browser has no room left for the import, it says so and keeps what it had.

### Settings alone

[Export settings](/settings/profile-and-data/#settings-export) and [Import settings](/settings/profile-and-data/#settings-import-button) save only the settings, with no runs or stats, to carry them to another profile or device. Your own background picture is not in the file.

{% if site.accounts.enabled %}
### Why an account is not a backup

A profile in your account is kept the same on every device you sign in on. That is a convenience, not a backup: delete the profile and it is deleted everywhere. Keep making the file.
{% endif %}
