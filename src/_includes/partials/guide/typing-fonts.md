## Typing fonts

The typing font is the typeface of the text you type on the practice page. It starts as JetBrains Mono, and you can choose another from a long list, or one of your own. You choose it under [Typing font](/settings/while-you-type/#pref-typingFont) in Settings, Text and cursor.

{% set byGroup = typingFonts | groupby("group") %}
### What the list holds

The list holds {{ typingFonts.length - 1 }} fonts besides JetBrains Mono, and every one is free to use and share. The list has headings, and a box above it, **Find a font or a kind**, narrows it as you type a name or a kind, such as serif or Cyrillic.

| Heading | Fonts |
| --- | --- |
{% for g in typingFontGroups %}| {{ g.label }} | {{ byGroup[g.id].length }} |
{% endfor %}

The fonts made to be easy to read are {% for f in byGroup.read %}{% if loop.last %}and {% endif %}{{ f.family }}{% if not loop.last %}, {% endif %}{% endfor %}. The handwriting ones are {% for f in byGroup.hand %}{% if loop.last %}and {% endif %}{{ f.family }}{% if not loop.last %}, {% endif %}{% endfor %}. **System mono** is your system's own monospace font. The last heading, **Your own**, holds the font file you add yourself.

### What downloads

Only the font you pick is downloaded, and System mono downloads nothing. The rest of the site stays in Inter and EB Garamond. While a font downloads, the text is drawn in a font on your device made as wide as the one you picked, so it does not move when the font arrives.

### A language the font cannot draw

A few fonts have no letters for some languages. If the word list you type in has letters your font lacks, the practice page uses a font that has them for that list, and says so. Your choice in Settings does not change.

### Your font file

**Your font file** is a font of your own. Press **Choose a font file** and pick a WOFF2, WOFF, TTF, or OTF file of up to 10 MB. Your browser keeps it for this profile. It is never uploaded or synced, and backups and the settings file leave it out, so another device shows JetBrains Mono until you choose a file there. **Delete your font file** deletes it from the browser, and the file on your device stays.

### A font installed on your computer

[**Local font**](/settings/while-you-type/#pref-typingFontLocal) uses a font installed on your computer, by its name. While it is filled in, it overrides the list. It stays on this device and is not synced, because the font would not be there.

### Size and spacing

The font is only the face. [Text size](/settings/while-you-type/#pref-fontSize) and [Line width](/settings/while-you-type/#pref-maxLineWidth) are separate settings in the same group. Your menu's **Settings** window has a **Typing font** row too, and it changes the same setting.
