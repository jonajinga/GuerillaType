---
layout: layouts/article.njk
title: "About"
eyebrow: "What this is"
lede: "A free typing tutor for the rest of us. No account needed, no tracking, no premium tier — just a clean place to practice typing."
description: "About GuerillaType: what it is, why it exists, who built it, how it's made."
cta:
  title: "Start typing"
  body: "The fastest way to understand it is to use it."
  actions:
    - { label: "Quick test", url: "/practice/?mode=time&duration=30", primary: true }
    - { label: "Take a lesson", url: "/lessons/" }
---

## Who this is for

Anyone who types and wants to type better.

Beginners working through home-row positioning. Intermediate typists trying to break 70 wpm. Programmers grinding code mode. Writers warming up before a session. Students preparing for a typing test. Someone who's just curious how fast they actually are.

The site doesn't ask who you are or what you're working toward. Pick a mode, type, see where you stand, do another. That's the whole product.

## Why this exists

Typing is one of the most-used skills in modern life and one of the least-taught. Most of the free tools that exist are either dated and unloved or tied to platforms that collect data they do not need.

GuerillaType is the typing tutor I wanted to use: instant practice, structured lessons, a real adaptive engine, and the ability to type through any text I bring in. It is calm, it is fast, and {% if site.accounts.enabled %}signed out, {% endif %}nothing leaves the device unless you press Share.

## How it works

- **Practice modes** for instant typing tests at any length.
- **Lessons** that introduce the keyboard one cluster at a time.
- **Drills** for finger-row repetition.
- **Challenges** with concrete speed and accuracy goals.
- **Custom text** so you can practice on whatever you actually want to read.
- **Adaptive mode** that watches every keystroke and generates targeted practice from your weakest keys.
- **Stats** that visualize where you are and where you're improving.

## Privacy

{% if site.accounts.enabled %}Signed out, nothing leaves your device unless you press Share, and there are no cookies. Profiles, sessions, daily activity, custom texts: all in your browser's localStorage. Signing in is optional; it keeps the profiles you choose the same on every device, and locks nothing.{% else %}Nothing leaves your device unless you press Share. Profiles, sessions, daily activity, custom texts: all in your browser's localStorage. There are no accounts. There are no cookies.{% endif %}

The site runs Umami for cookieless page-view analytics, and the dashboard is public, no login. Cloudflare Web Analytics is wired in and switched off.

A share link carries numbers and a public content id where a server can see them. A custom text's words, a keystroke replay when a run has one, and the seven practice settings the run used ride after the `#`, which browsers never send to this site. They travel with the link, so they go where you send it. [Privacy](/privacy/) has the full account.

See [Analytics](/analytics/) for what the dashboard shows.

## Built in public view

The code is proprietary, but nothing about how the site treats you is hidden: every decision is written up on the [blog](/blog/) and in the [changelog](/changelog/), the [analytics dashboard](/analytics/) is public, every text is public domain with its source named, and your profile exports as plain JSON whenever you like.

## Made by

<div class="about-author">
  <a href="https://jonajinga.com" target="_blank" rel="noopener" class="about-author__photo">
    {% image "src/assets/img/jon-ajinga.webp", "Jon Ajinga", 240 %}
  </a>
  <div>
    <p>I'm <a href="https://jonajinga.com" target="_blank" rel="noopener">Jon Ajinga</a>. I built this site, I write the blog posts, and I read every message that comes through the contribute forms or contact page. It's me, not a team and not a startup.</p>
    <p>Other things I've made are at <a href="https://jonajinga.com" target="_blank" rel="noopener">jonajinga.com</a>. I run the design and engineering shop <a href="https://pikespeakwebdesigns.com" target="_blank" rel="noopener">Pikes Peak Web Designs</a> too.</p>
  </div>
</div>

If you find a bug, [tell me through the contact form](/contact/). If you want to suggest a quote or a book or a drill, [the contribute hub is the place](/contribute/). If you just want to say something, the [contact form](/contact/) sends to my inbox.
