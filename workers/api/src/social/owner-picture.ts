import type { Env } from "../env.js";

/* The owner's account: the one in OWNER_ACCOUNT, decided here and never
   by anything a browser sends.

   Until release 205 the account service sent the owner's picture as the
   beret ("owner", lib/og/picture.js) wherever it sent that account's
   picture. The owner asked on November 29, 2026 for the same picture as
   everyone else, so nothing here changes a picture any more: the
   owner's account is shown, and sees itself, exactly as any other
   account, with what it chose and what it wears from the Supply Depot.
   The site still reads an "owner" id (parseServedPicture), so an answer
   cached before then still draws.

   What stays is the test itself: GET /auth/me says `owner` for this
   account, and the desk answers that account alone (messages/routes.ts,
   isOwner). */

export const isOwnerAccount = (env: Env, userId: string | null | undefined): boolean =>
  !!env.OWNER_ACCOUNT && !!userId && userId === env.OWNER_ACCOUNT;
