<h2 id="look-settings">Look</h2>

These settings change the colors of the whole site and the picture behind it.

### The theme

A change to the theme or to the picture shows on the page at once.

| Setting | What it does | Choices |
|---|---|---|
| **[Switch between light and dark](/settings/look/#settings-theme-toggle)** | Switches between your light theme and your dark theme. | A button. |
| **[Follow my system](/settings/look/#pref-themeFollowSystem)** | Switches to your light theme or your dark theme when your device switches between light and dark. Told in [Themes](/guide/themes/). | On or off. Starts off. |
| **[Theme](/settings/look/#settings-theme-open)** | Opens the grid of themes. The row shows the theme in use. Told in [Themes](/guide/themes/). | Opens a grid of themes. |
{%- if site.accounts.enabled %}
| **[Suggest to a friend](/settings/look/#settings-theme-suggest)** | Sends a friend a suggestion to try the theme you use. It shows when you are signed in. Told in [Accounts](/guide/accounts/). | A button. |{% endif %}
| **[Random theme after each run](/settings/look/#pref-randomTheme)** | Changes to a theme picked at random each time a run is saved. With Follow my system on, it picks only themes of the kind your system shows. Told in [Themes](/guide/themes/). | Off; Any theme; A light theme; A dark theme; One of my favorites. Starts at Off. |
| **[Your own theme](/settings/look/#theme-builder-open)** | Builds a theme from eight colors, and the whole site changes as you pick them. Told in [Your own theme](/guide/your-own-theme/). | Opens a page of settings. |

### The picture behind the page

Dimming, Blur, Brightness, Saturation, Opacity, and Fit stand under **How the picture looks**, in the chooser, while there is a picture.

| Setting | What it does | Choices |
|---|---|---|
| **[Picture behind the page](/settings/look/#pref-background-open)** | Puts a photograph, a painting, a print, a textile, a decorated paper, a picture of space, a book cover or a picture of your own behind every page. Told in [Background pictures](/guide/background-pictures/). | None; Your picture; A picture from an address. Starts with a new picture each day. |
| **[A new picture each day](/settings/look/#pref-dailyPicture)** | Changes the picture behind the page each day, at the first page you open. The typing test, the games, and the races stay plain until you choose a picture yourself. Turn it off, or press **None**, to have no picture. Choosing a picture or a random picture after each run ends it. | On, Off. Starts on until you choose. |
| **[Random picture after each run](/settings/look/#pref-randomBackground)** | Changes the picture each time a run is saved, to one picked at random from the set you choose, even when None is chosen. Your own picture is never picked. Told in [Background pictures](/guide/background-pictures/). | {% for d in backgrounds.randomSets %}{{ d.name }}{% if not loop.last %}; {% endif %}{% endfor %}; or one kind of picture. |
| **[Dimming](/settings/look/#pref-backgroundDim)** | How much of the page color covers the picture. At Strong, Medium and Light, faint text and the cursor turn a little brighter, or darker on a light theme, where they need to, so every word stays easy to read. | {% for d in backgrounds.dims %}{{ d.name }}{% if not loop.last %}; {% endif %}{% endfor %}. |
| **[Blur](/settings/look/#pref-backgroundBlur)** | Softens the picture. | {% for d in backgrounds.blurs %}{{ d.name }}{% if not loop.last %}; {% endif %}{% endfor %}. |
| **[Brightness](/settings/look/#pref-backgroundBrightness)** | Makes the picture darker or brighter. | {% for d in backgrounds.brightness %}{{ d.name }}{% if not loop.last %}; {% endif %}{% endfor %}. |
| **[Saturation](/settings/look/#pref-backgroundSaturation)** | Makes the picture's colors grayer or richer. | {% for d in backgrounds.saturation %}{{ d.name }}{% if not loop.last %}; {% endif %}{% endfor %}. |
| **[Opacity](/settings/look/#pref-backgroundOpacity)** | Lets the page color show through the picture. The text keeps its contrast whatever you choose, as it does with the dimming. | {% for d in backgrounds.opacity %}{{ d.name }}{% if not loop.last %}; {% endif %}{% endfor %}. |
| **[Fit](/settings/look/#pref-backgroundFit)** | How the picture fits the window: Fill the window cuts off what does not fit, Whole picture shows the whole picture with the page color around it, and Stretch fills it out of proportion. | Fill the window; Whole picture; Stretch. Starts at Fill the window. |
| **[A picture from an address](/settings/look/#pref-backgroundUrl)** | Uses a picture from another site, if you paste its address and press **Use this picture**. Your browser loads it from that site on every page, so that site sees your IP address and when you visit. This site never sees the picture. Told in [Background pictures](/guide/background-pictures/). | An address. |

The picture is left off when you print, and when your system uses a high contrast mode.

{% if frontPage.on %}
### The front page

| Setting | What it does | Choices |
|---|---|---|
| **[Front page](/settings/look/#pref-frontPage)** | The page the GuerillaType mark opens, at the top left of every page. | Test; Today; Welcome. Starts at Welcome, and at Test once you have finished a run. |
{% endif %}

{% if site.help.on %}
### The help button

| Setting | What it does | Choices |
|---|---|---|
| **[Ask the guide button](/settings/look/#pref-helpButton)** | The question mark in the header of every page, which opens Ask the guide. Off, the button is gone. Told in [Ask the guide](/guide/ask-the-guide/). | On or off. Starts on. |
{% endif %}
