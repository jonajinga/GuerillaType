---
title: "Pick a theme that does not hurt your eyes"
description: "How to use the theme settings, font choices, and visual aids without overdoing it."
date: 2026-04-14
tags: [features]
eyebrow: "Features"
---

The site comes with {{ themes.length }} themes and {{ typingFonts.length }} typing fonts. The defaults are good. The other choices are good for some people. Here is when to change them.

## Light or dark

The first decision is light theme or dark. The toggle is in the header.

Most typists prefer dark. It produces less eye strain in low-light rooms, which is where most typing happens. Light is better in direct sunlight or with overhead fluorescents.

If your eyes are tired halfway through your practice, try the other one for a week. The "right" theme is the one that lets you type for thirty minutes without rubbing your eyes.

## Themed presets

Beyond light and dark there are named presets in [Settings → Theme](/settings/): Solarized, Dracula, Nord, Gruvbox, One Dark, Tokyo Night, Catppuccin, Rose Pine, GitHub Dark, GitHub Light and many more, each in its light or dark form. The picker in the header previews them as you hover. They are color-palette swaps. They do not change anything functional.

Pick whichever matches the rest of your tools. If you use Solarized in your terminal, set Solarized here too. The continuity reduces the visual jolt when you switch contexts.

## Your own theme

Below the presets is a builder: eight color pickers, one for each of the main colors, and the whole site changes as you pick. You can save the theme you make, copy it as JSON to share, and paste someone else's in to import it.

The builder checks contrast as you go. If the text color against the background falls below 4.5:1, the contrast that body text needs (WCAG AA), it warns you that the text may be hard to read. You can still save it.

Use the builder if the preset palettes do not suit you. Skip it if they do.

## Typing font

The practice page uses JetBrains Mono by default. The other fonts in [Settings → Typing font](/settings/) include:

- **Fira Code:** the popular coding face. Its programming ligatures (`->` drawn as a single arrow, and so on) do not appear on the practice page: every character sits in its own box so the cursor can point at it, and a ligature would have to span two boxes to form. You get the letterforms, not the ligatures.
- **IBM Plex Mono:** humanist, warmer.
- **Iosevka:** very narrow and dense, so more words fit on a line.
- **Cascadia Code:** Microsoft's terminal font.
- **Roboto Mono:** neutral, familiar.
- **Source Code Pro:** Adobe's classic, conservative.
- **Ubuntu Mono:** softer geometry.
- **Space Mono:** quirky, geometric.
- **Inconsolata:** slim, elegant.
- **Cousine:** a Courier successor.
- **System mono:** whatever your computer provides as its default monospace. Downloads nothing at all.

All of these are served by Bunny Fonts except Iosevka, which Bunny doesn't carry and which this site hosts itself. You don't need to care which is which: it changes nothing about how they look or behave.

The choice does not affect speed. It affects how long you can sit and type without the screen feeling cramped. If you find yourself squinting, your font is too narrow or too small. If letters blur together, your font is too dense.

## Visual aids

In [Settings → Visual aids](/settings/) there are switches for:

- **Virtual keyboard:** shows the next key glowing on a small keyboard below the text. Useful for the first month of touch typing. Turn it off after that; otherwise you train your eyes to look at it instead of at the text.
- **Ticker:** a strip below the text that pulses green or red with each keystroke and shows your speed over the last five seconds. Useful if you want immediate feedback on accuracy. Distracting if you want flow.

And, nearby in Settings:

- **Whitespace mark:** show each space as a small bar or a dot. Off by default. Turn it on for a while if you suspect you are missing the spacebar.
- **Cursor style:** a line, a hairline, a thick bar, a block, an outline, a box, an underline or a dot. Block cursors are easier to track on a busy screen. Thin lines blend in.

Default settings are tuned for new typists. Once you are typing at 60 wpm or more, most of the visual aids are training wheels you can remove.
