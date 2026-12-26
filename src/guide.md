---
layout: layouts/article.njk
title: "The whole guide"
description: "Every part of the guide on one page, for printing and for finding a word: practice, lessons, games, the library, stats, settings, privacy, and answers."
metaTitle: "The whole guide on one page"
permalink: /guide/all/
crumbs:
  - { label: "Guide", href: "/guide/" }
---

{#- Each section is a file of its own in _includes/partials/guide/, named
    for the id its heading has on the page (/guide/all/#stats is
    partials/guide/stats.md), and included below in page order
    (13 November 2026, so that people rewriting different sections do
    not meet in one file). The line break after an include is the blank
    line between two sections. A variable set inside a part stays in
    that part. src/_data/faqIndex.js and the gates read the guide with
    the parts in place, through scripts/lib/page-source.mjs. -#}
{#- The guide as one page (plans/guide-wiki.md): every part, for printing
    and for finding a word on the page. The guide's front page is
    src/guide-front.md; Take the tour moved there. -#}

<div class="guide-search">
  <span class="guide-search__icon" aria-hidden="true">{% inlineSvg "search" %}</span>
  <input
    type="search"
    class="guide-search__input"
    id="guide-search-input"
    placeholder="Search the guide"
    autocomplete="off"
    autocapitalize="off"
    spellcheck="false"
    aria-label="Search the guide"
  >
  <span class="guide-search__count" id="guide-search-count" aria-live="polite"></span>
</div>
<script type="module" src="/assets/js/guide-search.js?v={{ cssVersion }}"></script>
<script type="module" src="/assets/js/guide-tabs.js?v={{ cssVersion }}"></script>

{% include "partials/guide/quick-start.md" %}
{% include "partials/guide/take-the-tour.md" %}
{% include "partials/guide/where-to-start.md" %}
{% include "partials/guide/posture-and-the-keyboard.md" %}
{% include "partials/guide/accuracy-before-speed.md" %}
{% include "partials/guide/who-it-is-for.md" %}
{% include "partials/guide/why-it-exists.md" %}
{% include "partials/guide/free.md" %}
{% include "partials/guide/accessibility.md" %}
{% include "partials/guide/words-the-site-uses.md" %}
{% include "partials/guide/practice-modes.md" %}
{% include "partials/guide/time-test.md" %}
{% include "partials/guide/words-test.md" %}
{% include "partials/guide/quote-test.md" %}
{% include "partials/guide/dialogue-test.md" %}
{% include "partials/guide/dictionary-test.md" %}
{% include "partials/guide/zen.md" %}
{% include "partials/guide/tape.md" %}
{% include "partials/guide/the-test-bar-and-options.md" %}
{% include "partials/guide/punctuation-and-numbers.md" %}
{% guideRest %}
{% include "partials/guide/word-lists.md" %}
{% include "partials/guide/pinned-and-recent.md" %}
{% include "partials/guide/restart-keys.md" %}
{% include "partials/guide/the-results-card.md" %}
{% include "partials/guide/personal-bests.md" %}
{% include "partials/guide/practice-my-mistakes.md" %}
{% include "partials/guide/supply-drops.md" %}
{% include "partials/guide/sharing-a-run.md" %}
{% include "partials/guide/link-previews.md" %}
{% include "partials/guide/tags-pins-and-favorites.md" %}
{% include "partials/guide/test-behavior.md" %}
{% include "partials/guide/rule-levels.md" %}
{% include "partials/guide/assists.md" %}
{% include "partials/guide/difficulty-and-minimums.md" %}
{% include "partials/guide/mistakes.md" %}
{% include "partials/guide/runs-that-set-no-best.md" %}
{% include "partials/guide/test-modifiers.md" %}
{% include "partials/guide/word-modifiers.md" %}
{% include "partials/guide/view-modifiers.md" %}
{% include "partials/guide/motion-modifiers.md" %}
{% guideRest %}
{% include "partials/guide/listening-modifiers.md" %}
{% include "partials/guide/layout-modifiers.md" %}
{% include "partials/guide/adaptive-practice.md" %}
{% include "partials/guide/letter-practice.md" %}
{% include "partials/guide/dictation.md" %}
{% include "partials/guide/dispatcher.md" %}
{% include "partials/guide/endurance.md" %}
{% include "partials/guide/stamina-training.md" %}
{% include "partials/guide/proverbs.md" %}
{% include "partials/guide/riddles.md" %}
{% include "partials/guide/fill-in-the-blank.md" %}
{% include "partials/guide/morse-code.md" %}
{% include "partials/guide/numbers-and-dates.md" %}
{% include "partials/guide/mental-math.md" %}
{% include "partials/guide/number-pad.md" %}
{% include "partials/guide/quizzes.md" %}
{% include "partials/guide/capitals.md" %}
{% include "partials/guide/element-symbols.md" %}
{% include "partials/guide/spelling-bee.md" %}
{% include "partials/guide/word-chain.md" %}
{% guideRest %}
{% include "partials/guide/word-ladder.md" %}
{% include "partials/guide/endless-runs.md" %}
{% include "partials/guide/endless-rules.md" %}
{% include "partials/guide/pi-and-the-other-constants.md" %}
{% include "partials/guide/pi-day.md" %}
{% if site.accounts.enabled %}{% include "partials/guide/endless-boards.md" %}
{% endif %}
{% include "partials/guide/correspondence.md" %}
{% include "partials/guide/myths.md" %}
{% include "partials/guide/recipes.md" %}
{% include "partials/guide/encyclopedia-mode.md" %}
{% include "partials/guide/more-modes.md" %}
{% include "partials/guide/lessons.md" %}
{% include "partials/guide/course-stages.md" %}
{% include "partials/guide/passing-a-lesson.md" %}
{% include "partials/guide/training.md" %}
{% include "partials/guide/the-hand-guide.md" %}
{% include "partials/guide/your-own-lessons.md" %}
{% include "partials/guide/first-keys.md" %}

{% include "partials/guide/picture-stories.md" %}

{% include "partials/guide/subjects.md" %}
{% include "partials/guide/drills.md" %}
{% include "partials/guide/drills-made-from-your-typing.md" %}
{% include "partials/guide/drills-by-language.md" %}
{% guideRest %}
{% include "partials/guide/challenges.md" %}
{% include "partials/guide/challenge-ladders.md" %}
{% include "partials/guide/todays-and-this-weeks-challenge.md" %}
{% include "partials/guide/the-month-and-the-year.md" %}
{% include "partials/guide/games.md" %}
{% include "partials/guide/catch-the-word.md" %}
{% include "partials/guide/typing-race.md" %}
{% include "partials/guide/boss-battle.md" %}
{% include "partials/guide/punctuation-storm.md" %}
{% include "partials/guide/star-shooter.md" %}
{% include "partials/guide/typing-golf.md" %}
{% include "partials/guide/skyline-guard.md" %}
{% include "partials/guide/ciphers.md" %}
{% include "partials/guide/fireworks.md" %}
{% include "partials/guide/keep-the-fire.md" %}
{% include "partials/guide/a-race-of-two.md" %}
{% include "partials/guide/star-by-star.md" %}

{% include "partials/guide/world-by-world.md" %}

{% include "partials/guide/off-the-earth.md" %}
{% include "partials/guide/all-hands.md" %}

{% include "partials/guide/coming-to-light.md" %}
{% include "partials/guide/why-games.md" %}
{% include "partials/guide/game-bests.md" %}
{% if site.accounts.enabled %}{% if site.playRooms %}{% include "partials/guide/boss-raid.md" %}
{% include "partials/guide/tug-of-war.md" %}
{% endif %}{% include "partials/guide/game-boards.md" %}
{% endif %}
{% include "partials/guide/library.md" %}
{% include "partials/guide/plays.md" %}
{% include "partials/guide/short-stories.md" %}
{% include "partials/guide/speeches.md" %}
{% guideRest %}
{% include "partials/guide/wikipedia.md" %}
{% include "partials/guide/encyclopedia.md" %}
{% include "partials/guide/quotes.md" %}
{% include "partials/guide/idioms.md" %}
{% include "partials/guide/parables.md" %}
{% include "partials/guide/poems.md" %}
{% include "partials/guide/songs.md" %}
{% include "partials/guide/rhymes-and-tongue-twisters.md" %}
{% include "partials/guide/self-talk.md" %}
{% include "partials/guide/facts.md" %}
{% include "partials/guide/first-lines-and-last-lines.md" %}
{% include "partials/guide/todays-picks.md" %}
{% include "partials/guide/shelves.md" %}
{% include "partials/guide/authors-and-sources.md" %}
{% include "partials/guide/similar-books-and-recommendations.md" %}
{% include "partials/guide/how-long-a-text-takes.md" %}
{% if site.accounts.enabled %}{% include "partials/guide/the-sites-book.md" %}
{% endif %}
{% include "partials/guide/reading.md" %}
{% include "partials/guide/zen-reading.md" %}
{% include "partials/guide/highlights-and-notes.md" %}
{% guideRest %}
{% include "partials/guide/read-on-the-practice-page.md" %}
{% include "partials/guide/restart-and-skip-in-a-long-text.md" %}
{% include "partials/guide/your-texts.md" %}
{% include "partials/guide/files-you-can-bring-in.md" %}
{% include "partials/guide/your-word-lists.md" %}
{% include "partials/guide/collections.md" %}
{% include "partials/guide/completion-tracking-and-reset.md" %}
{% include "partials/guide/xp-and-levels.md" %}
{% include "partials/guide/ranks.md" %}
{% include "partials/guide/service.md" %}
{% include "partials/guide/the-service-book.md" %}
{% include "partials/guide/streaks.md" %}
{% include "partials/guide/daily-goal.md" %}
{% include "partials/guide/missions.md" %}
{% include "partials/guide/campaigns-and-operations.md" %}
{% include "partials/guide/the-season-mission.md" %}
{% include "partials/guide/the-mission-log.md" %}
{% include "partials/guide/guerillacoin.md" %}
{% include "partials/guide/the-pay-book.md" %}
{% include "partials/guide/supply-depot.md" %}
{% guideRest %}
{% include "partials/guide/selling-back.md" %}
{% include "partials/guide/the-wishlist.md" %}
{% include "partials/guide/country-flags.md" %}
{% include "partials/guide/your-cache.md" %}
{% include "partials/guide/kits.md" %}
{% include "partials/guide/gear-you-earn.md" %}
{% if site.accounts.enabled %}{% include "partials/guide/trading-post.md" %}
{% include "partials/guide/gifts.md" %}
{% include "partials/guide/gift-exchange.md" %}
{% endif %}
{% include "partials/guide/your-picture.md" %}
{% include "partials/guide/characters-and-faces.md" %}
{% if site.quarters.on %}{% include "partials/guide/your-quarters.md" %}
{% endif %}
{% if site.quarters.on %}{% include "partials/guide/building-the-next-step.md" %}
{% endif %}
{% if site.quarters.on %}{% include "partials/guide/arranging-a-room.md" %}
{% endif %}
{% if site.quarters.on %}{% include "partials/guide/kinds-and-styles.md" %}
{% endif %}
{% if site.quarters.on %}{% include "partials/guide/pets.md" %}
{% endif %}
{% if site.quarters.on %}{% include "partials/guide/quarters-art.md" %}
{% endif %}
{% include "partials/guide/keyboards-you-own.md" %}
{% include "partials/guide/the-workbench.md" %}
{% include "partials/guide/keyboard-lights.md" %}
{% include "partials/guide/achievements.md" %}
{% include "partials/guide/achievement-families.md" %}
{% include "partials/guide/ribbons-and-medals.md" %}
{% guideRest %}
{% if site.accounts.enabled %}{% include "partials/guide/achievements-together.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/season-honors.md" %}
{% endif %}
{% include "partials/guide/stats.md" %}
{% include "partials/guide/time-ranges.md" %}
{% include "partials/guide/printing-your-stats.md" %}
{% if site.accounts.enabled %}{% include "partials/guide/share-my-progress.md" %}
{% endif %}
{% include "partials/guide/speed-trend.md" %}
{% include "partials/guide/progress-over-time.md" %}
{% include "partials/guide/accuracy.md" %}
{% include "partials/guide/errors.md" %}
{% include "partials/guide/keys-you-mix-up.md" %}
{% include "partials/guide/keyboard-heatmap.md" %}
{% include "partials/guide/slowest-keys.md" %}
{% include "partials/guide/fingers.md" %}
{% include "partials/guide/slowest-letter-pairs.md" %}
{% include "partials/guide/missed-words.md" %}
{% include "partials/guide/personal-bests-in-stats.md" %}
{% include "partials/guide/run-detail.md" %}
{% include "partials/guide/run-history.md" %}
{% include "partials/guide/stats-totals.md" %}
{% guideRest %}
{% include "partials/guide/daily-activity.md" %}
{% include "partials/guide/habits.md" %}
{% include "partials/guide/by-kind-of-typing.md" %}
{% include "partials/guide/by-work.md" %}
{% include "partials/guide/library-report.md" %}
{% include "partials/guide/lesson-trends.md" %}
{% include "partials/guide/training-report.md" %}
{% include "partials/guide/endurance-report.md" %}
{% include "partials/guide/games-report.md" %}
{% if site.accounts.enabled %}{% include "partials/guide/people-like-you.md" %}
{% endif %}
{% include "partials/guide/settings.md" %}
{% include "partials/guide/find-a-setting.md" %}
{% include "partials/guide/changed-settings-and-reset.md" %}
{% include "partials/guide/a-link-to-any-setting.md" %}
{% if site.accounts.enabled %}{% include "partials/guide/account-settings.md" %}
{% endif %}
{% include "partials/guide/profile-and-data-settings.md" %}
{% include "partials/guide/typing-test-settings.md" %}
{% include "partials/guide/while-you-type-settings.md" %}
{% include "partials/guide/text-and-cursor-settings.md" %}
{% include "partials/guide/after-a-run-settings.md" %}
{% guideRest %}
{% include "partials/guide/look-settings.md" %}
{% include "partials/guide/reading-settings.md" %}
{% include "partials/guide/sound-settings.md" %}
{% include "partials/guide/keyboard-settings.md" %}
{% include "partials/guide/accessibility-settings.md" %}
{% include "partials/guide/privacy-settings.md" %}
{% include "partials/guide/themes.md" %}
{% include "partials/guide/your-own-theme.md" %}
{% include "partials/guide/background-pictures.md" %}
{% include "partials/guide/typing-fonts.md" %}
{% include "partials/guide/cursor-styles.md" %}
{% include "partials/guide/key-sounds.md" %}
{% include "partials/guide/background-sound.md" %}
{% include "partials/guide/keyboard-layouts.md" %}
{% include "partials/guide/change-your-layout.md" %}
{% include "partials/guide/set-the-keys-to-your-hands.md" %}
{% include "partials/guide/emulate-a-layout.md" %}
{% include "partials/guide/on-screen-keyboard.md" %}
{% include "partials/guide/physical-keyboard-on-a-phone.md" %}
{% include "partials/guide/results-card-layout.md" %}
{% include "partials/guide/auto-advance.md" %}
{% if site.accounts.enabled %}{% include "partials/guide/accounts.md" %}
{% endif %}
{% guideRest %}
{% if site.accounts.enabled %}{% include "partials/guide/signing-in.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/passkeys.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/your-codename.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/sync-between-devices.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/signing-out-and-deleting-an-account.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/your-public-page.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/what-others-can-see.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/notifications.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/the-inbox.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/leaderboards.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/ranked-runs.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/ranked-tests-on-the-main-page.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/share-the-daily.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/how-ranking-works.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/rating.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/weekly-leagues.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/weekly-hour.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/most-improved.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/time-typed-and-skill.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/everyones-totals.md" %}
{% endif %}
{% guideRest %}
{% if site.accounts.enabled %}{% include "partials/guide/teams.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/duels.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/open-duels.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/handicap-duels.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/best-of-three.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/standing-duels.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/live-duels.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/online-now.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/race-now.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/the-daily-race.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/live-group-races.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/watching-a-race.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/race-replays.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/a-race-as-a-video.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/racing-signed-out.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/say-in-a-race.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/a-run-to-beat.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/friends.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/finding-people.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/invite-links.md" %}
{% endif %}
{% guideRest %}
{% if site.accounts.enabled %}{% include "partials/guide/what-friends-did.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/study-partners-and-rivals.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/books-together.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/camps.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/camp-races-brackets-and-relays.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/a-shared-boss.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/camp-league.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/classes.md" %}
{% endif %}
{% if site.accounts.enabled %}{% include "partials/guide/families.md" %}
{% include "partials/guide/a-childs-place.md" %}
{% endif %}
{% include "partials/guide/profiles.md" %}
{% include "partials/guide/backups.md" %}
{% include "partials/guide/what-a-profile-holds.md" %}
{% include "partials/guide/delete-everything.md" %}
{% include "partials/guide/privacy.md" %}
{% include "partials/guide/kept-in-this-browser.md" %}
{% include "partials/guide/mobile.md" %}
{% include "partials/guide/offline-and-installing.md" %}
{% include "partials/guide/fullscreen.md" %}
{% include "partials/guide/reduced-motion.md" %}
{% include "partials/guide/high-contrast.md" %}
{% guideRest %}
{% include "partials/guide/search.md" %}
{% include "partials/guide/the-command-line.md" %}
{% include "partials/guide/keyboard-shortcuts.md" %}
{% include "partials/guide/reader-keys.md" %}
{% include "partials/guide/contact-and-suggestions.md" %}
{% include "partials/guide/the-feedback-board.md" %}
{% include "partials/guide/whats-new.md" %}
{% if site.help.on %}{% include "partials/guide/ask-the-guide.md" %}
{% endif %}
{% if site.help.on %}{% include "partials/guide/talk-with-the-founder.md" %}
{% endif %}
{% include "partials/guide/messages.md" %}
{% include "partials/guide/troubleshooting.md" %}
{% include "partials/guide/faq.md" %}
{% include "partials/guide/the-practice-text-is-blurry.md" %}
{% include "partials/guide/why-is-paste-blocked.md" %}
{% include "partials/guide/a-run-was-flagged.md" %}
{% include "partials/guide/the-heatmap-shows-the-wrong-keys.md" %}
{% include "partials/guide/my-data-disappeared.md" %}
{% include "partials/guide/the-site-will-not-load.md" %}
{% include "partials/guide/no-room-left-in-this-browser.md" %}
{% include "partials/guide/your-saved-profiles-could-not-be-read.md" %}
{% guideRest %}
