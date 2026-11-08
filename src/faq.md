---
layout: layouts/article.njk
title: "FAQ"
description: "Short answers about GuerillaType: how practice adapts to you, what is kept and where, and what each number means."
---

## What's the keyboard shortcut to restart?

`Tab` then `Enter`: two keys, in that order. Tab arms a **press Enter to restart** prompt; Enter within 2 seconds confirms; any other key cancels. The two-key combo prevents accidental restarts and avoids collisions with overlay tools (NVIDIA GeForce, etc.) that grab Alt+letter combinations. Old `Alt+R` no longer works.

## How does completion tracking work for books, quotes, idioms, parables, and poems?

A quote, idiom, parable or poem is marked done only when **both** are true:

1. You typed all the way to the end.
2. Your accuracy was at least 80%.

Type two characters and press Esc, and it stays unmarked. Type all the way through at 90%, and it gets its mark.

A book paragraph is marked when your cursor passes its end, whatever your accuracy. Type part of a page and the paragraphs you finished are marked; the rest are not. You can reset one item, or all of them, on every list in the library and on each book's page.

## How do I type a long dash or a curly quote?

With the key you already have. The books, stories, poems, and quotes keep the dashes and curly quotation marks their authors used, and their letters with accents. A hyphen types a long or a short dash, ' and " type curly quotes, and in a library text the plain letter types one with an accent (the accented key works too). One key is still one character, so your speed and accuracy count as before. If you are used to typing two hyphens for a dash, that works too: the second one is set aside. An ellipsis is typed as three periods. Texts you import keep their dashes and quotes the same way.

## How do I suggest a quote, drill, or other content?

Use the [contact page](/contact/?about=type) and choose **Suggest something to type**: a quote, a poem, an idiom, a parable, a book or a drill. Game ideas, reviews and thanks notes are choices on the same page. It is free, needs no signup, and sends through Web3Forms straight to me. A review or a thanks note appears on [the reviews page](/reviews/) or [the thanks wall](/thanks-wall/) only if you allow it and I approve it.

## Where is my data stored?

In your browser's `localStorage` on this device{% if site.accounts.enabled %}, and in your account as well if you sign in and add a profile to it{% else %} only{% endif %}. Nothing goes anywhere unless you press Share, or look up a Wikipedia article, which this site asks Wikipedia for without saying who asked. Then a server sees the numbers and a public content id, and, if Share keeps a run of a public text so its link can be short, the whole run; a text of your own never reaches it.{% if site.accounts.enabled %} If you sign in, the profiles you add to your account are kept there too; the [privacy page](/privacy/#if-you-sign-in) lists exactly what that includes.{% endif %} Clearing browser storage clears your data, so export to JSON first if you want a backup. See the [privacy page](/privacy/) for the full data story.

## What is in a share link?

Two parts, and the difference is the whole privacy story.

Before the `#` come the numbers and a public id: wpm, raw wpm, accuracy, consistency, duration, character counts, the mode, the word list, the keyboard layout, whether it was a personal best, whether a challenge was cleared, the date, a version number for the link format, and which quote, book page, poem, idiom, parable, lesson, challenge or drill you typed. That part is in the address, so a server sees it. The page that opens a share link loads no analytics at all, so nothing about the run is counted or reported.

After the `#` comes anything the site cannot look up for itself: the words of one of your texts, the keystroke replay when a run has one, and the seven practice settings the run used (stop cursor on error, space skips words, forgive errors, ignore capitalization, skip punctuation, lazy mode, strict space), so the same keys replay into the same screen. Browsers never send that part to this site. It is decoded in the browser of whoever opens the link, and it travels with the link, so it goes wherever you send it.

So a long link never shows this site your words. Where you send the link is your choice, and whoever opens it sees everything in it. A share link is public. Nothing is shared until you press Share.

A run of a public text, such as a word list, a quote or a lesson, may get a short link instead: guerillatype.com/s/ and ten letters and digits. To make it, Share sends this site the whole run, the part after the `#` included, and the site keeps it for a year so that the short link can open it. It holds no account and no address. Delete this link, in the share sheet or beside the run on the stats page, deletes it sooner. A run of one of your texts never gets one.

## Can I share one of my texts?

Yes, and the words travel in the part of the link after the `#`. The site keeps no copy of your text, so the link is the only thing carrying it, and it is read back in the browser of whoever opens it. A run of your own text never gets a short link. The preview image that social apps show is built ahead of time from public content, so it can never contain your text. Anyone with the link can read the whole thing, so do not share a text you would not publish.

## Why does the heatmap show wrong keys for Dvorak / Colemak?

Because the layout in Settings does not match the one your system types with. Typing uses whatever character your operating system produces; the layout setting decides where the heatmap and the on-screen keyboard draw each key. If your system is set to Dvorak, set the layout to Dvorak too. Or leave your system on QWERTY and switch on **Emulate this layout**: then the site types Dvorak, or any of thirty-one layouts, from your physical keys, and the heatmap matches by construction.

## Why is paste disabled?

Pasting would let you "type" thousands of words instantly and skew your stats. The keys you actually press are what builds the adaptive model. I block `paste` events and reject `inputType === "insertFromPaste"`, both belt and suspenders.

{% if site.accounts.enabled %}## What does my public profile show?

Only if you turn it on: your level with the keyboard layout it is on, its XP, your current streak, best speed and accuracy for timed and word-count tests, how many achievements you have, and how many runs you typed on each of the last 365 days, with your handle, when you joined, any badges, and leaderboard runs the server replayed. Never your email, your profile's name or anything you typed. Numbers from your browser are labeled as recorded there, because the server never reads your synced data; only replayed leaderboard runs are labeled verified. Turn the switch off and the page is deleted at once.

{% endif %}## Can I sync between devices?

{% if site.accounts.enabled %}Yes. Sign in on both devices (Settings → Account) and add a profile to your account; it is kept the same everywhere you sign in. Your typing is saved in the browser first and uploaded afterwards, so nothing waits on the network. Keystroke replays and imported texts stay on the device they were made on. Export JSON still works, and is still the backup to keep.{% else %}No, by design. Use Settings → Export JSON, then Import JSON on the other device.{% endif %}

## What's the maximum size of one of my texts?

{# The longest book in the library and how many there are, from the data (src/_data/books.js leaves out the books held back), so the sentence stays true as books come and go. #}{% set longest = books | sort(true, false, "charCount") | first %}Whole books are fine. The ceiling is 12 million characters per text, about {{ (12000000 / longest.charCount) | round }} times the length of *{{ longest.title }}*, the longest of the {{ books.length }} books in the library, and 60 million across everything you've saved. In practice nothing you upload will reach it.

That's measured on the extracted text, not the file: a 6 MB PDF full of fonts and images is often only a few hundred KB of actual prose.

It used to be 512 KB per text, which cut a 600-page PDF off about a third of the way in. The bodies now live in the browser's IndexedDB, which is measured in hundreds of megabytes, instead of `localStorage`, which is a shared ~5 MB budget that also holds your practice history. Only a small index record (title, segment count, where you stopped) stays in `localStorage`.

Long files are split into ~500-character segments at sentence boundaries. When you finish one, **Next segment →** takes you to the following one, **Choose a segment** opens a searchable list of every segment in the text so you can jump straight to the part you want, and the site remembers where you stopped so you can come back to a long book later.

If a browser refuses the site a database at all (some locked-down private windows do), saving falls back to the old 512 KB ceiling, trims at a sentence boundary, and tells you by how much. It never happens quietly.

## Why an editorial style instead of pure mono?

Reading speed for long-form content (the lessons, FAQ, about) is highest with serif display headers and a generous line-height. The practice page stays in monospace because typing tests need characters of equal width. The hybrid is intentional.

## I'm typing 250+ wpm and it says "flagged"

Runs over 250 wpm are flagged as suspect and excluded from "best" totals. If you're genuinely that fast, please [write to me](/contact/) and I'll raise the cap.

## Why did my run set no personal best?

A personal best belongs to a test: a timed, word or quote test chosen in the mode bar. A test sets one only when you type it to its end, it is at least 15 seconds or 10 words long (a quote may be any length), and you did not pause it. A timed test with no key in its last 5 seconds sets none. Neither do Repeat, which types the same words again (though a Repeat of a quote may still set that quote's own best), and Type this test on a shared run's page, whose words came in the link. Practice sets none either: zen, adaptive, lessons, drills, challenges, books, poems, idioms, parables, and your texts. The run is still saved, and its results card says why it set no best.

A best also belongs to one setup: the test's length, word list, punctuation and numbers, rules, and keyboard layout. A test on a new setup sets that setup's first best, and leaves the others as they were. Every best kept before November 1, 2026, was removed, because those were kept by mode and length alone and runs that were not tests could set them.

## Does the adaptive engine actually work?

Yes. Type a few runs and check `/stats/`. The keyboard heatmap will visibly redden the keys you struggle with most. Switch to `/practice/?mode=adaptive` and the words generated will be heavily weighted toward those keys. It uses a per-character and per-bigram rolling model, EMA-blended with Laplace smoothing for keys with few samples.

## Can I use this offline?

Once loaded, mostly yes. The engine, all stats and your saved texts work without a network connection. Loading a fresh quote needs a network, but everything else (practice, adaptive, your texts, drills) runs on your device.

## {% if site.accounts.enabled %}How do the leaderboards work?{% else %}Why no leaderboards?{% endif %}

{% if site.accounts.enabled %}Sign in, open [Leaderboards](/leaderboards/) and press Play ranked. A ranked run is typed against a text the server picks, with the default settings and no pause, and an account has to be a day old before it can play one. When the run ends, nothing is sent. Press Submit to leaderboard if you want it on the board: the server replays your keystrokes, and if they pass its checks, its own numbers go on the board with your handle and a replay anyone can watch. Only your fastest run per board stays, and Remove my entries takes them all down. Your personal bests stay on your device either way, and they remain the measure that helps you actually type better.{% else %}Two reasons: (1) leaderboards require accounts, which require a backend, which breaks the privacy model; (2) leaderboards reward a different game than what helps you actually type better. The local "personal best" tracking does the same job without the noise.{% endif %}

## Can I message other people?

No. There is no messaging and no free text from people anywhere on the site. The inbox carries announcements from the site's owner only.

{% if site.accounts.enabled %}## How do friends work?

Type someone's handle exactly under Settings → Account → Friends to follow them. When they follow you back you are friends, and the leaderboards' friends filter shows you both. There is no search for handles, and nobody is told when you follow or block them.

{% endif %}## Can I contribute?

Yes, through the [contact page](/contact/). Especially welcome:

- A native speaker's eye on the word lists. Most of the non-English lists were counted from Tatoeba's sentences, and a person who speaks the language will spot what a count cannot.
- Keyboard layouts that are still missing, such as BÉPO or Neo.
- Word lists for languages not covered yet.
- Bug reports with reproducer steps.
