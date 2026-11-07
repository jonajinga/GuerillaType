# EnterTrained parity

The owner's request of 7 November 2026: "look at EnterTrained's options of using tab to reset inside of a paragraph and of being able to skip a paragraph or sentence if the user wants to, we should have these features as well. For quotes make sure we have a previous quote/next quote option. See if we need to add anything else to get to parity with EnterTrained too."

Checked 7 November 2026. EnterTrained lives at entertrained.app (entertrained.com redirects elsewhere). It is a single-page app: its pages send only a title, and everything else is drawn by one script. So the sources are:

- [S1] https://entertrained.app/ and https://entertrained.app/settings (title only: "Entertrained - practice typing by retyping books"; the settings page reports version 1.31.0 in search results).
- [S2] The app's own script, https://entertrained.app/assets/index-8b29fa0d.js, read for its visible text: the settings' names and descriptions, the shortcuts list, the defaults and the page routes. Read to learn what the features are; nothing was copied, and every line here was written fresh.
- [S3] The AlternativeTo listing, https://alternativeto.net/software/entertrained (a library of over 100 books, public domain and Creative Commons).

Two page requests and one script request, with a plain User-Agent and no personal details.

**Key:** yes · partial · no. "Built" marks what this branch added.

## What the owner asked for

| EnterTrained | Source | GuerillaType |
|---|---|---|
| **Paragraph Reset**: "Sets the key for a quick restart of the current paragraph." Tab by default, or Esc, or off. In the shortcuts list as "restart paragraph". | S2 | **Built.** Settings → Restart paragraph (Tab, or Off). In a book, a poem, a parable, an idiom or one of your texts, Tab takes the cursor back to the start of the paragraph and keeps what came before; Tab then Enter still restarts the whole text, and Tab, Tab still leaves. Also in More. |
| **Mark as Read**: "Marks the paragraph as read when you hit Shift+Enter at the beginning of the paragraph." In reading mode, Enter or a click. The paragraph counts as read, not typed. | S2 | **Built, as skips.** Shift+Enter skips the rest of the sentence and Ctrl+Enter (Cmd+Enter on a Mac) the rest of the paragraph, from anywhere in it; both are in More. A skipped part counts toward nothing, shows struck through, and its paragraph is not marked typed. EnterTrained has no sentence skip; the owner asked for one. GuerillaType does not mark a skipped paragraph *read* (see the open questions). |
| Previous quote and next quote | (EnterTrained has no quotes) | **Built.** Previous quote and Next quote beside Restart on a computer and in More everywhere; Next quote on the results card goes on through the same list, and Details has Previous quote. Previous goes back through the quotes of this tab; the length chosen stays. |

## Everything else EnterTrained has

### Typing a book

| EnterTrained | Source | GuerillaType |
|---|---|---|
| Arrow Right and Arrow Left turn to the next and previous page while typing. | S2 (shortcuts list) | partial: Next page or Next paragraph on the results card, and the chapter list and pages on a book's own page. No key for the previous page during a run. |
| Chapters: "Select chapters that you want to type, skip, or hide completely." A skipped chapter ("Skip This") is not needed for 100% completion. | S2 | no. Every chapter counts toward a book's percentage. |
| Progress per chapter (done, in progress, percent), the number of pages and an estimate of the time to type a chapter at your speed. | S2 | partial: a book's percentage typed, typed marks on paragraphs, and Continue typing. No per-chapter percentage or time estimate. |
| Inline stats: the previous paragraph's speed and accuracy, shown with the text. | S2 | no. The live speed and accuracy cover the run. |
| Best paragraphs, best chapters, best books; a "Top Speed!" note for a paragraph best. | S2 | partial: personal bests are for tests; a book page's run is practice. |
| Resume at the last paragraph of each chapter. | S2 | yes: the spot where a text was left (engine/resume-spot.js). |
| Reading mode, with its own font settings; Enter or a click marks a paragraph read. | S2 | yes: Read on the practice page and the reader (/read/), with read marks per book. |
| Word definition: Alt+Enter or a middle click looks the word up (dictionaryapi.dev). | S2 | no. It would send words of the text to a third party. |
| Mark a book done, or unread. | S2 | partial: Reset progress and the read mark's eraser; no "mark done". |
| Daily goal: 15 minutes by default, or a custom goal of 1 to 1,440 minutes. | S2 | no: the profile holds a goal of 10 minutes (dailyGoalSec), but nothing shows it or changes it. |
| Auto-pause: the timer pauses mid-paragraph after a set time without a key. | S2 | partial: Pause, and a run that ends idle sets no best; no automatic pause. |

### How the text looks and behaves

| EnterTrained | Source | GuerillaType |
|---|---|---|
| Stop on error | S2 | yes |
| Backspace Stop: "Prevents deleting correct words." | S2 | partial: Confidence mode *on* stops Backspace at the start of the word. |
| Backspace deletes a whole word (a switch) | S2 | partial: Ctrl+Backspace always does. |
| Typos indication; mark incorrect words (underlined) | S2 | yes: Indicate typos, and wrong letters are underlined. |
| Caret shape, speed and easing; line scrolling; show the scrollbar | S2 | yes: cursor shape, smooth cursor and its speed, smooth lines. |
| Prompt height (auto, or three lines), active line position, keep in position | S2 | partial: three lines for word tests or all lines; long texts show whole and follow the cursor. |
| New line indication (a mark at the end of each paragraph) | S2 | no |
| Justify, indent paragraphs, paragraph gap, line height, line width, font scale and weight | S2 | partial: font, size and line width. No justify, indent or gap settings. |
| Import a font file (.woff, .woff2, .ttf, .otf), or name a local font | S2 | partial: a locally installed font by name; no font files. |
| Out-of-focus warning | S2 | yes: the prompt over the text when it does not have the keyboard. |
| Zen mode (hide the interface) | S2 | yes: Hide UI. |
| On-screen keyboard: layouts, haptics, keycap style, thickness, its font, live or next key | S2 | yes, but for the keycap style, thickness and font. |
| Keyboard layouts: QWERTY, Dvorak, Colemak and DH, Workman, AZERTY, QWERTZ, Halmak and more | S2 | yes |
| Sounds: keycap sounds with volume, pitch, release sound and trim; error sound; mute all | S2 | partial: key sound, error sound and volume; no pitch or release sound. |
| Standard and wallpaper themes; color-blind and high-contrast themes | S2 | yes: themes, background pictures, high contrast. |

### Library, stats and data

| EnterTrained | Source | GuerillaType |
|---|---|---|
| A library of over 100 books; filters by genre, topic and language; sort by title or year; favorites; new books marked for a week | S2, S3 | partial: 271 books with search; no genre or topic filters. |
| Upload your own books, with a cover, genres, topics, series, a Goodreads link and descriptions | S2 | partial: your texts (EPUB, PDF, TXT, MD) with a title and author. |
| Stats: daily activity, top speed, accuracy and consistency, books completed, a full results page per chapter, sharing to social sites | S2 | partial: the stats page, history and share links; no per-chapter results page. |
| Export and import a save file, settings, private books and stats (JSON); a backup folder; an export reminder | S2 | partial: profile export and import. |
| Accounts with sync for paying members only ("Only premium users can store data on the server") | S2 | Differs on purpose: accounts are optional, free and lock nothing. |
| A command line | S2 | partial: search (Ctrl+K) |

## Left for the owner

Each would close a gap above; none is decided.

1. **Mark a skipped paragraph read.** EnterTrained's Shift+Enter counts a paragraph as read. Here a skipped part counts toward nothing and leaves no mark. A "read" mark per paragraph would need the book's marks to tell typed from read.
2. **Skip or hide a chapter**, so a book's percentage leaves out a preface or an index.
3. **A per-chapter percentage and time estimate** on a book's page.
4. **The previous paragraph's speed and accuracy** shown with the text of a book.
5. **A key for the previous page** during a run. Alt+Left is the browser's Back, so it would need another key.
6. **A daily goal**, shown and set (the profile already holds one of 10 minutes that nothing uses).
7. **A paragraph mark** at the end of each paragraph, and justify and indent options for long texts.
8. **Font files** of your own.
9. **Word definitions.** Only with a word list kept on this site: sending the text's words to a dictionary service would break "nothing leaves your device unless you ask".

## How the new keys fit with Quick restart

- Quick restart keeps its meaning in every test. In a long text, Tab restarts the paragraph instead of the whole text (when Restart paragraph is Tab, the default), because one stray Tab must not throw away a page; Tab then Enter restarts the whole text there, as it does everywhere. Esc and Enter, when chosen as Quick restart, work in long texts as before.
- Shift+Tab is left as it was, so stepping back out of the text never costs a paragraph.
- Confidence mode, which takes Backspace away, takes Restart paragraph away too, and a note says so.
- A skipped part is in the run's keystroke log as one entry with its count (share/codec.js, version 2 of the log, written only when a run has a skip), so the card's numbers, the run detail, the replay and a share link read the run as it was typed.
