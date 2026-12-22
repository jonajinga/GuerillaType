---
layout: layouts/article.njk
pagination:
  data: guideWiki.articles
  size: 1
  addAllPagesToCollections: true
  alias: article
permalink: "/guide/{{ article.slug }}/"
---
{#- One article of the guide (plans/guide-wiki.md, section 2): a part of
    the guide, the text /guide/ shows for one section, as a page of its
    own. The part is included as src/guide.md includes it, with the same
    data and shortcodes, then handed to guideArticleBody, which takes its
    first heading off (the page's title says it), moves the others up and
    points its links to other parts of the guide at their new pages
    (scripts/lib/guide/article.mjs), which also puts the article's way in
    (`open`) after its opening paragraph. At the foot, See also (the
    article's `also` and the articles that name it) takes the place of
    More in the topic when there is one. A variable a part sets stays in
    the part. -#}
{% set partText %}{% include "partials/guide/" + article.part %}{% endset -%}
{% set chevron %}{% inlineSvg "chevron-right" %}{% endset -%}
{{ partText | guideArticleBody(article, guideWiki.idMap, chevron) | safe }}
{% if "data-gw-tabs" in partText %}<script type="module" src="/assets/js/guide-tabs.js?v={{ cssVersion }}"></script>
{% endif %}
{% if article.seeAlso.length -%}
<nav class="guide-more guide-also" aria-labelledby="guide-also-title" data-toc-skip>
<h2 class="guide-more__title" id="guide-also-title">See also</h2>
<div class="glist"><div class="glist__group"><ul class="glist__rows">
{%- for x in article.seeAlso %}
<li><a class="glist__row" href="{{ x.url }}"><span class="glist__label">{{ x.title }}</span><span class="glist__chevron" aria-hidden="true">{% inlineSvg "chevron-right" %}</span></a></li>
{%- endfor %}
</ul></div></div>
</nav>
{%- elif article.more.length -%}
<nav class="guide-more" aria-labelledby="guide-more-title" data-toc-skip>
<h2 class="guide-more__title" id="guide-more-title">More in {{ article.topic.title }}</h2>
<div class="glist"><div class="glist__group"><ul class="glist__rows">
{%- for x in article.more %}
<li><a class="glist__row" href="{{ x.url }}"><span class="glist__label">{{ x.title }}</span><span class="glist__chevron" aria-hidden="true">{% inlineSvg "chevron-right" %}</span></a></li>
{%- endfor %}
</ul></div></div>
</nav>
{%- endif %}
