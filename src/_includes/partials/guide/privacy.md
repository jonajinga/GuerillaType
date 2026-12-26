<h2 id="your-privacy">Privacy</h2>

This is the short version of what the site keeps, what it counts, and what leaves your device. The [privacy page](/privacy/) is the full account, and where the two differ, the page is right.

### What leaves your device

{% if site.accounts.enabled %}Signed out, nothing leaves your device unless you press Share, race on the Race page or from a race's link, make a progress link, join a class or a family, look up a Wikipedia article, use a typing font that comes from a font service, {% if site.help.on %}choose a background picture from another site, ask the guide{% if site.coach.askOn %} or the coach{% endif %} a question, or write to me in chat{% else %}{% if site.coach.askOn %}choose a background picture from another site, or ask the coach a question{% else %}or choose a background picture from another site{% endif %}{% endif %}, apart from an anonymous count of each run for the site totals, which may name one word of the site's own word lists, an anonymous note when you read a book of the library to its end or pass a lesson stage, and anonymous requests for what everyone shares, such as how a ranked board is spread across speeds, the typical typist's speed on a text, the day's count of personal bests, the words everyone misses, or the runs on today's daily board, which carry nothing you typed. Signed in, your profiles, word lists, and texts also go to your own account.{% else %}Nothing leaves your device unless you press Share, look up a Wikipedia article, use a typing font that comes from a font service, or choose a background picture from another site.{% endif %}

### What the site counts

{% if site.umami.enabled %}The one thing running in the background is analytics: the pages you open and, for each run, what kind it was and how it went, such as your speed and accuracy, with no personal data and nothing you typed. The site counts page views with Umami, cookieless and without personal data, and it does not follow you from site to site. It also counts each run: its kind, your speed and accuracy, and a few brackets, such as how many runs you have done.

[Count my visits](/settings/profile-and-data/#pref-countVisits), in Settings under Privacy, turns the counting off for your device. Then the page does not load Umami at all. Wikipedia searches and article names never reach the analytics, and the page that opens a shared run loads none.
{% else %}
This copy of the site runs no analytics. It counts no visits and reports nothing about them to anyone.
{% endif %}

### Cookies and accounts

{% if site.accounts.enabled %}Accounts are optional, and signing in needs no password: Google, GitHub, a passkey, or a link sent to your email. No cookies for tracking or fingerprinting. Signed in, one cookie holds your session; the [privacy page](/privacy/#if-you-sign-in) says what else signing in involves.{% else %}No accounts. No signup. No email collection. No cookies for tracking, sessions, or fingerprinting.{% endif %}

### Wikipedia and sharing

An article you look up is asked of Wikipedia by this site, without saying who asked. A share link carries numbers and a public content id where a server can see them, and anything else after the `#`, which browsers never send to this site; a short link keeps a run of a public text on this site for a year. [Sharing a run](/guide/sharing-a-run/) has the whole story.

### Turning things off

{% if site.umami.enabled or site.accounts.enabled %}
- [Count my visits](/settings/profile-and-data/#pref-countVisits) turns off the counting.
{% endif %}
- [Recent searches](/settings/accessibility/#pref-recentSearches) stops Search from keeping the last results you opened.
- [Delete everything](/guide/delete-everything/) clears what this browser keeps, and [Backups](/guide/backups/) saves a copy first.
{% if site.accounts.enabled %}- Every part of your account that shows you to others starts on, and each has its own switch. The privacy page lists them under Your data, your call.
{% endif %}
[What is kept in this browser](/guide/kept-in-this-browser/) lists what stays on your device. The [privacy page](/privacy/) says exactly what each of these records.
