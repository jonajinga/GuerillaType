---
layout: layouts/article.njk
pagination:
  data: guideWiki.topics
  size: 1
  addAllPagesToCollections: true
  alias: topic
permalink: "/guide/topics/{{ topic.id }}/"
noToc: true
---
{#- One topic of the guide: its line, then its articles in groups
    (plans/guide-wiki.md, section 2). A topic with one group that has the
    topic's own title shows no heading for it. -#}
<p class="guide-lede">{{ topic.line }}</p>
{% set bare = topic.groups.length == 1 and topic.groups[0].title == topic.title %}
{%- for g in topic.groups %}
{% if not bare %}<h2 class="guide-group">{{ g.title }}</h2>
{% endif -%}
<div class="glist guide-list"><div class="glist__group"><ul class="glist__rows">
{%- for x in g.articles %}
<li><a class="glist__row" href="{{ x.url }}"><span class="glist__label">{{ x.title }}</span><span class="glist__chevron" aria-hidden="true">{% inlineSvg "chevron-right" %}</span></a></li>
{%- endfor %}
</ul></div></div>
{% endfor %}
