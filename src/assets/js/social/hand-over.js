/* Whether a browser hands its items over to the account service by
   itself, the first time a public page or the flag beside a codename
   shows something bought (social/trade-sync.js, handOver), or only when
   the person opens Trades, as it always has.

   Off. The hand-over moves the person's coins to the service too, and a
   new account is given them over days, so a balance would fall with
   nothing to say why. Turn it on once the site shows the coins still to
   come as arriving, and in the same release:
   - hand over only when this page's sync ended with nothing failed and
     nothing offered (gt:synced, detail.result), the open profile is the
     account's and is not still joining it (p.sync), it is the only
     profile of that account here, and it has something to count. The
     service takes the hand-over once, and what it missed is not read
     again. handOver does not check all of this yet;
   - decide what becomes of a second device whose own practice joins the
     account after the hand-over: its earlier missions and purchases are
     left out;
   - say so in What's new;
   - say it where the pages speak of the first time you open Trades: the
     privacy page, the guide's missions and Trades articles, and the i
     sheets of the Shop and Trades (scripts/check-trading-post.mjs holds
     the privacy page to this switch);
   - note its date here, since RECORD_NEEDED (workers/api/src/social/
     holds.ts) waits four weeks from it. */
export const HANDS_OVER_EARLY = false;
