---
layout: layouts/article.njk
title: "Accessibility"
description: "How GuerillaType works with a screen reader, the keyboard alone, and other ways of using a computer, how I check it, where it falls short today, and how to report a problem."
---

{#- The accessibility statement (plans/accessibility.md, phase 6, item 4;
    release 279, the owner, December 1, 2026: "aim at WCAG 2.2 AA and say
    plainly where the site falls short"). Every sentence is true in both
    builds, so nothing here is only the accounts build's. The plan's rule
    stands: claim conformance only after the screen reader hand tests
    (notes/screen-reader-hand-tests.md) pass. check-a11y-statement pins
    the key sentences, the links into Settings and the games named
    below; change a sentence here and there in the same commit. -#}

## Where the site stands

I want everyone who types to be able to use this site. I aim for the Web Content Accessibility Guidelines (WCAG) 2.2 at level AA on every page. The site does not meet that standard everywhere yet, so I do not claim that it does. This page says what helps, how I check it, and where it still falls short.

## What helps

- **A typing test a screen reader can follow.** The typing box is described by the word to type and the next one. A screen reader hears when a test starts and when it ends, with your speed and accuracy, and the heading of your results takes focus. Your speed is never read out while you type. [Read the test aloud](/settings/#pref-readAloud), in Settings under Accessibility, sets what you hear while you type: each word as you reach it, each word and every mistake, or nothing until the end. A lesson tells you its keys and the finger for each before you start, and the words of another language are marked so that they are said in that language.
- **The keyboard alone.** Every page starts with a link that skips to the main content, and a ring shows where the keyboard is. The header's menus open and close from the keyboard. Escape always lets you leave the typing box. The [one-key shortcuts](/settings/#pref-singleKeyShortcutsOff) can be turned off, and on a Mac the Option key types accented letters in a test instead of acting as a shortcut.
- **Less motion.** If your device asks for reduced motion, the site's own animations stop: no sliding, fading, blinking cursor, or fireworks, and the hand guide lights the finger where it rests instead of moving it. [Smooth cursor motion](/settings/#set-smooth-caret) can be turned off as well, so the cursor jumps from letter to letter.
- **Spoken words and dictation.** [Spoken words](/settings/#spoken-words) has your browser read the text aloud as you type, in a voice on your device: each word, each key and its finger, or each sentence before you type it. With it on, a screen reader is told only when a test starts and ends, so you never hear two voices at once. [Dictation](/dictation/) reads a text aloud for you to type without seeing it.
- **Text you can read.** The [typing fonts](/settings/#pref-typingFont) include fonts made to be easy to read, such as Atkinson Hyperlegible, Lexend, and OpenDyslexic. The [text size](/settings/#pref-fontSize), line width, line height, and letter spacing of the text you type are yours to set, and the rest of the site grows with your browser's zoom.
- **Contrast.** The [themes](/settings/#theme) include high-contrast light and dark ones, and every theme is checked so that its text stands out from its background.
- **The hand guide.** [Two hands under the text](/settings/#pref-handGuide) show which finger types the next key. They show in the first lessons, and you can have them in every test.
- **Keyboards on the screen.** The on-screen keyboard can color each key by the finger that types it. On a phone or tablet, the site's own [typing keyboard](/settings/#pref-mobileKeyboard) lets you tap the keys of any layout the site offers.
- **Stats as text.** Every chart in Stats has a table or a description beside it, and the keyboard map is explored with the arrow keys.
- **Time is your choice.** A test with a clock is one choice among many: a test of a set number of words, a quote, or a book waits for you.

The [Field Manual](/guide/#accessibility-settings) explains each of these settings.

## How I check it

Automated checks hold what has been fixed, so that it cannot quietly break again. Before a change goes live, I run the checks that cover what it touches. These are the ones for accessibility:

- **A screen reader in a test:** what the page gives a screen reader at each step of a test, at each setting of Read the test aloud, in a lesson, on the home page, and in another language.
- **The keyboard:** the first Tab on a page reaches the skip link, then the header, then the main content; Escape and Tab leave the typing box; nothing in a closed menu can be reached with Tab; every switch has a name and a visible focus ring; the file pickers work from the keyboard; and the one-key shortcuts can be turned off.
- **Contrast:** every theme's text, cursor, wrong-key color, and focus ring against its background, at the ratios WCAG asks for: 4.5 to 1 for text and 3 to 1 for the rest.
- **Stats:** every chart has a table or text, and each can be reached by keyboard.
- **Size:** each kind of page, on a phone and on a computer, is measured for controls smaller than 44 pixels, text smaller than 12 pixels, and anything that scrolls sideways, and those numbers may only go down.
- **Tooltips:** a tap opens one and it stays until you close it, and Escape puts any tooltip away.
- **Nothing cut off:** no name, title, or label ends in an ellipsis; long words wrap onto another line.

The checks prove that a page holds the right words in the right places. Only a person can say how it sounds. I have written down steps for testing by hand with screen readers on Windows, a Mac, an iPhone, and an Android phone: a timed test at each setting, a lesson, another language, the home page, the menus, search, and highlights in the reader. I have not done those tests yet. Until they pass, I do not claim that the site meets the standard.

## Where it falls short

- **Games that need quick reactions.** In Catch the Word, Punctuation Storm, Star Shooter, and Skyline Guard, words fall or drift toward you and must be typed before they land. They ask for sight and speed, a screen reader cannot follow them, and the words still move when your device asks for reduced motion, since that is the game. Escape pauses every game.
- **Typed text and text still to type.** In some themes the two are close in color, so the cursor is the surest guide to your place.
- **Windows High Contrast.** The cursor and the switches keep their shape in its colors, but I have not checked the rest of the site there.
- **Zoom.** I have not yet checked every page at 400 percent zoom.
- **Tooltips.** Moving the mouse onto a tooltip closes it, so you cannot point at its words.
- **Scrolling.** With reduced motion, a jump to a heading from a page's contents still slides.
- **Small controls.** A few pages, such as the dictionary, still have controls smaller than 44 pixels. The standard asks for 24, and I aim for 44.
- **No scan of every page.** An automated scan of every page in several themes is planned and not yet built.

## Report a problem

If something on the site gets in your way, tell me through the [contact form](/contact/?about=problem), under Report a problem. Say which page it was, what you were trying to do, and what you use: your browser, and your screen reader or other tool if you use one.
