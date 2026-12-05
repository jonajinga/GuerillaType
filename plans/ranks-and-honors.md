# Ranks and honors

The owner's decision of December 5, 2026: "I accept your recommendations, write it into the plan for both achievements and rank structure." This plan is the second half of the achievements wave (plans/achievements.md, "The achievements wave"). It comes after the quality wave and is planned in detail in a session of its own, as the Quarters wave is.

## Where ranks stand

Twelve ranks, Recruit to Legend, each a band of skill levels (`src/assets/js/engine/rank.js`). A level is 5 wpm of effective speed, so a rank measures speed alone. Since November 22, 2026 a rank has followed the current level up and down, with the level's own grace. The insignia (art/ranks/, drawn by lib/og/rank-art.js) are clean and meet the art standard: chevrons for the first three, chevrons over a brass bar for the next three, brass blocks for the leaders, stars for the commanders, and a laurel wreath for Legend, all on one rounded patch.

What is wrong with that:

1. **A rank is a speedometer, not an honor.** A slow week takes away a rank someone earned, which clashes with achievements, now kept forever.
2. **The middle is slow.** Most people type between 30 and 70 wpm and can sit in one rank for months with nothing visible changing.
3. **The top ends early.** Legend begins at 155 wpm and has nothing above it.
4. **The insignia are generic.** Chevrons, bars and stars belong to every army; nothing in them says typing. The patch never changes shape, so a Commander looks no grander than a Recruit, and the brass blocks of ranks 7 to 9 read as boxes.

## The owner's decisions (December 5, 2026)

All five recommendations accepted:

1. **A rank is earned and kept.** It is earned by holding its speed across ten qualifying runs at its first level or above, and it is never lost. The current pace shows beside it as a quiet second line ("Field Commander, typing at Squad Leader pace this week"). This replaces the decision of November 22, 2026 that a rank follows the level up and down; the level itself still moves with the speed, as today.
2. **Grades within each rank.** Each level inside a rank shows as a small pip under the insignia, so something visible changes every 5 wpm.
3. **Five grades above Legend**, up to about 250 wpm, set from the data on how many people reach each speed before they are fixed.
4. **Ribbons from achievements.** The top tier of each achievement family awards a ribbon. A person chooses up to six to wear on their profile, under their rank. This is the theme plan's "medals" (plans/guerrilla-theme.md, Order, item G).
5. **The keycap system leads the design page**, with a refined military set beside it for comparison.

## The insignia system

- **Shape rises with the rank.** The first ranks wear a cloth patch, the leaders a framed shield, the commanders a round badge edged in brass, and Legend a badge of its own.
- **Brass grows within the rule.** Ink and paper follow the viewer's theme; the only color is the rank brass (#A27A0C), and higher ranks carry more of it (art/STANDARD.md, Color).
- **One idea through the set: the keycap.** Chevrons pressed into a key, bars set as the key's rows, a commander's star inside a keycap frame. Drawn fresh, owing nothing to any other site.
- **Pips** for the grade, under the insignia, readable at 16 px.
- **Every size drawn.** A version made for 16 px beside a codename, 48 px on a card, and 128 px on the Ranks page and the share card, never a scaled blur (art/STANDARD.md, section 4). Contrast at least 3:1 in both themes.

## Honors besides rank

- **Ribbons**, as in decision 4: one design per achievement family, in ink and paper with a brass edge, worn up to six at a time in an order the person sets. Like every feature they start on and can be turned off (CLAUDE.md), and the privacy page says how.
- **Service stripes.** One small stripe for each six months of regular practice, with "regular" defined from the run rule (plans/achievements.md, decision 1) before the design page.

## The promotion

- After the run that earns a rank, the results card draws the new insignia once. With reduced motion it appears without movement. Nothing shows during a run.
- Orders of promotion arrive in the Field Post, with a share card for the new rank.
- A screen reader hears "Promoted to Marksman."

## The Ranks page

Every rank's insignia large, the speed and the ten runs it takes, the grades as pips, and your own place with the distance to the next rank. With accounts, the share of people who hold each rank, counted from the account service's totals only. A count shown is computed, never typed.

## The phases

1. **The design page** (art/ranks/): both directions at 16, 48 and 128 px in light and dark, then ribbons and stripes on the same page. Nothing is built until the owner approves it.
2. **The kept rank.** The engine, the account service (workers/api/src/social/ranks.ts) and their check; ranks already earned are worked out once from stored runs, so nobody loses a rank in the change. The guide (partials/guide/xp-and-levels.md), the Ranks page (src/ranks.njk) and the check that pins them change in the same commit.
3. **Grades and the steps above Legend.**
4. **The new insignia** everywhere a rank shows: codenames, the You page, Stats, profiles, the boards, the Field Post and the share cards.
5. **Ribbons and stripes**, after the achievement families of plans/achievements.md exist.
6. **The promotion and the Ranks page.**

Each phase is its own release or releases, in both builds, with its checks passing.
