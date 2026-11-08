---
layout: layouts/article.njk
title: "About"
description: "What GuerillaType is, who makes it, and why it is free."
cta:
  title: "Start typing"
  body: "The fastest way to understand it is to use it."
  actions:
    - { label: "Quick test", url: "/practice/?mode=time&duration=30", primary: true }
    - { label: "Take a lesson", url: "/lessons/" }
---

## Who this is for

Anyone who types and wants to type better.

Beginners working through home-row positioning. Intermediate typists trying to break 70 wpm. Programmers grinding code mode. Writers warming up before a run. Students preparing for a typing test. Someone who's just curious how fast they actually are.

The site doesn't ask who you are or what you're working toward. Pick a mode, type, see where you stand, do another. That's the whole product.

## Why this exists

Typing is one of the most-used skills in modern life and one of the least-taught. Most of the free tools that exist are either dated and unloved or tied to platforms that collect data they do not need.

GuerillaType is the typing tutor I wanted to use: instant practice, structured lessons, a real adaptive engine, and the ability to type through any text I bring in. It is calm, it is fast, and {% if site.accounts.enabled %}signed out, {% endif %}nothing leaves the device unless you press Share or look up a Wikipedia article.

## How it works

- **Practice modes** for instant typing tests at any length.
- **Lessons** that introduce the keyboard one cluster at a time.
- **Drills** for finger-row repetition.
- **Challenges** with concrete speed and accuracy goals.
- **Your own texts** so you can practice on whatever you actually want to read. Paste a chapter, or add a Word, EPUB, PDF, Markdown or plain-text file.
- **Adaptive mode** that watches every keystroke and generates targeted practice from your weakest keys.
- **Stats** that show where you are and where you are improving: a chart of every run, a heatmap of the keys you miss, and your full history, exportable as CSV.
- **Languages and keyboard layouts.** Word lists in {{ languagesShown.length + 1 }} languages, and 31 keyboard layouts that you can practice even on a machine set to QWERTY.
- **Themes and fonts.** A choice of {{ themes.length }} color themes, a builder for your own, and 29 typing fonts.

The full list of what each part does is in the [guide](/guide/). It is kept up to date, and it is where the details live.

## Accessibility

I want everyone who types to be able to use this site. It is not all the way there yet, so here is where it stands.

- Text meets the contrast the accessibility guidelines ask for (WCAG 2.2, level AA) in every theme, and every build checks it. In a few themes, typed and untyped text are still too alike; I am fixing those.
- Every page has a link that skips straight to the main content, and a visible ring shows where the keyboard is.
- You can use the site with the keyboard alone, and you can always leave the typing area with Escape.
- If your system asks for less motion, the site's animations stop. In the games the words still fall and the cars still move, since that is the game, but nothing else does. Some scrolling does not follow it yet.
- Settings has high-contrast light and dark themes, and fonts made for easy reading, such as Atkinson Hyperlegible and Lexend.
- The typing test is built so a screen reader can follow it. The checks I run pass. Testing with real screen readers is still to come, and if you use one and something gets in your way, tell me.

## Privacy

{% if site.accounts.enabled %}Signed out, nothing leaves your device unless you press Share or look up a Wikipedia article, and there are no cookies. Profiles, runs, daily activity, your texts: all in your browser's localStorage. Signing in is optional; it keeps the profiles you choose the same on every device, and locks nothing.{% else %}Nothing leaves your device unless you press Share or look up a Wikipedia article. Profiles, runs, daily activity, your texts: all in your browser's localStorage. There are no accounts. There are no cookies.{% endif %}

The site counts page views with Umami, cookieless and without personal data; the [privacy page](/privacy/) says exactly what it records.

A share link carries numbers and a public content id where a server can see them. The words of one of your texts, a keystroke replay when a run has one, and the seven practice settings the run used ride after the `#`, which browsers never send to this site. They travel with the link, so they go where you send it. A run of a public text may get a short link instead, which keeps the run on this site for a year; a run of your own text never does. [Privacy](/privacy/) has the full account.

## Nothing hidden from you

The code is proprietary, but nothing about how the site treats you is hidden: the [privacy page](/privacy/) says exactly what is recorded, every text is public domain with its source named, and your profile exports as plain JSON whenever you like.

## Made by

<div class="about-author">
  <a href="https://jonajinga.com" target="_blank" rel="noopener" class="about-author__photo">
    {% image "src/assets/img/jon-ajinga.webp", "Jon Ajinga", 240 %}
  </a>
  <div>
    <p>I'm <a href="https://jonajinga.com" target="_blank" rel="noopener">Jon Ajinga</a>. I built this site, I write its pages, and I read every message that comes through the contribute forms or contact page. It's me, not a team and not a startup.</p>
    <p>Other things I've made are at <a href="https://jonajinga.com" target="_blank" rel="noopener">jonajinga.com</a>. I run the design and engineering shop <a href="https://pikespeakwebdesigns.com" target="_blank" rel="noopener">Pikes Peak Web Designs</a> too.</p>
  </div>
</div>

If you find a bug, [tell me through the contact form](/contact/). If you want to suggest a quote or a book or a drill, [the contact page has a choice for it](/contact/?about=type). Anything else you want to say goes through the same page, straight to my inbox.
