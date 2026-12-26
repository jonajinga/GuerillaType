## Game bests

A game keeps a personal best for each of its modes: your highest score in that mode. A new best shows on the round's last screen, on the mode's tab, and on the games page.

### What sets a best in a game

{% guideFlow "Does a round set a game best?" %}
run: A round ends [strong]
keys: At least 10 | right keys?
drop: Not kept: no | best, no stats
counts: Does it count | toward a best?
saved: Kept, but sets | no best
high: Score above your | best in this mode?
best: New personal best [strong]
run -> keys
keys -> drop
keys -> counts
counts -> saved
counts -> high
high -> best
- A round ends, by its own rules or because you pressed End round.
- A round needs at least 10 right keys to be kept. A shorter one is not kept, so it sets no best and adds nothing to your game stats, and the last screen says so.
- A lost Typing Race, and a Ciphers Daily dispatch or a daily course of Typing Golf played again on the same device, are kept but set no best. Neither does a daily course ended before its ninth hole.
- Any other kept round whose score is higher than your best in that mode sets your best.
{% endguideFlow %}

The score is the same number the round showed: points in every game but five. In Typing Race it is your speed in a win, and in World by World, in Off the Earth, in Coming to Light, and in Star by Star's One constellation and Daily your speed over the whole story, in your speed unit. A night in Star by Star scores its stars. Typing Golf's best is the points of the round, up to a perfect card.

Endless in Fireworks keeps two bests: the highest score, and the longest show. Each is its own, so one show can set either or both, and the last screen says which.

### What a game best is not

A game's best belongs to its mode alone. Your word list, punctuation, and the rules of a test do not split it, and it is not a test's [personal best](/guide/personal-bests/).

### Where you see a game best

1. On the start screen, under each mode's name, once you have a best in it.
2. In the bar above a round, as **Best**, which says "None yet" before your first.
3. On the round's last screen: **New personal best** when you beat your last best or win a mode for the first time, or your best as it stands. A first round you did not win keeps its score as the best to beat, and the screen calls it your first score.
4. On the [games page](/games/), on each game's tile as **Best**: the highest of its modes.
5. In [Stats](/stats/), for each game and mode: your best score, the rounds you kept, your wins in Typing Race and Boss Battle, and when you last played.

A new best can set off fireworks. They are larger the more you beat your last best by. [Fireworks on a new best](/settings/after-a-run/#pref-bestFireworks) turns them off.

{% if site.accounts.enabled %}
### Game bests on your devices

Signed in, your profile follows you from device to device, and for each mode the higher of two devices' bests is kept. See [Game boards](/guide/game-boards/) for the boards a round can post to.
{% endif %}
