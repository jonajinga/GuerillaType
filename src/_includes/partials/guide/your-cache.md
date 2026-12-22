<h2 id="your-cache">Your items</h2>

[Your items](/you/items/) holds everything you own from the Shop, and it is where you wear gear and {% if site.quarters.on %}place things{% else %}choose your keyboard{% endif %}. It has the same switch and groups as the Shop: {% if site.quarters.on %}You, Keyboards, and Room{% else %}You and Keyboards{% endif %}.

### What a row shows

Each thing is a quiet row with its picture, its name and where it is at the right: {% if site.quarters.on %}Worn, On your desk, Not placed{% else %}Worn or In use{% endif %}. Press a row to open its sheet. The top of the page shows your picture with what it wears, and a count such as "Gear 0 of 4". Gear is worn on a character's head, so with no character chosen the page sends you to [Your picture](/you/picture/).

### How to wear gear and take it off

For gear, **Wear** puts it on your picture and **Take off** takes it off, with Sell back{% if site.accounts.enabled %} and List in Trades{% endif %} under them. A cursor, an effect, a nameplate and a background have **Use it** and **Stop using it** in their place. [Selling back](/guide/selling-back/) tells what a sale returns.

### How many pieces you can wear

You can wear four pieces of gear at once, such as a hat, face paint, dog tags and a pack strap, plus a frame, a bandana and your rank's patch. Beards, mustaches, scars and tattoos are part of your look and never count toward the four. Every item fits every character.

### What shows on a small picture

Your picture wears the same things at every size: the small one in the header is the large one drawn small, hat and all.

{% if site.quarters.on %}### Things for your room and keyboards

For a thing of your room, **Place in your room** puts it in its place, and a thing already placed has Move in your room and Put away, and a thing or frame you bought has Sell back{% if site.accounts.enabled %} and List in Trades{% endif %} under its buttons. A keyboard goes on the desk of your room, or comes off it, from its row; one keyboard sits on the desk at a time, and your gorilla keeps its own.{% else %}### Keyboards in your items

A whole keyboard has **Use it** on its sheet, and **Stop using it** once it is the one in use. One is in use at a time, and your gorilla keeps its own. A part, such as a set of keycaps, has **Fit it on the workbench**, which opens [the workbench](/guide/the-workbench/) at that part.{% endif %}

### When you own a whole set

Once you own everything of one kind, a line under its group says so, such as "Head, {{ depotSets.head }} of {{ depotSets.head }}. Complete." A thing sold only in its season counts too, and comes back every year.

### Saving an outfit

Save what you wear as a kit to put it on again with one press. [Kits](/guide/kits/) tells how.

### Who sees what you wear

{% if site.accounts.enabled %}Anyone who sees your picture on the site, while **Show what I wear** is on, in your items. It starts on. Friends, people you race and duel, the leaderboards and your public page all show your picture as you dressed it; turn the switch off and they see it without your gear. Others see only the things your account holds. The Signal flare frame, which is earned, shows only to you. A run you share shows your gear while your public page is on. Signed in, your coins, your gear{% if site.quarters.on %} and your room{% else %}, and your keyboards{% endif %} reach your other devices with your profile. Others see the small flag beside your codename while it is on.{% else %}Only you, wherever this browser draws your own picture. The runs you share show your picture without its gear.{% endif %}
