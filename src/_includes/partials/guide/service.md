## Service

Service counts effort, apart from speed, ranks and levels. Its unit is the **service point**, and every kind of typing earns them: tests, lessons, drills, books, quotes, dictation, endurance runs, your texts, races against a shared run, calls in the dispatcher, and the rounds of the games.

### How service points are counted

One point for each second you type. A gap between two keys counts {{ service.gapSeconds }} second at most, so a long look away adds nothing, and a pause you choose counts nothing at all. One point comes off for each percent of accuracy under 100, read in whole percents, so a minute at 99% earns 59. A run under {{ service.accFloor }}% accuracy earns no points, and neither does timing no person could type, such as keys evenly spaced for minutes or a speed faster than a person types. A run, a race against a shared run, a call or a game round that you begin again, or leave by closing the page, keeps the points of what you typed. There is no daily limit.

### What a service milestone earns

Every {{ service.milestonePoints | num }} service points in a week, about an hour of careful typing, earn {{ depotArt.coin(16, "GuerillaCoin") | safe }} {{ service.milestoneCoins }}, up to {{ service.weekCoinCap }} coins a week. When a run reaches one, a line on its results card says so, such as "Service milestone: +20 coins". A race against a shared run says so on its card too. Each milestone earns its coins once, and weeks start on Monday at 00:00 UTC.

### Where your service points show

Stats, under Progress, shows your service points this week, last week and all time, your last run in plain words, such as "+26 time typing, −1 accuracy at 99%", and how far you are from the next milestone. After each run, its results card says how many points it earned and your total for the week, such as "+120 service points, 1,840 this week", and says why when it earned none; a game's last screen, a race against a shared run and a call say the same. Your You page shows this week's points and all time's{% if site.accounts.enabled %}; your picture's menu shows this week's, and your public page shows both. Show my service points, under You, Your public page, turns the public page's off{% endif %}. Your points are counted in your browser and kept with your profile. The [Service book](/guide/the-service-book/) lists them run by run.{% if site.accounts.enabled %}

### The Service board

Signed in, each run's points and time also go to the account service, which checks them and puts you on the [Service board](/leaderboards/service/): this week, last week and all time, with each typist's service points and time typed. The board earns no coins. Once the account service keeps your coins, it credits a milestone only when it counted that week's points itself. Post my runs to the boards off keeps you off the board, and Remove my entries takes your points off it.{% endif %}

### How time typed is measured

Since December 2026 the site counts time typed one way: the gaps between keys, each one second at most, and nothing while paused. Your totals in Stats, the daily goal, missions{% if site.accounts.enabled %}, Site stats, the time-typed board{% endif %}, and Service all use it. A long run counts in pieces of about {{ service.pieceMinutes }} minutes as it goes, so no run is too long to count.
