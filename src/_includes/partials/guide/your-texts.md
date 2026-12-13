## Your texts

The [your texts page](/texts/) lists the texts of your own that you have saved: a chapter, an essay, a whole book. Once you have typed one, it opens on **Where you left off**, with one button to go on. You add a text on its own page, [Add a text](/texts/add/), reached by the **Add** button.

You can type a saved text by segment or by chapter, and use its words in a word test.

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "custom", "phone", "Add a text on a phone: the heading Add a text, a box to paste a text, and a Choose a file button.", "Add a text on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "custom", "computer", "Add a text on a computer: the heading Add a text, a box to paste a text, a Choose a file button, and the list of accepted kinds of file.", "Add a text on a computer." %}
{% endguideTab %}
{% endguideTabs %}

### Adding a text

Press **Add** on the [your texts page](/texts/). The [Add a text page](/texts/add/) has one box that takes a text in three ways:

- **Paste** a text from anywhere into the box.
- **Choose a file**, or drop one on the box. [Files you can bring in](/guide/files-you-can-bring-in/) lists the kinds.
- **Title:** taken from the file, or from the first line of a paste. Change it if you like.

Before you save, the page shows **What you will type**, exactly as the practice page will ask for it, by chapter or by segment. Press **Save text**. The page then offers **Type by chapter**, **Type by segment**, and **Add another text**.

On a first visit the list on the your texts page holds a sample so you can try it. It is not saved until you press **Keep** or start typing it. If you delete it, it stays gone.

### Typing a saved text

Each saved text is one row in the list: its title, how many words it has and how many chapters, then one fact (the share typed, **New**, or a check when it is finished), a button, and a **More** button. The button says **Type** until you have typed some, and **Continue** after. **More** offers both ways to type it.

- **Segments:** one segment per run, of about 500 characters, cut at the end of a sentence. Press **Type** or **Continue**, or **Choose segment** in **More** to start somewhere else. **Start over** begins at the first segment.
- **Chapters:** the text split at its own headings and shown six paragraphs to a page, with your place kept paragraph by paragraph, as in a [library](/library/) book. **Resume by chapter** in **More** goes on from the very character where you last typed, in whichever chapter that was, even one you left part way, and **Type by chapter** starts a text you have not typed by chapter. **Choose chapter** opens another. Opening a chapter without typing in it does not move your place.

### What else More does

- **Save as lesson** pins the text to the bottom of the [lessons page](/lessons/). **Remove from lessons** takes it off. [Your own lessons](/guide/your-own-lessons/) tells more.
- **Rename** changes the title, **Export** saves the text as a plain text or Markdown file, and **Delete** deletes the text.
- **Export all**, beside **Add**, saves every text in one file.
- **Word test** uses the text's words as a word list.

### Using a text as a word list

**Word test** in **More** opens a short form:

| Choice | What it does |
| --- | --- |
| **Order** | **Repeat**: the words in order, looping. **Random**: words drawn at random. **Shuffle**: every word once, shuffled. |
| **Limit by** | **Words**, **Time (seconds)**, or **Sections (segments of this text)**, with **How many**. |
| **Word filter (optional)** | A pattern, such as `^th` or `ing$`. Only the words it matches are used. |

**Start word test** opens the practice page. The form remembers your choices on that text.

### How much a text can hold

One text can hold up to 12 million characters, and all your texts together up to 60 million. {# The longest book in the library and how many there are, from the data (src/_data/books.js leaves out the books held back), so the sentence stays true as books come and go. #}{% set longest = books | sort(true, false, "charCount") | first %}That is about {{ (12000000 / longest.charCount) | round }} times the length of *{{ longest.title }}*, the longest of the {{ books.length }} books in the library, so whole books are fine: nothing is trimmed.

The limit is measured on the text, not the file: a 6 MB PDF full of fonts and pictures often holds only a few hundred KB of prose.

Some locked-down private windows give the site no room for long texts. There a text can hold 512 KB at most, and a longer one is cut at the end of a sentence, with the page saying by how much. If a new text would not fit, the page asks before it deletes your oldest texts to make room.

### Where your texts are kept

Saved texts stay in this browser.{% if site.accounts.enabled %} Signed in, they go to your account too, up to 100,000 characters a text and 1,000,000 in all, so every device you sign in on has them. A text past that stays in this browser, and the list marks it **On this device only**.{% endif %}

### Who can see your texts

{% if site.accounts.enabled %}The text stays on your device, and signed in in your own account, where nobody else can open it, unless you share a run of it. There is no telemetry.{% else %}The text stays on your device unless you share a run of it. There is no upload, no sync, no telemetry.{% endif %} The one way the words travel is a share link you build yourself: the words ride in the part of the link after the #, which browsers never send to this site. The link carries them wherever you send it, and anyone with the link can read them, so share a text only if you would publish it.

Typing a text of yours is practice: it counts toward your stats and sets no personal best. [The word filter](/guide/word-lists/) never reads your texts: your words are your own.
