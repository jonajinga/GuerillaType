## Settings

Settings is a short list of groups, and each group is a page of its own. A search above the list finds any setting, and every setting has an address of its own.

### What the groups hold

Each row of the list at [Settings](/settings/) opens one group's page. The rows show the group's current value where it has one, such as your theme or your profile. The guide has an article for each group.

| Group | What it holds | In the guide |
|---|---|---|
{%- for g in settingsGroups.groups %}
| **[{{ settingsCopy.title(g.id) | safe }}]({{ g.href }})** | {{ g.description }} | [{{ settingsCopy.title(g.id) | safe }} in the guide](/guide/{{ g.id }}-settings/) |
{%- endfor %}

{% set groupRows = [] %}{% for g in settingsGroups.groups %}{% set ids = [] %}{% for c in settingsCopy.categories %}{% if c.newGroup == g.id %}{% for grp in c.groups %}{% for cid, ctl in grp.controls %}{% if (site.accounts.enabled or not ctl.accountsOnly) and (frontPage.on or not ctl.front) and not (cid in ["pref-hideUI", "pref-hideToolbar", "pref-stopOnError", "set-freedom"]) %}{% set ids = (ids.push(cid), ids) %}{% endif %}{% endfor %}{% endfor %}{% endif %}{% endfor %}{% set groupRows = (groupRows.push([settingsCopy.title(g.id), ids.length]), groupRows) %}{% endfor %}
{% guideChart "Settings in each group", groupRows, "settings", "Group" %}

The chart counts switches, lists and fields. A button, such as Export JSON, is not counted.

Three parts of the page share another group's page. Modifiers are in Typing test, and [Text and cursor](/guide/text-and-cursor-settings/) is in While you type. [Privacy](/guide/privacy-settings/) is in Profile and data.

### What a row tells you

A row shows a setting's name and its value. What a setting does is told in this guide. The information button beside a group's large title opens the first paragraph of that group's article, a line for each part of the page that has more to say, and **More in the guide** for the rest.

{% if site.accounts.enabled %}Settings are kept in this browser, and in your account for each profile in it.{% else %}Settings are kept in this browser, and nowhere else.{% endif %} Some are kept on this device only, such as the size of the on-screen keyboard.

### Settings over the page you are on

Settings opens over the page you are on, as Stats does: from Settings in You's menu, the Menu on a phone, or the search, it fills the screen and leaves the page underneath as it was, with a test paused, not ended. The theme, the background picture, the typing font and the sounds change on that page at once. Under a typing test the rest of a change shows when you close Settings: a test you have not begun starts again with the same words and the new settings, and a paused test keeps the rules it began with until the next one. A group's page opens in the same place. Close, Escape or Back closes Settings. The address /settings/ still opens it as a page of its own.

### The small windows in your menu

Your picture at the top right opens your menu, where **Settings** and **Sound** each open a small window. Settings holds Theme (Light, Dark or System), Keyboard layout, Word list, Typing font and Live speed, with **All settings** at its foot. Sound holds every sound on or off, the key sound and its volume, and the background sound with its volume and Play or Pause. Each control changes the same setting as the one in Settings. Esc or a click outside closes a window. The first visit follows your system's light or dark setting, and your choice is remembered.

### Going from a group to the list

Press a group to open its page, and **Settings** at the top of the page to go back to the list. On a computer, a group's page keeps every group in a list at its left, each with its value, the open one marked, and **Find a setting** above them.

### One level down

A long picker or a group of settings few people change opens from its row: the themes, the background pictures, a theme of your own, the results card's layout, the typing font, and the advanced rows of a group. The row shows the choice now made, and the name of the group at the top goes back. Nothing sits deeper than that.

### Where to read more

- [Find a setting](/guide/find-a-setting/) finds a setting by what you remember of it.
- [Changed settings and Reset](/guide/changed-settings-and-reset/) shows what you have changed and puts it back.
- [A link to any setting](/guide/a-link-to-any-setting/) says how to point to one setting.
