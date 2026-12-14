## Background pictures

A background picture sits behind every page of the site: a painting, a print, a textile, a decorated paper, a photograph from space or a book cover. It starts off. You choose one under [Picture behind the page](/settings/look/#pref-background) in Settings, Look, and the rows under it set how the picture looks.

### What you can choose from

You can choose one of {{ backgrounds.length }} paintings, prints, textiles and decorated papers, all in the public domain, from {% for m in backgrounds.sources %}{% if loop.last %}and {% endif %}the {{ m.name }}{% if not loop.last %}, {% endif %}{% endfor %}. They are shown as small pictures: **None** and **Your picture** first, then the museum pictures under {{ backgrounds.groups.length }} headings by kind.

After them comes **Space**: {{ spaceBackgrounds.length }} pictures of nebulae, galaxies, planets and the Earth from the James Webb and Hubble space telescopes and from NASA. Last come the covers on the site, which can be the picture behind the page too: {{ coverSheets.counts["book-covers"] | num }} book covers, {{ coverSheets.counts["story-covers"] | num }} covers of the collections the short stories come from, and {{ coverSheets.counts["fable-pictures"] | num }} pictures of the fables, each with its book's or fable's title beside it.

{% guideChart "Pictures to choose from", [["Museum pictures", backgrounds.length], ["Space pictures", spaceBackgrounds.length], ["Book covers", coverSheets.counts["book-covers"]], ["Story covers", coverSheets.counts["story-covers"]], ["Fable pictures", coverSheets.counts["fable-pictures"]]], "pictures", "Kind" %}

| Kind of museum picture | Pictures |
| --- | --- |
{% for g in backgrounds.groups %}| {{ g.name }} | {{ g.count }} |
{% endfor %}

### Pick a picture

Press **Picture behind the page** to open the grid. **All**, **Light pictures** and **Dark pictures** narrow it, and **Find a picture, book or artist** finds a title, an author, an artist, or the name of a nebula or galaxy. Point at a picture, or move to it, to see its title and artist. Press it, or press <kbd>Enter</kbd> or <kbd>Space</kbd>, to choose it. The arrow keys move between pictures.

When you choose a picture, its credit shows under the grid, as its source asks. No picture is downloaded until you pick one, apart from the small pictures, which load as they come into view. The picture is left off when you print, and when your system uses a high contrast mode.

### Make the text easy to read over it

These rows show once a picture is chosen.

| Setting | Choices | At first |
| --- | --- | --- |
| [**Dimming**](/settings/look/#pref-backgroundDim) | {% for d in backgrounds.dims %}{{ d.name }}{% if not loop.last %}, {% endif %}{% endfor %} | {% for d in backgrounds.dims %}{% if d.id == backgrounds.defaultDim %}{{ d.name }}{% endif %}{% endfor %} |
| [**Blur**](/settings/look/#pref-backgroundBlur) | {% for d in backgrounds.blurs %}{{ d.name }}{% if not loop.last %}, {% endif %}{% endfor %} | {% for d in backgrounds.blurs %}{% if d.id == backgrounds.defaultBlur %}{{ d.name }}{% endif %}{% endfor %} |
| [**Brightness**](/settings/look/#pref-backgroundBrightness) | {% for d in backgrounds.brightness %}{{ d.name }}{% if not loop.last %}; {% endif %}{% endfor %} | 100% |
| [**Saturation**](/settings/look/#pref-backgroundSaturation) | {% for d in backgrounds.saturation %}{{ d.name }}{% if not loop.last %}; {% endif %}{% endfor %} | 100% |
| [**Opacity**](/settings/look/#pref-backgroundOpacity) | {% for d in backgrounds.opacity %}{{ d.name }}{% if not loop.last %}; {% endif %}{% endfor %} | 100% |

**Dimming** sets how much of the page color covers the picture. At Strong, Medium and Light, faint text and the cursor turn a little brighter, or darker on a light theme, where they need to, so every word stays easy to read. None shows the picture at full strength and gives the words a thin edge of the page color. Text can be harder to read over a busy part of the picture.

**Blur** softens the picture, so it pulls the eye away from the text less. **Brightness** makes it darker or brighter, **Saturation** makes its colors grayer or richer, and **Opacity** lets the page color show through it. The text keeps its contrast whatever you choose for dimming, brightness and saturation. Under opacity, it does too, except when dimming is None.

### Fit the picture to the window

[**Fit**](/settings/look/#pref-backgroundFit) chooses how a picture fits the window.

| Choice | What it does |
| --- | --- |
| Cover | Fills the window and cuts off what does not fit. This is the first choice. |
| Contain | Shows the whole picture, with the page color around it. |
| Stretch | Fills the window out of proportion. |

### A new picture after each run

[**Random picture after each run**](/settings/look/#pref-randomBackground) changes the picture each time a run is saved, even when None is chosen. Its choices are Off, Any picture, A light picture, A dark picture, A space picture, A cover, Any picture or cover, and one kind of museum picture. Any picture means the museum pictures; the Space pictures join only with A space picture, and the covers only with A cover or Any picture or cover. The dimming and blur stay as you set them. A random picture never picks Your picture.

### A picture from your device

**Your picture**, the first card in the grid, puts a picture of your own behind the page: a {{ backgrounds.ownTypes }} file from your device, of up to {{ backgrounds.ownMaxMb }} MB. Your browser makes it smaller, to at most {{ backgrounds.ownMaxSide | num }} pixels on its long side, and keeps it in its own storage for this profile. It is never uploaded and never synced, and backups and the settings file leave it out, so on another device the profile has no picture until you choose one there. The dimming, blur, brightness, saturation and opacity work on it as on any picture, and the colors of the text are fitted to its own lightest and darkest parts.

**Choose a picture** picks the file. Once you have one, the button reads **Choose another picture** and replaces it, and **Delete your picture** deletes it from the browser. The file on your device stays.

### A picture from another site

[**A picture from an address**](/settings/look/#pref-backgroundUrl) uses a picture from another site. Paste its address, which must start with https, and press **Use this picture**. It is off unless you do. Settings says what it costs: your browser loads the picture from that site on every page, so that site sees your IP address and when you visit. The picture is asked for with no referrer, and this site never sees it.
