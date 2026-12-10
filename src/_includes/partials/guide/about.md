<h2 id="about">About this site</h2>

<h3 id="who-it-is-for">Who it is for</h3>

Anyone who types and wants to type better: a beginner learning the home row, a typist trying to break 70 wpm, a programmer practicing code, a writer warming up, a student getting ready for a typing test, or someone curious how fast they are. The site does not ask who you are or what you are working toward. Pick a test, type, see where you stand, and type another.

<h3 id="why-it-exists">Why it exists</h3>

Typing is one of the most used skills there is and one of the least taught. Most free typing tutors are either dated or tied to platforms that collect data they do not need. GuerillaType is meant to be the one worth using: a test that starts with your first key, lessons in order, practice that adapts to your weakest keys, and any text you bring to type. It is calm and fast, and {% if site.accounts.enabled %}signed out, {% endif %}nothing leaves your device unless you press Share, look up a Wikipedia article, {% if site.accounts.enabled %}choose a background picture from another site, ask the guide a question, or write to me in chat{% else %}or choose a background picture from another site{% endif %}, apart from cookieless analytics of the pages you open and your runs, which Count my visits, in Settings, turns off.

<h3 id="free">Free</h3>

- **Free, with no payments of any kind.** Every feature is there for every visitor, and there is no advertising.{% if site.accounts.enabled %} An account is optional and locks nothing.{% endif %}
- **In the public domain.** The site's own words (the Field Manual, the lessons and drills it wrote, and the rest of its copy) are dedicated to the public domain under CC0 1.0, so you may copy, change and use them for anything. The books, word lists, fonts, recordings and pictures keep their own licenses, listed on the [license page](/license/).
- **Nothing hidden.** The [privacy page](/privacy/) says exactly what is recorded, every text names its source, and your profile exports as plain JSON whenever you like.
- **The best support is feedback.** Tell the site what works and what does not, through the [contact page](/contact/).

<h3 id="site-accessibility">Accessibility</h3>

Everyone who types should be able to use this site. It is not all the way there yet, so here is where it stands.

- Text meets the contrast the accessibility guidelines ask for (WCAG 2.2, level AA) in every theme, and every build checks it. In a few themes, typed and untyped text are still too alike; those are being fixed.
- Every page has a link that skips straight to the main content, and a visible ring shows where the keyboard is.
- You can use the site with the keyboard alone, and you can always leave the typing area with Escape.
- If your system asks for less motion, the site's animations stop. In the games the words still fall and the cars still move, since that is the game, but nothing else does. Some scrolling does not follow it yet.
- Settings has high-contrast light and dark themes, and fonts made for easy reading, such as Atkinson Hyperlegible and Lexend.
- [Spoken words](/settings/#spoken-words), in Settings under Accessibility, has your browser read the text aloud as you type, in a voice on your device. With it on, a screen reader is told only when a test starts and ends, so two voices never talk at once.
- The typing test is built so a screen reader can follow it, and the site's own checks of it pass. Testing with real screen readers is still to come; if you use one and something gets in your way, say so through the [contact page](/contact/).

{% if support.on %}<p class="gift-line">{{ support.words.LINES.about.text }} <a href="/support/" data-gift-link="about">{{ support.words.LINES.about.link }}</a></p>{% endif %}
