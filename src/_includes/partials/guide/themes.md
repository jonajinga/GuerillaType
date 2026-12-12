## Themes

A theme sets the colors of the whole site: the page, the text you type, the text still to type, the cursor and the colors for right and wrong. You choose one under [Theme](/settings/look/#theme) in Settings, Look.

### Choose a theme

The site has {{ themes.length }} themes. Press **Theme** to open the grid of every one. Each card shows a small preview: the background, a typed letter, the cursor in the theme's accent color, a letter still to type, and the accent and second colors as two small squares. The one in use has a heavier frame, and the line above the grid names it.

Press a card to use that theme. With the keyboard, the arrow keys move between cards, and <kbd>Enter</kbd> or <kbd>Space</kbd> chooses one. **All**, **Light**, **Dark** and **Favorites** narrow the grid, and **Find a theme** finds one by part of its name. **Reset**, beside the theme's name once you have chosen another, puts the site's own Light or Dark back.

The star on a card adds that theme to your favorites, and pressing it again takes it off. Favorites are saved with your profile.

{% set byMode = themes | groupby("mode") %}{% set lightAdopted = byMode.light | selectattr("source") | length %}{% set darkAdopted = byMode.dark | selectattr("source") | length %}
### Where the themes come from

There are {{ byMode.light.length }} light themes and {{ byMode.dark.length }} dark ones. {{ themes.length - (themes | selectattr("source") | length) }} are the site's own, and {{ themes | selectattr("source") | length }} use color palettes that others published under licenses that allow it; [the license page](/license/) names them.

{% guideChart "Themes of each kind", [["Own, light", byMode.light.length - lightAdopted], ["Own, dark", byMode.dark.length - darkAdopted], ["Palette, light", lightAdopted], ["Palette, dark", darkAdopted]], "themes", "Kind" %}

For contrast and the high contrast themes, see [Accessibility](/guide/accessibility/). To make a palette of your own, see [Your own theme](/guide/your-own-theme/).

### Follow your system, or change the theme for you

- [**Follow my system**](/settings/look/#pref-themeFollowSystem) switches to your light theme or your dark theme when your device switches between light and dark. It starts off.
- [**Random theme after each run**](/settings/look/#pref-randomTheme) changes to a theme picked at random each time a run is saved. Its choices are Off, Any theme, A light theme, A dark theme and One of my favorites. With Follow my system on, it picks only themes of the kind your system shows. It starts off.

The first time you visit, the site follows your system's light or dark setting, and your choice is remembered after that.

### Change the theme from your menu

**Switch between light and dark**, the first row under Theme in Settings, flips to the other side. Your picture at the top right opens your menu, where **Settings** opens a small window with **Theme** set to Light, Dark or System. Light and Dark each keep the theme you last chose for that side, so switching sides brings back the theme you had there. System is the same as Follow my system.
{% if site.accounts.enabled %}
When you are signed in, **Suggest this theme to a friend** sends the theme in use to a friend. See [Accounts, leaderboards and public profiles](/guide/accounts-leaderboards-and-public-profiles/).
{% endif %}
