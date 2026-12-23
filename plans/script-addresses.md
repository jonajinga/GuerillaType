# The build in a script's address

A plan, written December 23, 2026. Nothing of it is built, and the owner has not been asked.

## Why

Every script and stylesheet is asked for with the build's number after it, `/assets/js/main.js?v=<build>`. The server does not read that number. While a new build goes out, the old one can answer a new address, and that wrong copy can then be kept under it. On December 23, 2026, it stopped some pages.

Two things already limit the harm. `src/_headers` lets the network between the site and a reader hold a script for five minutes only, and a page whose scripts do not belong together loads itself again, once (`partials/head/boot-recovery.njk`). Neither takes away the cause.

## The idea

Put the number in the path: `/assets/js/<build>/main.js`. The build before has no such file. It answers that there is none, and never with the wrong one.

## What it costs, and what to find out first

- A tab left open across a deploy asks for a script it has not yet loaded under the old number. Today it gets the new build's file, which mostly works. With the number in the path it gets nothing. The files of the last build or two would have to go out with each new one, and a deployment has a limit on how many files it holds (`npm run menu-coverage` counts them).
- How long the host keeps an answer of "no such file", and whether the year set for `/assets/js/*` in `src/_headers` applies to it. If it does, a missing file would be remembered for a year, which is worse than the fault.
- The service worker, the module lists in the pages, `scripts/version-js-imports.mjs`, and the gates all know the present addresses.

## Recommendation

Wait. See first whether the two measures are enough over the next deploys. If a page still stops, settle the second point above with a small trial, and only then choose.
