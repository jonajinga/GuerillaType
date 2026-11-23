import { OWNER_PICTURE, ownerPictureId } from "../../../../lib/og/picture.js";
import type { Env } from "../env.js";

/* The owner's picture, the beret (the owner, 22 November 2026; drawn by
   lib/og/picture.js, ownerSvg).

   One account has it: the one in OWNER_ACCOUNT, decided here and never
   by anything a browser sends. Its id, "owner", is not a picture id
   anyone can store: PICTURE_RE (common.ts) refuses it, so PUT
   /me/picture answers 400 and a public profile's summary drops it.
   Wherever the account service sends the owner's picture, it sends this
   id instead of what the owner's browser chose: on People, the feed, the
   Field Post, groups, duels, books together, a study partner, an invite
   link, People your friends know, the public profile and the
   leaderboards. A block still hides it, as it hides any picture. */

export { OWNER_PICTURE };

export const isOwnerAccount = (env: Env, userId: string | null | undefined): boolean =>
  !!env.OWNER_ACCOUNT && !!userId && userId === env.OWNER_ACCOUNT;

/* The picture to send for `userId`: for the owner, the beret over the
   head the owner chose when the asker may see that picture ("owner:" and
   its id; the owner, 23 November 2026: "make the hat mine"), else the
   beret alone; for anyone else, `pic` as it was worked out. */
export const pictureOf = (env: Env, userId: string | null | undefined, pic: string | null): string | null =>
  isOwnerAccount(env, userId) ? ownerPictureId(pic) : pic;
