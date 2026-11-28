## Settings

The [settings page](/settings/) is a short list of groups: {% if site.accounts.enabled %}Account, {% endif %}Profile and data, Typing test, While you type, After a run, Look, Reading, Sound, Keyboard, and Accessibility. Each group is a page of its own. Modifiers are in Typing test, Text and cursor is in While you type, and Privacy is in Profile and data.

A setting shows its name and its value; what it does is explained here, and the information button beside a group's title opens the first paragraph of that group's part of the Field Manual, with **More in the Field Manual** for the rest. {% if site.accounts.enabled %}Settings are kept in this browser, and in your account for each profile in it.{% else %}Settings are kept in this browser, in its localStorage, and nowhere else.{% endif %}

Settings opens over the page you are on, as Stats does: from Settings in You's menu, the Menu on a phone, or the search, it fills the screen and leaves the page underneath as it was, with a test paused, not ended. The theme, the background picture, the typing font and the sounds change on that page at once. Under a typing test the rest of a change shows when you close Settings: a test you have not begun starts again with the same words and the new settings, and a paused test keeps the rules it began with until the next one. A group's page opens in the same place. Close, Escape or Back closes Settings. The address /settings/ still opens it as a page of its own.

- **Groups.** Press a group to open its page, and **Settings** at the top of the page to go back to the list. Each row says what its group holds. On a computer, a group's page keeps every group in a list at its left, each with its value, the open one marked, and **Find a setting** above them.
- **One level down.** A long picker opens from its row: the themes, the background pictures, a theme of your own, and the results card's layout. The row shows the choice now made, and the name of the group at the top goes back. Nothing sits deeper than that.
- **Find a setting.** Type in **Find a setting**, above the list, or press `/` there (unless the one-key shortcuts are turned off), and the settings that match take the list's place, each with its group. A setting is found by its name, its choices, what it does, and a name it had before. Choose one, or press Enter for the first, and its group's page opens at it; Escape clears the search.
- **Changed settings.** A setting you have changed from its default has a dot before its name, and a **Reset** button that puts it back.
- **A link to any setting.** Each setting has its own address: /settings/keyboard/#set-layout opens the keyboard layout, for example, and marks it. An older address, such as /settings/#set-layout, still leads there.

<h3 id="typing-test-settings">Typing test</h3>

What you type and how strict a test is.

The levels, the assists, difficulty, the minimums, mistakes, and the restart keys are described under [Test behavior](#test-behavior), above. Restart, Letter training, Minimums, and the rest of Mistakes each open from a row, one level down, and so does Modifiers.

#### Word list

The pool the engine pulls from in **time**, **words**, **zen**, **adaptive** and **letters** modes (letters takes the language from it). The English lists run from 1k to 50k by how common their words are, the code lists draw from real syntax, and Punctuation and Numbers are focused drills. Each option is a different vocabulary:

- **English 1k:** the most common English words, counted from everyday sentences. The default. Best for warm-ups and pure speed.
- **English 5k and 10k:** more of the same everyday words, for variety and longer runs.
- **English 20k, 50k and advanced vocabulary:** rarer words still. The 20k and 50k are ranked across books, news, subtitles, Wikipedia, and the web. The advanced list is hand-picked hard words such as *perspicacious* and *zephyr*.
- **Uncommon words, Long words and the field lists:** words from *Webster's Revised Unabridged Dictionary* (1913). Uncommon words are its words that are not in English 50k, such as *caitiff* and *stithy*; Long words have 10 letters or more; and each field list, from Zoology words to Architecture words, holds the words the dictionary marks with that field. Only words that books still print are kept, so the dictionary's old spellings stay out.
- **English, every word:** the largest English list, mostly rare words: the words of the lists above and of the dictionary, up to 14 letters, with their plurals and other forms that books print. Its words are in alphabetical order, not by how common they are, and a test draws from all of them alike.
- **British spelling**, under the word list, shows an English list's words in British spelling in timed, word, zen, and adaptive tests: `colour`, `organise`, `centre`, `travelled`. A word whose spelling depends on its meaning, such as `practice` or `check`, stays as it is. A test in British spelling is a setup of its own, with its own personal bests. Lessons, drills, challenges and texts keep their own spelling. The spellings come from VarCon, by Kevin Atkinson and Benjamin Titze.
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

**Letter training**, a row of Typing test, opens these. **Training**, on the lessons page, and **Letter practice**, in Learn, start you on six letters and unlock the next when every unlocked letter is fast and accurate enough; the letter you are least sure of is in every word, and each profile keeps its progress for each language and layout. A letter's speed is the average time you take to press it. The target every unlocked letter must reach before the next one unlocks in [letters](#letters-mode) and Training: 35 wpm and 95% accuracy at first, the speed in your own unit. **Lesson length** is how long one lesson lasts, about 45 seconds at first: as many words as your unlocked letters take that long at your own speed. Under them, the progress for the word list's language on your keyboard layout, with **Unlock every letter** and **Reset letter progress**. A reset asks first, and keeps your runs, stats and XP.

Every word list leaves out swearing, slurs and words you would not want on a classroom screen, in every language, and so do the lessons, drills, games, letter practice, and facts. The books, short stories, speeches, songs, rhymes, tongue twisters, self-talk lines, quotes, poems, idioms, and parables are typed as their authors wrote them, and so are your own texts. The [word lists page](/wordlists/) shows every list and every word in it.

<h3 id="modifiers-settings">Modifiers</h3>

**Modifiers**, a row of Typing test, opens the picker of the test's modifiers, the same picker a test's own Modifiers opens. They are described under [Test modifiers](#test-modifiers), above.

<h3 id="while-you-type-settings">While you type</h3>

What the screen shows during a test, besides the text.

- **Speed unit:** wpm (words per minute) by default, or cpm (characters per minute), wps (words per second), cps (characters per second) or wph (words per hour). A word is five characters. Every speed the site shows you uses it: the readout above the text, the results card and its charts, your stats, history and its CSV, your personal bests, achievements, the goals of lessons and challenges, the games, {% if site.accounts.enabled %}the leaderboards and public profiles, {% endif %}and a run someone shares with you. What you share stays in wpm for whoever reads it: the text, the picture and the video. Runs are kept the same way whatever you choose, so a new unit changes nothing recorded. This guide gives speeds in wpm.
- **Live speed** (once Show live speed during test) shows your speed above the text while you type. It starts off, so only the time or the words left show. **Live accuracy** shows beside it, and, under Advanced, **Live burst**, your speed over the last two seconds.
- **Timer and progress:** the thin bar and the seconds or percent readout, the bar alone, the text alone, or no clock above the text.
- **Recent average:** your average speed, accuracy or both over your latest runs in the same mode, up to ten, beside the timer while you type.
- **Timer and live numbers color:** the theme's accent, the text color or its faint text color, for the numbers, their bars and the timer bar. **Timer and live numbers strength** shows them at 100%, 75%, 50% or 25%, so they catch the eye less; a high contrast mode always shows them in full. Until you choose a strength, they go to half strength while you type, and come back in full when you pause or the run ends. At 50% and 25% they are hard to read on some themes. In the Corner style the small numbers use the text color in place of the accent, which can be hard to read that small.
- **Readout style:** Text shows the numbers with their labels. Bar puts each number over a short bar: the time bar fills as the test goes, the speed bar toward your best speed in that mode, and the accuracy bar shows the percent. Corner shows small numbers at the right end of the line above the text. On a narrow screen with several on, the numbers take two or three lines, each one whole.
- **Pace cursor:** a second, fainter cursor that moves at your average, your best, your last run, your average today, your best among the runs that carry a result tag you choose (put tags on a run from its results card), or a speed you choose, each measured in the mode you are typing. Race it; it is never recorded. With no run to measure yet, it moves at 40 wpm.{% if site.accounts.enabled %} **The typical typist** moves at the middle speed of everyone who typed the same quote, poem, parable or idiom here from its start to its end, from the first such run; it keeps that speed for the whole test. On a text nobody has typed that way yet, on any other test, and on your own texts, there is no pace cursor.{% endif %}
- **Race your last try on Repeat:** when you press Repeat on the results card, a pace cursor moves at the speed of the try you just finished, for that run only. It starts off.
- **Pace cursor style:** Line, Thick, Block, Outline, Underline or Dot. It keeps a faint color of its own, so it is never taken for your cursor.{% if site.accounts.enabled %}
- **Ghosts on the daily text:** on the daily text, the same 50 words for everyone today, up to four thin, faint cursors race with you, with no account needed. Each is a run already sent to today's daily board, near your recent speed on word tests, and none has a name. Each moves as its typist did, and with reduced motion it steps a word at a time. With no such run, or when the board cannot be reached, there is none. It starts on.{% endif %}
- **Test bar** (once Hide UI and Hide the mode bar) is the bar above the text: *Shown*; *Without the modes*, which hides the mode, the length, and Options and leaves Restart and the sound button; or *Hidden*, which hides the whole bar. Esc still ends a test, and Tab, then Enter restarts it.
- **Auto-scroll:** on a long passage (a book, one of your texts, a poem) the page eases down a line at a time, so the cursor stays in the middle band of the screen. Off, the page stays put and you scroll by hand.
- **Update speed and accuracy every** word, line, or page, where Page waits for the end of a run. The time keeps counting either way. Tape is one line, so there Line waits for the end, as Page does.
- **Caps Lock warning:** a line above the text, in place of the numbers there, while Caps Lock is on. It starts on.
- **Live burst measures** the last two seconds, or the last word you finished, which is what Minimum burst judges.
- **Flash the timer** hides the timer during a run and shows it for a moment at each mark: every 15 seconds of a timed test, every 10 words of a word test, every quarter of any other text.
- **Out-of-focus warning**, off at first, says so above the text if the text loses the keyboard during a run. **Key tips**, on at first, is the line of keys under the text.
- **Frame rate**, under Advanced, draws the live numbers, the timer bar and the pace cursor at most 60, 30 or 15 times a second, for an old or busy computer. It is kept on this device.
- **Ticker of your last keys** (once Show ticker) adds a strip below the text that flashes green or red with each key and shows your speed over the last five seconds.

<details class="article-more"><summary>Breaks</summary>

**Break reminder** starts off. Choose every 10 or every 25 minutes of typing: when that much typing adds up, the results card of the run that reaches it says so, with **Take a break**. A reminder never stops a run; it waits for the run's end. Take a break shows a short stretch for the eyes, neck, shoulders, wrists, and hands, in words with simple drawings, and **Done** brings the card back. The count starts again after a break you take there, or after five minutes or more with no run, and a reminder you pass over comes back after the same time again. The count is kept in this browser. For the eyes, the 20-20-20 rule is a good habit: every 20 minutes, look at something 20 feet away for 20 seconds.

</details>

<h3 id="look-settings">Look</h3>

The colors of the whole site, and a picture behind it.

The sun or moon in the header opens a small theme panel: Light or Dark, which keeps the theme you last chose for each; Follow my system; the theme for each side, with your favorites and recent themes first; a search of every theme; and Random theme after each run. The speaker beside it opens the same kind of panel for sound: the key sound and its volume, the error sound, and the background sound with Play or Pause and its volume. On a phone, the menu has a Dark theme switch, and Sound and Theme open the two panels from the bottom of the screen. Esc or a click outside closes a panel. The first visit follows your system's light or dark setting; your choice is remembered.

Settings → Look → Theme shows all {{ themes.length }} color themes as a grid. Each card has a small preview of the theme: its background, typed text, the cursor in its accent color, text still to type, and its accent and second color as two small squares. Press a card to use that theme; the one in use has a heavier frame, and the line above the grid names it. From the keyboard, the arrow keys move between the cards and Enter or Space chooses one. Show Light, Dark or Favorites to narrow the grid, or type part of a name to find a theme. Reset, beside the theme's name once you have chosen another, puts the site's own Light or Dark back.

- **The star** on a card adds that theme to your favorites, and pressing it again takes it off. Favorites are saved with your profile.
- **Follow my system** switches to your light theme or your dark theme when your device switches between light and dark. It starts off.
- **Random theme after each run** changes to a theme picked at random each time a run is saved: any theme, a light one, a dark one, or one of your favorites. With Follow my system on, it picks only themes of the kind your system shows. It starts off.

**Background**: **Picture behind the page** puts a painting, a print, a textile or a decorated paper behind every page of the site: one of {{ backgrounds.length }}, all in the public domain, from {% for m in backgrounds.sources %}{% if loop.last %}and {% endif %}the {{ m.name }}{% if not loop.last %}, {% endif %}{% endfor %}. They are shown as small pictures, None first and then under {{ backgrounds.groups.length }} headings by kind. Then comes Space: {{ spaceBackgrounds.length }} pictures of nebulae, galaxies, planets and the Earth from the James Webb and Hubble space telescopes and from NASA, each credited under the grid when you choose it, as its source asks. After them come the covers on the site, any of which can be the picture behind the page too: {{ coverSheets.counts["book-covers"] | num }} book covers, {{ coverSheets.counts["story-covers"] | num }} covers of the collections the short stories come from, and {{ coverSheets.counts["fable-pictures"] | num }} pictures of the fables, each with its book's or fable's title beside it. Light pictures or Dark pictures narrows the grid, as does typing part of a title, an author's name or an artist's, or the name of a nebula or galaxy. Point at a picture or move to it to see its title and artist; press it, or Enter or Space, to choose it, and the arrow keys move between them. It starts off, and no picture is downloaded until you pick one, apart from the small pictures, which load as they come into view. **Random picture after each run** changes the picture each time a run is saved, to one picked at random from any picture, the light ones, the dark ones, one kind, the Space pictures, the covers, or the pictures and the covers together, even when None is chosen; the dimming and blur stay as you set them. **Dimming** sets how much of the page color covers the picture. At Strong, Medium and Light, faint text and the cursor turn a little brighter, or darker on a light theme, where they need to, so every word stays easy to read. None shows the picture at full strength and gives the words a thin edge of the page color; text can be harder to read over a busy part of the picture. **Blur** softens the picture. **Brightness**, **Saturation** and **Opacity** make it darker or brighter, grayer or richer, and let the page color show through it; the text keeps its contrast whatever you choose, as it does with the dimming. The picture is left off when you print, and when your system uses a high contrast mode.

**Your picture**, the first card in the grid, puts a picture of your own behind the page: a {{ backgrounds.ownTypes }} file from your device, of up to {{ backgrounds.ownMaxMb }} MB. Your browser makes it smaller, to at most {{ backgrounds.ownMaxSide | num }} pixels on its long side, and keeps it in its own storage for this profile. It is never uploaded and never synced, and backups and the settings file leave it out, so on another device the profile has no picture until you choose one there. The dimming, blur, brightness, saturation and opacity work on it as on any picture, and the colors of the text are fitted to its own lightest and darkest parts. **Choose another picture** replaces it, and **Delete your picture** deletes it from the browser; the file on your device stays. A random picture after each run never picks it.

**Fit** chooses how any picture fits the window: Cover fills it and cuts off what does not fit, Contain shows the whole picture with the page color around it, and Stretch fills it out of proportion. **A picture from an address** uses a picture from another site, if you paste its address and press **Use this picture**. It is off unless you do, and Settings says what it costs: your browser loads the picture from that site on every page, so that site sees your IP address and when you visit. The picture is asked for with no referrer, and this site never sees it.

**Your own theme** builds a theme from eight colors, and the whole site changes as you pick them. It warns you when the text and the background have less than the 4.5:1 contrast that body text needs. Save the theme, copy it as JSON to share, or paste someone else's to import it.

<h3 id="text-and-cursor-settings">Text and cursor</h3>

How the words you type and the cursor look, with a preview.

A **preview** shows a few words in your typing font and size, with your cursor, the way the text looks and a mistake marked the way you chose. Press **Play** to watch the cursor move.

- **Typing font:** the face the practice page uses, JetBrains Mono unless you pick one of the other {{ typingFonts.length - 1 }}, each free to use and share: monospace fonts, fonts made to be easy to read (Atkinson Hyperlegible, Lexend, OpenDyslexic, Andika and more), sans serif and serif fonts, and a few that look handwritten. They are listed under those headings, and the box above the list narrows it as you type a name or a kind, such as serif or Cyrillic. Only the one you pick is downloaded, and System mono downloads nothing. The rest of the site stays in Inter and EB Garamond. While it downloads, the text is drawn in a font on your device made as wide as the one you picked, so it does not move when the font arrives. A font that has no letters for your word list's language is replaced by one that has, for that list, and the practice page says so. **Your font file** is a font of your own: choose a WOFF2, WOFF, TTF or OTF file of up to 10 MB, and your browser keeps it for this profile. It is never uploaded or synced, and backups and the settings file leave it out. **Delete your font file** deletes it from the browser; the file on your device stays. **Local font** uses a font installed on your computer, by its name, and overrides the list while it is filled in. It stays on this device and is not synced, because the font would not be there.
- **Text size** (once Typing font size) is the size of the text you type, in rem, and **Line width** is the widest a line may run, in characters: narrower lines mean more wrapping and a shorter eye sweep. **Automatic** gives a size that scales with the window, and lines that fill the page.
- **Text layout**, for the text you type and the text you read in the reader, each starting as the page has it: **Justify** makes both edges of each line straight, as in a printed book; **Paragraph indent** starts the first line of each paragraph of a long text in from the edge; **Line height**, **Paragraph spacing** and **Letter spacing** are sliders, with **Automatic** to go back to the page's own. Poems, songs, rhymes, tongue twisters, quotes and a fable's moral keep their own shape. None of them changes what you type, and the cursor stays on its letter, in a word test, a book, the tape and the reader alike.
- **Whitespace mark** shows each space as a small bar or a dot.
- **How the text looks**, seven choices that each start off, and none of which moves the text (a system set to reduce motion gets no sliding, fading or glow): **Smooth line scrolling** slides the lines up at a new line instead of jumping; **Highlight** puts the word you are typing on a soft band, and, if you choose, the next one, two or three words with it; **Flip the colors** makes the text still to type bright and the typed text dim; **Colorful words** gives the bright text the theme's accent color, or the nearest color that is still easy to read; **Typed letters** fades each letter into its typed color or makes each right letter glow for a moment; **Show all lines in word tests** shows every line of a word test at once, as a quote does; **Finished words** does something to each word once you type the space after it: *Fade* dims it, *Hide* clears it and keeps its place, *Dots* turns each letter into a dot, *Burn* makes it glow like an ember and burn away, *Explode* bursts it into letters that fly apart, *Float away* lets it drift up and fade, *Shrink* shrinks it to nothing, *Balloon* lifts it on a thin string that sways as it drifts up out of the text, *Firecracker* pops it in a flash and a few sparks in the theme's colors, *Gravity* drops its letters off the line one by one, spinning as they fall, *Ice* frosts it over and breaks it into shards that fall, *Sand* crumbles it away from the bottom up, and *Ink stamp* presses each letter onto the page with a faint smudge of ink and leaves the word as typed. With the key sounds on, Firecracker gives a faint crack and Ink stamp a soft thump, at your volume. **Play on** sets whether the effect plays on each word as you finish it or on each letter as you type it; with Each letter, a wrong letter stays as typed. A word with a mistake keeps its error color, and where the others vanish it stays faintly in view; Backspace brings a word or a letter back. A system set to reduce motion gets Fade, without its easing, in place of the ones that move and clear the word, Ink stamp leaves the word as typed, and a high contrast mode keeps every word readable but those you chose to hide. The replay of a shared run shows the words as they were typed.
- **Cursor style:** bars (Line, Hairline, Thick, I-beam, Double bar), shapes around the character (Block, Half block, Outline, Box, Brackets, Soft glow), marks under it (Underline, Dot, Wedge, Spark), or None, where the colors of the text alone show where you are.
- **Cursor color:** the theme's accent, the text color, the error color, or a color of your own. Every theme keeps its own three easy to see. A color of your own is checked against the page: Settings says how easy it is to see, and where it would be hard to see, on the page or over a background picture, the practice page draws the cursor in the nearest color that is easy to see.
- **Cursor blink:** Normal, Slow, Fast, Fade or Off. The cursor holds still while you type and starts to blink again a second after your last key; a system set to reduce motion gets no blinking.
- **Smooth cursor motion:** the cursor glides between characters, at the speed set in Cursor glide speed. Off feels lower-latency, and a system set to reduce motion gets the instant cursor anyway.
- Under **Advanced**: **Cursor thickness**, from 1 to 6 pixels, for the bars, the I-beam, the outline, the box, the brackets, and the underline; **Cursor height**, the text's height, the full line or a capital letter's height, for the bars and the shapes around the character; **Color the next character**, which gives the character under the cursor the cursor's color, or the nearest color to it that is easy to read, with any style, None included; **Show a mistake in the cursor**, the error color while the word you are typing holds a mistake; **Cursor trail**, a faint copy of the cursor left behind at each move, which fades away (none with reduced motion); and **Cursor place on the tape**, where the cursor stays on the tape, from 10 to 90 percent of the width; the words start there and slide past it. **How the tape moves** slides the line with each letter, or once for each word, with the cursor walking along the word.
- The cursor keeps its shape in a high contrast mode, drawn in your system's highlight color, and a filled shape becomes an outline so the character in it stays readable.

<h3 id="reading-settings">Reading</h3>

The reader, where a text from the library is read rather than typed, and your highlights and notes.

- **Text size in the reader**, from Smallest to Largest, kept on this device.
- **Font for books and long texts**: the reader shows a book, a quote or a poem in EB Garamond, and you type it in your typing font, as you type a test. You may choose to type it in EB Garamond instead, as in the reader, or to read it in your typing font too.
- **Text width in the reader**, from Narrow to Wider, kept on this device. The line height, paragraph spacing, justify and indent are under Text and cursor, in Text layout.
- **Open the reader in Zen**, the same as Zen in the reader's More and `Z`, kept on this device.
- **Swipe to turn pages**, on at first: on a touch screen, a swipe left or right goes to the next or previous page, paragraph or text wherever you read.
- **Highlights and notes**: the four styles as they look in your theme, and **Highlights while typing**, hidden during a run unless you choose a thin underline.

<h3 id="sound-settings">Sound</h3>

A sound for each key you press, and a steady sound under your typing and reading. Sound starts off. A background sound never starts by itself: press **Play**.

- **Sound theme** and **Error sound** set what a correct key and a wrong key sound like. Sound starts off. {{ soundThemes.synthCount }} of the themes are made in your browser and download nothing. The other {{ soundThemes.recordedCount }} are recordings: real keyboards, a typewriter, switches, buttons, clicks, poker chips, and a light tap on wood, a plate or glass. Each downloads one small file from this site the first time you choose it, and Settings names who made the recording. Press **Play a sample**, or type in the box under the picker, to hear a theme before you keep it.
- **Background sound** plays a steady sound under your typing and reading: noise, rain, a fan or waves made in your browser, recordings of real places, or music, one piece or all of it shuffled. It has its own volume, 30% at first, apart from the key sounds'. It never starts by itself: press **Play** in Settings, or the sound button beside Restart, which plays and pauses it while a sound is chosen. With **Start with my first key** on, the first key of a test starts it instead; that switch starts off. The sounds made in your browser download nothing and work offline; a recording downloads from this site the first time you play it.
- **From page to page**, the sound goes on from where it was. Chrome and Edge let it go on by itself when you follow a link. Firefox and Safari wait for your first key, click or tap on each new page, as any browser may after an address you typed; then it goes on from the same spot. On a page with no sound button of its own, a small one sits in the bottom left corner while the sound plays, so you can pause it anywhere. Paused, it stays paused from page to page. In Zen reading the button sits in the top left corner.
- **Error sound with the key sounds off** plays the error sound even with the sound theme Off, so only mistakes make a sound. The error sounds are Thud, Buzz, Tick and Drop.
- **Buzz on a mistake** gives a short buzz when you press a wrong key, on a phone that can buzz, with or without sound. It starts off.
- **Time warning** plays a soft double tick, once in a run, 5, 10 or 15 seconds before a timed test ends. It needs a sound theme other than Off.
- **Background volume** is apart from the key sounds' volume. On an iPhone the phone's volume buttons set the music's volume, and the silent switch mutes every background sound but the music.

<h3 id="keyboard-settings">Keyboard</h3>

Your keyboard layout, the keyboard on the screen, and the keyboard on this device.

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
{% if held.handGuide %}- **Hand guide** draws two hands under the text and lights the finger that types the next key. The finger moves from where it rests toward the key, and the key is named above it; a capital or a Shift character lights the other hand's little finger too, which holds Shift. At first it shows only in the lessons that teach the keys; choose every test, or off, here. It shows with or without the on-screen keyboard and follows your layout, the one-handed Dvoraks and the numpad included. If your device asks for less motion, the finger is lit where it rests and does not move. On a phone it is drawn small, and it steps aside for the typing keyboard.{% endif %}

The keyboard shows on phones and tablets too, drawn to the width of the screen under the text. While the typing keyboard (under Mobile, above) is up, it takes this drawing's place. It is drawn from the same table that Emulate this layout types from, so every layout, the national, Cyrillic, Greek, Arabic and Hebrew ones among them, shows what its keys type.

<h3 id="after-a-run-settings">After a run</h3>

What happens when a run ends: what the results card shows, whether the next run starts at once, and your daily goal.

**Results card** opens the card's layout, with a preview of a sample run beside it. Choose a layout to start from; the **top row**, up to four numbers of which the first is drawn large; and the **parts**, each with a switch that shows or hides it and arrows, or a handle to drag, that move it. **XP change** is what the run did to your XP and level. Under **Chart**, the speed line is your net speed so far, second by second; the raw line is the raw pace, with every key counted; the mistakes are a cross on each second with a wrong key; **Chart smoothing** sets how much the raw line is evened out; and **Chart height** sets how tall the chart is. **Edit** on the card opens the same layout, and the picture a shared run makes keeps its own.

**Fireworks on a new best** sets off a few seconds of fireworks over the page whenever a test, an endurance length, a mode or a game sets a new personal best. They go off too when a ranked run takes first place on its board. They never come while you type or when your device asks for less motion, and they are on until you turn them off.

**Auto-advance** skips the results card and goes straight into the next run, with one switch for each kind of practice, all off at first: a time test starts again with new text of the same length and language, and a library book goes to its next page and on into the next chapter. **Result tags**, chosen here too, are described under Tags, pins and favorites, above.

**Daily goal** is off until you choose one: minutes of typing, words typed (five characters to a word, as in a speed) or runs finished, each day. With one set, a quiet line under the test, on the results card and on Stats says how far today has come, such as "Daily goal: 6 of 10 minutes today." Everything you type counts: tests, lessons, drills, challenges, books, stories, speeches, Wikipedia, your texts, and the rounds of the games. A run that fails a rule is not saved and does not count. The day starts at midnight by your device's clock. There is no streak to keep and nothing is said about a day you miss.

{% if held.teasing %}**Teasing remarks**, off at first, puts a short joke about the run under the numbers, by how it went; it teases the run, never you. {% endif %}**Results in the console**, off at first, hides the speed, accuracy and chart on the card and writes them to your browser's console instead; the run is saved as usual.

**Show decimals on the results card** shows speed, raw speed, accuracy and consistency with the one decimal each run is saved with, such as 71.5 wpm; the stats page rounds the same number to 72. **Speed charts start at zero**, on at first, starts the scale of the speed charts on the results card and on the stats page at 0 wpm; turned off, each chart starts a little under its slowest speed.

<h3 id="accessibility-settings">Accessibility</h3>

For screen readers and speech input, and links to the settings that make the text easier to read.

**Read the test aloud** sets what a screen reader says during a test.

**Spoken words**, set by **Read aloud while you type**, has your browser read the text aloud as you type, in a voice installed on your device, on the practice page: tests, lessons, drills, quotes, books and your texts. It can read each word as you reach it; each key and the finger that types it ("f, left index"), in lessons and drills only or in every test; or each sentence before you type it. A word list has no sentences, so it is read twelve words at a time. Choose the voice for the language of your word list, how fast it speaks and how loud, and press **Hear a sample**. Only voices that run on your device are offered, so nothing you type leaves it. When your browser has no voice for a text's language, the page says so and the voice stays silent. Pause, the end of a test, opening Settings or Stats over the page, and leaving the page all stop it. Your browser may wait for your first key or tap before it speaks.

If you use a screen reader, the words come through one of the two, never both. With Spoken words on, the screen reader is told only when a test starts and ends, and the words, the keys and, if you chose every mistake under Read the test aloud, the mistakes come from the browser's voice. To have the screen reader read everything, leave Spoken words off. **Speaking rate** runs from half the voice's usual rate to twice it, and **Speaking volume** is apart from the typing sounds. Pause, the end of a test and leaving the page stop the voice.

**Turn off the one-key shortcuts** stops `?` and `/` from acting when you are not typing. **Command line list** sets how the command line in Search lists settings: one list that filters as you type, or menus, the sections of Settings first, then their settings, then a setting's choices. Under **Easier to read** are links to the typing font (Atkinson Hyperlegible, Lexend and Intel One Mono are made to be easy to read), the text size, the line width (shorter lines, so the eyes travel less), the themes, the high-contrast ones among them, and smooth cursor motion (turned off, the cursor jumps from letter to letter).

<h3 id="privacy-settings">Privacy</h3>

**Count my visits**, on at first, covers what this site counts: visits, through Umami, with no cookie and nothing you type{% if site.accounts.enabled %}, and the anonymous count of each run for the [site totals](/totals/), with the books read to their end and the lesson stages passed for the line at the top of that page, and the facts your browser sends for them from your synced profiles when you sign in{% endif %}. Turned off, your device does not load Umami at all{% if site.accounts.enabled %} and sends no count of its runs, no book or stage, and none of those facts{% endif %}.
{% if site.accounts.enabled %}
**Count passages**, on at first, counts a passage of a book on this site once on this device when you highlight it or type it to the end, by the book and the passage's number alone, for the popular passages in a book's details, and sends nothing while Count my visits is off.
{% endif %}
The section also says what is kept on your device and what is not. This site sets no tracking cookie, so it asks for no consent, and it has no ads.

<h3 id="profile-and-data-settings">Profile and data</h3>

Your profiles on this device, presets, backups, and starting over.

- **Profiles:** switch between profiles (several per device), and make, rename or delete one.
- **Presets** are pins now: one line leads to You, then Pinned, where each opens its test and puts back the settings it saved; see Tags, pins and favorites, above.
- **Export JSON** downloads every profile as a single file, and **Import JSON** loads one back (merging by id).
- **Export settings** and **Import settings:** the settings alone, as a small file, without runs or stats. Load one on another device or another profile, or keep it to come back to. Saved themes are not in it; Your own theme copies those.
- **Reset settings:** puts every setting back to its default, the theme included. The keyboard layout, Emulate this layout and This device has a physical keyboard stay as they are, and so do your runs, personal bests, presets, result tags, and saved themes.
- **Forget weak keys:** clears what the site has learned about the keys and letter pairs that give you trouble. Your runs and personal bests stay.
- **Delete everything:** deletes everything this site keeps in this browser.
