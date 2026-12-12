---
layout: layouts/article.njk
title: "Guide"
description: "Learn how to use GuerillaType: practice, lessons, drills, games, the library, stats, settings, privacy, and answers to common questions."
noToc: true
permalink: /guide/
---
{#- The guide's front page (plans/guide-wiki.md, section 2.4): search, the
    tour, the topics, then A to Z and the whole guide on one page. The
    words of the guide are in the articles (src/guide-article.md) and on
    /guide/all/ (src/guide.md).

    Old addresses. Every heading of the guide had an id, and /guide/#<id>
    was how a link, a bookmark or another site reached it. Each id now
    lives in an article. The table below (src/_data/guideWiki.js, moved)
    says where, and the script after it sends a visitor who arrives with
    a #id to the article, before the page is drawn. With scripts off, the
    front page simply shows. Nothing reads the table unless there is a
    hash. -#}
<script type="application/json" id="guide-moved">{{ guideWiki.moved | dump | safe }}</script>
<script>(function(){var h=location.hash;if(h.length<2)return;var id;try{id=decodeURIComponent(h.slice(1))}catch(e){return}var t;try{t=JSON.parse(document.getElementById("guide-moved").textContent)}catch(e){return}var v=Object.prototype.hasOwnProperty.call(t,id)&&t[id];if(!v)return;var i=v.indexOf("#");location.replace("/guide/"+(i<0?v:v.slice(0,i))+"/"+(i<0?"":"#"+(i+1<v.length?v.slice(i+1):id)))})()</script>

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
    aria-controls="guide-results"
  >
  <span class="guide-search__count" id="guide-search-count" aria-live="polite"></span>
</div>

<div class="glist guide-tour">
  <div class="glist__group">
    <ul class="glist__rows">
      <li><a class="glist__row" href="/?tour" data-tour-start><span class="glist__icon">{% inlineSvg "compass" %}</span><span class="glist__label">Take the tour</span><span class="glist__chevron" aria-hidden="true">{% inlineSvg "chevron-right" %}</span></a></li>
    </ul>
  </div>
</div>

<div id="guide-results" class="guide-results" hidden></div>

<div id="guide-topics" class="guide-front-topics">
<h2 class="guide-group">Topics</h2>
<div class="glist guide-list">
  <div class="glist__group">
    <ul class="glist__rows">
{%- for t in guideWiki.topics %}
      <li><a class="glist__row" href="{{ t.url }}"><span class="glist__label">{{ t.title }}</span><span class="glist__chevron" aria-hidden="true">{% inlineSvg "chevron-right" %}</span></a></li>
{%- endfor %}
    </ul>
  </div>
</div>
</div>

<h2 class="guide-group">The whole guide</h2>
<div class="glist guide-list">
  <div class="glist__group">
    <ul class="glist__rows">
      <li><a class="glist__row" href="/guide/a-z/"><span class="glist__label">A to Z</span><span class="glist__chevron" aria-hidden="true">{% inlineSvg "chevron-right" %}</span></a></li>
      <li><a class="glist__row" href="/guide/all/"><span class="glist__label">Everything on one page</span><span class="glist__chevron" aria-hidden="true">{% inlineSvg "chevron-right" %}</span></a></li>
    </ul>
  </div>
</div>
<script type="module" src="/assets/js/guide-find.js?v={{ cssVersion }}"></script>
