## Key sounds

A key sound plays for each key you press, and an error sound plays for a wrong key. Sound starts off. You choose both in Settings, Sound, and nothing plays until you do.

### Choose a key sound

[**Sound theme**](/settings/sound/#pref-soundTheme) is the sound of a right key. Its first two choices are **Off** and **Your keyboard**. After them come {{ soundThemes.synthCount }} sounds made in your browser, which download nothing, and {{ soundThemes.recordedCount }} recordings.

{% guideChart "Key sounds of each kind", [["Made in your browser", soundThemes.synthCount], ["Recordings", soundThemes.recordedCount]], "sounds", "Kind" %}

{% set synths = [] %}{% for s in soundThemes %}{% if s.kind == "synth" %}{% set synths = (synths.push(s.name), synths) %}{% endif %}{% endfor %}The sounds made in your browser are {% for n in synths %}{% if loop.last %}and {% endif %}{{ n }}{% if not loop.last %}, {% endif %}{% endfor %}. The recordings are {% for s in soundThemes.recorded %}{% if loop.last %}and {% endif %}{{ s.name }}{% if not loop.last %}, {% endif %}{% endfor %}. Each recording downloads one small file from this site the first time you choose it, and Settings names who made it.

**Tune** makes each letter a note. The same letter is always the same note, no two notes clash, and each space moves to the next chord, so ordinary words make a tune in your own rhythm. A slip is a rest: with Tune on, the error sound plays only if **Error sound with the key sounds off** is on.

Press **Play a sample**, or type in the box under the picker, to hear a sound before you keep it.

### Your keyboard as a key sound

**Your keyboard** sounds like the keyboard you built in [the workbench](/guide/the-workbench/): a linear, tactile, or clicky feel, and a deeper sound for the space bar, Enter, Shift, and Backspace. The case your build wears colors the tone, or, without a build, the case of the keyboard {% if site.quarters.on %}on your desk{% else %}in use{% endif %}: wood is warm, metal is bright with a short ring, acrylic is bright and hollow, and plastic is as it is. A voice from the [Shop](/guide/supply-depot/) that your build wears, Deep, Quiet, or Typewriter, takes the place of the feel's own sound. It plays during a test, with your volume and your error sound.

[**Sound as a key comes up**](/settings/sound/#pref-soundRelease) adds a quieter sound as each key rises. It shows only when Your keyboard is the key sound, and it starts on.

### Error sounds

[**Error sound**](/settings/sound/#pref-errorSound) is what a wrong key sounds like, and it needs a key sound other than Off, unless the next switch is on.

| Choice | What you hear |
| --- | --- |
{% for e in errorSounds %}| {{ e.name }} | {{ e.note }} |
{% endfor %}

[**Error sound with the key sounds off**](/settings/sound/#pref-errorSoundAlone) plays the error sound on a wrong key even when the key sound is Off, so only mistakes make a sound. It starts off.

### Volume, warning, and buzz

- [**Volume**](/settings/sound/#pref-soundVolume) sets the key sounds, 50% at first. The background sound has its own volume; see [Background sounds](/guide/background-sound/).
- [**Time warning**](/settings/sound/#pref-timeWarning) plays a soft double tick, once in a run, 5, 10, or 15 seconds before a timed test ends. It needs a key sound other than Off.
- [**Buzz on a mistake**](/settings/sound/#pref-haptics) gives a short buzz when you press a wrong key, on a phone that can buzz, with the sound on or off. It starts off. With Your keyboard as the key sound, each key buzzes in a short pattern for its feel.

{% if site.gameSounds %}### The sounds of the games

[**Game sounds**](/settings/sound/#pref-gameSounds) are the games' own: a hit, a word destroyed, a life lost, a win. They start on, and [**Game volume**](/settings/sound/#pref-gameSoundVolume) sets how loud they are, 30% at first. [**Game music**](/settings/sound/#pref-gameMusic) follows the round in some of the games, with a [volume](/settings/sound/#pref-gameMusicVolume) of its own.
{% endif %}
### Mute everything at once

[**Mute all sounds**](/settings/sound/#pref-soundMuted) silences every sound at once and keeps your choices. The **Sound** switch in your menu does the same, and your picture's menu also has a **Sound** window with the key sound and its volume.
