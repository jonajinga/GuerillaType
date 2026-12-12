## The Pay book

The Pay book lists every GuerillaCoin you earned and spent, by day, with your balance after each entry. It is worked out in your browser from your profile, in both builds of the site.

### How to open the Pay book

Press the coin at the top of [You](/menu/you/), or the coin in your picture's menu. The page is [Pay book](/you/pay/), under You.

### The four figures

| Figure | What it counts |
| --- | --- |
| Balance | The coins you have now: what you earned, less what you spent, with what you sold back{% if site.accounts.enabled %} or traded{% endif %}. |
| Earned | Coins from missions, campaigns, achievements, supply drops, and Service milestones. |
| Spent | Coins spent on gear in the Supply Depot and on your quarters. |
| {% if site.accounts.enabled %}Traded or sold{% else %}Sold back{% endif %} | {% if site.accounts.enabled %}Coins from items sold back to the Supply Depot, and coins given or taken in trades at the Trading Post.{% else %}Coins from items sold back to the Supply Depot.{% endif %} |

### The entries

Each day has a heading: Today, Yesterday, or the date. Under it each entry shows what it was, the coins it earned or spent, and the balance once it was counted. Press an entry to open where its coins came from or went. An older mission or milestone sits at the end of its day, week, month or year, and an older achievement sits under Earlier, since it has no date.

### Finding an entry

All, Earned and Spent choose which entries show. The kind menu narrows them to one kind: Missions, Achievements, Supply drops, Service milestones, Supply Depot, Quarters{% if site.accounts.enabled %}, or Trades{% endif %}. A filter that matches nothing says so.

### Taking the list with you

Export CSV downloads every entry the filter shows as a file.

[GuerillaCoin](/guide/guerillacoin/) tells how coins are earned, and [Selling back](/guide/selling-back/) how a sale returns them.
