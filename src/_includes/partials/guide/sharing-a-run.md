## Sharing a run

Sharing a run sends someone a link to it, a picture of its card, or a video of it. Nothing is shared until you press **Share**. The button is on a results card and beside a run on the stats page, and a share link is public.

### What Share offers

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "share-page", "phone", "A shared run as the person who opens the link sees it, on a phone: Someone typed this, 62.00 wpm, New personal best, the test, raw speed, accuracy, and consistency, and the buttons Try this yourself and More.", "A shared run on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "share-page", "computer", "A shared run as the person who opens the link sees it, on a computer: Someone typed this, 62.00 wpm, New personal best, the test, raw speed, accuracy, and consistency, and the buttons Try this yourself and More.", "A shared run on a computer." %}
{% endguideTab %}
{% endguideTabs %}

Press **Share** and a sheet opens with the card as others will see it: your speed and the other numbers, the test, and your picture, and your name unless you share without it. Choose **Wide**, **Square**, or **Story**, the tall size for a story, which also carries a QR code to the run. **More ways to share** holds **Copy link**, **Copy the image**, **Save the image**, and **Make a video** for a run with a replay. On a phone, **Share…** in the sheet opens your phone's own share menu with the card.

Whoever opens the link sees the run's card, and can watch the run typed again. **Type this test** types the same words, with the sharer's cursor as a ghost, when the link carries the text. When it does not, **Try this yourself** opens a test of the same kind. **More** holds **Share this** and **Your own stats**.

### What is in a link

A link has two parts, and the difference is the whole privacy story. Before the `#` come the numbers and a public id: wpm, raw wpm, accuracy, consistency, duration, character counts, the mode, the word list, the keyboard layout, whether it was a personal best, whether a challenge was cleared, the date, a version number for the link format, and which quote, book page, poem, idiom, parable, lesson, challenge, or drill you typed. That part is in the address, so a server sees it.{% if site.umami.enabled %} The page that opens a share link loads no analytics at all, so nothing about the run is counted or reported.{% endif %}

After the `#` comes anything the site cannot look up for itself: the words of one of your texts, the keystroke replay when a run has one, and the eight practice settings the run used (stop cursor on error, space skips words, forgive errors, ignore capitalization, skip punctuation, lazy mode, strict space, quick end), so the same keys replay into the same screen. Browsers never send that part to this site. It is decoded in the browser of whoever opens the link, and it travels with the link, so it goes wherever you send it.

So a long link never shows this site your words. Where you send the link is your choice, and whoever opens it sees everything in it. A share link is public.

### Your name and your picture

{% if site.accounts.enabled %}Signed in, a run you share names you by default: the link carries your codename, your rank, and your picture. Whoever opens it sees the name it was shared under, with a line that says the name has not been checked, and can add you as a friend. A run opened with **Watch** from a public page is checked against the leaderboard that keeps it, and then the page says who typed it. **Share without my name**, on the share sheet, leaves the codename and rank out and keeps the picture; it stays on in this browser until you turn it off. Signed out, a run carries your picture, unless you chose No picture, and no name. A short link keeps the codename, the rank, and the picture beside it, and leaves out a picture shared without a name.{% else %}A run you share carries your picture, unless you chose No picture, and no name, and the page it opens shows it. A short link leaves the picture out.{% endif %}

### Short links

A run of a public text, such as a word list, a quote, or a lesson, may get a short link instead: guerillatype.com/s/ and ten letters and digits. To make it, Share sends this site the whole run, the part after the `#` included, and the site keeps it for a year so that the short link can open it. It holds no account and no address. **Delete this link**, in the share sheet or beside the run on the stats page, deletes it sooner. A run of one of your texts never gets one. A run of one of your texts keeps the long link, with its words after the `#`.

### Whether a link shows the words you typed

A link to your run shows the words you typed when it carries them, and whoever opens it can then watch the run typed again. A run of a public text shows that text. A run of one of your own texts shows your words, so do not share it if you would not publish them.

### Your own texts

The words of one of your texts travel in the part of the link after the `#`. {% if site.accounts.enabled %}The site keeps no copy of your text that anyone else can open, so the link is the only thing carrying it to them{% else %}The site keeps no copy of your text, so the link is the only thing carrying it{% endif %}, and it is read back in the browser of whoever opens it. A run of your own text never gets a short link. The picture you save of the card is made on your device, and it includes your text. Anyone with the link can read the whole text, so do not share a text you would not publish.

### Share this test and Share this setup

**Share this test**, under **More ways to share** when you press Share on the results card, and **Share this setup**, in the test bar's [Pinned and recent](/guide/pinned-and-recent/) menu, send a link to the test as you set it up, and nothing about you or the run. A timed, word, or quote test with its length, word list, punctuation, numbers, and modifiers can be shared, and so can letter practice. A quote can be one of a length or today's quote. It is a short address such as `/practice/?setup=words/25/en-1k`.

Whoever opens it types that test, and their own settings stay as they are, test rules included, unless they press **Keep these settings**; **Pin this setup** is beside it. The rules are never in the link, so it cannot switch on anyone's assists. A link that cannot be read opens their usual test and says so. A test of your own text or word list, zen and adaptive practice cannot be shared this way.

The preview that chat apps show for a link is a separate matter; see [Link previews](/guide/link-previews/).
