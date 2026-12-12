## GuerillaCoin

Missions, campaigns, achievements, [Service](/guide/service/) milestones, and supply drops earn **GuerillaCoin**. Coins are earned, never bought: no coin is ever sold for money, and the site takes no payments of any kind. They buy gear for your picture and things for your quarters in the [Supply Depot](/you/depot/), in You, and nothing they buy changes how the site works.

### How coins are earned

A daily mission earns {{ rewards.daily | num }} coins, a weekly mission {{ rewards.weekly | num }}, a monthly mission {{ rewards.monthly | num }}, the year's mission {{ rewards.annual | num }}, and a week's campaign {{ rewards.campaign | num }} ([Missions](/guide/missions/) has them as a table). Each mission counts once. Each achievement earns {{ rewards.achievement | num }} coins, once, and the ones you earned before count too. Service milestones earn coins each week, as [Service](/guide/service/) tells.

{% guideChart "What each mission earns", [["A daily mission", rewards.daily], ["A weekly mission", rewards.weekly], ["A week's campaign", rewards.campaign], ["A monthly mission", rewards.monthly], ["The year's mission", rewards.annual]], "coins", "What you finish" %}

### Coins from a supply drop

Now and then after a good run, a crate on the results card holds some coins, at most once a day. [Supply drops](/guide/supply-drops/) tells what counts as a good run and how many coins a crate holds.

### How your coins are worked out

Your coins are the sum of what you earned, less what you spent, worked out in your browser from your missions, your achievements, and the runs your profile keeps. The [Pay book](/guide/the-pay-book/) lists every entry, by day, with your balance after each.{% if site.accounts.enabled %} Signed in, your coins reach your other devices with your profile. Once you have opened the [Trading Post](/guide/trading-post/), the account service keeps your coins and checks each one.{% endif %}

### Where a coin goes

{% guideFlow "How a coin is earned and spent" %}
earn: Missions and campaigns | Achievements | Service milestones | Supply drops [group]
coins: Your coins [strong]
buy: Buy in the | Supply Depot
cache: Your cache
wear: Wear it or | place it
sell: Sell back | for half
{% if site.accounts.enabled -%}
trade: List at the | Trading Post
{% endif -%}
earn -> coins
coins -> buy
buy -> cache
cache -> wear
cache -> sell
{% if site.accounts.enabled -%}
cache -> trade
{% endif -%}
sell => coins
- Missions, campaigns, achievements, service milestones and supply drops earn coins.
- The coins you earned, less the coins you spent, are your coins.
- Buy spends coins in the Supply Depot at once.
- What you buy goes to your cache.
- From your cache, wear a piece of gear or place a thing in your quarters.
- Or sell back what you bought for half its price, and the coins return.
{% if site.accounts.enabled -%}
- Or list it at the Trading Post for another item or for coins.
{% endif -%}
{% endguideFlow %}

The [Supply Depot](/guide/supply-depot/) sells, [Your cache](/guide/your-cache/) holds what you own, and [Selling back](/guide/selling-back/) returns an item for half its price.
