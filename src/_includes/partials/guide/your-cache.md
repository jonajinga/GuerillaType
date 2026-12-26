<h2 id="your-cache">Your items</h2>

[Your items](/you/items/) holds everything you own, and it is where you dress. Your picture stays in view while you choose: beside your things on a computer, and in a slim bar under the header on a phone.

### Wearing now, and In use

**Wearing now** has a row for each thing on your picture, with **Take off**. **In use** has a row for your cursor, your effect, your nameplate, and your background, with **Stop using it**, and one for your keyboard, which leads to [the workbench](/guide/the-workbench/). Under the picture is a count, such as "Wearing 5. Gear 4 of 4."

### How to wear a thing

Press a thing to wear it, and press it again to take it off. The page says what you put on and what came off to make room, and **Put it back** undoes your last press. The information button on a thing opens its card: what it would take the place of, with Sell for{% if site.accounts.enabled %} and List in Trades{% endif %}. The i button on the card says where a thing goes and how it came to you. [Selling back](/guide/selling-back/) tells what a sale returns.{% if site.accounts.enabled %} A thing you have listed in [Trades](/guide/trading-post/) says Listed.{% endif %}

Gear is worn on a character's head, so with no character chosen the page sends you to [Your picture](/you/picture/).

### Finding a thing

Your things stand in groups by kind, and each group says how many of its kind are yours, such as "Head, 5 of {{ depotSets.head }}". When you have them all it says Complete. A thing sold only in its season counts too, and comes back every year. **Find by name** looks through every group, **Kind** shows one group, and **Sort** puts the newest first, or goes by name or by grade. Flags go by name. A large group shows its first twelve, with **Show all** under them.

### How many pieces you can wear

You can wear four pieces of gear at once, such as a hat, face paint, dog tags, and a pack strap, plus a frame, a bandana, and your rank's patch. Beards, mustaches, scars, and tattoos are part of your look and never count toward the four. A fifth piece takes the place of one you wear. Every item fits every character.

### What shows on a small picture

Your picture wears the same things at every size: the small one in the header is the large one drawn small, hat and all.

{% if site.quarters.on %}### Things for your room and keyboards

For a thing of your room, **Place in your room** puts it in its place, and a thing already placed has Move in your room and Put away, and a thing or frame you bought has Sell for{% if site.accounts.enabled %} and List in Trades{% endif %} beside them. A keyboard goes on the desk of your room, or comes off it, from its card; one keyboard sits on the desk at a time, and your gorilla keeps its own.{% else %}### Keyboards in your items

A whole keyboard has **Use it** on its card, and **Stop using it** once it is the one in use. One is in use at a time, and your gorilla keeps its own. A part, such as a set of keycaps, has **Fit it on the workbench**, which opens [the workbench](/guide/the-workbench/) at that part.{% endif %}

### Saving an outfit

Save what you wear as a kit to put it on again with one press. [Kits](/guide/kits/) tells how.

### Who sees what you wear

{% if site.accounts.enabled %}Anyone who sees your picture on the site, while **Show what I wear** is on, in your items. It starts on. Friends, people you race and duel, the leaderboards, and your public page all show your picture as you dressed it; turn the switch off and they see it without your gear. Others see only the things your account holds. The Signal flare frame, which is earned, shows only to you. A run you share shows your gear while your public page is on. Signed in, your coins, your gear{% if site.quarters.on %}, and your room{% else %}, and your keyboards{% endif %} reach your other devices with your profile. Others see the small flag beside your codename while it is on.{% else %}Only you, wherever this browser draws your own picture. The runs you share show your picture without its gear.{% endif %}
