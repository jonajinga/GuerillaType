# Background sound: a plan

A research note and plan, written on 7 November 2026 from the owner's request of the same day: "TypersGuild allows for background tracks to be played (think brown noise, open source music, etc.). Make a plan to implement that cleanly and professionally."

**Scope.** A sound that plays under the typing: noise made in the browser, recorded ambience (rain, a forest), and music. It covers what other sites offer, where the sounds can come from and under which licenses, how the files are delivered, how the player behaves, where its controls live, the credits, the costs, and the decisions only the owner can make. It changes nothing on the site. Another agent folds this note into `notes/reading-features-plan.md` together with the plans for typing Wikipedia and for highlights and notes; the reader is one of the pages that gets the player.

**Name.** "Background sound" throughout, to sit beside "Background picture" and "Key sound". A recorded piece of music is a "track". Nothing on the site may claim that a sound improves focus or speed: no study on the site backs that, and the copy guide forbids hype.

**How it was checked.**

- TypersGuild, on 7 November 2026, signed out, with a plain `curl`: the home page, `/pricing`, `/faq`, `/llms.txt`, `/mechanical-key-sounds` and one book page (`/books/alice-in-wonderland`), plus the 44 script files that book page loads, searched for the words of the feature. Nothing was run in a browser and nothing behind a sign-in was seen. Its code was read only to learn what the feature holds; none of it is used here.
- MonkeyType: from `notes/monkeytype-settings-parity.md` (checked 1 November 2026), not again.
- Licenses: each candidate's own page, on 7 November 2026: Free Music Archive track pages, OpenGameArt item pages, Wikimedia Commons file pages (read through the Commons API, which returns the license template on each file page), Internet Archive item metadata, Incompetech's license page, the Open Goldberg Variations site and Pixabay's license summary. Musopen's own site answered 403 to a plain request, so its recordings were checked where they are republished (Commons, Internet Archive).
- Platform facts: Cloudflare's Pages limits page, Chrome's autoplay policy, caniuse for Opus.
- GuerillaType: this worktree at `cdd1a65` (origin/main): `src/assets/js/engine/sounds.js`, `src/sw.njk`, `src/_headers`, `src/settings.njk` (Sound section), `src/assets/js/pages/quick-settings.js`, `src/_includes/partials/practice/typing-shell.njk`, `src/license.md` and `THIRD-PARTY-NOTICES.md`. The build in `/home/user/GuerillaType/_site` (1 November) has 9,777 files.

---

## In short

**Recommendation.** Build it in three steps, all free, all off until a person presses play:

1. **Noise made in the browser** (white, pink, brown, and three textures: rain, fan, waves). No file is downloaded, so it costs no weight and works offline. About 3 days.
2. **Recorded ambience** (rain, a forest, perhaps a fire or a cafe) from CC0 recordings, as short loops that crossfade into themselves. About 2.5 MB in all. About 2 days.
3. **Music**: 8 to 12 calm tracks, CC0 first (HoliznaCC0's lo-fi, The Cynic Project's ambient piano, Kimiko Ishizaka's Open Goldberg Variations, Musopen's Chopin nocturnes), Kevin MacLeod's CC BY 4.0 pieces only to fill a gap. About 25 to 30 MB, streamed, never all at once. About 3 days.

Before step 1, half a day of measurement on real browsers and phones (step 0), because the honest answers to "does it keep playing on the next page" and "does the iPhone's silent switch mute it" differ by browser.

**The player.** One choice (off, a noise, an ambience, or music), its own volume (separate from key sounds, 30% at first), play and pause, and a line that names what is playing and who made it. It lives in Settings (Sound) and in the practice page's More menu, and while something plays, a small play and pause button sits in the practice and reader toolbars. It plays on the typing pages: practice (zen included), lessons, drills, your texts and the reader. Because the site is many pages, the sound stops when a page is left. The next typing page offers to resume with one press, and anyone who asks for it in Settings can have it start again with their first key.

**Total.** About 9.5 days of work, 0 to about 32 MB of new files (depending on how much music), no new service, and no change to the rule that nothing downloads before it is asked for.

---

## 1. What other sites offer

### TypersGuild (checked 7 November 2026)

- **What is promised.** Its paywall copy, in the script for the book page, lists `ambient_sounds` among the paid features, beside highlights, notes and advanced stats: "Focus with ambient sound", "Type to rain, a cafe, or white noise.", "Ambient sounds while you type". Premium costs $4.99 a month or $47.99 a year (`/pricing`).
- **What ships.** The sound list in the same scripts holds one sound:
  - `rain`, labeled "Rain", "Soft indoor rain with distant thunder.", marked `access: "free"`.
  - One MP3 of 4,189,622 bytes (`/audio/ambient/soft-rain-distant-thunders.mp3`), served from its own site, fetched with `cache: "force-cache"`, with a cache version in the row.
  - Credited to a Pixabay page under the "Pixabay Content License".
  - The choice is "off" or "rain"; the default is "off".
- **Where.** A button named `ambient-noise-button` on the typing surface (the script calls it the "slate"). With a premium badge, a click on a locked item opens the subscribe dialog.
- **Not seen.** A volume of its own, a mix with key sounds, music, or any sign that it keeps playing across pages. TypersGuild is a single-page app (Next.js), so a sound there can outlive a change of page; GuerillaType's pages are real pages, which matters in section 4.3.
- **The license it uses.** Pixabay's summary says "You cannot sell or distribute Content (either in digital or physical form) on a Standalone basis", Standalone meaning content "in substantially the same form as it exists on our website". A loop served as a file is close to that. It is not a Creative Commons license and does not fit this site's rule (CC0 first, CC BY with credit). Nothing from Pixabay is proposed here.

### MonkeyType

Four sound settings: volume, a sound on each key (26 sounds), a sound on an error, and a time warning (`notes/monkeytype-settings-parity.md`, section "sound"). No background sound or music.

### Others, briefly

- **Nitro Type** plays music during a race, and the race window has icons that mute the music and the effects (Computer Hope's Nitro Type guide). It has no choice of track that I could find.
- **Ambient mixers** that are not typing sites, such as neal.fun's Ambient Chaos and Moodist, let a person layer several sounds, each with its own volume. That is a useful idea for later (section 8, question 7), but it is a larger interface than a typing site needs at first.
- **Mavis Beacon Teaches Typing** (desktop software) lets a person choose built-in music or an audio file of their own (its help pages, found by search).

**What GuerillaType can do better.** Everything is free, as the donations-only rule requires. It offers more than one sound, and the noise downloads nothing. Every recording is CC0 or CC BY, credited where it plays. The controls are labeled and reachable by keyboard.

---

## 2. Where the sounds come from

### 2.1 Made in the browser (no files)

These are written fresh for this site, the way the key sounds are. Nothing is copied from any project.

| Sound | How it is made | Convincing? |
|---|---|---|
| White noise | Random samples, flat spectrum. | Yes |
| Pink noise | Spectrum falling 3 dB per octave. | Yes |
| Brown noise | Spectrum falling 6 dB per octave (a deep rumble). | Yes |
| Rain | A soft pink bed, a high hiss, and many short filtered clicks at random times and pitches for drops. | Fair. A recording is better (2.2). |
| Fan | Brown noise through a low-pass filter, a faint hum at the blade rate, and a very slow wobble in level. | Yes |
| Waves | Pink noise whose level and brightness rise and fall in slow, uneven swells of 6 to 12 seconds. | Yes |
| Cafe | Murmur and clinks could be faked with filtered noise, but they sound artificial. | No. Recording only, or not at all. |

**The method for white, pink and brown.** Build one buffer of about 24 seconds (2^20 samples) in the frequency domain: each frequency gets the right strength (flat, 1/f or 1/f²) and a random phase, and an inverse FFT turns it into sound. A buffer made that way repeats with no seam by construction, so it loops forever with no click and no audible repeat. Each ear gets its own buffer, so the noise sounds wide rather than in the middle of the head. Building it takes a fraction of a second, once, on the first press of play (in a worker, so the page never stutters). The memory cost is about 8 MB while playing. The FFT is about 40 lines written here.

**The textures** (rain, fan, waves) run on top of that noise with a few filters and gain changes scheduled ahead, the way `sounds.js` schedules key sounds. The parameters are tuned by ear and kept in one table.

**Level.** Each noise is set to the same loudness as the recorded loops and the music, so changing the choice does not jump in volume.

### 2.2 Recorded ambience

Short CC0 loops, cut and crossfaded. Every license below was read on the item's own page on 7 November 2026.

| Candidate | Source page | Author | License (as the page states it) | What it is |
|---|---|---|---|---|
| Rain (loopable) | https://opengameart.org/content/rain-loopable | Ylmir | CC0 | Four rain loops of 25 to 45 s, recorded at a window; MP3 192 kbps and Ogg 160 kbps zips (3.2 MB, 2.7 MB). |
| Forest Ambience | https://opengameart.org/content/forest-ambience | TinyWorlds | CC0 | A forest loop made for Ludum Dare 29; "It loops seamlessly"; MP3, 716.7 KB. |
| AMB Rain Loop 1 | https://opengameart.org/content/amb-rain-loop-1 | Kresiek The Furry | CC0 | A rain loop; the author says "it's not the best quality". Second choice. |
| Rain on Window Loop | https://opengameart.org/content/rain-on-window-loop | alxl | CC-BY 4.0, CC-BY 3.0, OGA-BY 3.0 and CC0 all listed; the notice reads "Available under CC0; attribution is appreciated but not necessary." | 11 s of rain on a window, WAV. Too short to loop without the repeat showing. |
| 30 CC0 SFX loops | https://opengameart.org/content/30-cc0-sfx-loops | rubberduck | CC0 | Machines, noise, water, rain; loops of up to 8 s. Too short. |

**Not found yet:** a CC0 cafe and a CC0 fireplace of good quality. freesound.org has many CC0 field recordings, but its downloads need an account, and in November its servers refused this machine (THIRD-PARTY-NOTICES.md, "Recorded key sounds"). The owner could download a few CC0 recordings from Freesound by hand (question 6). Wikimedia Commons is the other place to look: its API answered once today and then refused, as it did on 2 November, so its rain and cafe files are not listed here.

### 2.3 Music

CC0 first, then CC BY with an easy credit. Nothing NonCommercial (NC), NoDerivatives (ND) or ShareAlike (SA): the site cuts and re-encodes every file, which is a change. ND forbids that, and SA would bind the cut to SA terms.

| Candidate | Source page | Creator | License (as the page states it) | Length and feel |
|---|---|---|---|---|
| Washed Up | https://freemusicarchive.org/music/holiznacc0/ocean-memory-lo-fi-chill/washed-up/ | HoliznaCC0 | "licensed under a CC0 1.0 Universal License" | 3:54, lo-fi |
| Calm Currents (Lofi, Relax, Calm) | https://freemusicarchive.org/music/holiznacc0/public-domain-lofi/calm-currents-lofi-relax-calm/ | HoliznaCC0 | "licensed under a CC0 1.0 Universal License" | 2:27, lo-fi |
| The album "Public Domain Lofi" (about 20 tracks: Peaceful Drift, Tranquil Mindscape, Lucid, Tokyo Sunset, Theta Frequency and others) | https://freemusicarchive.org/music/holiznacc0/public-domain-lofi | HoliznaCC0 | Album text: "This music is completely Public Domain, so use it how you want!" Each track's page must be read before use, as for the two above. | lo-fi |
| Calm Piano 1 (Vaporware) | https://opengameart.org/content/calm-piano-1-vaporware | The Cynic Project (cynicmusic) | CC0; the notice asks for "The Cynic Project / cynicmusic.com / pixelsphere.org" | Pads and a slow piano melody; MP3 6.6 MB |
| Calm Ambient 2 (Synthwave 15k) | https://opengameart.org/content/calm-ambient-2-synthwave-15k | The Cynic Project | CC0, same notice | Ambient pads; MP3 8.3 MB. The author himself mentions "some annoying plucky sound". |
| Another August | https://opengameart.org/content/another-august | The Cynic Project | CC0, same notice ("CC0 Public Domain music from my game Pixelsphere") | Serene ambient; MP3 8.3 MB |
| Open Goldberg Variations (Bach, BWV 988): the Aria and the slower variations | Commons, e.g. "File:Kimiko Ishizaka - J.S. Bach- -Open- Goldberg Variations, BWV 988 (Piano) - 01 Aria.mp3"; https://www.opengoldbergvariations.org/ | Kimiko Ishizaka (piano), J. S. Bach | Commons: CC0 on every file checked (ten). The project's site: "free of copyright (all uses allowed)". | Solo piano |
| Chopin nocturnes (Musopen) | Commons, e.g. "File:Chopin- Nocturne op. 37 no. 1.ogg", "File:Chopin - Nocturne-op-55-no-1.ogg", "File:Chopin - Nocturne Op. 15 no. 1 in F major.ogg", "File:Frederic Chopin - nocturne no. 1 in b major, op. 62.oga" (Olga Gurevich) | Musopen's performers | Commons: CC0 on these. But "File:Chopin, Nocturne in C-sharp minor, Op. Posth.ogg" is CC BY 3.0, so each file is read on its own. Internet Archive's "Musopen - The Complete Works of Frédéric Chopin (FLAC)" says CC0, but a private account uploaded it, not Musopen. | Solo piano, 3 to 8 min |
| Meditation Impromptu 01, 02; Clean Soul; Fresh Air; Dreamer | https://incompetech.com (catalog entries USUAN1100163, USUAN1100162, USUAN1300033, USUAN1500084, USUAN1600043) | Kevin MacLeod | Incompetech's license page, under its free "Creative Commons" option: "No charge. Requires that you credit the music." Its generator writes: `"Title" Kevin MacLeod (incompetech.com) Licensed under Creative Commons: By Attribution 4.0 http://creativecommons.org/licenses/by/4.0/` | 3:24 to 5:07, catalog feel "Calming, Relaxed" |

**Recordings of public-domain music.** Bach and Chopin are long out of copyright, but a recording has its own copyright, held by the performer or the label, for decades. A recording is free only when its maker frees it, as Kimiko Ishizaka and Musopen did. The rows above rest on the recording's license, not the composer's dates.

**Internet Archive's old 78s.** In the United States, sound recordings published before 1926 entered the public domain by 1 January 2026 under the Music Modernization Act, but that is not true in every country, and the surface noise of a 78 does not suit a calm background. Not proposed.

**Musopen directly.** musopen.org refused a plain request today. Its downloads have been limited for visitors who are not members. The Commons copies, each with its own license and a link back to Musopen, are the safer source.

**Proposed first set** (owner to choose, question 3): four lo-fi tracks by HoliznaCC0, two ambient pieces by The Cynic Project, the Goldberg Aria and two slow variations, and two or three Chopin nocturnes. All CC0, about 10 tracks and 25 to 30 MB at the bitrates in section 3. Kevin MacLeod's pieces are kept in reserve.

---

## 3. Delivery

### 3.1 Formats

- **Music: AAC-LC in `.m4a`, 96 kbps stereo** (about 0.72 MB a minute). Every current browser plays it, old iPhones included. Opus is smaller for the same quality, but caniuse lists Safari's support as only partial before iOS 18.4, and partial on macOS today, so it would have to ship beside AAC. Two copies of every file is more work and weight for little gain. ffmpeg on the build machine has both the `aac` and `libopus` encoders.
- **Ambience: AAC-LC `.m4a`, 80 kbps stereo**, 45 to 60 seconds a loop, about 0.5 to 0.6 MB each.
- **Not MP3.** Each MP3 starts with a few milliseconds of encoder silence that decoders do not all remove (`sounds.js` already works around this for the key sounds). For music that does not matter. For loops it would, which is one more reason to crossfade (3.3).
- **Loudness.** Every file is evened to the same loudness, measured over the whole piece (ffmpeg's `loudnorm`, two passes), and the noise is set to match, so that changing the choice never jumps.

### 3.2 Streaming or downloading

- **Music streams.** A track plays through an `<audio>` element made only when play is pressed, with `preload="none"`, so the browser fetches it in parts (range requests) as it plays. A track a person never plays is never fetched, and a long track starts at once.
- **Ambience downloads whole.** A loop is fetched once (about 0.6 MB), decoded and played from memory. That is the only way to join its end to its start smoothly. While playing, a decoded minute of stereo takes about 21 MB of memory; it is freed when stopped.
- **Noise downloads nothing.**
- **Save-Data.** `prefers-reduced-data` is not shipped in any browser without a flag, so it cannot be relied on. The site already reads `navigator.connection.saveData` (`src/assets/js/prefetch.js`). When it is on, the music and ambience rows show their size ("Washed Up, 2.8 MB") and the noise rows say they download nothing. Nothing else changes: a person who presses play has asked for it.

### 3.3 Gapless looping

- **Noise.** Gapless by construction (2.1).
- **Ambience.** Two copies of the decoded loop play in turn, each fading in over the last 2 seconds of the other (an equal-power crossfade, scheduled ahead on the audio clock). This hides any seam and any encoder padding, whatever the browser's decoder does. The cutting script also bakes a crossfade into each file, so the join is smooth even before the runtime crossfade.
- **Music** is not looped track by track. The player moves to the next track in a shuffled order when one ends. A breath between tracks is normal for music.

### 3.4 Caching and the service worker

The service worker's last rule (`src/sw.njk`, "Cache-first for everything else") would catch audio files today, and that is wrong for them in three ways:

1. An `<audio>` element asks for ranges, and the answer to a range is a 206. `cache.put()` refuses a 206, so the worker would try and fail on every piece of every track.
2. The worker's runtime cache is named for the build (`gt-runtime-` plus `cssVersion`) and deleted at each deploy, so a cached track would be fetched again after every push to main, several times a day.
3. Safari is strict about range answers for media, and a full 200 from the cache in answer to a range request is a known source of trouble there.

**So:** a new rule passes `/assets/audio/` straight to the network, as the worker already does for `/og/` and `/assets/vendor/`. A new `src/_headers` rule gives `/assets/audio/*` a year's `immutable` cache, as `/assets/sounds/*` has. Each file carries a number in its name (`washed-up-1.m4a`), and a changed file gets the next number, so a file at an address never changes. The browser's own cache then keeps a played track for a year, across deploys, with no worker code.

**Offline.** Noise works offline. A track or loop played before is usually still in the browser's cache, but nothing promises that. A "keep for offline" button would need range handling in the worker. Not proposed (question 9).

### 3.5 Cloudflare Pages limits and the weight budget

- Pages allows 25 MiB per file and 20,000 files per site on the free plan (Cloudflare's Pages limits page). The 1 November build has 9,777 files. A dozen tracks change neither number much.
- **Budget:** no file over 8 MiB (a track over about 10 minutes is cut or left out; Incompetech's "Dewdrop Fantasy" runs 34:58 and is not a candidate), and 40 MiB in all for `/assets/audio/`. A gate checks both (section 6).
- **Bandwidth.** The limits page states no limit on static requests. A person who plays every track downloads about 30 MB once in a year. A person who never presses play downloads nothing.
- **The repository.** Git keeps every version of every file forever, so 30 MB of music makes every clone 30 MB larger, for good. If the catalog grows past about 50 MB, a Cloudflare R2 bucket on its own address would be better. R2 brings a cross-origin host, CORS headers for the ambience loops and a second place to deploy, so it is not worth it at this size (question 8).

### 3.6 Lazy loading

- No audio script loads on a page until it is needed. A small module (about 3 KB) draws the toolbar button and the More menu item. The engine (noise generators, loop player, music player, about 8 KB) is imported on the first press of play, or on the first key when "start with my first key" is on.
- No `AudioContext` is created before a press or a key, as `sounds.js` already ensures (its `activated()` check), so the look gate's "no autoplay warning" stays true.
- No file is fetched before play. The new gate checks that the practice page makes no request under `/assets/audio/` until play is pressed.

---

## 4. Behavior

### 4.1 The player

- **One choice**, grouped in the picker:
  - Off.
  - Made in your browser: white noise, pink noise, brown noise, rain, fan, waves.
  - Recorded: rain, forest (and more as found).
  - Music: each track by name, and "All music, shuffled".
- **Play and pause.** One button, a toggle (`aria-pressed`), named "Background sound". Pause fades out over half a second and play fades in over a second, so nothing starts or stops with a jolt.
- **Volume**, its own slider, 30% at first, separate from the key sound volume. Key sounds are short and sharp and the background is steady, so one volume for both would always be wrong for one of them.
- **Next track**, for music only.
- **The now-playing line**, as text under the controls: "Washed Up by HoliznaCC0. CC0." with a link to the source page. For CC BY: "Meditation Impromptu 02 by Kevin MacLeod (incompetech.com). CC BY 4.0. Shortened and re-encoded." For noise: "Brown noise, made in your browser."
- **Mix with key sounds: no ducking.** Lowering the background on each key makes it pump in time with the typing, which is the opposite of calm. Lowering it for a whole run adds a rule a person has to discover. Two volumes are enough (question 5).
- **Stop timer: not at first.** A typing run is minutes long, and a person can press pause. If people ask, a "stop after 25 or 50 minutes" choice with a 10-second fade is half a day of work (phase 4).
- **When a run ends,** the sound keeps playing. It is a background, not part of the run.
- **When the tab is hidden,** it keeps playing; the person chose it. Phones may stop it anyway (4.4).

### 4.2 Shared audio

`sounds.js` makes its own `AudioContext` (`ensureCtx()`, `latencyHint: "interactive"`). The background uses the same context, through a small new module (`engine/audio-context.js`) that both import, with two gain stages: key sounds and background. iOS limits how many contexts a page may hold, and one context keeps one audio session. Music plays through an `<audio>` element, not through the context (4.4 explains why). When nothing is playing, the context is suspended, so the audio hardware can sleep and save battery. `live()` in `sounds.js` already resumes it before a key sound.

### 4.3 Across pages: the honest trade-offs

GuerillaType is many real pages. When a person follows a link, the browser throws the old page away, and any sound in it stops. The options:

| Option | What it means | For | Against |
|---|---|---|---|
| A. Typing pages only, with a resume (recommended) | The player lives on practice (zen included), lessons, drills, your texts and the reader. Leaving one stops the sound. The next typing page shows the toolbar button in its "paused" state with the now-playing line, and one press resumes. With "Start with my first key" on (off at first), the first key of the next run starts it. A key press counts as a gesture, so no browser blocks it. | Small, fits the site as it is, no surprise sound on a page that is not for typing, honest. | A pause at each page change. Moving between typing pages costs one press, or nothing with the first-key choice. |
| B. Every page, resuming on its own | A small player on every page that tries to resume after each navigation. | Sound follows the person everywhere, where allowed. | Chrome allows sound on a later page once "the user has interacted with the domain" (Chrome's autoplay policy), so it would often work there. Safari and Firefox are stricter and often refuse. The result would work in one browser and not another, still with a gap at each page, plus a resume button on every page for the browsers that refuse. |
| C. A pop-out player window | "Open the player in its own window": a small same-site page in a separate window that keeps playing while the main tab moves. | Truly continuous, in every browser. | A second window to manage. Popup blockers. Poor on phones, where it becomes a second tab. Document Picture-in-Picture (Chrome, desktop) does not help: its window closes when the page that opened it navigates. |
| D. Make the site a single-page app | Intercept every link and swap content in place, as TypersGuild does. | Continuous everywhere. | A rewrite of navigation, history, focus and every page's start-up for one feature. It would break the offline and upgrade guarantees the gates check. Not worth it. |

**Back and forward.** A page restored from the browser's back-forward cache comes back with its sound paused. On `pageshow` it shows the resume state, the same as A.

**Media Session.** For music (an `<audio>` element), `navigator.mediaSession` gives the track and artist to the system. The lock screen, a phone's notification shade and a keyboard's media keys can then play, pause and skip, with the site's icon as artwork. Chrome shows this only for media elements, so noise made with Web Audio gets no system controls. That is acceptable; a page could fake it with a silent `<audio>`, but that is a hack and is not proposed.

### 4.4 Phones

What is known, and what step 0 must measure on real devices:

- **iPhone, silent switch.** Web Audio follows the ring and silent switch, so with the switch on silent, the noise and the loops are muted, as the key sounds are today. An `<audio>` element plays regardless, so music plays. WebKit has an early version of the W3C Audio Session API (`navigator.audioSession`). Whether setting its type to "playback" lets Web Audio play through the silent switch must be tried on an iPhone before the site relies on it. Until then, the Settings hint says so plainly: "On an iPhone, the silent switch mutes sounds made in your browser."
- **iPhone, volume.** iOS does not let a page set an `<audio>` element's volume; the phone's buttons rule it. Routing music through Web Audio would make the slider work, but would also put music under the silent switch. Proposal: on iOS, leave music on the element and say under the slider "On an iPhone, use the phone's volume buttons for music." Step 0 confirms.
- **Background and locked screen.** Mobile browsers often suspend Web Audio when the screen locks or another app comes forward. An `<audio>` element with Media Session usually keeps going on Android and may on iOS. The site does not promise either; it resumes cleanly when the page returns (the context's state change shows the paused button).
- **Battery.** A running context keeps the audio hardware awake. It is suspended whenever nothing plays.

### 4.5 Accessibility

- **No sound on load, ever.** Sound starts only from a press of play, or from the first key when the person has turned on "Start with my first key". That meets WCAG 1.4.2 (Audio Control): there is always a pause button and a separate volume, and nothing starts by itself.
- **Screen readers.** A background sound can mask speech. The volume starts low (30%), and the Settings hint says the sound can be paused from the More menu at any time. The toolbar button is in the Tab order and is never inside the typing input's key capture (`input-capture.js` skips menus and buttons).
- **Labels.** The picker is a labeled `<select>` with `<optgroup>`s (as Sound theme is). The volume is a labeled range with `aria-valuetext` ("30%"). The toggle has `aria-pressed`. The now-playing line is plain text; a change of track is announced once through a polite status, and nothing is announced while it plays.
- **Keyboard.** Everything is reachable by Tab, and the More menu item follows the menu pattern quick-settings.js already uses. A keyboard shortcut is not proposed; the site's shortcuts are few and each has a reason.
- **Reduced motion.** Irrelevant: the player has no animation beyond the menu's own.
- **Icons.** Lucide only. `play`, `pause`, `volume-2` and `timer` are in `src/assets/img/icons/` already. `music`, `volume-x`, `cloud-rain` and `waves` would be added from lucide-static the same way the others were.

### 4.6 Where the controls live

- **Settings, Sound section:** a new group "Background sound" after the key sound group. It holds the picker, Play and Pause, the volume, "Start with my first key" (off), the now-playing line with its credit, and the hints about size and phones. The section's subtitle "Sounds for each key, for a mistake and for the end of a timed test. Sound starts off." becomes "Sounds for each key, for a mistake, for the end of a timed test, and a background sound. Sound starts off." If a gate pins that sentence, the gate changes in the same commit.
- **Quick settings (the practice page's More menu):** the owner decided on eight items on 1 November. Proposal: rename the "Key sound" item to "Sound" and give its submenu two short lists, key sound and background sound (Off, Brown noise, Rain, Music shuffled, and the one in use), plus the background volume and Play or Pause. That keeps the item count at eight (question 4). The More menu hides this group during a run, as it does now, so the toolbar button is how a person pauses mid-run.
- **The toolbar button:** shown on the typing pages only while a background sound is chosen and was playing (or is playing). It is one Lucide icon button (`volume-2` playing, `volume-x` paused) beside More. It fades with focus mode, like the rest of the toolbar.
- **The reader:** the same button in the reader's toolbar. The reader on main has no zen mode yet. When the reading plan adds one, the button stays reachable there, as it does in practice zen.

### 4.7 Saved choices

- **Profile preferences**, saved through `util/pref-write.js` like the key sound, so they follow a profile and sync with an account: `bgSound` ("off" at first), `bgVolume` (0.3), `bgFirstKey` (false). The background keys are added to `SOUND_KEYS` beside `soundTheme`.
- **Per tab, not saved for good:** whether it was playing when the page was left (`sessionStorage`, read inside `try`). That is what makes the next typing page offer a resume rather than start silently.
- **No analytics event** (question 10).

---

## 5. Credits

- **`THIRD-PARTY-NOTICES.md`:**
  - A row in the top table: "Background sound: N recordings from ..., CC0 (n) and CC BY 4.0 (m)". The counts come from the data, not typed by hand.
  - A new section, "Background sound", in the form of "Recorded key sounds". Each file gets its source page, author, license (quoted as the page states it), the date checked, the source file name, and what was changed: the cut points, the crossfade, the loudness change, the re-encoding.
  - The Cynic Project's requested credit line, quoted as given.
- **`/license/`:** a "Background sound" item generated from the same data as the Settings picker (a new `src/_data/bgSounds.js` reading the catalog, as `soundThemes.js` reads `SOUND_THEMES`). It names each track, its creator, its source page and its license. CC BY rows also say "changed: shortened and re-encoded", which CC BY 4.0 asks for. It says "Each file is downloaded only when you play it", which is true in both builds.
- **The now-playing line** (4.1) names the track and its creator wherever it plays, with a link to the source. For CC BY that is the credit "reasonable to the medium" the license asks for. The /license/ page and the notices carry the full record.
- **CHANGELOG.md:** one entry per phase.

---

## 6. How it is built

**Files** (names indicative):

- `src/assets/js/engine/audio-context.js`: the shared, lazily created context (moved out of `sounds.js`, which imports it).
- `src/assets/js/engine/bg-sound.js`: the catalog (`BG_SOUNDS`, rows like `SOUND_THEMES`: id, name, kind `noise` / `loop` / `music`, file, bytes, seconds, credit), plus start, stop, volume, next and state.
- `src/assets/js/engine/bg-noise.js`: the FFT, the colored-noise buffers and the rain, fan and waves textures, run in a worker for the buffer build.
- `src/assets/js/bg-sound-ui.js`: the toolbar button, the now-playing line and the resume state.
- `src/assets/audio/`: the files.
- `scripts/make-bg-audio.mjs`: from the source files (kept out of the repository), the cut, the crossfade, `loudnorm` and the encode, with each step recorded in a table the notices quote.

**Gate:** `scripts/check-bg-sound.mjs`, `npm run bg-sound`.

- *Node half:*
  - Every catalog row has a file that exists, under 8 MiB, with all of `/assets/audio/` under 40 MiB.
  - Every row has a credit with a license in the allowed set (CC0 1.0, CC BY 3.0, CC BY 4.0), a source URL and a check date.
  - Every file has a section row in THIRD-PARTY-NOTICES.md.
  - No license string contains NC, ND or SA.
  - The noise generator's spectrum falls by the right slope (0, 3 and 6 dB per octave, within tolerance), and its buffer joins its end to its start with no step.
- *Browser half:*
  - The practice page loads with no request under `/assets/audio/` and no `AudioContext`.
  - Play creates the context, and the background gain follows its own volume while the key sound volume is untouched.
  - Leaving the page and coming back shows the resume state, not sound.
  - Every control has an accessible name and is reachable by Tab.
  - The service worker never stores a file under `/assets/audio/`.
  - The music player asks for ranges (206) and plays.

**Other gates touched:** `look` (no autoplay warning), `upgrade` (an old page with the old worker meets the new audio rule), the Settings and quick-menu gates (the new group and the renamed item), `voice` (the new copy), `screen-reader`.

---

## 7. Phases and costs

| Phase | What | Work | New weight |
|---|---|---|---|
| 0. Measure | On Chrome, Firefox and Safari (desktop), and on an iPhone and an Android phone: resume after a same-site page change, the silent switch with Web Audio and with `<audio>`, `navigator.audioSession`, play with the screen locked, and Media Session. A short table in this note. | 0.5 day | none |
| 1. Noise | The shared context, the noise engine (white, pink, brown, rain, fan, waves), the Settings group, the More menu change, the toolbar button, resume, preferences, the gate's node half and most of its browser half, copy and changelog. | 3 days | about 11 KB of script, loaded only on play |
| 2. Recorded ambience | The cutting script, 2 to 4 loops (rain and forest at least), the crossfading loop player, the service worker rule and `_headers`, the notices section, the /license/ item and the now-playing line. | 2 days | about 2.5 MB |
| 3. Music | 8 to 12 tracks, the streaming player, shuffle and next, Media Session, the iOS volume note, credits and the rest of the gate. | 3 days | about 25 to 30 MB |
| 4. Later, if wanted | A stop timer; two layers at once (noise under music), each with its own volume; a cafe or fire if a CC0 recording is found. | 1 day | small |
| **Total** | | **about 9.5 days** | **about 28 to 33 MB** |

**Running cost:** none. Pages serves static files without a stated limit, and nothing new runs on a server.

---

## 8. Questions for the owner

1. **How much to build first?**
   - (a) Noise only (phases 0 and 1).
   - (b) Noise and recorded ambience (0 to 2).
   - (c) All three (0 to 3).

   *Recommendation: (c), shipped in that order. Noise alone already beats TypersGuild's one rain loop, and each phase stands on its own.*
2. **Where does the sound play?**
   - (a) Typing pages only, with a one-press resume on the next one.
   - (b) Every page, resuming on its own where the browser allows.
   - (c) Also a pop-out player window for those who want it truly continuous.

   *Recommendation: (a). It works the same in every browser and never surprises anyone on a page that is not for typing. Add (c) later only if people ask.*
3. **Which music?**
   - (a) CC0 only: lo-fi (HoliznaCC0), ambient piano (The Cynic Project), classical piano (Open Goldberg, Musopen's Chopin).
   - (b) Also Kevin MacLeod's CC BY 4.0 pieces.
   - (c) No music, noise and ambience only.

   *Recommendation: (a), about 10 tracks, with (b) only where (a) leaves a gap. The owner listens and picks; I can prepare a short list of 15 with links.*
4. **The More menu.**
   - (a) Rename "Key sound" to "Sound", with both lists inside, so it keeps eight items.
   - (b) A ninth item, "Background sound".

   *Recommendation: (a). It keeps the 1 November decision of eight items.*
5. **Mixing with key sounds.**
   - (a) Two separate volumes, no ducking.
   - (b) The background drops a little during a run.
   - (c) It dips on each key.

   *Recommendation: (a).*
6. **A cafe and a fire.** No good CC0 recording was found where this machine could reach. Options:
   - (a) The owner downloads two or three CC0 recordings from freesound.org with their own account (I would list candidates and check each license).
   - (b) Leave them out.
   - (c) Synthesize a cafe. It would sound artificial.

   *Recommendation: (a) if convenient, otherwise (b). Not (c).*
7. **One sound or layers?**
   - (a) One background sound at a time.
   - (b) Layers, such as brown noise under rain, each with its own volume, like the ambient mixers.

   *Recommendation: (a) now, (b) as phase 4 if asked for.*
8. **Where the files live.**
   - (a) In the repository, served by Pages, under a 40 MiB budget.
   - (b) A Cloudflare R2 bucket on its own address.

   *Recommendation: (a). Move to (b) only if the catalog passes about 50 MB.*
9. **Offline.**
   - (a) Noise offline, recordings from the browser's ordinary cache.
   - (b) A "keep for offline" button that stores chosen tracks.

   *Recommendation: (a).*
10. **Counting use.**
    - (a) No analytics event.
    - (b) One anonymous Umami event when a background sound starts, with only its kind (noise, loop or music).

    *Recommendation: (a). Nothing in the plan needs the number.*
11. **"Start with my first key."**
    - (a) Offer it, off at first.
    - (b) Don't offer it; always press play.

    *Recommendation: (a). It is the only way to keep sound going from page to page with no press, and the person opts in.*
12. **Stop timer.**
    - (a) Not now.
    - (b) "Stop after 25 or 50 minutes", with a fade.

    *Recommendation: (a), revisit after launch.*

---

## Sources

All read on 7 November 2026.

- TypersGuild: https://typersguild.com/, /pricing, /faq, /llms.txt, /mechanical-key-sounds, /books/alice-in-wonderland and the scripts it loads (the paywall copy for `ambient_sounds`, and the sound list with its one `rain` row).
- MonkeyType: `notes/monkeytype-settings-parity.md` (1 November 2026).
- Nitro Type: Computer Hope, https://www.computerhope.com/nitrotype/
- Pixabay Content License summary: https://pixabay.com/service/license-summary/
- Free Music Archive, HoliznaCC0: https://freemusicarchive.org/music/holiznacc0/ and the track and album pages in 2.3.
- OpenGameArt item pages in 2.2 and 2.3.
- Wikimedia Commons API (`action=query`, `prop=imageinfo`, `extmetadata` LicenseShortName) for the Open Goldberg and Musopen Chopin files.
- Open Goldberg Variations: https://www.opengoldbergvariations.org/
- Internet Archive metadata: https://archive.org/metadata/musopen-chopin-complete-works-flac
- Incompetech license page: https://incompetech.com/music/royalty-free/licenses/ and its catalog, https://incompetech.com/music/royalty-free/pieces.json
- Cloudflare Pages limits: https://developers.cloudflare.com/pages/platform/limits/
- Chrome autoplay policy: https://developer.chrome.com/blog/autoplay
- Opus support: https://caniuse.com/opus
