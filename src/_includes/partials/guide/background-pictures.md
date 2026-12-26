## Background pictures

A background picture sits behind every page of the site: a photograph, a painting, a print, a textile, a decorated paper, a picture from space, or a book cover. Until you choose, a new one comes each day, on every page but those you type on. You choose one, or none, under [Picture behind the page](/settings/look/#pref-background-open) in Settings, Look, where **How the picture looks** sets the rest.

### A new picture each day

[**A new picture each day**](/settings/look/#pref-dailyPicture) is on until you choose a picture, **None**, or a random picture after each run. The picture changes at the first page you open each day, by the clock of your device, and never while a page is open. It comes after the page has loaded and while you are not typing, so it never holds up a run.

The pages you type a test on stay plain until you choose a picture yourself. Those are the typing test, with its lessons and drills, the games, and the races. A picture you choose stands on every page, those too.

The day's picture is the same for everyone who has not narrowed it.

To have no picture, open Settings, Look, **Picture behind the page**, and turn **A new picture each day** off, or press **None**. To keep one picture, press it.

While the switch is on, the kind and the tone you choose above it are the ones the daily picture comes from. A browser that asks sites to save data gets no daily picture.

### What you can choose from

You can choose one of {{ pictureLibrary.all | num }} pictures, all free of copyright in the United States: {{ backgrounds.length }} paintings, prints, textiles, and decorated papers from {% for m in backgrounds.sources %}{% if loop.last %}and {% endif %}the {{ m.name }}{% if not loop.last %}, {% endif %}{% endfor %}{% if pictureLibrary.on %}, and {{ pictureLibrary.count | num }} photographs, paintings, and maps from {% for h in pictureLibrary.holders %}{% if loop.last %}and {% endif %}{% if h.id != "nasa" %}the {% endif %}{{ h.name }}{% if not loop.last %}, {% endif %}{% endfor %}{% endif %}. They are sorted into {{ pictureLibrary.kinds.length }} kinds.

After them comes **Space**: {{ spaceBackgrounds.length }} pictures of nebulae, galaxies, planets, and the Earth from the James Webb and Hubble space telescopes and from NASA. Last come the covers on the site, which can be the picture behind the page too: {{ coverSheets.counts["book-covers"] | num }} book covers, {{ coverSheets.counts["story-covers"] | num }} covers of the collections the short stories come from, and {{ coverSheets.counts["fable-pictures"] | num }} pictures of the fables, each with its book's or fable's title beside it.

{% guideChart "Pictures to choose from", [["Pictures by kind", pictureLibrary.all], ["Space pictures", spaceBackgrounds.length], ["Book covers", coverSheets.counts["book-covers"]], ["Story covers", coverSheets.counts["story-covers"]], ["Fable pictures", coverSheets.counts["fable-pictures"]]], "pictures", "Kind" %}

| Kind | Pictures |
| --- | --- |
{% for g in pictureLibrary.kinds %}| {{ g.name }} | {{ g.count }} |
{% endfor %}

### Pick a picture

Press **Picture behind the page** to open the chooser. It shows one row of each kind. Press a kind's name, or choose it from **All kinds**, to see all of it. **All**, **Light**, and **Dark** narrow what shows, and **Find a picture** finds a title, a maker, a place, a kind, a book, or the name of a nebula or galaxy. Press a picture, or press <kbd>Enter</kbd> or <kbd>Space</kbd>, to choose it. The arrow keys move between pictures.

The credit of the picture behind the page shows in the chooser: its title, its place where one is known, its maker, and its date. The button beside it tells where the picture is from and why it is free, with a link to its own page there. Only the picture behind the page is downloaded, apart from the small pictures in the chooser, which load as they come into view. The picture is left off when you print, and when your system uses a high contrast mode.

### Make the text easy to read over it

While there is a picture, press **How the picture looks** in the chooser to open these.

| Setting | Choices | At first |
| --- | --- | --- |
| [**Dimming**](/settings/look/#pref-backgroundDim) | {% for d in backgrounds.dims %}{{ d.name }}{% if not loop.last %}, {% endif %}{% endfor %} | {% for d in backgrounds.dims %}{% if d.id == backgrounds.defaultDim %}{{ d.name }}{% endif %}{% endfor %} |
| [**Blur**](/settings/look/#pref-backgroundBlur) | {% for d in backgrounds.blurs %}{{ d.name }}{% if not loop.last %}, {% endif %}{% endfor %} | {% for d in backgrounds.blurs %}{% if d.id == backgrounds.defaultBlur %}{{ d.name }}{% endif %}{% endfor %} |
| [**Brightness**](/settings/look/#pref-backgroundBrightness) | {% for d in backgrounds.brightness %}{{ d.name }}{% if not loop.last %}; {% endif %}{% endfor %} | 100% |
| [**Saturation**](/settings/look/#pref-backgroundSaturation) | {% for d in backgrounds.saturation %}{{ d.name }}{% if not loop.last %}; {% endif %}{% endfor %} | 100% |
| [**Opacity**](/settings/look/#pref-backgroundOpacity) | {% for d in backgrounds.opacity %}{{ d.name }}{% if not loop.last %}; {% endif %}{% endfor %} | 100% |

**Dimming** sets how much of the page color covers the picture. At Strong, Medium, and Light, faint text and the cursor turn a little brighter, or darker on a light theme, where they need to, so every word stays easy to read. None shows the picture at full strength and gives the words a thin edge of the page color. Text can be harder to read over a busy part of the picture.

**Blur** softens the picture, so it pulls the eye away from the text less. **Brightness** makes it darker or brighter, **Saturation** makes its colors grayer or richer, and **Opacity** lets the page color show through it. The text keeps its contrast whatever you choose for dimming, brightness, and saturation. Under opacity, it does too, except when dimming is None.

### Fit the picture to the window

[**Fit**](/settings/look/#pref-backgroundFit) chooses how a picture fits the window.

| Choice | What it does |
| --- | --- |
| Cover | Fills the window and cuts off what does not fit. This is the first choice. |
| Contain | Shows the whole picture, with the page color around it. |
| Stretch | Fills the window out of proportion. |

### A new picture after each run

[**Random picture after each run**](/settings/look/#pref-randomBackground) changes the picture each time a run is saved, even when None is chosen. Choosing it ends the daily picture. Its choices are Off, Any picture, A light picture, A dark picture, A space picture, A cover, Any picture or cover, and one kind of museum picture. Any picture means the museum pictures; the Space pictures join only with A space picture, and the covers only with A cover or Any picture or cover. The dimming and blur stay as you set them. A random picture never picks Your picture.

### A picture from your device

**Your picture**, above the kinds, puts a picture of your own behind the page: a {{ backgrounds.ownTypes }} file from your device, of up to {{ backgrounds.ownMaxMb }} MB. Your browser makes it smaller, to at most {{ backgrounds.ownMaxSide | num }} pixels on its long side, and keeps it in its own storage for this profile. It is never uploaded and never synced, and backups and the settings file leave it out, so on another device the profile has no picture until you choose one there. The dimming, blur, brightness, saturation, and opacity work on it as on any picture, and the colors of the text are fitted to its own lightest and darkest parts.

**Choose a picture** picks the file. Once you have one, the button reads **Choose another picture** and replaces it, and **Delete your picture** deletes it from the browser. The file on your device stays.

### A picture from another site

[**A picture from an address**](/settings/look/#pref-backgroundUrl) uses a picture from another site. Press **An address**, paste its address, which must start with https, and press **Use this picture**. It is off unless you do. Settings says what it costs: your browser loads the picture from that site on every page, so that site sees your IP address and when you visit. The picture is asked for with no referrer, and this site never sees it.
