---
layout: layouts/article.njk
title: "Guide topics"
description: "The guide, one topic at a time: the typing test, lessons, games, the library, progress, stats, settings, and where to get help."
noToc: true
crumbs:
  - { label: "Guide", href: "/guide/" }
permalink: /guide/topics/
---
{#- The guide's topics (plans/guide-wiki.md, section 2): one list of the
    topics, then the A to Z. -#}
<div class="glist guide-topics">
  <div class="glist__group">
    <ul class="glist__rows">
{%- for t in guideWiki.topics %}
      <li><a class="glist__row" href="{{ t.url }}"><span class="glist__label">{{ t.title }}</span><span class="glist__chevron" aria-hidden="true">{% inlineSvg "chevron-right" %}</span></a></li>
{%- endfor %}
    </ul>
  </div>
  <div class="glist__group">
    <ul class="glist__rows">
      <li><a class="glist__row" href="/guide/a-z/"><span class="glist__label">A to Z</span><span class="glist__chevron" aria-hidden="true">{% inlineSvg "chevron-right" %}</span></a></li>
    </ul>
  </div>
</div>
