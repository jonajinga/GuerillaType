---
title: "Type without an internet connection"
description: "How the offline mode works, and what you give up when you use it."
date: 2026-04-20
tags: [features]
eyebrow: "Features"
---

The site works offline. Every page you open while you are connected is kept in your browser, along with everything it needs to run, so you can open it again without a connection. You can practice on a plane, on a train, in a basement.

## What is kept

- Each page you have opened, with its styles and scripts.
- The word lists, lessons, drills and quotes you have used.
- Each book you have started typing from the library.
- Your profiles, runs and settings, which are kept in this browser in any case.

The simplest way to get ready for a trip is to open the pages you will want while you still have a connection: the practice page, your stats, a lesson or two, and the book you are typing.

## What needs a connection

- Pages you have never opened.
- Books and word lists you have never used.
- Sharing a result, and sending a form from the [contribute page](/contribute/).

When the site is updated, the kept copies are replaced as you use it again online, so an old copy never stands in for a new page.

## How to install as a PWA

The site is a Progressive Web App. You can install it like a native app on most platforms.

**Chrome / Edge desktop:** click the install icon in the address bar.

**Safari iOS:** Share menu → Add to Home Screen.

**Chrome Android:** the menu offers "Add to Home Screen" or "Install app" depending on version.

**Firefox:** Firefox on a computer cannot install it, but the offline copy still works. Firefox on Android can install it from its menu.

After installation, the site opens in its own window, without the address bar and tabs.

## What changes after install

Almost nothing. The site behaves the same. Two small differences:

- Theme color matches your installed-app icon, so the title bar looks consistent.
- Browser-level shortcuts (Cmd-T, Cmd-W) are not intercepted by the browser, since there is no browser chrome. Native window-management shortcuts apply instead.

## When offline matters

For most typists, never. Internet is always there. The offline support is for:

- Travel, especially long flights.
- Slow hotel wifi where the site would load slowly otherwise.
- Power users who like to know their tools work without a network connection.
- Privacy-minded users who want to be sure no data is being uploaded -- the offline mode confirms it because there is nothing to upload to.

## Updating

When you are back online, each page you open is fetched fresh, so you see the newest version of the site without doing anything.

If something looks wrong after an update, hard-refresh: Cmd-Shift-R on Mac, Ctrl-Shift-R on Windows / Linux. This forces a fresh fetch of everything.
