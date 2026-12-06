---
layout: layouts/article.njk
title: "Field Manual"
description: "How to use GuerillaType, and what it is: every kind of practice, the lessons, drills, challenges and games, the library, your own texts, stats, settings, sharing, privacy, and answers to common questions."
cta:
  title: "Skip the Field Manual"
  body: "Prefer to learn by doing? Jump straight in."
  actions:
    - { label: "Take a 30-second test", url: "/practice/?mode=time&duration=30", primary: true }
    - { label: "Open the lessons", url: "/lessons/" }
---

{#- Each section is a file of its own in _includes/partials/guide/, named
    for the id its heading has on the page (/guide/#stats is
    partials/guide/stats.md), and included below in page order
    (13 November 2026, so that people rewriting different sections do
    not meet in one file). The line break after an include is the blank
    line between two sections. A variable set inside a part stays in
    that part. src/_data/faqIndex.js and the gates read the guide with
    the parts in place, through scripts/lib/page-source.mjs. -#}
{#- The Field Manual since 22 November 2026 (the owner's rename): one
    line under the title says what it is. -#}
<p class="guide-lede">How to use everything on the site.</p>

{#- Take the tour, a row at the top (release 204, the owner, November 28,
    2026: it left the foot of Settings). -#}
<div class="glist guide-tour">
  <div class="glist__group">
    <ul class="glist__rows">
      <li><a class="glist__row" href="/?tour" data-tour-start><span class="glist__icon">{% inlineSvg "compass" %}</span><span class="glist__label">Take the tour</span><span class="glist__chevron" aria-hidden="true">{% inlineSvg "chevron-right" %}</span></a></li>
    </ul>
  </div>
</div>

<div class="guide-search">
  <span class="guide-search__icon" aria-hidden="true">{% inlineSvg "search" %}</span>
  <input
    type="search"
    class="guide-search__input"
    id="guide-search-input"
    placeholder="Search the Field Manual"
    autocomplete="off"
    autocapitalize="off"
    spellcheck="false"
    aria-label="Search the Field Manual"
  >
  <span class="guide-search__count" id="guide-search-count" aria-live="polite"></span>
</div>
<script type="module" src="/assets/js/guide-search.js?v={{ cssVersion }}"></script>

{% include "partials/guide/quick-start.md" %}
{% include "partials/guide/about.md" %}
{% include "partials/guide/new-to-touch-typing.md" %}
{% include "partials/guide/practice-modes.md" %}
{% include "partials/guide/dictation.md" %}
{% include "partials/guide/dispatcher.md" %}
{% include "partials/guide/more-modes.md" %}
{% include "partials/guide/endless-runs.md" %}
{% include "partials/guide/endurance.md" %}
{% include "partials/guide/games.md" %}
{% include "partials/guide/test-behavior.md" %}
{% include "partials/guide/test-modifiers.md" %}
{% include "partials/guide/mobile.md" %}
{% include "partials/guide/lessons.md" %}
{% include "partials/guide/drills.md" %}
{% include "partials/guide/challenges.md" %}
{% include "partials/guide/your-texts.md" %}
{% include "partials/guide/library.md" %}
{% include "partials/guide/plays.md" %}
{% include "partials/guide/short-stories.md" %}
{% include "partials/guide/speeches.md" %}
{% include "partials/guide/songs.md" %}
{% include "partials/guide/self-talk.md" %}
{% include "partials/guide/facts.md" %}
{% include "partials/guide/rhymes-and-tongue-twisters.md" %}
{% include "partials/guide/wikipedia.md" %}
{% include "partials/guide/encyclopedia.md" %}
{% include "partials/guide/quotes-idioms-parables-and-poems.md" %}
{% include "partials/guide/reading.md" %}
{% include "partials/guide/tags-presets-and-favorites.md" %}
{% include "partials/guide/xp-and-levels.md" %}
{% include "partials/guide/missions.md" %}
{% include "partials/guide/supply-depot.md" %}
{% include "partials/guide/service.md" %}
{% if site.accounts.enabled %}{% include "partials/guide/accounts-leaderboards-and-public-profiles.md" %}
{% endif %}{% include "partials/guide/stats.md" %}
{% include "partials/guide/settings.md" %}
{% include "partials/guide/keyboard-shortcuts.md" %}
{% include "partials/guide/fullscreen.md" %}
{% include "partials/guide/offline-and-installing.md" %}
{% include "partials/guide/contact-and-suggestions.md" %}
{% include "partials/guide/completion-tracking-and-reset.md" %}
{% include "partials/guide/profiles.md" %}
{% include "partials/guide/search.md" %}
{% include "partials/guide/sharing-a-run.md" %}
{% include "partials/guide/privacy.md" %}
{% include "partials/guide/troubleshooting.md" %}
{% include "partials/guide/faq.md" %}
{% include "partials/guide/where-to-go-next.md" %}
