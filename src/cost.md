---
layout: layouts/article.njk
title: "Cost"
eyebrow: "Real numbers"
lede: "What it costs to run a free typing tutor for everyone, every day. Spoiler: not much. Here's the breakdown."
description: "What GuerillaType costs to host and operate. Cloudflare Pages + Bunny Fonts on the free tier — total monthly bill is near zero."
cta:
  title: "Help keep it free"
  body: "Donations cover what the site costs, and buy nothing else. Bug reports and content suggestions are worth as much."
  actions:
    - { label: "Support the site", url: "/support/", primary: true }
    - { label: "Contribute hub", url: "/contribute/" }
---

## Monthly running costs

<div class="stat-row">
  <div class="stat-row__cell"><strong>$0</strong><span>Hosting</span></div>
  <div class="stat-row__cell"><strong>$0</strong><span>CDN</span></div>
  <div class="stat-row__cell"><strong>$0</strong><span>Fonts</span></div>
  <div class="stat-row__cell"><strong>$0</strong><span>Analytics</span></div>
  <div class="stat-row__cell"><strong>$0</strong><span>Database</span></div>
  <div class="stat-row__cell"><strong>~$12/yr</strong><span>Domain</span></div>
</div>

The total cash cost to keep this site running is the price of a `.com` domain renewal — about twelve dollars a year. Everything else fits in free tiers{% if site.accounts.enabled %} for now; the account service is the first thing that could outgrow one, and [donations](/support/) are what would pay for it{% else %} I'd never realistically exceed{% endif %}.

## Why it's so cheap

### Static hosting

The site is pre-rendered to plain HTML at build time. Cloudflare Pages serves the resulting files from edge nodes. {% if site.accounts.enabled %}The site itself is static files: nothing to provision, scale, or pay for. The optional account service is a separate Worker, described below.{% else %}There's no application server to provision, scale, or pay for.{% endif %} Cloudflare Pages' free tier includes:

- Unlimited bandwidth
- Unlimited requests
- 500 builds/month (I use ~20)
- Free TLS, free DNS, free DDoS protection

{% if site.accounts.enabled %}### A small database, for the people who sign in

Signed out, there is no database entry for you: your data lives in your browser's `localStorage`, and I never touch it. Signing in is optional, and for the people who do, a Cloudflare D1 database holds the account (an email address, a generated handle, sessions) and an R2 bucket holds the synced profiles, one compressed copy per device. Both are within Cloudflare's free tiers at the site's size: 5 GB of database and 10 GB of object storage, with the reads and writes a few hundred signed-in people would make in a day well under the daily allowances. The first thing donations will fund, if sign-ins outgrow that, is the $5 a month Workers plan.

### One small application server

Every interactive feature — typing, stats, adaptive learning — runs in the visitor's browser using vanilla JavaScript. Two things run at Cloudflare's edge: the share page, where a link's preview tags are filled in before the page goes out, and the account service, a single Worker that handles sign-in and holds synced profiles for whoever asks it to. An anonymous visit never calls it, unless the visitor asks the leaderboards page to show the boards. Both run on the free Workers plan, which allows 100,000 requests a day.
{% else %}### No database

There is no database. Every user's data lives in their browser's `localStorage`. I never touch it, never store it, never have to back it up. The cost of "user data" is zero because I don't have any.

### No application server

There's no API server, no auth service, no queue, no cache layer. Every interactive feature — typing, stats, adaptive learning — runs in the visitor's browser using vanilla JavaScript. The one exception is the share page, where Cloudflare's edge fills a link's preview tags in before the page goes out. That is a millisecond or two of CPU on a request, against the free plan's 10 ms, and it runs on no other page.
{% endif %}

### Share preview images

Every share card is drawn at build time, not per visitor: one per quote, idiom, parable, poem, book, lesson, challenge and drill, plus a grid of result cards covering every whole number of wpm up to 200, one card for anything faster, each crossed with an accuracy band. That is about 3,600 PNGs and roughly 140 MB added to each deploy. Cloudflare Pages' free tier charges nothing for the storage or the bandwidth, and deploys upload only the files that changed, so the running cost of the whole thing is still zero. Drawing them on demand would mean paying for CPU per request, which is why they are not drawn on demand.

### Free fonts

[Bunny Fonts](https://fonts.bunny.net) hosts the site's display and body faces, and all but one of the typing fonts, at no charge. They're a privacy-friendly Google Fonts mirror — same fonts, different (and better) hosting policy. The exception is Iosevka, which Bunny doesn't carry, so it's self-hosted; at 35 KB, subset and fetched only when someone actually picks it, it costs nothing worth measuring on Cloudflare's free tier.

### Privacy-friendly analytics

This site runs Umami's hosted service for page-view analytics, and the dashboard is public at [/analytics/](/analytics/). Cloudflare Web Analytics is wired in, switched off, and free if you turn it on. Self-hosting Umami would run about $5/month on a VPS.

## What does cost something

### Development time

The expensive resource is human attention. A typing tutor with this level of polish and stats — done well — takes weeks of focused engineering and design work. That's the actual investment.

My time is donated. If you find this site useful, the most useful thing you can do is contribute back: file a thoughtful bug report, suggest content, or describe a feature with a clear use case. If you would rather say thanks with money, the [support page](/support/) says how, and what it pays for.

### Domain renewals

`.com` domains run roughly $12–15/year through standard registrars (Cloudflare Registrar, Namecheap, Porkbun). Donations cover it; when there are none, the maintainer does.

## What I *won't* do for money

- No ads. Ever.
- No premium tier. Every feature is available to every visitor.
- No "freemium" gating of stats, modes, or features.
- No perks for donors. A donation changes what the site can afford, not what anyone can use.
- {% if site.accounts.enabled %}No selling data, ever. What the site measures is public — see the [Analytics page](/analytics/).{% else %}No selling data. There's no data to sell — see the [Analytics page](/analytics/).{% endif %}
- No newsletter signup walls.
- No "donate" guilt-trip popups. The [support page](/support/) is a page you go to; nothing on the site asks.

The site is free because running it costs almost nothing, and donations cover what it does cost. Nobody is being monetized later.

## If you want to support the project

In rough order of usefulness:

1. Use it. Tell a friend who can't type.
2. File a precise bug report when something breaks.
3. Suggest a quote, a book, a poem, or a drill through the [contribute hub](/contribute/).
4. Send a tip through the [support page](/support/). It pays for the domain first{% if site.accounts.enabled %}, and for the account service if sign-ins outgrow the free plan{% endif %}.

## Cost transparency

If a meaningful cost ever shows up — say, a feature that genuinely needs a paid service — it gets documented here, on this page, with a number, and donations are what pay for it. Until then, the bill is the domain.
