# Parity with other typing sites

What GuerillaType has, compared with the major typing sites, so that nothing a typist expects elsewhere is missing here without a reason. Ideas that would close a gap are in [IDEAS.md](IDEAS.md); decided work is in [TODO.md](TODO.md).

**How to keep this honest.** Check a competitor's feature on its own site before changing a cell, and write the date in the "Last checked" line. A cell that has not been checked says "?". GuerillaType's column describes main with accounts switched on; features that need accounts are marked "(acct)", and the default build has none of them.

**Key:** yes · partial (see the note) · no · ? (not checked).

Last checked: 2026-10-08. GuerillaType from the code on main; MonkeyType and TypeLit from the original comparison in the project plan (2026-10-06); the rest from the sources at the bottom.

## The sites

| Site | What it is |
|---|---|
| **MonkeyType** | Minimal, highly configurable typing tests; accounts, leaderboards, profiles. Open source under GPL-3.0: never copy from it. |
| **TypeLit** | Typing through books; premium subscription for uploads and cosmetics. |
| **TypeGG** (typegg.io) | Competitive quote typing: ranked quotes with performance points, real-time Quickplay races. |
| **TypeRacer** | The original real-time racing site; competitions, private racetracks for classes. |
| **10FastFingers** | One-minute tests in 40+ languages; competitions, multiplayer, custom training texts. |
| **keybr** | Adaptive lessons that introduce letters as you master them; profile graphs, multiplayer. |
| **Nitro Type** | A car-racing game for schools; garage, cash, teams, seasons. |
| **TypingClub / Typing.com** | School curricula: hundreds of lessons, teacher dashboards, certificates, games. |

EnterTrained (entertrained.app), a site for typing books, is compared feature by feature in [notes/entertrained-parity.md](notes/entertrained-parity.md), checked 2026-11-07.

## Practice

| Feature | GuerillaType | MonkeyType | TypeLit | TypeGG | TypeRacer | 10FastFingers | keybr | Nitro Type | TypingClub / Typing.com |
|---|---|---|---|---|---|---|---|---|---|
| Timed and word-count tests | yes | yes | no | ? | no | yes (1 minute) | no | no | partial |
| Quotes | yes | yes | no | yes (core) | yes (core) | no | no | no | no |
| Typing through whole books | yes (271) | no | yes (core) | no | no | no | no | no | no |
| Import your own text | yes (EPUB, PDF, TXT, MD) | partial (text) | partial (premium) | no | no | yes | yes | no | ? |
| Structured lessons | yes (500) | no | no | no | no | no | yes (adaptive) | no | yes (600+) |
| Adaptive practice of weak keys | yes | no | no | no | no | no | yes (core) | no | partial |
| Drills and challenges | yes (71 and 38) | partial (funbox) | no | no | no | no | partial | no | yes |
| Typing games | yes (16) | no | no | no | no | no | no | yes (core) | yes |
| Punctuation and numbers toggles | yes | yes | n/a | n/a | n/a | ? | ? | no | ? |
| Stop on error, difficulty, minimum speed, confidence and lazy modes | yes | yes | partial | ? | no | no | ? | no | ? |
| Test modifiers ("funbox") | no | yes (about 48) | no | no | no | no | no | no | no |
| Languages | partial (42) | yes (about 119) | partial (9 for books) | no (English) | partial | yes (40+) | partial | no | partial |
| Code word lists | yes (20) | yes (about 68) | no | no | no | no | no | no | no |
| Keyboard layouts | partial (31, with emulation) | yes (about 197, with emulation) | no | ? | no | no | yes | no | partial (Dvorak) |
| One-handed courses | no | no | no | no | no | no | no | no | yes |

## Results and stats

| Feature | GuerillaType | MonkeyType | TypeLit | TypeGG | TypeRacer | 10FastFingers | keybr | Nitro Type | TypingClub / Typing.com |
|---|---|---|---|---|---|---|---|---|---|
| Per-second chart of a run | yes | yes | no | ? | partial | no | no | no | ? |
| Character counts (correct, incorrect, extra, missed) | yes | yes | no | ? | no | partial | ? | no | ? |
| Per-key heatmap and finger report | yes | partial (keymap) | no | ? | no | partial | yes | no | partial |
| History with filters and CSV export | yes (1,000 runs) | yes (1,000 runs) | partial | ? | yes (premium) | partial | yes | partial | yes (dashboards) |
| Keystroke replay of a run | yes | yes | no | yes (validation) | partial (premium) | no | no | no | no |
| Share a result as a link or image | yes | yes | no | ? | no | no | no | no | no |

## Accounts, social and competition

| Feature | GuerillaType | MonkeyType | TypeLit | TypeGG | TypeRacer | 10FastFingers | keybr | Nitro Type | TypingClub / Typing.com |
|---|---|---|---|---|---|---|---|---|---|
| Accounts | yes (acct; optional) | yes | yes | yes | yes | yes | yes | yes | yes |
| Use without an account | yes (everything) | yes | partial | ? | yes | yes | yes | no | partial |
| Sync between devices | yes (acct) | yes | yes | yes | yes | yes | yes | yes | yes |
| Public profile | yes (acct; opt-in) | yes | no | yes | yes | yes | yes | yes | no |
| XP and levels | yes | yes | partial | ? | partial | no | no | yes | partial |
| Badges and achievements | yes (204 achievements) | yes | no | ? | partial | no | no | partial | yes |
| Leaderboards | yes (acct; daily and all-time, replay-verified) | yes (all-time and daily) | no | yes (with performance points) | yes | yes | partial | yes | partial |
| Real-time multiplayer races | no | no (beta only) | no | yes (Quickplay) | yes | yes | yes | yes (core) | no |
| Private rooms with friends | no | no | no | ? (custom lobbies planned) | yes | yes | ? | yes | n/a |
| Competitions (daily, weekly, monthly) | partial (daily board) | partial (daily boards) | no | yes (championship) | yes (Competitions 2.0, quote of the day) | yes | no | yes (seasons) | no |
| Friends | yes (acct; mutual follows) | yes | no | ? | yes | ? | ? | yes | n/a |
| Teams | no | no | no | ? | no | no | no | yes | n/a |
| Performance points or rating | no | no | no | yes | no | no | no | no | no |
| Classes and teacher dashboards | no | no | no | no | yes (racetracks) | no | no | yes | yes (core) |
| Certificates | no | no | no | no | partial | no | no | no | yes |
| Quote submission by visitors | partial (contribute forms) | yes | no | yes (ranked and unranked) | yes | n/a | n/a | n/a | n/a |

## Look and feel

| Feature | GuerillaType | MonkeyType | TypeLit | TypeGG | TypeRacer | 10FastFingers | keybr | Nitro Type | TypingClub / Typing.com |
|---|---|---|---|---|---|---|---|---|---|
| Themes | yes (190, favorites, random after a run, follow the system, and a builder) | yes (about 187) | partial (17, premium) | ? | partial | no | partial | partial (cosmetics) | partial |
| Typing fonts | yes (29 and a local font) | yes (about 43) | partial (23, premium) | ? | no | no | ? | no | no |
| Caret shapes and a pace caret | yes (8 and a pace caret) | yes (8 and a pace caret) | no | ? | no | no | no | no | no |
| Key sounds | yes (10 synthesised) | yes (about 26 packs) | no | ? | no | no | ? | partial | partial |
| Earned cosmetics | no | no | partial (premium) | yes (store) | partial (premium) | no | no | yes (garage) | partial |

## Money and openness

| Feature | GuerillaType | MonkeyType | TypeLit | TypeGG | TypeRacer | 10FastFingers | keybr | Nitro Type | TypingClub / Typing.com |
|---|---|---|---|---|---|---|---|---|---|
| Ads | no | optional | ? | ? | yes (free tier) | yes | partial | yes (free tier) | yes (free tier) |
| Paid tier | no (donations only) | no (donations) | yes | ? (store) | yes (premium) | ? | ? | yes (Gold) | yes |
| Works offline (PWA) | yes | partial | no | no | no | no | no | no | no |

## Gaps that matter most

Ordered by how much a visitor from another site would miss them. Each has an entry in IDEAS.md.

1. **Real-time races and private rooms.** Five of the eight sites have them; it is the biggest gap. Needs Workers Paid.
2. **Competitions beyond the daily board.** TypeRacer, TypeGG, 10FastFingers and Nitro Type run weekly, monthly or seasonal ones.
3. **Languages and layouts.** 42 languages (English and 41 more, 21 of them added on 2026-11-01) against MonkeyType's 119 and 10FastFingers' 40+; 31 layouts against about 197. Right-to-left scripts and Chinese, Japanese and Korean are next (plans/parity.md, section 3).
4. **Classes and certificates.** The school market (TypingClub, Typing.com, Nitro Type, TypeRacer racetracks).
5. **Test modifiers.** MonkeyType's funbox has no counterpart here.
6. **A rating such as performance points** (TypeGG).

## Where GuerillaType leads

Books (271), lessons (500), drills and challenges, sixteen games, the per-key and per-finger analytics, adaptive practice, importing EPUB and PDF for free, working offline, keystroke replays on every share, and a privacy model where nothing leaves the browser unless you sign in or press Share.

## Sources (checked 2026-10-08)

- TypeGG: [ranked quotes](https://wiki.typegg.io/Ranked), [Quickplay announcement](https://typegg.io/news/quickplay)
- TypeRacer: [Competitions 2.0](https://blog.typeracer.com/2026/02/24/introducing-competitions-2-0/), [overview](https://www.educatorstechnology.com/2022/12/typeracer-learn-typing-through-racing.html)
- 10FastFingers: [feature summary](https://mytour.vn/en/blog/bai-viet/online-typing-speed-test-in-vietnamese-with-10fastfingers.html), [comparison](https://www.typequicker.com/compare/10fastfingers)
- keybr: [overview](https://www.educationalappstore.com/website/keybr), [README](https://cdn.jsdelivr.net/gh/aradzie/keybr.com@master/README.md)
- Nitro Type: [Garage](https://nitro.fandom.com/wiki/Garage), [Seasons](https://nitro.fandom.com/wiki/Seasons)
- TypingClub and Typing.com: [Common Sense review](https://www.commonsense.org/education/reviews/typingclub), [Typing.com dashboards](https://www.typing.com/whats-new/1725042107/just-launched-dashboards)
- MonkeyType: [releases](https://github.com/monkeytypegame/monkeytype/releases/tag/v1.4.6) and the project plan's comparison of 2026-10-06
