<h2 id="privacy-settings">Privacy settings</h2>

These settings decide what this site counts{% if site.accounts.enabled %}, and, with an account, what the coach is sent and what shows you to other people{% endif %}.

### What the switches count

| Setting | What it does | Choices |
|---|---|---|
{%- if site.umami.enabled or site.accounts.enabled %}
| **[Count my visits](/settings/profile-and-data/#pref-countVisits)** | Covers what this site counts: {% if site.umami.enabled %}visits and each run's kind, speed, and accuracy, through Umami, with no cookie and nothing you type{% endif %}{% if site.accounts.enabled %}{% if site.umami.enabled %}, and {% endif %}the anonymous count of each run for the [site totals](/totals/), with the books read to their end and the lesson stages passed for the line at the top of that page, and the facts your browser sends for them from your synced profiles when you sign in{% endif %}. Turned off, {% if site.umami.enabled %}your device does not load Umami at all{% endif %}{% if site.accounts.enabled %}{% if site.umami.enabled %} and {% endif %}sends no count of its runs, no book or stage, and none of those facts{% endif %}. | On or off. Starts on. |
{%- endif %}
{%- if site.accounts.enabled %}
| **[Count passages](/settings/profile-and-data/#pref-countPassages)** | Counts a passage of a book on this site once on this device when you highlight it or type it to the end, by the book and the passage's number alone, for the popular passages in a book's details. It sends nothing while Count my visits is off. | On or off. Starts on. |{% endif %}
{%- if site.coach.askOn %}
| **[Ask the coach](/settings/profile-and-data/#pref-askCoach)** | A field at the foot of the Coach page where you can ask about your own stats. Pressing Ask sends your question, the last few turns in that tab and a summary of your stats to the account service, which passes them to the model provider that writes the answer. The summary is shown first, and no word of your texts is in it. Off, the field is gone and nothing is sent. | On or off. Starts on. |{% endif %}
| **[The privacy page](/settings/profile-and-data/#privacy-page-link)** | Opens [the privacy page](/privacy/). | A link. |

This site sets no tracking cookie, so it asks for no consent, and it has no ads.

{% if site.accounts.enabled %}
### What shows you to other people

These switches show once you are signed in. Each is on until you turn it off, and the account service keeps your choice.

| Setting | What it does | Choices |
|---|---|---|
| **[Show me in Discover](/settings/profile-and-data/#privacy-discover)** | On, other signed-in people can find you in Discover, with your codename, picture, and rank, and the reason you are suggested. Off, nobody is suggested yours there. You still see who is suggested to you. | On or off. Starts on. |
| **[List my open duels](/settings/profile-and-data/#privacy-open-listed)** | On, an open duel you made is listed on the open duels page for anyone to take, with your codename, picture, and speed. Off, none of yours is listed, and each link still works. | On or off. Starts on. |
| **[Rematches from people I dueled](/settings/profile-and-data/#privacy-rematch-any)** | On, someone who took your open duel, or whose open duel you took, can ask you for a rematch, friends or not. Off, only friends can ask. | On or off. Starts on. |
| **[Keep my duel record](/settings/profile-and-data/#privacy-duel-record)** | On, the site keeps your count against each person you duel, and the speeds of your last ten duels with them, for the two of you to see. Off, that is deleted at once and no more is kept. | On or off. Starts on. |
| **[Let others duel my daily run](/settings/profile-and-data/#privacy-daily-duel)** | On, one other person a day may type the daily text against your run of it, as Today's duel, and sees your codename, picture, and speed, and your run's cursor as it moved. Off, yours is never chosen. A duel already made keeps its opponent. | On or off. Starts on. |
| **[Show my season honors](/settings/profile-and-data/#privacy-honors)** | On, your public page shows each time you were in the top three of a ranked board when a season closed. Off, nobody else sees them; you still do, on You. | On or off. Starts on. |
{% endif %}
