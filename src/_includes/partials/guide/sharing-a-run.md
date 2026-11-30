## Sharing a run

**Share**, on a results card or beside a run on the stats page, offers a link to the run, a picture of its card, and, for a run with a keystroke replay, a video of it. Whoever opens the link sees the run's card and can watch it typed again and press **Type this test** to type the same words. Nothing is shared until you press Share.

**Share this test**, under Share on a results card, and **Share this setup**, in the test bar's Pinned and recent menu, send a link to the test as you set it up: a timed, word, letters or quote test with its length, word list, punctuation, numbers and modifiers, and nothing about you or the run. It is a short address such as `/practice/?setup=words/25/en-1k`, the setup a pin keeps. Whoever opens it types that test, and their own settings stay as they are, test rules included, unless they press **Keep these settings**; **Pin this setup** is beside it. A link that cannot be read opens their usual test and says so. A test of your own text or word list cannot be shared this way.

**What is in a link.** Two parts, and the difference is the whole privacy story. Before the `#` come the numbers and a public id: wpm, raw wpm, accuracy, consistency, duration, character counts, the mode, the word list, the keyboard layout, whether it was a personal best, whether a challenge was cleared, the date, a version number for the link format, and which quote, book page, poem, idiom, parable, lesson, challenge or drill you typed.

{% if site.accounts.enabled %}**Your name and your picture.** Signed in, a run you share names you by default: the link carries your codename, your rank and your picture, so whoever opens it sees who typed it and can follow you. **Share without my name**, on the share sheet, leaves the codename and rank out and keeps the picture; it stays on in this browser until you turn it off. Signed out, a run carries your picture, unless you chose No picture, and no name. A short link keeps the codename, the rank and the picture beside it, and leaves out a picture shared without a name.{% else %}**Your picture.** A run you share carries your picture, unless you chose No picture, and no name, and the page it opens shows it. A short link leaves the picture out.{% endif %}

That part is in the address, so a server sees it. The page that opens a share link loads no analytics at all, so nothing about the run is counted or reported.

After the # comes anything the site cannot look up for itself: the words of one of your texts, the keystroke replay when a run has one, and the eight practice settings the run used (stop cursor on error, space skips words, forgive errors, ignore capitalization, skip punctuation, lazy mode, strict space, quick end), so the same keys replay into the same screen.

Browsers never send that part to this site. It is decoded in the browser of whoever opens the link, and it travels with the link, so it goes wherever you send it.

So a long link never shows this site your words. Where you send the link is your choice, and whoever opens it sees everything in it. A share link is public.

**Short links.** A run of a public text, such as a word list, a quote or a lesson, may get a short link instead: guerillatype.com/s/ and ten letters and digits. To make it, Share sends this site the whole run, the part after the `#` included, and the site keeps it for a year so that the short link can open it.

It holds no account and no address. **Delete this link**, in the share sheet or beside the run on the stats page, deletes it sooner. A run of one of your texts never gets one.

**Your own texts.** The words travel in the part of the link after the `#`. {% if site.accounts.enabled %}The site keeps no copy of your text that anyone else can open, so the link is the only thing carrying it to them{% else %}The site keeps no copy of your text, so the link is the only thing carrying it{% endif %}, and it is read back in the browser of whoever opens it. A run of your own text never gets a short link.

The preview image that social apps show is built ahead of time from public content, so it can never contain your text; a picture you save of the card is made on your device. Anyone with the link can read the whole text, so do not share a text you would not publish.
