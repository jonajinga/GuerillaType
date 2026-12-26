## Background sounds

**Background sound** plays a steady sound under your typing and reading: noise, rain, a fan, or waves made in your browser, recordings of real places, or music. It never starts by itself: press **Play**.

### What you can choose

[**Background sound**](/settings/sound/#pref-bgSound) in Settings, Sound is Off at first. Its choices come in {% if bgSounds.stations.length %}four{% else %}three{% endif %} kinds.

{% guideChart "Background sounds of each kind", [["Stations", bgSounds.stations.length], ["Made in your browser", bgSounds.noise.length], ["Recordings of places", bgSounds.loops.length], ["Pieces of music", bgSounds.music.length]], "sounds", "Kind" %}

{% if bgSounds.stations.length %}- **Stations:** {% for s in bgSounds.stations %}{% if loop.last and not loop.first %}and {% endif %}{{ s.name }}{% if not loop.last %}{% if loop.length > 2 %}, {% else %} {% endif %}{% endif %}{% endfor %}. A station plays free music by the clock.
{% endif %}- **Made in your browser:** {% for s in bgSounds.noise %}{% if loop.last %}and {% endif %}{{ s.name }}{% if not loop.last %}, {% endif %}{% endfor %}. They download nothing and work offline.
- **Recorded:** {% for s in bgSounds.loops %}{% if loop.last %}and {% endif %}{{ s.name }}, {{ s.note }}{% if not loop.last %}; {% endif %}{% endfor %}.
- **Music:** **All music, shuffled**, or one of {{ bgSounds.music.length }} pieces.

A recording downloads from this site the first time you play it. Under the picker, a line says what is playing and who made it, with a link to the source. While **All music, shuffled** plays, **Next track** skips to the next piece.

{% if bgSounds.stations.length %}### Stations

A station keeps to the clock. Everyone who tunes in hears the same moment of the same piece, so you may join in the middle of one. When you pause and play again, you join what is on then, and there is nothing to skip.

Under the picker, a line says what is on, who made it, and what comes next. Between runs, the button in the corner of the typing page says the station and the piece.

{% endif %}{% if bgSounds.hosted.length %}{{ bgSounds.hosted.length }} of the stations' pieces come from this site's own data host, `{{ site.data.origin | replace("https://", "") }}`, one at a time as they play. If one does not load, the station is silent until its next piece, and the line under the picker says so.

{% endif %}{% if site.accounts.api %}No one listens to every piece before it joins. If one is wrong for typing, with a voice in it or a sudden noise, press **Not fit for typing** while it plays. The [contact page](/contact/) opens with its name filled in.

{% endif %}### Start it and stop it

Press **Play** in Settings, or in the **Sound** window of your picture's menu. The same button pauses it. With [**Start with my first key**](/settings/sound/#pref-bgFirstKey) on, the first key of a test starts the sound instead, with no press of Play. That switch starts off. Pausing the sound in a tab keeps it paused there.

### Stop after

[**Stop after**](/settings/sound/#pref-bgStopAfter) stops the sound 15 minutes, 30 minutes, 1 hour, or 2 hours after you press **Play**. It fades over the last 20 seconds, though on an iPhone music stops with no fade. The time goes on from page to page. It starts Off.

### Volume

[**Background volume**](/settings/sound/#pref-bgVolume) is apart from the key sounds' volume, and it starts at 30%. On an iPhone the phone's volume buttons set the music's volume, and the silent switch mutes every background sound but the music.

### From page to page

The sound goes on from where it was when you follow a link. Chrome and Edge let it go on by itself. Firefox and Safari wait for your first key, click, or tap on each new page, as any browser may after an address you typed. Then it goes on from the same spot.

On a page with no sound button of its own, a small one sits in the bottom left corner while the sound plays, so you can pause it anywhere. In [Zen reading](/guide/reading/) the button sits in the top left corner. Paused, it stays paused from page to page.

For key sounds, see [Key sounds](/guide/key-sounds/).
