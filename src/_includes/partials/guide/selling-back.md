## Selling back

You can sell back an item you bought for half of what you paid, rounded down, and the coins return to you. There is no undo.

### What each grade returns

Sell back an item you own for half of what you paid, rounded down.

| Grade | Returns |
| --- | --- |
| Standard gear | {{ depotPrices.back.standard | num }} coins |
| Rare gear | {{ depotPrices.back.rare | num }} coins |
| Unique gear | {{ depotPrices.back.unique | num }} coins |

### How to sell an item back

1. Open [Your items](/you/items/) and press the information button on the item. A keyboard opens its sheet at a press.
2. In its sheet, press **Sell back for**, with the coins it returns, under its buttons, and then **Sell back** to confirm. The question says when you are wearing the item, and which of your kits it is in.

The item leaves your items, your picture and your kits, and there is no undo: buying it again costs the full price.

### What you can sell back

{% if site.quarters.on %}A keyboard, a thing, or a frame you bought sells back the same way, for half its price, and leaves its place. Gear earned by a feat is never sold back. A kind, a style, and anything earned is never sold back.{% else %}A keyboard you bought sells back the same way, for half its price, and stops being the one in use. Gear earned by a feat is never sold back. Anything earned is never sold back.{% endif %}{% if site.accounts.enabled %} An item listed or offered in Trades, or received in a trade less than a day ago, waits until it is free.{% endif %}

### Where a sale shows

The [Pay book](/guide/the-pay-book/) lists each sale, and its Sold back figure{% if site.accounts.enabled %}, Traded or sold,{% endif %} counts the coins it returned.{% if site.accounts.enabled %} [Trades](/guide/trading-post/) is the other way to part with an item.{% endif %}
