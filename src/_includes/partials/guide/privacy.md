<h2 id="your-privacy">Privacy</h2>

{% if site.accounts.enabled %}Signed out, nothing leaves your device unless you press Share, look up a Wikipedia article, or choose a background picture from another site, apart from an anonymous count of each run for the site totals. Signed in, your profiles also go to your own account.{% else %}Nothing leaves your device unless you press Share, look up a Wikipedia article, or choose a background picture from another site.{% endif %} The one thing running in the background is page-view analytics, which carries no personal data and nothing you typed, and which Settings, under Privacy, turns off for your device.

- **Where your data is.** Profiles, runs, daily activity, your texts: all in your browser's localStorage on this device{% if site.accounts.enabled %}, and in your account as well if you sign in and add a profile to it; the [privacy page](/privacy/#if-you-sign-in) lists exactly what that includes{% else %} only{% endif %}. Clearing browser storage clears your data, so export to JSON first if you want a backup.
- **Wikipedia.** An article you look up is asked of Wikipedia by this site, without saying who asked.
- **Sharing.** A share link carries numbers and a public content id where a server can see them, and anything else after the `#`, which browsers never send to this site; a short link keeps a run of a public text on this site for a year. [Sharing a run](#sharing-a-run), above, has the whole story.
- {% if site.accounts.enabled %}**Accounts** are optional, and signing in needs no password: Google, GitHub, or a link sent to your email. No cookies for tracking or fingerprinting. Signed in, one cookie holds your session; the [privacy page](/privacy/#if-you-sign-in) says what else signing in involves.{% else %}**No accounts.** No signup. No email collection. No cookies for tracking, sessions, or fingerprinting.{% endif %}
- **Page views.** The site counts page views with Umami, cookieless and without personal data, and it does not follow you from site to site.

The [privacy page](/privacy/) says exactly what each of these records.
