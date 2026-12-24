<h2 id="sound-settings">Sound</h2>

These settings give each key you press a sound, and put a steady sound under your typing and reading. The sounds under your typing start off. A background sound never starts by itself: you press **Play**.
{% if site.gameSounds %}
The games are the exception: their own sounds and music start on.
{% endif %}
The [fireworks on a new best](/settings/after-a-run/#pref-bestSound) have a low sound of their own, which starts on.

### Key sounds and the error sound

| Setting | What it does | Choices |
|---|---|---|
| **[Mute all sounds](/settings/sound/#pref-soundMuted)** | Silences every sound at once and keeps your choices. | On or off. Starts off. |
| **[Sound theme](/settings/sound/#pref-soundTheme)** | The sound of each key you press. {{ soundThemes.synthCount }} of the themes are made in your browser and download nothing. The other {{ soundThemes.recordedCount }} are recordings, and each downloads one small file from this site the first time you choose it. Press **Play a sample**, or type in the box under the picker, to hear a theme before you keep it. Told in [Key sounds](/guide/key-sounds/). | Off, Your keyboard, then the themes. Starts off. |
| **[Error sound](/settings/sound/#pref-errorSound)** | What a wrong key sounds like. It needs a sound theme other than Off, unless Error sound with the key sounds off is on. Told in [Key sounds](/guide/key-sounds/). | {% for d in errorSounds %}{{ d.name }}{% if not loop.last %}; {% endif %}{% endfor %}. |
| **[Sound as a key comes up](/settings/sound/#pref-soundRelease)** | With the key sound Your keyboard, adds a quieter sound as each key comes up. The row shows only then. Told in [Key sounds](/guide/key-sounds/). | On or off. Starts on. |
| **[Error sound with the key sounds off](/settings/sound/#pref-errorSoundAlone)** | Plays the error sound on a wrong key even with the sound theme Off, so only mistakes make a sound. | On or off. Starts off. |
| **[Volume](/settings/sound/#pref-soundVolume)** | How loud the key sounds are. | A slider. Starts at 50%. |
| **[Time warning](/settings/sound/#pref-timeWarning)** | A soft double tick, once in a run, before a timed test ends. It needs a sound theme other than Off. | Off; 5 seconds before a timed test ends; 10 seconds before; 15 seconds before. Starts at Off. |
| **[Buzz on a mistake](/settings/sound/#pref-haptics)** | A short buzz when you press a wrong key, on a phone that can buzz, with or without sound. With Your keyboard as the key sound, each key buzzes in a short pattern for its feel. | On or off. Starts off. |
{% if site.gameSounds %}| **[Game sounds](/settings/sound/#pref-gameSounds)** | The sounds of the [games](/guide/games/): a hit, a word destroyed, a life lost, a win. They begin with the first key you type in a round. The same switch is on every game's start screen and in its pause menu. | On or off. Starts on. |
| **[Game volume](/settings/sound/#pref-gameSoundVolume)** | How loud the games' sounds are, apart from the key sounds. | A slider. Starts at 30%. |
| **[Game music](/settings/sound/#pref-gameMusic)** | Music that follows the round in Typing Race, Boss Battle, and Keep the Fire: soft at first, a pulse when danger is near, and quicker at the last. It begins with your first key, and is silent while a background sound plays. | On or off. Starts on. |
| **[Game music volume](/settings/sound/#pref-gameMusicVolume)** | How loud the music is, apart from the games' sounds. | A slider. Starts at 30%. |
{% endif %}
### The steady sound under your typing

| Setting | What it does | Choices |
|---|---|---|
| **[Background sound](/settings/sound/#pref-bgSound)** | A steady sound under your typing and reading: noise, rain, a fan or waves made in your browser, recordings of real places, or music, from a station, one piece, or all of it shuffled. The sounds made in your browser download nothing and work offline, and a recording downloads from this site the first time you play it. Told in [Background sound](/guide/background-sound/). | A list of sounds. Starts off. |
| **[Play](/settings/sound/#bg-play)** | Starts the background sound, and reads **Pause** while it plays. It works once a sound other than Off is chosen. | A button. |
| **[Next track](/settings/sound/#bg-next)** | Skips to the next piece. It shows only while All music, shuffled is playing. | A button. |
| **[Background volume](/settings/sound/#pref-bgVolume)** | The volume of the background sound, apart from the key sounds'. On an iPhone the phone's volume buttons set the music's volume, and the silent switch mutes every background sound but the music. | A slider. Starts at 30%. |
| **[Start with my first key](/settings/sound/#pref-bgFirstKey)** | The first key of a test starts the background sound, so you press no **Play**. | On or off. Starts off. |
| **[Stop after](/settings/sound/#pref-bgStopAfter)** | The background sound fades and stops this long after you press **Play**. | Off, 15 minutes, 30 minutes, 1 hour, or 2 hours. Starts off. |

How the sound goes on from page to page is told in [Background sounds](/guide/background-sound/).
