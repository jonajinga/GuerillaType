## GuerillaCoin

Your first run, missions, campaigns, achievements, [Service](/guide/service/) milestones,{% if site.accounts.enabled %} live races,{% endif %} and supply drops earn **GuerillaCoin**. Coins are earned, never bought: no coin is ever sold for money, and nothing on the site costs money. They buy gear for your picture and {% if site.quarters.on %}things for your room{% else %}keyboards{% endif %} in the [Shop](/you/shop/), in You, and nothing they buy changes how the site works.

### How coins are earned

The first run you finish earns {{ rewards.first | num }} coins, once, at any speed. If you had typed before this began, you are paid it too. A daily mission earns {{ rewards.daily | num }} coins, a weekly mission {{ rewards.weekly | num }}, a monthly mission {{ rewards.monthly | num }}, your year's mission {{ rewards.annual | num }}, and a week's campaign {{ rewards.campaign | num }} ([Missions](/guide/missions/) has them as a table). Each mission counts once. Each achievement earns {{ rewards.achievement | num }} coins, once, and the ones you earned before count too. Service milestones earn coins each week, as [Service](/guide/service/) tells.{% if site.accounts.enabled %} Each live race you finish earns {{ raceCoins.coins | num }} coins, for up to {{ raceCoins.dayMax | num }} races a day, whatever your place.{% endif %}

{% guideChart "What each mission earns", [["A daily mission", rewards.daily], ["A weekly mission", rewards.weekly], ["A week's campaign", rewards.campaign], ["A monthly mission", rewards.monthly], ["Your year's mission", rewards.annual]], "coins", "What you finish" %}

### Coins from a supply drop

Now and then after a good run, a crate on the results card holds {{ rewards.drop }} coins, at most once a day. [Supply drops](/guide/supply-drops/) tells what counts as a good run.

### How your coins are worked out

Your coins are the sum of what you earned, less what you spent, worked out in your browser from your missions, your achievements, and the runs your profile keeps. The [Pay book](/guide/the-pay-book/) lists every entry, by day, with your balance after each.{% if site.accounts.enabled %} Signed in, your coins reach your other devices with your profile. Soon after your profile first syncs, as [Trades](/guide/trading-post/) tells, the account service keeps your coins and checks each one.{% endif %}

### Where a coin goes

{% guideFlow "How a coin is earned and spent" %}
earn: Missions and campaigns | Achievements | Service milestones |{% if site.accounts.enabled %} Live races |{% endif %} Supply drops [group]
coins: Your coins [strong]
buy: Buy in the | Shop
cache: Your items
wear: {% if site.quarters.on %}Wear it or | place it{% else %}Wear it or | use it{% endif %}
sell: Sell back | for half
{% if site.accounts.enabled -%}
trade: List in | Trades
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
- Missions, campaigns, achievements, service milestones, and supply drops earn coins.
- The coins you earned, less the coins you spent, are your coins.
- Buy spends coins in the Shop at once.
- What you buy goes to your items.
- From your items, wear a piece of gear or {% if site.quarters.on %}place a thing in your room{% else %}use a keyboard{% endif %}.
- Or sell back what you bought for half its price, and the coins return.
{% if site.accounts.enabled -%}
- Or list it in Trades for another item or for coins.
{% endif -%}
{% endguideFlow %}

The [Shop](/guide/supply-depot/) sells, [Your items](/guide/your-cache/) holds what you own, and [Selling back](/guide/selling-back/) returns an item for half its price.
