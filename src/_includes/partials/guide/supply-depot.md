## GuerillaCoin

Missions, campaigns, achievements, [Service](#service) milestones, and supply drops earn **GuerillaCoin**. Coins are earned, never bought: no coin is ever sold for money, and the site takes no payments of any kind. They buy gear for your picture and things for your quarters in the [Supply Depot](/you/depot/), in You, and nothing they buy changes how the site works.

**Earning.** A daily mission earns {{ rewards.daily | num }} coins, a weekly mission {{ rewards.weekly | num }}, a monthly mission {{ rewards.monthly | num }}, the year's mission {{ rewards.annual | num }}, and a week's campaign {{ rewards.campaign | num }} ([Missions](#missions) has them as a table). Each mission counts once. Each achievement earns {{ rewards.achievement | num }} coins, once, and the ones you earned before count too. Your coins are the sum of what you earned, less what you spent, worked out in your browser from your missions, your achievements, and the runs your profile keeps.

{% guideChart "What each mission earns", [["A daily mission", rewards.daily], ["A weekly mission", rewards.weekly], ["A week's campaign", rewards.campaign], ["A monthly mission", rewards.monthly], ["The year's mission", rewards.annual]], "coins", "What you finish" %}

**Supply drops.** Now and then after a good run, a crate on the results card holds 5 to 25 coins, at most once a day. A good run is a personal best, or a run at your usual speed or faster at 96% accuracy or better, of at least 20 words. The run itself decides how many coins the crate holds, so running the same test again cannot change it.{% if site.accounts.enabled %} If two of your devices each find a crate on the same day, the larger one is kept.{% endif %} With reduced motion turned on, the crate is shown open and nothing moves.

**Buying.** Standard gear costs {{ depotPrices.standard | num }} coins, Rare gear {{ depotPrices.rare | num }}, and Unique gear {{ depotPrices.unique | num }}. Holiday gear is sold only in its season, such as Thanksgiving week or December 1 to 26. The Depot opens on your character, with a switch at the top: You, Keyboards, or Quarters. Each part has its groups, in the same order in the Depot, in your cache{% if site.accounts.enabled %}, at the Trading Post{% endif %} and in your quarters. You holds Head, Face, Neck, Back, Flag and Looks; Your picture holds Frame, Bandana, Background and Nameplate; Typing holds Cursor and Effects. Keyboards holds whole keyboards for your desk and the parts of a keyboard: keycaps, cases, artisan keys, cables, wrist rests, profiles, voices, lights and desk mats, which any build in the workbench can wear. Three Unique keyboards each have something alive in them: lights that follow the time of day on your own clock, a typewriter whose carriage moves as you type and returns at the end of a line with a soft bell when Sound is on, and a board whose edge light beats with the rhythm of your keys. Put one on your desk, and it plays in the workbench and, with Effects on, under the typing text. Three keyboard things are earned and never sold, and wait under See all with how to earn them: gold keycaps for clearing every lesson of the course, a keyboard for a 100-day streak, and the Afterglow light for a spotless run at 80 wpm. Quarters holds Furniture, Walls and floors, Outside, Pets, Kinds and styles, and Art frames. A shelf with nothing for sale yet is not shown. Open a shelf to see its row of items, and See all for the whole grid and what is not on sale today. The Depot shows only what is for sale. Press an item and one sheet opens, the same sheet wherever you press a thing: the item large, its name, its grade, its price, and a line on where it goes. Try on shows an item on your character, and nothing is saved until you buy it. Buy spends the coins at once, and the thing leaves the shelf and goes to your cache. Besides what your picture wears, the Depot sells backgrounds for the head of the You page, cursors for the typing test, nameplates for your name, and personal best effects, which play once on the results card when you set a new best.

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "depot", "phone", "The Supply Depot on a phone: your character, your coins, and the shelves under the switch.", "The Supply Depot on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "depot", "computer", "The Supply Depot on a computer: your character at the left, the shelves at the right.", "The Supply Depot on a computer." %}
{% endguideTab %}
{% endguideTabs %}

**Selling back.** Sell back an item you own for half of what you paid, rounded down: Standard gear gives {{ depotPrices.back.standard | num }} coins, Rare {{ depotPrices.back.rare | num }}, and Unique {{ depotPrices.back.unique | num }}. Press the item in your cache, then Sell back, under its buttons in the sheet. It leaves your cache, your picture and your kits, and there is no undo: buying it again costs the full price. Gear earned by a feat is never sold back. A keyboard, a thing, or a frame you bought sells back the same way, for half its price, and leaves its place; a kind, a style, and anything earned is never sold back.{% if site.accounts.enabled %} An item listed or offered at the Trading Post, or received in a trade less than a day ago, waits until it is free.{% endif %}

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

**Country flags.** The Supply Depot sells the flag of every country and territory in the ISO 3166-1 list, Standard grade, at {{ depotPrices.standard | num }} coins each. Open Flags in the Depot and press Find a flag, then type a name to find one. A flag you own is in your cache, not in the list. A country flag flies on your picture in place of a camp flag. A flag says nothing about where you live: anyone may fly any flag, and none is shown unless you put it on.{% if site.accounts.enabled %} While you wear one, a small flag shows beside your codename wherever it is shown, on a flagpole beside your picture where your picture shows too. Turn off Show my flag beside my codename, in the Cache, to show none.{% endif %}

**Your cache.** [Your cache](/you/cache/) holds everything you own, with the same switch and groups as the Supply Depot, each thing a quiet row with its picture, its name and where it is at the right: Worn, On your desk, Not placed. Press a row to open its sheet. For gear, Wear puts it on your picture and Take off takes it off, with Sell back{% if site.accounts.enabled %} and List on the Trading Post{% endif %} under them. For a thing of your quarters, Place in your quarters puts it in its place, and a thing already placed has Move in your quarters and Put away, and a thing or frame you bought has Sell back{% if site.accounts.enabled %} and List on the Trading Post{% endif %} under its buttons. You can wear four pieces of gear at once, such as a hat, face paint, dog tags and a pack strap, plus a frame, a bandana and your rank's patch. Beards, mustaches, scars and tattoos are part of your look and never count toward the four. Every item fits every character. Gear that breaks the circle shows on large pictures; a frame, a bandana, face paint and the face-and-body details show even on the small picture in the header. Save what you wear as a kit to put it on again with one press.

**Your quarters.** [Your quarters](/you/quarters/) are a place of your own that grows in five steps: Tent, Hut, Bungalow, Lodge and Field headquarters. The Tent is yours from your first run. Each step after it takes coins and practice together: the Hut 250 coins and Ten days of practice, the Bungalow 1,000 coins, Thirty days of practice and Five hours, the Lodge 3,000 coins, A hundred days of practice and Twenty-five hours in all, and Field headquarters 8,000 coins, 250 days of practice and One hundred hours. The page opens on your quarters from outside: press the door to go inside, and press any place in the picture to choose what stands there. Hide spots, in More, takes away the dots over its places; each place still opens when you press it. The next step stands beside them as scaffolding; press it, and then Build when the step is ready. Its coins are spent once, and no step is ever lost. List view shows the same choices as lists. Inside, arrow keys or WASD walk, or press the floor where to go. To move things, turn on Arrange in More: press a thing to hold it and press where it goes, or drag it there. Green squares show where it fits and red ones where it does not. E picks up the thing beside you, N chooses the next one, R or the mouse wheel turns it, Enter sets it down, and Escape puts it back; on a touch screen, buttons below the room turn it, set it down, or put it back. How quarters work, in More, lists the keys. The room has ten places, such as the trophy shelf, the desk, the wall and the floor, and each but Art holds one thing you bought in the Supply Depot: Standard 50 coins, Rare 150, Unique 400. The desk's Keyboard place holds a keyboard you own from the Supply Depot, and its Build your keyboard opens the workbench. Your achievements stand on the trophy shelf, as many as your step holds, your picture hangs on the wall from the Hut up, and the desk lamp is lit on a day you typed. Outside, Door, Roof and Yard hold one thing each. Your quarters can be one of twelve other kinds, from a treehouse village to a castle keep, bought once in the Supply Depot at 150 or 400 coins, and each step of the field quarters has styles of its own; the Airship is earned with Triple digits and the Submarine with Year of practice, never sold. Changing kind keeps every step. When you build the Hut you choose a first pet, free: a dog, a cat, a tortoise, a gecko or a fish. The Supply Depot sells more pets at the same prices, and the owl, panther and pup are earned, never sold. A pet takes a name from a list, and a bed or home, a cloth and a collar of your choice. It sleeps at night and wakes in the day.{% if site.accounts.enabled %} Signed in, your public page shows your quarters, with the first three trophies of the shelf and the book you are reading, until you turn off Show my quarters on Your public page.{% endif %}

**Art.** From the Hut, your quarters have a place for art under your picture. Press it to choose one or more of the site's background pictures, a frame, and how often the art changes: never, on each visit, every hour, or every day, which is where it starts. With several chosen, they take turns in the order you chose them. The {{ quartersFrames.free }} is yours from the start, and the Supply Depot sells {{ quartersFrames.line }}.{% if site.accounts.enabled %} Your public page shows the picture that is up when someone visits.{% endif %}

**Who sees it.** Only you, wherever this browser draws your own picture.{% if site.accounts.enabled %} Signed in, your coins, your gear and your quarters reach your other devices with your profile. Others see the small flag beside your codename while it is on. Friends, your public page and the runs you share show your picture without its gear for now. An item you list at the Trading Post is seen by those you list it for.{% else %} The runs you share show your picture without its gear for now.{% endif %}
{% if site.accounts.enabled %}
## Trading Post

The [Trading Post](/you/trading-post/), in You beside the Supply Depot and your cache, is where you trade gear with other people: an item for another item, or an item for GuerillaCoin. Coins are earned, never bought, and nothing at the Trading Post is ever sold for money. It needs an account, since gear changes hands between accounts.

**Your gear, counted by the service.** The first time you open the Trading Post, the gear and coins your browser counted come with you, once. A new account gets up to 1,000 of those coins at first and 250 more for each day it is old, until all have arrived. From then on the account service keeps what you own and how many coins you have, and checks every purchase and sale back in the Supply Depot, every mission and supply drop that earns coins, and every trade, so nothing can be copied or counted twice. Each finished trade comes back to your Cache and your coins on every device you sign in on.

**Listing an item.** Press List an item, or List on the Trading Post in the sheet of an item you own. Choose one of your items, what you want for it (another item, or an amount of coins), and who sees it: everyone, or friends only. Everyone is the choice to start with. A listing shows the item, its grade, what you want, and your codename and rank. You can have 5 listings open at once. An item you just received, from a trade or the Supply Depot, can be listed or offered 24 hours after it arrived.

**Offers.** Open offers lists what others have listed, filtered by slot and grade. Press one to open its sheet, then Take it to trade on its terms at once, or Offer: an item of yours, or coins. An offer made to you opens the same sheet, with Take it and Decline. The trader takes your offer, counters it once with an item or an amount of coins, or declines, and you take a counter or decline it. There is no chat. A notice in your inbox tells you of an offer on your listing, a counter to your offer, and a finished trade.

**The trade.** Both sides confirm: the trader by listing or countering, and you by pressing Trade. The account service then swaps the items at once, all together or not at all, after checking that each side still owns what it gives. Coins you receive in a trade arrive 3 days later, and until then they cannot be spent or traded; the Trading Post shows them under Coins on the way.

**Grades.** Every item carries its grade's mark: Standard, Rare, Unique or Revolutionary. Standard, Rare and Unique gear is sold in the Supply Depot; Revolutionary gear is earned by feats, never sold: the Signal flare frame for a 100-day streak, the Aurora effect for reaching Legend rank, and the three keyboard things named under Buying. A Unique item will show its number in its run, such as 14 of 250, once numbered runs come.

**Turning it off.** Nothing of yours is listed until you list it, and Withdraw the listing takes it down at once. The privacy page says what the account service keeps.
{% endif %}
