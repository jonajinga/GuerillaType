## Settings

The [settings page](/settings/) puts everything you can change into categories, in the order you meet them: Typing test, Modifiers, While you type, Look, Reading, Text and cursor, Sound, Keyboard, After a run, Accessibility, and Profile and data{% if site.accounts.enabled %}, then Account{% endif %}. {% if site.accounts.enabled %}Settings are kept in this browser, and in your account for each profile you add to it.{% else %}Settings are kept in this browser, in its localStorage, and nowhere else.{% endif %}

Settings opens over the page you are on, as Stats does: from the Settings button at the top right of the header, the menu on a phone, More's Quick settings or the search, it fills the screen and leaves the page underneath as it was, with a test paused, not ended. The theme, the background picture, the typing font and the sounds change on that page at once. Under a typing test the rest of a change shows when you close Settings: a test you have not begun starts again with the same words and the new settings, and a paused test keeps the rules it began with until the next one. Close, Escape or Back closes Settings. The address /settings/ still opens it as a page of its own.

- **Search.** Type in **Search settings**, or press `/` on the page (unless the one-key shortcuts are turned off), and only the settings whose name, explanation or choices match stay on the page, with the words marked. Enter takes you to the first one; Escape clears the search.
- **Categories.** On a wide screen they are listed on the left, each with its groups under it, and the one you are reading is marked. On a phone or tablet, **Sections** beside the search names the one you are in and opens the list, with **Show only changed** under it.
- **Start here**, at the top, shows your theme, keyboard layout, word list, typing font, live speed, and key sound, and takes you to each.
- **Changed settings.** A setting you have changed from its default has a bar down its left edge and a **Reset** button that puts it back. **Show only changed** lists only those, with how many there are.
- **More settings.** In each group, the settings few people change are folded under **More settings**. A search opens the fold when something in it matches.
- **A link to any setting.** Each setting has its own address: /settings/#set-layout opens the keyboard layout, for example, and the page scrolls to it and marks it.

### Typing test

What you type and how strict a test is. Stop on error, difficulty, the minimums, confidence mode, the assists, and quick restart are described under Test behavior, above.

#### Word list

The pool the engine pulls from in **time**, **words**, **zen**, **adaptive** and **letters** modes (letters takes the language from it). Each option is a different vocabulary:

- **English 1k:** the most common English words, counted from everyday sentences. The default. Best for warm-ups and pure speed.
- **English 5k and 10k:** more of the same everyday words, for variety and longer runs.
- **English 20k, 50k and advanced vocabulary:** rarer words still. The 20k and 50k are ranked across books, news, subtitles, Wikipedia, and the web. The advanced list is hand-picked hard words such as *perspicacious* and *zephyr*.
- **British spelling**, under the word list, shows an English list's words in British spelling in timed, word, zen, and adaptive tests: `colour`, `organise`, `centre`, `travelled`. A word whose spelling depends on its meaning, such as `practice` or `check`, stays as it is. A test in British spelling is a setup of its own, with its own personal bests. The spellings come from VarCon, by Kevin Atkinson and Benjamin Titze.
{#- The count, the names and the number with a 5k come from src/_data/languagesShown.js: lists held back are not counted. -#}
{%- set fiveK = [] -%}{%- for l in languagesShown -%}{%- if l.lists.length > 1 -%}{%- set fiveK = (fiveK.push(l.code), fiveK) -%}{%- endif -%}{%- endfor %}
- **Other languages:** {{ languagesShown.length }} of them: {% for l in languagesShown %}{{ l.name }}{% if loop.revindex == 2 %} and {% elif not loop.last %}, {% endif %}{% endfor %}. Each list holds that language's 1,000 most common words, and {{ fiveK.length }} also come as 5,000. Most were counted from sentences written by the contributors of Tatoeba (CC BY 2.0 FR). Where Tatoeba has too few sentences, a list is ranked by wordfreq or FrequencyWords (CC BY-SA 4.0), as its page says, and a few lists are held back until a good enough source is found. Arabic, Hebrew, Persian and Urdu are written right to left, and the test runs that way for them: the words start at the right, and the cursor moves left.
- **Code: JavaScript:** real JS tokens. `function`, `const`, `=>`, `return`, `=== null`. Includes braces, semicolons, indentation.
- **Code: Python:** `def`, `if __name__`, `lambda`, `import`. Pythonic syntax with colons, decorators, indentation.
- **Code: HTML:** tags, attributes, common patterns. `<div class="...">`, `<a href="...">`.
- **Code: seventeen more:** TypeScript, CSS, SQL, Bash, Rust, Go, C, Java, C#, Kotlin, Swift, PHP, Ruby, Lua, Dart, YAML, and JSON.
- **Punctuation:** focused drill on `. , ; : ? ! ' " ( ) [ ] { } -`. Use this if your error rate spikes on quotes and parentheses.
- **Numbers:** focused drill on the digit row. Phone numbers, mixed integers, decimals.
- **Collections:** pangrams, commonly misspelled words, Latin phrases, countries, capitals, and a Scrabble trainer.
- **My missed words:** the words you mistype most, drawn from your recent runs. The more often you miss a word, the more often it comes up.

Quote, your-text, lesson, drill, and challenge modes ignore this setting: they use their own source.

#### Training

The target every unlocked letter must reach before the next one unlocks in [letters](#letters) and Training: 35 wpm and 95% accuracy at first, the speed in your own unit. **Lesson length** is how long one lesson lasts, about 45 seconds at first. Under them, the progress for the word list's language on your keyboard layout, with **Unlock every letter** and **Reset letter progress**. A reset asks first, and keeps your runs, stats and XP.

Every word list leaves out swearing, slurs and words you would not want on a classroom screen, in every language, and so do the lessons, drills, games, letter practice, and facts. The books, short stories, speeches, songs, rhymes, tongue twisters, self-talk lines, quotes, poems, idioms, and parables are typed as their authors wrote them, and so are your own texts. The [word lists page](/wordlists/) shows every list and every word in it.

**Allow forward typing past errors** (under More settings, beside Stop on error): when off, you must correct mistakes before advancing.

### Modifiers

{% if held.modifiers %}The switches that change a test's words, its view, its keys, or how the words reach you, the same as in the mode bar's wand. They are described under [Test modifiers](#test-modifiers), above.{% else %}The switches that change a test's words, its view or its keyboard layout, the same as in the mode bar's wand. They are described under [Test modifiers](#test-modifiers), above.{% endif %}

### While you type

- **Speed unit:** wpm (words per minute) by default, or cpm (characters per minute), wps (words per second), cps (characters per second) or wph (words per hour). A word is five characters. Every speed the site shows you uses it: the readout above the text, the results card and its charts, your stats, history and its CSV, your personal bests, achievements, the goals of lessons and challenges, the games, {% if site.accounts.enabled %}the leaderboards and public profiles, {% endif %}and a run someone shares with you. What you share stays in wpm for whoever reads it: the text, the picture and the video. Runs are kept the same way whatever you choose, so a new unit changes nothing recorded. This guide gives speeds in wpm.
- **Show live speed during test:** shows your speed above the text while you type. It starts off, so only the time or the words left show. Live accuracy and burst can show beside it.
- **Recent average:** your average speed, accuracy or both over your latest runs in the same mode, up to ten, beside the timer while you type.
- **Timer and live numbers color:** the theme's accent, the text color or its faint text color, for the numbers, their bars and the timer bar. **Timer and live numbers strength** shows them at 100%, 75%, 50% or 25%, so they catch the eye less; a high contrast mode always shows them in full. Quick settings offers both under Live readouts.
- **Readout style:** Text shows the numbers with their labels. Bar puts each number over a short bar: the time bar fills as the test goes, the speed bar toward your best speed in that mode, and the accuracy bar shows the percent. Corner shows small numbers at the right end of the line above the text. On a narrow screen with several on, the numbers take two or three lines, each one whole.
- **Pace cursor:** a second, fainter cursor that moves at your average, your best, your last run, your average today, your best among the runs that carry a result tag you choose, or a speed you choose, each measured in the mode you are typing. Race it; it is never recorded. With no run to measure yet, it moves at 40 wpm.
- **Race your last try on Repeat:** when you press Repeat on the results card, a pace cursor moves at the speed of the try you just finished, for that run only. It starts off.
- **Pace cursor style:** Line, Thick, Block, Outline, Underline or Dot. It keeps a faint color of its own, so it is never taken for your cursor.
- **Hide UI** hides the whole bar above the text: the mode, Restart, and More.
- **Caps Lock warning:** a line above the text, in place of the numbers there, while Caps Lock is on. It starts on.
- **Live burst measures** the last two seconds, or the last word you finished.
- **Flash the timer** hides the timer during a run and shows it for a moment at each mark: every 15 seconds of a timed test, every 10 words of a word test, every quarter of any other text.
- **Out-of-focus warning**, off at first, says so above the text if the text loses the keyboard during a run. **Key tips**, on at first, is the line of keys under the text.
- **Frame rate**, under More settings, draws the live numbers, the timer bar and the pace cursor at most 60, 30 or 15 times a second, for an old or busy computer. It is kept on this device.
- **Show ticker** adds a strip below the text that flashes green or red with each key and shows your speed over the last five seconds.

### Look

The sun or moon in the header opens a small theme panel: Light or Dark, which keeps the theme you last chose for each; Follow my system; the theme for each side, with your favorites and recent themes first; a search of every theme; and Random theme after each run. The speaker beside it opens the same kind of panel for sound: the key sound and its volume, the error sound, and the background sound with Play or Pause and its volume. On a phone, the menu has a Dark theme switch, and Sound and Theme open the two panels from the bottom of the screen. Esc or a click outside closes a panel. The first visit follows your system's light or dark setting; your choice is remembered.

Settings → Look → Theme shows all {{ themes.length }} color themes as a grid. Each card has a small preview of the theme: its background, typed text, the cursor in its accent color, text still to type, and its accent and second color as two small squares. Press a card to use that theme; the one in use has a heavier frame, and the line above the grid names it. From the keyboard, the arrow keys move between the cards and Enter or Space chooses one. Show Light, Dark or Favorites to narrow the grid, or type part of a name to find a theme. Reset, beside the theme's name once you have chosen another, puts the site's own Light or Dark back.

- **The star** on a card adds that theme to your favorites, and pressing it again takes it off. Favorites are saved with your profile.
- **Follow my system** switches to your light theme or your dark theme when your device switches between light and dark. It starts off.
- **Random theme after each run** changes to a theme picked at random each time a run is saved: any theme, a light one, a dark one, or one of your favorites. With Follow my system on, it picks only themes of the kind your system shows. It starts off.

**Background**: **Picture behind the page** puts a painting, a print, a textile or a decorated paper behind every page of the site: one of {{ backgrounds.length }}, all in the public domain, from {% for m in backgrounds.sources %}{% if loop.last %}and {% endif %}the {{ m.name }}{% if not loop.last %}, {% endif %}{% endfor %}. They are shown as small pictures, None first and then under {{ backgrounds.groups.length }} headings by kind. Then comes Space: {{ spaceBackgrounds.length }} pictures of nebulae, galaxies, planets and the Earth from the James Webb and Hubble space telescopes and from NASA, each credited under the grid when you choose it, as its source asks. After them come the covers on the site, any of which can be the picture behind the page too: {{ coverSheets.counts["book-covers"] | num }} book covers, {{ coverSheets.counts["story-covers"] | num }} covers of the collections the short stories come from, and {{ coverSheets.counts["fable-pictures"] | num }} pictures of the fables, each with its book's or fable's title beside it. Light pictures or Dark pictures narrows the grid, as does typing part of a title, an author's name or an artist's, or the name of a nebula or galaxy. Point at a picture or move to it to see its title and artist; press it, or Enter or Space, to choose it, and the arrow keys move between them. It starts off, and no picture is downloaded until you pick one, apart from the small pictures, which load as they come into view. **Random picture after each run** changes the picture each time a run is saved, to one picked at random from any picture, the light ones, the dark ones, one kind, the Space pictures, the covers, or the pictures and the covers together, even when None is chosen; the dimming and blur stay as you set them. Quick settings offers it too. **Dimming** sets how much of the page color covers the picture. At Strong, Medium and Light, faint text and the cursor turn a little brighter, or darker on a light theme, where they need to, so every word stays easy to read. None shows the picture at full strength and gives the words a thin edge of the page color; text can be harder to read over a busy part of the picture. **Blur** softens the picture. **Brightness**, **Saturation** and **Opacity** make it darker or brighter, grayer or richer, and let the page color show through it; the text keeps its contrast whatever you choose, as it does with the dimming. The picture is left off when you print, and when your system uses a high contrast mode.

**Your picture**, the first card in the grid, puts a picture of your own behind the page: a {{ backgrounds.ownTypes }} file from your device, of up to {{ backgrounds.ownMaxMb }} MB. Your browser makes it smaller, to at most {{ backgrounds.ownMaxSide | num }} pixels on its long side, and keeps it in its own storage for this profile. It is never uploaded and never synced, and backups and the settings file leave it out, so on another device the profile has no picture until you choose one there. The dimming, blur, brightness, saturation and opacity work on it as on any picture, and the colors of the text are fitted to its own lightest and darkest parts. **Choose another picture** replaces it, and **Delete your picture** deletes it from the browser; the file on your device stays. A random picture after each run never picks it.

**Fit** chooses how any picture fits the window: Cover fills it and cuts off what does not fit, Contain shows the whole picture with the page color around it, and Stretch fills it out of proportion. **A picture from an address** uses a picture from another site, if you paste its address and press **Use this picture**. It is off unless you do, and Settings says what it costs: your browser loads the picture from that site on every page, so that site sees your IP address and when you visit. The picture is asked for with no referrer, and this site never sees it.

**Your own theme** builds a theme from eight colors, and the whole site changes as you pick them. It warns you when the text and the background have less than the 4.5:1 contrast that body text needs. Save the theme, copy it as JSON to share, or paste someone else's to import it.

### Text and cursor

A **preview** shows a few words in your typing font and size, with your cursor, the way the text looks and a mistake marked the way you chose. Press **Play** to watch the cursor move.

- **Typing font:** the face the practice page uses, JetBrains Mono unless you pick one of the other {{ typingFonts.length - 1 }}, each free to use and share: monospace fonts, fonts made to be easy to read (Atkinson Hyperlegible, Lexend, OpenDyslexic, Andika and more), sans serif and serif fonts, and a few that look handwritten. They are listed under those headings, and the box above the list narrows it as you type a name or a kind, such as serif or Cyrillic. Only the one you pick is downloaded, and System mono downloads nothing. While it downloads, the text is drawn in a font on your device made as wide as the one you picked, so it does not move when the font arrives. A font that has no letters for your word list's language is replaced by one that has, for that list, and the practice page says so. **Your font file** is a font of your own: choose a WOFF2, WOFF, TTF or OTF file of up to 10 MB, and your browser keeps it for this profile. It is never uploaded or synced, and backups and the settings file leave it out. **Delete your font file** deletes it from the browser; the file on your device stays. Under More settings, **Local font** uses a font installed on your computer, by its name.
- **Text layout**, for the text you type and the text you read in the reader, each starting as the page has it: **Justify** makes both edges of each line straight, as in a printed book; **Paragraph indent** starts the first line of each paragraph of a long text in from the edge; **Line height**, **Paragraph spacing** and **Letter spacing** are sliders, with **Automatic** to go back to the page's own. Poems, songs, rhymes, tongue twisters, quotes and a fable's moral keep their own shape. None of them changes what you type, and the cursor stays on its letter, in a word test, a book, the tape and the reader alike.
- **Whitespace mark** shows each space as a small bar or a dot.
- **How the text looks**, seven choices that each start off, and none of which moves the text (a system set to reduce motion gets no sliding, fading or glow): **Smooth line scrolling** slides the lines up at a new line instead of jumping; **Highlight** puts the word you are typing on a soft band, and, if you choose, the next one, two or three words with it; **Flip the colors** makes the text still to type bright and the typed text dim; **Colorful words** gives the bright text the theme's accent color, or the nearest color that is still easy to read; **Typed letters** fades each letter into its typed color or makes each right letter glow for a moment; **Show all lines in word tests** shows every line of a word test at once, as a quote does; **Finished words** does something to each word once you type the space after it: *Fade* dims it, *Hide* clears it and keeps its place, *Dots* turns each letter into a dot, *Burn* makes it glow like an ember and burn away, *Explode* bursts it into letters that fly apart, *Float away* lets it drift up and fade, and *Shrink* shrinks it to nothing. A word with a mistake keeps its error color, and where the others vanish it stays faintly in view; Backspace brings a word back. A system set to reduce motion gets Fade, without its easing, in place of the four that move, and a high contrast mode keeps every word readable but those you chose to hide. Quick settings, in the test's More menu, has it too. The replay of a shared run shows the words as they were typed.
- **Cursor style:** bars (Line, Hairline, Thick, I-beam, Double bar), shapes around the character (Block, Half block, Outline, Box, Brackets, Soft glow), marks under it (Underline, Dot, Wedge, Spark), or None, where the colors of the text alone show where you are.
- **Cursor color:** the theme's accent, the text color, the error color, or a color of your own. Every theme keeps its own three easy to see. A color of your own is checked against the page: Settings says how easy it is to see, and where it would be hard to see, on the page or over a background picture, the practice page draws the cursor in the nearest color that is easy to see.
- **Cursor blink:** Normal, Slow, Fast, Fade or Off. The cursor holds still while you type and starts to blink again a second after your last key; a system set to reduce motion gets no blinking.
- **Smooth cursor motion:** the cursor glides between characters, at the speed set in Cursor glide speed. Off feels lower-latency, and a system set to reduce motion gets the instant cursor anyway.
- Under **More settings**: **Cursor thickness**, from 1 to 6 pixels, for the bars, the I-beam, the outline, the box, the brackets, and the underline; **Cursor height**, the text's height, the full line or a capital letter's height, for the bars and the shapes around the character; **Color the next character**, which gives the character under the cursor the cursor's color, or the nearest color to it that is easy to read, with any style, None included; **Show a mistake in the cursor**, the error color while the word you are typing holds a mistake; **Cursor trail**, a faint copy of the cursor left behind at each move, which fades away (none with reduced motion); and **Cursor place on the tape**, where the cursor stays on the tape, from 10 to 90 percent of the width; the words start there and slide past it. **How the tape moves** slides the line with each letter, or once for each word, with the cursor walking along the word.
- The cursor keeps its shape in a high contrast mode, drawn in your system's highlight color, and a filled shape becomes an outline so the character in it stays readable.

### Reading

- **Text size in the reader**, from Smallest to Largest, kept on this device.
- **Font for books and long texts**: the site's own (EB Garamond in the reader, Inter for a book, a quote or a poem on the practice page), or your typing font in both.
- **Text width in the reader**, from Narrow to Wider, kept on this device. The line height, paragraph spacing, justify and indent are under Text and cursor, in Text layout.
- **Open the reader in Zen**, the same as the reader's Zen button and `Z`, kept on this device.
- **Swipe to turn pages**, on at first: on a touch screen, a swipe left or right goes to the next or previous page, paragraph or text wherever you read.
- **Highlights and notes**: the four styles as they look in your theme, and **Highlights while typing**, hidden during a run unless you choose a thin underline.

### Sound

- **Sound theme** and **Error sound** set what a correct key and a wrong key sound like. Sound starts off. {{ soundThemes.synthCount }} of the themes are made in your browser and download nothing. The other {{ soundThemes.recordedCount }} are recordings: real keyboards, a typewriter, switches, buttons, clicks, poker chips, and a light tap on wood, a plate or glass. Each downloads one small file from this site the first time you choose it, and Settings names who made the recording. Press **Play a sample**, or type in the box under the picker, to hear a theme before you keep it.
- **Background sound** plays a steady sound under your typing and reading: noise, rain, a fan or waves made in your browser, recordings of real places, or music, one piece or all of it shuffled. It has its own volume, 30% at first, apart from the key sounds'. It never starts by itself: press **Play** in Settings, choose it in More's Sound list, or press the sound button beside More, which shows while a sound is chosen. With **Start with my first key** on, the first key of a test starts it instead; that switch starts off. The sounds made in your browser download nothing and work offline; a recording downloads from this site the first time you play it.
- **From page to page**, the sound goes on from where it was. Chrome and Edge let it go on by itself when you follow a link. Firefox and Safari wait for your first key, click or tap on each new page, as any browser may after an address you typed; then it goes on from the same spot. On a page with no sound button of its own, a small one sits in the bottom left corner while the sound plays, so you can pause it anywhere. Paused, it stays paused from page to page. In Zen reading the button sits in the top left corner.
- **Error sound with the key sounds off** plays the error sound even with the sound theme Off, so only mistakes make a sound. The error sounds are Thud, Buzz, Tick and Drop.
- **Buzz on a mistake** gives a short buzz when you press a wrong key, on a phone that can buzz, with or without sound. It starts off.

### Keyboard

#### Keyboard layout

{{ layouts.length - 1 }} layouts and a numpad, grouped as {% for f in layoutFamilies %}{% if f != "Pad" %}{% if loop.revindex == 2 %}and {% endif %}{{ f if f in ["QWERTY", "Cyrillic", "Greek", "Hebrew", "Dvorak", "Colemak"] or f == "Arabic script" else f | lower }}{% if loop.revindex > 2 %}, {% endif %}{% endif %}{% endfor %} layouts. BÉPO, Neo and Bone are among the alternatives. The layout decides how the heatmap, the on-screen keyboard, and the finger report are drawn, and which finger each key belongs to.

**Emulate this layout** (off by default) goes further: each physical key types the chosen layout's character, whatever your operating system is set to, so you can learn Dvorak or Colemak on a QWERTY machine without installing anything. It covers the plain and Shift layers and composes the layout's dead keys. AltGr characters, phone keyboards, input methods, and the games keep using your system layout.

With emulation off, typing uses whatever your system produces, so set this to the layout your system uses and the heatmap will match your fingers.

#### On-screen keyboard

- **On-screen keyboard** draws a keyboard below the text and marks the next key. It starts off and is turned on here, not in the test bar; turn it on for the first weeks, then off again so your eyes stay on the text.
- **What the keyboard lights:** the next key to press and the finger for it, as at first; each key for a moment as you press it; or nothing, for a plain keyboard.
- **Keyboard size** draws the keyboard from half its full width to all of it. It is kept on this device, like the typing font size.
- **Keyboard shape** draws the keys in staggered rows, as on most keyboards, split in two halves, in straight columns (an ortholinear board), split in straight columns, as an Alice board (split, each half turned inward), or as a steno board: the keys a stenography program such as Plover uses, in staggered rows or straight columns. It changes the drawing only, not what a key types.
- **Layout the keyboard draws** is the keyboard layout unless you choose another. Choose Dvorak while you type on QWERTY, for example, to see where each key you press sits on Dvorak. The keyboard lights each key where the drawn layout has it.
- **Key labels:** lowercase, capitals, blank keys for practice without reading them, or labels that follow the Shift key, showing each key's Shift character while you hold Shift.
- **Keys to draw:** letters only, the smallest and easiest to read on a phone; letters and the number row, as at first; or the full keyboard, with Tab, Caps Lock, Shift, Enter, and Backspace. On the full keyboard a capital lights the Shift key of the other hand too.
- **Color-code keyboard by finger** tints each key with the color of the finger that types it.
{% if held.handGuide %}- **Hand guide** draws two hands under the text and lights the finger that types the next key. The finger moves from where it rests toward the key, and the key is named above it; a capital or a Shift character lights the other hand's little finger too, which holds Shift. At first it shows only in the lessons that teach the keys; choose every test, or off, here or under On-screen keyboard in Quick settings. It shows with or without the on-screen keyboard and follows your layout, the one-handed Dvoraks and the numpad included. If your device asks for less motion, the finger is lit where it rests and does not move. On a phone it is drawn small, and it steps aside for the typing keyboard.{% endif %}

The keyboard shows on phones and tablets too, drawn to the width of the screen under the text. While the typing keyboard (under Mobile, above) is up, it takes this drawing's place. It is drawn from the same table that Emulate this layout types from, so every layout, the national, Cyrillic, Greek, Arabic and Hebrew ones among them, shows what its keys type.

### After a run

**Auto-advance** skips the results card and goes straight into the next run, with one switch for each kind of practice. **Result tags**, chosen here too, are described under Tags, presets and favorites, above.

**Daily goal** is off until you choose one: minutes of typing, words typed (five characters to a word, as in a speed) or runs finished, each day. With one set, a quiet line under the test, on the results card and on Stats says how far today has come, such as "Daily goal: 6 of 10 minutes today." Everything you type counts: tests, lessons, drills, challenges, books, stories, speeches, Wikipedia, your texts, and the rounds of the games. A run that fails a rule is not saved and does not count. The day starts at midnight by your device's clock. There is no streak to keep and nothing is said about a day you miss.

{% if held.teasing %}**Teasing remarks**, off at first, puts a short joke about the run under the numbers, by how it went; it teases the run, never you. {% endif %}**Results in the console**, off at first, hides the speed, accuracy and chart on the card and writes them to your browser's console instead; the run is saved as usual.

**Show decimals on the results card** shows speed, raw speed, accuracy and consistency with the one decimal each run is saved with, such as 71.5 wpm; the stats page rounds the same number to 72. **Speed charts start at zero**, on at first, starts the scale of the speed charts on the results card and on the stats page at 0 wpm; turned off, each chart starts a little under its slowest speed.

### Accessibility

**Read the test aloud** sets what a screen reader says during a test.

**Spoken words** has your browser read the text aloud as you type, in a voice installed on your device, on the practice page: tests, lessons, drills, quotes, books and your texts. It can read each word as you reach it; each key and the finger that types it ("f, left index"), in lessons and drills only or in every test; or each sentence before you type it. A word list has no sentences, so it is read twelve words at a time. Choose the voice for the language of your word list, how fast it speaks and how loud, and press **Hear a sample**. Only voices that run on your device are offered, so nothing you type leaves it. When your browser has no voice for a text's language, the page says so and the voice stays silent. Pause, the end of a test, opening Settings or Stats over the page, and leaving the page all stop it. Your browser may wait for your first key or tap before it speaks.

If you use a screen reader, the words come through one of the two, never both. With Spoken words on, the screen reader is told only when a test starts and ends, and the words, the keys and, if you chose every mistake under Read the test aloud, the mistakes come from the browser's voice. To have the screen reader read everything, leave Spoken words off.

**Turn off the one-key shortcuts** stops `?` and `/` from acting when you are not typing. **Command line list** sets how the command line in Search lists settings: one list that filters as you type, or menus, the sections of Settings first, then their settings, then a setting's choices. Under **Easier to read** are links to the typing font, size, and line width, the high-contrast themes and smooth cursor motion.

### Privacy

**Count my visits**, on at first, covers what this site counts: visits, through Umami, with no cookie and nothing you type{% if site.accounts.enabled %}, and the anonymous count of each run for the [site totals](/totals/){% endif %}. Turned off, your device does not load Umami at all{% if site.accounts.enabled %} and sends no count of its runs{% endif %}. The section also says what is kept on your device and what is not. This site sets no tracking cookie, so it asks for no consent, and it has no ads.

### Profile and data

- **Profiles:** switch between profiles (several per device), and make, rename or delete one.
- **Presets** save your test settings into a slot; see Tags, presets and favorites, above.
- **Export JSON** downloads every profile as a single file, and **Import JSON** loads one back (merging by id).
- **Export settings** and **Import settings:** the settings alone, as a small file, without runs or stats. Load one on another device or another profile, or keep it to come back to. Saved themes are not in it; Your own theme copies those.
- **Reset settings:** puts every setting back to its default, the theme included. The keyboard layout, Emulate this layout and This device has a physical keyboard stay as they are, and so do your runs, personal bests, presets, result tags, and saved themes.
- **Forget weak keys:** clears what the site has learned about the keys and letter pairs that give you trouble. Your runs and personal bests stay.
- **Delete everything:** deletes everything this site keeps in this browser.
