<h2 id="profile-and-data-settings">Profile and data</h2>

These settings hold your profiles on this device, a way to back them up, and three ways to start over.

### Switching and deleting profiles

A profile keeps its own settings, runs, stats and achievements. See [Profiles](/guide/profiles/).

| Setting | What it does | Choices |
|---|---|---|
| **[Active profile](/settings/profile-and-data/#profile-select)** | Lists your profiles. Choose one and press **Switch**, and the page reloads on that profile. A run going in another tab must finish first. | A list of your profiles. |
| **[New profile](/settings/profile-and-data/#profile-add)** | Makes a new profile and switches to it.{% if site.accounts.enabled %} Signed in, it asks whether the profile is for you or for someone else (see [Profiles](/guide/profiles/)).{% endif %} | A button. |
| **[Rename this profile](/settings/profile-and-data/#profile-rename)** | Gives this profile another name. | A button. |
| **[Delete this profile](/settings/profile-and-data/#profile-delete)** | Deletes this profile, with its own background picture, font file, and highlights and notes. You type `delete` to confirm.{% if site.accounts.enabled %} A profile in your account is deleted from your account and from every device you sign in on, the next time each one syncs.{% endif %} | A button. |
| **[Presets](/settings/profile-and-data/#setting-presets)** | Keeps all your settings under a name. Type a name and press **Save these settings**; **Apply** puts a preset's settings back, and **Delete** takes it away. A preset does not change when your settings change later. See [Presets](/guide/tags-pins-and-favorites/#presets). | A name, and a button. |
| **[Presets from before are pins](/settings/profile-and-data/#presets-pinned)** | The lettered presets of before are pins now, under You, then Pinned, where each opens its test and puts back the settings it saved. | A link. |

### Saving and loading a copy

| Setting | What it does | Choices |
|---|---|---|
| **[Export JSON](/settings/profile-and-data/#profile-export)** | Downloads every profile as a single file, with each profile's highlights and notes. Your texts and keystroke replays are not in it. When texts are saved, a window then offers them as a second file, **Save texts too**, which the Your texts page reads back. | A button. |
| **[Import JSON](/settings/profile-and-data/#profile-import-button)** | Loads a file made by Export JSON. A profile this browser does not have is added, and one it already has is merged with the file, keeping the runs and bests of both. Importing never throws runs away. | A button. |
| **[Export settings](/settings/profile-and-data/#settings-export)** | Downloads the settings alone, as a small file, without runs or stats. Saved themes are not in it, and your own background picture never leaves the browser it was chosen in. | A button. |
| **[Import settings](/settings/profile-and-data/#settings-import-button)** | Loads a settings file onto another device or another profile, or back onto this one. | A button. |

Under these rows a bar shows how much of this browser's storage the profiles use, in kilobytes and as a share of about 5 MB. If the browser has no room left, a save fails and the page says so: export a backup, then delete a profile you no longer need.

{% if site.accounts.enabled %}A profile in your account is kept the same on every device you sign in on. That is a convenience, not a backup: delete the profile and it is deleted everywhere. Keep making the file.{% endif %}

### Starting over

Each of these asks you to confirm first, and none can be undone.

| Setting | What it does | Choices |
|---|---|---|
| **[Reset settings](/settings/profile-and-data/#reset-settings)** | Puts every setting back to its default, the theme included. The keyboard layout, Emulate this layout and This device has a physical keyboard stay as they are, and so do your runs, personal bests, presets, result tags, saved themes, the filters you saved in Stats, your picture and what it wears, your kits, {% if site.quarters.on %}your room, {% else %}{% endif %}and your keyboard builds. | A button. |
| **[Forget weak keys](/settings/profile-and-data/#reset-model)** | Clears what the site has learned about the keys and letter pairs that give you trouble. Your runs, achievements and personal bests stay. You type `forget` to confirm. | A button. |
| **[Delete everything](/settings/profile-and-data/#reset-all)** | Deletes everything this site keeps in this browser: every profile, run, achievement, replay and saved text, with your theme, your background picture, the Wikipedia articles kept here and lesson bests. You type `delete` to confirm.{% if site.accounts.enabled %} Signed in, it also signs you out on this device. Your account is not touched: the profiles in it stay there and come back when you sign in again.{% endif %} Short links you made stay on this site until they expire, and this browser can no longer delete them. | A button. |
