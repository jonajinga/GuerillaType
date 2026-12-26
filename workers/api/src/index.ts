import { assertDevIsLocal, errorResponse, json, preflight, HttpError } from "./http.js";
import { runSweep } from "./sweep.js";
import { runIndexNow } from "./indexnow.js";
import * as auth from "./auth/routes.js";
import * as email from "./auth/email.js";
import * as passkey from "./auth/passkey.js";
import * as place from "./auth/place.js";
import * as sync from "./sync/routes.js";
import * as keep from "./sync/keep.js";
import * as profile from "./profile/routes.js";
import * as lb from "./lb/routes.js";
import * as lbHub from "./lb/hub.js";
import * as lbReview from "./lb/review.js";
import * as lbReported from "./lb/reported.js";
import * as lbStars from "./lb/stars.js";
import * as invites from "./social/invites.js";
import * as openDuels from "./social/open-duels.js";
import * as standingDuels from "./social/standing-duels.js";
import * as discover from "./social/discover.js";
import * as rating from "./lb/rating.js";
import * as honors from "./lb/honors.js";
import * as ribbons from "./profile/ribbons.js";
import * as improved from "./lb/improved.js";
import * as hour from "./lb/hour.js";
import * as leagues from "./lb/leagues.js";
import * as lbPosting from "./lb/posting.js";
import * as lbGames from "./lb/games.js";
import * as lbSeq from "./lb/sequences.js";
import * as lbFind from "./lb/find.js";
import * as lbFlags from "./lb/flags.js";
import * as timeSkill from "./lb/time-skill.js";
import * as service from "./lb/service.js";
import * as social from "./social/routes.js";
import * as pictures from "./social/pictures.js";
import * as codenameFlag from "./social/codename-flag.js";
import * as worn from "./social/worn.js";
import * as bodies from "./social/body.js";
import * as keyboardShelf from "./social/keyboard-shelf.js";
import * as inbox from "./social/inbox.js";
import * as friendAsks from "./social/friend-asks.js";
import * as duels from "./social/duels.js";
import * as duelRecord from "./social/duel-record.js";
import * as dailyDuel from "./social/daily-duel.js";
import * as suggest from "./social/suggest.js";
import * as feed from "./social/feed.js";
import * as groups from "./social/groups.js";
import * as groupRaces from "./social/group-races.js";
import * as groupReadings from "./social/group-readings.js";
import * as sharedBoss from "./social/shared-boss.js";
import * as partners from "./social/partners.js";
import * as together from "./social/together.js";
import * as shared from "./social/shared.js";
import * as rival from "./social/rival.js";
import * as teams from "./social/teams.js";
import * as tradingPost from "./social/trading-post.js";
import * as exchanges from "./social/exchanges.js";
import * as gifts from "./social/gifts.js";
import * as wishlist from "./social/wishlist.js";
import * as partnerKeyboards from "./social/partner-keyboards.js";
import * as support from "./support/routes.js";
import * as deskBadges from "./profile/badges.js";
import * as testCoins from "./social/test-coins.js";
import * as groupLeague from "./social/group-league.js";
import * as bracket from "./social/bracket.js";
import * as relay from "./social/relay.js";
import * as totals from "./totals/routes.js";
import * as people from "./totals/people.js";
import * as passages from "./totals/passages.js";
import * as messages from "./messages/routes.js";
import { deskInsights } from "./messages/insights.js";
import { deskPlanner, deskPlannerPosted, deskPlannerSave } from "./planner/routes.js";
import * as boardRoutes from "./board/routes.js";
import * as boardVotes from "./board/votes.js";
import * as fixedVotes from "./votes/routes.js";
import * as progress from "./progress/routes.js";
import * as classes from "./social/classes.js";
import * as families from "./social/families.js";
import * as joining from "./social/join.js";
import * as push from "./push/routes.js";
import * as guide from "./help/guide.js";
import * as coach from "./coach/ask.js";
import * as chat from "./chat/routes.js";
import * as live from "./live/routes.js";
import * as codes from "./live/codes.js";
import * as competitions from "./comp/competitions.js";
import * as compGuests from "./comp/guests.js";
import * as golf from "./play/golf.js";
import * as play from "./play/routes.js";
import { withRanks, putMyRank, provenPlace } from "./social/ranks.js";
import type { Env } from "./env.js";

/* Tiny matcher: ":name" segments capture. Enough for this surface, and
   it keeps the Worker dependency-free (no framework, no cold-start tax). */
function match(path: string, pattern: string): Record<string, string> | null {
  const p = path.split("/").filter(Boolean);
  const q = pattern.split("/").filter(Boolean);
  if (p.length !== q.length) return null;
  const params: Record<string, string> = {};
  for (let i = 0; i < q.length; i++) {
    const seg = q[i]!;
    if (seg.startsWith(":")) {
      // A malformed escape is a path that matches nothing, not a 500.
      try { params[seg.slice(1)] = decodeURIComponent(p[i]!); } catch { return null; }
    }
    else if (seg !== p[i]) return null;
  }
  return params;
}

async function route(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { pathname } = new URL(request.url);
  const m = request.method;

  if (m === "GET" && pathname === "/health") return json({ ok: true }, request, env);
  if (m === "GET" && pathname === "/auth/login") return auth.login(request, env);
  if (m === "GET" && pathname === "/auth/me") return auth.me(request, env, ctx);
  if (m === "POST" && pathname === "/auth/logout") return auth.logout(request, env);
  if (m === "POST" && pathname === "/auth/logout-all") return auth.logoutAll(request, env, ctx);
  if (m === "POST" && pathname === "/auth/handle/reroll") return auth.rerollHandle(request, env, ctx);
  if (m === "DELETE" && pathname === "/auth/account") return auth.deleteAccount(request, env, ctx);

  // Email sign-in. These sit ABOVE the generic /auth/callback/:provider
  // match on purpose: "email" is not an OAuth provider and must never
  // reach the OAuth callback.
  if (m === "POST" && pathname === "/auth/email") return email.requestLink(request, env, ctx);
  if (m === "GET" && pathname === "/auth/callback/email") return email.confirmPage(request, env);
  if (m === "POST" && pathname === "/auth/email/verify") return email.verify(request, env);

  // Passkeys (release 28). See src/auth/passkey.ts.
  if (m === "POST" && pathname === "/auth/passkey/options") return passkey.signInOptions(request, env);
  if (m === "POST" && pathname === "/auth/passkey") return passkey.signIn(request, env);
  if (m === "GET" && pathname === "/auth/passkeys") return passkey.list(request, env, ctx);
  if (m === "POST" && pathname === "/auth/passkeys/options") return passkey.addOptions(request, env, ctx);
  if (m === "POST" && pathname === "/auth/passkeys") return passkey.add(request, env, ctx);
  const pk = match(pathname, "/auth/passkeys/:id");
  if (pk && m === "DELETE") return passkey.remove(request, env, ctx, pk.id!);

  // A place put away on a shared computer. See src/auth/place.ts.
  if (m === "GET" && pathname === "/auth/place") return place.state(request, env, ctx);
  if (m === "PUT" && pathname === "/auth/place/numbers") return place.setNumbers(request, env, ctx);
  if (m === "POST" && pathname === "/auth/place/away") return place.putAway(request, env, ctx);
  if (m === "POST" && pathname === "/auth/place/open") return place.open(request, env);
  if (m === "POST" && pathname === "/auth/place/mail") return email.mailPlace(request, env, ctx);
  if (m === "GET" && pathname === "/auth/places") return place.list(request, env, ctx);
  if (m === "POST" && pathname === "/auth/places/end") return place.end(request, env, ctx);
  if (m === "POST" && pathname === "/auth/places/let-in") return place.letItIn(request, env, ctx);
  const cb = match(pathname, "/auth/callback/:provider");
  if (cb && m === "GET") return auth.callback(request, env, cb.provider!);

  if (m === "GET" && pathname === "/sync") return sync.manifest(request, env, ctx);

  /* What the account keeps beside its profiles (release 41c). The fixed
     paths sit above /sync/:profileId on purpose. See src/sync/keep.ts. */
  if (m === "PUT" && pathname === "/sync/account") return keep.putAccount(request, env, ctx);
  const acctBlob = match(pathname, "/sync/account/:deviceId");
  if (acctBlob && m === "GET") return keep.getAccount(request, env, ctx, acctBlob.deviceId!);
  const text = match(pathname, "/sync/texts/:textId");
  if (text && m === "PUT") return keep.putText(request, env, ctx, text.textId!);
  if (text && m === "GET") return keep.getText(request, env, ctx, text.textId!);
  if (text && m === "DELETE") return keep.deleteText(request, env, ctx, text.textId!);
  const replay = match(pathname, "/sync/:profileId/replays/:runId");
  if (replay && m === "PUT") return keep.putReplay(request, env, ctx, replay.profileId!, replay.runId!);
  if (replay && m === "GET") return keep.getReplay(request, env, ctx, replay.profileId!, replay.runId!);
  if (replay && m === "DELETE") return keep.deleteReplay(request, env, ctx, replay.profileId!, replay.runId!);

  const one = match(pathname, "/sync/:profileId");
  if (one && m === "PUT") return sync.push(request, env, ctx, one.profileId!);
  if (one && m === "DELETE") return sync.forget(request, env, ctx, one.profileId!);

  const blob = match(pathname, "/sync/:profileId/:deviceId");
  if (blob && m === "GET") return sync.pull(request, env, ctx, blob.profileId!, blob.deviceId!);

  // Public profiles (M4). See src/profile/routes.ts.
  if (pathname === "/me/public") {
    if (m === "GET") return profile.getMyPublic(request, env, ctx);
    if (m === "PUT") return profile.putPublic(request, env, ctx);
    if (m === "DELETE") return profile.deletePublic(request, env, ctx);
  }
  if (m === "GET" && pathname === "/me/badges") return profile.myBadges(request, env, ctx);
  // The account's picture (release 41b). See src/social/pictures.ts.
  if (m === "PUT" && pathname === "/me/picture") return pictures.putPicture(request, env, ctx);
  // A country flag beside the codename (release flags). See src/social/codename-flag.ts.
  if (m === "PUT" && pathname === "/me/flag") return codenameFlag.putFlag(request, env, ctx);
  if (m === "PUT" && pathname === "/me/worn") return worn.putWorn(request, env, ctx);
  if (m === "PUT" && pathname === "/me/body") return bodies.putBody(request, env, ctx);
  // The rank this browser has kept, folded into the account's (phase 2 of plans/ranks-and-honors.md). See src/social/ranks.ts.
  if (m === "PUT" && pathname === "/me/rank") return putMyRank(request, env, ctx);
  const u = match(pathname, "/u/:handle");
  if (u && m === "GET") return profile.getPublicProfile(request, env, u.handle!);

  // Leaderboards (M5). The fixed paths sit above /lb/:board on purpose.
  if (m === "POST" && pathname === "/lb/ticket") return lb.ticket(request, env, ctx);
  if (m === "POST" && pathname === "/lb/submit") return lb.submit(request, env, ctx);
  if (m === "POST" && pathname === "/lb/report") return lb.report(request, env, ctx);
  if (m === "DELETE" && pathname === "/lb/me") return lb.deleteMine(request, env, ctx);
  if (m === "GET" && pathname === "/lb/mine") return lb.mine(request, env, ctx);
  // Post my runs to the boards (24 November 2026). See src/lb/posting.ts.
  if (m === "GET" && pathname === "/lb/posting") return lbPosting.get(request, env, ctx);
  if (m === "PUT" && pathname === "/lb/posting") return lbPosting.put(request, env, ctx);
  // The game boards (plans/boards.md, "Game boards"). See src/lb/games.ts.
  if (m === "POST" && pathname === "/lb/games/ticket") return lbGames.ticket(request, env, ctx);
  if (m === "POST" && pathname === "/lb/games/submit") return lbGames.submit(request, env, ctx);
  if (m === "GET" && pathname === "/lb/games/hub") return lbGames.hub(request, env, ctx);
  if (m === "GET" && pathname === "/lb/games/golf-daily/camps") return lbGames.golfCamps(request, env, ctx);
  const gameBoard = match(pathname, "/lb/games/:board");
  if (m === "GET" && gameBoard) return lbGames.board(request, env, ctx, gameBoard.board!);
  // The endless runs' boards (plans/boards.md, "Endless runs"). See src/lb/sequences.ts.
  if (m === "POST" && pathname === "/lb/sequences/ticket") return lbSeq.ticket(request, env, ctx);
  if (m === "POST" && pathname === "/lb/sequences/submit") return lbSeq.submit(request, env, ctx);
  if (m === "GET" && pathname === "/lb/sequences/hub") return lbSeq.hub(request, env, ctx);
  const seqBoard = match(pathname, "/lb/sequences/:board");
  if (m === "GET" && seqBoard) return lbSeq.board(request, env, ctx, seqBoard.board!);
  // The leaderboards hub (release 81): every board's leader in one request. See src/lb/hub.ts.
  if (m === "GET" && pathname === "/lb/hub") return lbHub.hub(request, env, ctx);
  // Starred leaderboards (release 95). See src/lb/stars.ts.
  if (m === "GET" && pathname === "/lb/stars") return lbStars.getStars(request, env, ctx);
  if (m === "PUT" && pathname === "/lb/stars") return lbStars.putStars(request, env, ctx);
  // Most improved (release 54). See src/lb/improved.ts.
  if (m === "GET" && pathname === "/lb/improved") return improved.board(request, env, ctx);
  // Time typed and Skill (release 88). See src/lb/time-skill.ts.
  if (m === "GET" && pathname === "/lb/time-typed") return timeSkill.timeBoard(request, env, ctx);
  if (m === "GET" && pathname === "/lb/skill") return timeSkill.skillBoard(request, env, ctx);
  // Service, the effort board (release 311). See src/lb/service.ts.
  if (m === "POST" && pathname === "/service/run") return service.postRun(request, env, ctx);
  if (m === "GET" && pathname === "/service") return service.board(request, env, ctx);
  // The weekly typing hour (release 63). See src/lb/hour.ts.
  if (m === "GET" && pathname === "/lb/hour") return hour.board(request, env, ctx);
  // Weekly leagues (release 55). See src/lb/leagues.ts.
  if (m === "GET" && pathname === "/leagues") return leagues.get(request, env, ctx);
  if (m === "PUT" && pathname === "/leagues") return leagues.put(request, env, ctx);
  // The rating and its seasons (release 37, rebuilt in release 578). See src/lb/rating.ts.
  if (m === "GET" && pathname === "/rating") return rating.board(request, env, ctx);
  if (m === "GET" && pathname === "/rating/of") return rating.ratingsOf(request, env, ctx);
  if (m === "GET" && pathname === "/rating/me") return rating.mine(request, env, ctx);
  if (m === "PUT" && pathname === "/rating/public") return rating.setPublic(request, env, ctx);
  // How rare each ribbon is (ribbons and devices). See src/profile/ribbons.ts.
  if (m === "GET" && pathname === "/ribbons/rarity") return ribbons.rarity(request, env);
  // Season honors (release 270). See src/lb/honors.ts.
  if (m === "GET" && pathname === "/honors/me") return honors.mine(request, env, ctx);
  if (m === "PUT" && pathname === "/honors/public") return honors.setPublic(request, env, ctx);
  // Find a codename on a board, and the Flags board (plans/race-and-replay-polish.md, S3).
  // Before the generic /lb/:board, so "find" and "flags" are not read as board ids.
  if (m === "GET" && pathname === "/lb/find") return lbFind.find(request, env, ctx);
  if (m === "GET" && pathname === "/lb/flags") return lbFlags.board(request, env, ctx);
  const flagPeople = match(pathname, "/lb/flags/:cc");
  if (flagPeople && m === "GET") return lbFlags.people(request, env, ctx, flagPeople.cc!);
  const spread = match(pathname, "/lb/:board/spread");
  if (spread && m === "GET") return lb.spread(request, env, spread.board!);
  const board = match(pathname, "/lb/:board");
  if (board && m === "GET") return lb.board(request, env, ctx, board.board!);
  const proof = match(pathname, "/lb/:board/proof/:handle");
  if (proof && m === "GET") return lb.proof(request, env, ctx, proof.board!, proof.handle!);

  // Site totals (release 19). See src/totals/routes.ts.
  if (m === "POST" && pathname === "/totals/run") return totals.record(request, env);
  if (m === "GET" && pathname === "/totals") return totals.read(request, env);
  // A quiet ticker (release 72).
  if (m === "POST" && pathname === "/totals/event") return totals.tickerEvent(request, env);
  if (m === "GET" && pathname === "/totals/ticker") return totals.ticker(request, env);
  // Popular passages (release 74). See src/totals/passages.ts.
  if (m === "POST" && pathname === "/totals/passages") return passages.count(request, env);
  const passageBook = match(pathname, "/totals/passages/:book");
  if (passageBook && m === "GET") return passages.top(request, env, passageBook.book!);
  // The day's personal bests (release 52) and the typical typist (51).
  if (m === "GET" && pathname === "/totals/pb") return totals.pbToday(request, env);
  // The site's book (release 64).
  if (m === "GET" && pathname === "/totals/book") return totals.book(request, env);
  const typicalText = match(pathname, "/totals/text/:key");
  if (typicalText && m === "GET") return totals.typical(request, env, typicalText.key!);
  // Words everyone misses (release 53).
  const missLang = match(pathname, "/totals/words/:lang");
  if (missLang && m === "GET") return totals.everyone(request, env, missLang.lang!);
  // Totals from synced profiles, and People like you (release 61). See
  // src/totals/people.ts.
  if (m === "GET" && pathname === "/totals/profiles") return people.readTotals(request, env);
  const facts = match(pathname, "/totals/profile/:profileId");
  if (facts && m === "PUT") return people.putFacts(request, env, ctx, facts.profileId!);
  if (facts && m === "DELETE") return people.deleteFacts(request, env, ctx, facts.profileId!);

  // Social-lite (M9). See src/social/routes.ts.
  if (m === "GET" && pathname === "/friends") return social.list(request, env, ctx);
  // Add friend, in plain sight (release 83). See src/social/friend-asks.ts.
  if (m === "GET" && pathname === "/friends/state") return friendAsks.states(request, env, ctx);
  // Finding friends (release 96): invites and people your friends know. See src/social/invites.ts.
  if (pathname === "/friends/invite") {
    if (m === "GET") return invites.myInvite(request, env, ctx);
    if (m === "POST") return invites.makeInvite(request, env, ctx);
    if (m === "DELETE") return invites.cancelInvite(request, env, ctx);
  }
  const invite = match(pathname, "/friends/invite/:code");
  if (invite && m === "GET") return invites.readInvite(request, env, ctx, invite.code!);
  if (invite && m === "POST") return invites.acceptInvite(request, env, ctx, invite.code!);
  // A friend invite's link preview (functions/f/[[code]].js): whose code.
  const invitePreview = match(pathname, "/friends/invite/:code/preview");
  if (invitePreview && m === "GET") return invites.previewInvite(request, env, invitePreview.code!);
  // Discover (release 203). See src/social/discover.ts.
  if (m === "GET" && pathname === "/friends/discover") return discover.list(request, env, ctx);
  if (m === "GET" && pathname === "/friends/discover/pref") return discover.getPref(request, env, ctx);
  if (m === "PUT" && pathname === "/friends/discover/pref") return discover.setPref(request, env, ctx);
  if (m === "GET" && pathname === "/friends/known") return invites.known(request, env, ctx);
  if (m === "PUT" && pathname === "/friends/known") return invites.setKnown(request, env, ctx);
  const friendAsk = match(pathname, "/friends/:handle/ask");
  if (friendAsk && m === "POST") return friendAsks.ask(request, env, ctx, friendAsk.handle!);
  const friendDecline = match(pathname, "/friends/:handle/decline");
  if (friendDecline && m === "POST") return friendAsks.decline(request, env, ctx, friendDecline.handle!);
  const friend = match(pathname, "/friends/:handle");
  if (friend && m === "POST") return social.follow(request, env, ctx, friend.handle!);
  if (friend && m === "DELETE") return social.unfollow(request, env, ctx, friend.handle!);
  if (m === "GET" && pathname === "/blocks") return social.listBlocks(request, env, ctx);
  const blocked = match(pathname, "/blocks/:handle");
  if (blocked && m === "POST") return social.block(request, env, ctx, blocked.handle!);
  if (blocked && m === "DELETE") return social.unblock(request, env, ctx, blocked.handle!);

  // The inbox and duels (release 35). See src/social/inbox.ts and duels.ts.
  // The fixed paths sit above /inbox/:id on purpose.
  if (m === "GET" && pathname === "/inbox") return inbox.list(request, env, ctx);
  if (m === "GET" && pathname === "/inbox/count") return inbox.count(request, env, ctx);
  if (m === "POST" && pathname === "/inbox/seen") return inbox.seen(request, env, ctx);
  if (m === "PUT" && pathname === "/inbox/prefs") return inbox.putPrefs(request, env, ctx);
  if (m === "POST" && pathname === "/inbox/race") return inbox.race(request, env, ctx);
  if (m === "POST" && pathname === "/inbox/phrase") return inbox.phrase(request, env, ctx);
  const note = match(pathname, "/inbox/:id");
  if (note && m === "DELETE") return inbox.remove(request, env, ctx, note.id!);
  const replyTo = match(pathname, "/inbox/:id/reply");
  if (replyTo && m === "POST") return inbox.reply(request, env, ctx, replyTo.id!);
  // Suggest to a friend (release 57). See src/social/suggest.ts.
  if (m === "GET" && pathname === "/suggest") return suggest.list(request, env, ctx);
  if (m === "POST" && pathname === "/suggest") return suggest.send(request, env, ctx);
  if (m === "POST" && pathname === "/duels") return duels.start(request, env, ctx);
  // Handicap duels (release 58): above /duels/:id on purpose.
  if (m === "GET" && pathname === "/duels/average") return duels.average(request, env, ctx);
  // Open duels (release 97), before /duels/:id. See src/social/open-duels.ts.
  if (m === "POST" && pathname === "/duels/open") return openDuels.make(request, env, ctx);
  // A standing duel on a personal best (release 477, D10), and its switch.
  if (m === "POST" && pathname === "/duels/standing") return standingDuels.make(request, env, ctx);
  if (m === "GET" && pathname === "/duels/standing/switch") return standingDuels.getSwitch(request, env, ctx);
  if (m === "PUT" && pathname === "/duels/standing/switch") return standingDuels.setSwitch(request, env, ctx);
  // The list of open duels (release 203), and List my open duels.
  if (m === "GET" && pathname === "/duels/open") return openDuels.list(request, env, ctx);
  // One person's listed open duels, for their public page (release 420, D8): above /duels/open/:code.
  const openBy = match(pathname, "/duels/open/by/:handle");
  if (openBy && m === "GET") return openDuels.listBy(request, env, ctx, openBy.handle!);
  if (m === "GET" && pathname === "/duels/listing") return openDuels.getListing(request, env, ctx);
  if (m === "PUT" && pathname === "/duels/listing") return openDuels.setListing(request, env, ctx);
  // The duel record, what waits for you, and Keep my duel record (release 417, D6): above /duels/:id.
  if (m === "GET" && pathname === "/duels/record") return duelRecord.list(request, env, ctx);
  const recordWith = match(pathname, "/duels/record/:handle");
  if (recordWith && m === "GET") return duelRecord.withPerson(request, env, ctx, recordWith.handle!);
  if (m === "GET" && pathname === "/duels/waiting") return duelRecord.waiting(request, env, ctx);
  if (m === "GET" && pathname === "/duels/recording") return duelRecord.getRecording(request, env, ctx);
  if (m === "PUT" && pathname === "/duels/recording") return duelRecord.setRecording(request, env, ctx);
  // The duel of the day and Let others duel my daily run (release 418, D7): above /duels/:id.
  if (m === "GET" && pathname === "/duels/daily") return dailyDuel.today(request, env, ctx);
  if (m === "GET" && pathname === "/duels/daily/ghost") return dailyDuel.ghost(request, env, ctx);
  if (m === "POST" && pathname === "/duels/daily/run") return dailyDuel.run(request, env, ctx);
  if (m === "GET" && pathname === "/duels/daily/sharing") return dailyDuel.getSharing(request, env, ctx);
  if (m === "PUT" && pathname === "/duels/daily/sharing") return dailyDuel.setSharing(request, env, ctx);
  // Rematches from people I dueled (D2), and a rematch on an open duel.
  if (m === "GET" && pathname === "/duels/rematches") return openDuels.getRematches(request, env, ctx);
  if (m === "PUT" && pathname === "/duels/rematches") return openDuels.setRematches(request, env, ctx);
  const openRematch = match(pathname, "/duels/open/:code/rematch");
  if (openRematch && m === "POST") return openDuels.rematchOpen(request, env, ctx, openRematch.code!);
  const openListed = match(pathname, "/duels/open/:code/listed");
  if (openListed && m === "PUT") return openDuels.setListed(request, env, ctx, openListed.code!);
  const openPass = match(pathname, "/duels/open/:code/pass");
  if (openPass && m === "POST") return openDuels.pass(request, env, ctx, openPass.code!);
  const openRun = match(pathname, "/duels/open/:code/run");
  if (openRun && m === "POST") return openDuels.run(request, env, ctx, openRun.code!);
  const openDuel = match(pathname, "/duels/open/:code");
  if (openDuel && m === "GET") return openDuels.get(request, env, ctx, openDuel.code!);
  // Open duels, part two: the maker's run as a ghost, and the facts a
  // link preview shows (functions/d/[[code]].js).
  const openGhost = match(pathname, "/duels/open/:code/ghost");
  if (openGhost && m === "GET") return openDuels.ghost(request, env, ctx, openGhost.code!);
  // Replays from the duel record (release 583): an open duel's maker and
  // one counted challenger, played back together.
  const openReplay = match(pathname, "/duels/open/:code/replay");
  if (openReplay && m === "GET") return openDuels.replay(request, env, ctx, openReplay.code!);
  const openPreview = match(pathname, "/duels/open/:code/preview");
  if (openPreview && m === "GET") return openDuels.preview(request, env, openPreview.code!);
  // Rematch (open duels, part two): above /duels/:id. See src/social/duels.ts.
  const duelRematch = match(pathname, "/duels/:id/rematch");
  if (duelRematch && m === "POST") return duels.rematch(request, env, ctx, duelRematch.id!);
  const duelAccept = match(pathname, "/duels/:id/accept");
  if (duelAccept && m === "POST") return duels.accept(request, env, ctx, duelAccept.id!);
  const duelDecline = match(pathname, "/duels/:id/decline");
  if (duelDecline && m === "POST") return duels.decline(request, env, ctx, duelDecline.id!);
  const duel = match(pathname, "/duels/:id");
  if (duel && m === "GET") return duels.get(request, env, ctx, duel.id!);
  // Replays from the duel record (release 583): a friends' duel's two runs.
  const duelReplay = match(pathname, "/duels/:id/replay");
  if (duelReplay && m === "GET") return duels.replay(request, env, ctx, duelReplay.id!);
  const duelRun = match(pathname, "/duels/:id/run");
  if (duelRun && m === "POST") return duels.run(request, env, ctx, duelRun.id!);
  // Shared achievements (release 62). See src/social/shared.ts.
  if (m === "GET" && pathname === "/shared-achievements") return shared.list(request, env, ctx);

  // The friends feed and friend groups (release 39). See
  // src/social/feed.ts and groups.ts. Fixed paths above /:id.
  if (m === "GET" && pathname === "/feed") return feed.list(request, env, ctx);
  if (m === "POST" && pathname === "/feed") return feed.post(request, env, ctx);
  if (m === "PUT" && pathname === "/feed/prefs") return feed.putPrefs(request, env, ctx);
  const event = match(pathname, "/feed/:id");
  if (event && m === "DELETE") return feed.remove(request, env, ctx, event.id!);
  if (m === "GET" && pathname === "/groups") return groups.list(request, env, ctx);
  if (m === "POST" && pathname === "/groups") return groups.create(request, env, ctx);
  if (m === "PUT" && pathname === "/groups/time") return groups.putTime(request, env, ctx);
  // Camps (release camps): a camp's color and Count me in camp totals.
  if (m === "PUT" && pathname === "/groups/counting") return groups.putCounting(request, env, ctx);
  const campColor = match(pathname, "/groups/:id/color");
  if (campColor && m === "PUT") return groups.putColor(request, env, ctx, campColor.id!);
  // Group races (release 41e). See src/social/group-races.ts.
  if (m === "GET" && pathname === "/groups/races") return groupRaces.list(request, env, ctx);
  const groupRace = match(pathname, "/groups/:id/race");
  if (groupRace && m === "POST") return groupRaces.start(request, env, ctx, groupRace.id!);
  // Group reading schedules (release 66). See src/social/group-readings.ts.
  if (m === "GET" && pathname === "/groups/readings") return groupReadings.list(request, env, ctx);
  if (m === "PUT" && pathname === "/groups/reading/progress") return groupReadings.putProgress(request, env, ctx);
  const groupReading = match(pathname, "/groups/:id/reading");
  if (groupReading && m === "POST") return groupReadings.start(request, env, ctx, groupReading.id!);
  if (groupReading && m === "DELETE") return groupReadings.stop(request, env, ctx, groupReading.id!);
  const race = match(pathname, "/group-races/:id");
  if (race && m === "GET") return groupRaces.get(request, env, ctx, race.id!);
  const raceRun = match(pathname, "/group-races/:id/run");
  if (raceRun && m === "POST") return groupRaces.run(request, env, ctx, raceRun.id!);
  // Group against group (release 67). See src/social/group-league.ts.
  if (m === "GET" && pathname === "/groups/league") return groupLeague.get(request, env, ctx);
  const leagueSwitch = match(pathname, "/groups/:id/league");
  if (leagueSwitch && m === "PUT") return groupLeague.put(request, env, ctx, leagueSwitch.id!);
  const groupName = match(pathname, "/groups/:id/name");
  if (groupName && m === "POST") return groupLeague.rename(request, env, ctx, groupName.id!);
  // Brackets and relays (release 68). See src/social/bracket.ts and relay.ts.
  const groupBracket = match(pathname, "/groups/:id/bracket");
  if (groupBracket && m === "POST") return bracket.start(request, env, ctx, groupBracket.id!);
  if (groupBracket && m === "GET") return bracket.get(request, env, ctx, groupBracket.id!);
  const bracketLeave = match(pathname, "/brackets/:id/leave");
  if (bracketLeave && m === "POST") return bracket.leave(request, env, ctx, bracketLeave.id!);
  const bracketMatch = match(pathname, "/bracket-matches/:id");
  if (bracketMatch && m === "GET") return bracket.getMatch(request, env, ctx, bracketMatch.id!);
  const bracketRun = match(pathname, "/bracket-matches/:id/run");
  if (bracketRun && m === "POST") return bracket.runMatch(request, env, ctx, bracketRun.id!);
  const groupRelay = match(pathname, "/groups/:id/relay");
  if (groupRelay && m === "POST") return relay.start(request, env, ctx, groupRelay.id!);
  if (groupRelay && m === "GET") return relay.get(request, env, ctx, groupRelay.id!);
  const relayOne = match(pathname, "/relays/:id");
  if (relayOne && m === "GET") return relay.getRelay(request, env, ctx, relayOne.id!);
  const relayRun = match(pathname, "/relays/:id/run");
  if (relayRun && m === "POST") return relay.run(request, env, ctx, relayRun.id!);
  const relayLeave = match(pathname, "/relays/:id/leave");
  if (relayLeave && m === "POST") return relay.leave(request, env, ctx, relayLeave.id!);
  // A shared boss (release 69). See src/social/shared-boss.ts.
  const groupBoss = match(pathname, "/groups/:id/boss");
  if (groupBoss && m === "GET") return sharedBoss.get(request, env, ctx, groupBoss.id!);
  if (groupBoss && m === "POST") return sharedBoss.start(request, env, ctx, groupBoss.id!);
  if (groupBoss && m === "DELETE") return sharedBoss.stop(request, env, ctx, groupBoss.id!);
  const group = match(pathname, "/groups/:id");
  if (group && m === "DELETE") return groups.close(request, env, ctx, group.id!);
  const groupInvite = match(pathname, "/groups/:id/invite");
  if (groupInvite && m === "POST") return groups.invite(request, env, ctx, groupInvite.id!);
  const groupJoin = match(pathname, "/groups/:id/join");
  if (groupJoin && m === "POST") return groups.join(request, env, ctx, groupJoin.id!);
  const member = match(pathname, "/groups/:id/members/:handle");
  if (member && m === "DELETE") return groups.removeMember(request, env, ctx, member.id!, member.handle!);
  // Study partners and books together (release 39, F9 and F10). See
  // src/social/partners.ts and together.ts. Fixed paths above /:id.
  if (m === "GET" && pathname === "/partner") return partners.get(request, env, ctx);
  if (m === "POST" && pathname === "/partner") return partners.ask(request, env, ctx);
  if (m === "PUT" && pathname === "/partner/day") return partners.putDay(request, env, ctx);
  const partner = match(pathname, "/partner/:handle");
  if (partner && m === "DELETE") return partners.end(request, env, ctx, partner.handle!);
  if (m === "GET" && pathname === "/together") return together.list(request, env, ctx);
  if (m === "POST" && pathname === "/together") return together.ask(request, env, ctx);
  if (m === "PUT" && pathname === "/together/progress") return together.putProgress(request, env, ctx);
  const pair = match(pathname, "/together/:id");
  if (pair && m === "DELETE") return together.leave(request, env, ctx, pair.id!);
  const pairJoin = match(pathname, "/together/:id/join");
  if (pairJoin && m === "POST") return together.join(request, env, ctx, pairJoin.id!);
  // A rival (release 60). See src/social/rival.ts.
  if (m === "GET" && pathname === "/rival") return rival.get(request, env, ctx);
  if (m === "PUT" && pathname === "/rival") return rival.put(request, env, ctx);
  if (m === "DELETE" && pathname === "/rival/pair") return rival.end(request, env, ctx);
  if (m === "PUT" && pathname === "/rival/day") return rival.putDay(request, env, ctx);
  // Teams by bandana color (release 65). See src/social/teams.ts.
  if (m === "GET" && pathname === "/teams") return teams.get(request, env, ctx);
  if (m === "PUT" && pathname === "/teams/me") return teams.put(request, env, ctx);
  if (m === "DELETE" && pathname === "/teams/me") return teams.leave(request, env, ctx);

  // The yearly campaign: its state, set from the desk (migration 0085),
  // and the Field Post's letter. See src/support/routes.ts.
  if (m === "GET" && pathname === "/support/state") return support.publicState(request, env);
  if (m === "GET" && pathname === "/desk/support") return support.deskGet(request, env, ctx);
  if (m === "PUT" && pathname === "/desk/support") return support.deskPut(request, env, ctx);
  if (m === "POST" && pathname === "/support/letter") return support.letter(request, env, ctx);

  // Keyboards made with partners (release 307, migration 0079). The list
  // on sale is public; the desk's routes are the owner's. See
  // src/social/partner-keyboards.ts.
  if (m === "GET" && pathname === "/keyboards/partners") return partnerKeyboards.publicList(request, env);
  if (m === "GET" && pathname === "/desk/partner-keyboards") return partnerKeyboards.deskList(request, env, ctx);
  if (m === "POST" && pathname === "/desk/partner-keyboards") return partnerKeyboards.deskAdd(request, env, ctx);
  // Coins for testing (migration 0082): the owner's desk tool. See
  // src/social/test-coins.ts.
  // Badges the owner gives by hand (migration 0108): src/profile/badges.ts.
  /* The shelf of keyboards made by people here (social/keyboard-shelf.ts). */
  if (m === "GET" && pathname === "/keyboards/shelf") return keyboardShelf.list(request, env, ctx);
  if (m === "GET" && pathname === "/desk/keyboard-shelf") return keyboardShelf.deskList(request, env, ctx);
  if (m === "POST" && pathname === "/desk/keyboard-shelf") return keyboardShelf.deskPut(request, env, ctx);
  if (m === "POST" && pathname === "/desk/keyboard-shelf/remove") return keyboardShelf.deskRemove(request, env, ctx);
  if (m === "GET" && pathname === "/desk/badges") return deskBadges.deskList(request, env, ctx);
  if (m === "POST" && pathname === "/desk/badges") return deskBadges.deskGive(request, env, ctx);
  if (m === "DELETE" && pathname === "/desk/badges") return deskBadges.deskTake(request, env, ctx);
  if (m === "GET" && pathname === "/desk/test-coins") return testCoins.deskList(request, env, ctx);
  if (m === "POST" && pathname === "/desk/test-coins") return testCoins.deskGrant(request, env, ctx);
  if (m === "POST" && pathname === "/desk/test-coins/remove") return testCoins.deskRemove(request, env, ctx);
  const deskKb = match(pathname, "/desk/partner-keyboards/:id");
  if (deskKb && m === "PUT") return partnerKeyboards.deskEdit(request, env, ctx, deskKb.id!);
  const deskKbRetire = match(pathname, "/desk/partner-keyboards/:id/retire");
  if (deskKbRetire && m === "POST") return partnerKeyboards.deskActive(request, env, ctx, deskKbRetire.id!, false);
  const deskKbRestore = match(pathname, "/desk/partner-keyboards/:id/restore");
  if (deskKbRestore && m === "POST") return partnerKeyboards.deskActive(request, env, ctx, deskKbRestore.id!, true);

  // The Trading Post (migration 0065). See src/social/trading-post.ts.
  // The fixed paths sit above /trade/listings/:id on purpose.
  if (pathname === "/exchanges" && m === "GET") return exchanges.list(request, env, ctx);
  if (pathname === "/exchanges" && m === "POST") return exchanges.start(request, env, ctx);
  const exchange = match(pathname, "/exchanges/:id");
  if (exchange && m === "GET") return exchanges.get(request, env, ctx, exchange.id!);
  const exJoin = match(pathname, "/exchanges/:id/join");
  if (exJoin && m === "POST") return exchanges.join(request, env, ctx, exJoin.id!);
  const exLeave = match(pathname, "/exchanges/:id/leave");
  if (exLeave && m === "POST") return exchanges.leave(request, env, ctx, exLeave.id!);
  const exDraw = match(pathname, "/exchanges/:id/draw");
  if (exDraw && m === "POST") return exchanges.draw(request, env, ctx, exDraw.id!);
  const exGive = match(pathname, "/exchanges/:id/give");
  if (exGive && m === "POST") return exchanges.choose(request, env, ctx, exGive.id!);
  if (pathname === "/gifts" && m === "GET") return gifts.list(request, env, ctx);
  if (pathname === "/gifts" && m === "POST") return gifts.give(request, env, ctx);
  if (pathname === "/gifts/friends" && m === "GET") return gifts.friends(request, env, ctx);
  const giftOpen = match(pathname, "/gifts/:id/open");
  if (giftOpen && m === "POST") return gifts.open(request, env, ctx, giftOpen.id!);
  const giftGuess = match(pathname, "/gifts/:id/guess");
  if (giftGuess && m === "POST") return gifts.guess(request, env, ctx, giftGuess.id!);
  const giftThanks = match(pathname, "/gifts/:id/thanks");
  if (giftThanks && m === "POST") return gifts.thanks(request, env, ctx, giftThanks.id!);
  const giftName = match(pathname, "/gifts/:id/name");
  if (giftName && m === "POST") return gifts.name(request, env, ctx, giftName.id!);
  if (pathname === "/wishlist" && m === "GET") return wishlist.get(request, env, ctx);
  if (pathname === "/wishlist" && m === "PUT") return wishlist.put(request, env, ctx);
  if (pathname === "/wishlist/tell" && m === "POST") return wishlist.tell(request, env, ctx);
  if (pathname === "/wishlist/shown" && m === "POST") return wishlist.shown(request, env, ctx);
  if (pathname === "/wishlist/counts" && m === "GET") return wishlist.counts(request, env);
  if (m === "GET" && pathname === "/trade") return tradingPost.get(request, env, ctx);
  if (m === "POST" && pathname === "/trade/start") return tradingPost.start(request, env, ctx);
  if (m === "POST" && pathname === "/trade/earn") return tradingPost.earn(request, env, ctx);
  if (m === "POST" && pathname === "/trade/add") return tradingPost.add(request, env, ctx);
  if (m === "POST" && pathname === "/trade/buy") return tradingPost.buy(request, env, ctx);
  if (m === "POST" && pathname === "/trade/quarters") return tradingPost.buyQuarters(request, env, ctx);
  if (m === "POST" && pathname === "/trade/sell") return tradingPost.sell(request, env, ctx);
  if (m === "GET" && pathname === "/trade/listings") return tradingPost.listed(request, env);
  if (m === "POST" && pathname === "/trade/listings") return tradingPost.list(request, env, ctx);
  const tradePrice = match(pathname, "/trade/listings/:id/price");
  if (m === "POST" && tradePrice) return tradingPost.reprice(request, env, ctx, tradePrice.id!);
  const tradeWithdraw = match(pathname, "/trade/listings/:id/withdraw");
  if (tradeWithdraw && m === "POST") return tradingPost.withdraw(request, env, ctx, tradeWithdraw.id!);
  const tradeOffer = match(pathname, "/trade/listings/:id/offer");
  if (tradeOffer && m === "POST") return tradingPost.offer(request, env, ctx, tradeOffer.id!);
  const tradeAnswer = match(pathname, "/trade/offers/:id/:answer");
  if (tradeAnswer && m === "POST") {
    if (tradeAnswer.answer === "accept") return tradingPost.accept(request, env, ctx, tradeAnswer.id!);
    if (tradeAnswer.answer === "counter") return tradingPost.counter(request, env, ctx, tradeAnswer.id!);
    if (tradeAnswer.answer === "decline") return tradingPost.decline(request, env, ctx, tradeAnswer.id!);
  }

  // Classes (release 75). See src/social/classes.ts. A teacher's routes
  // are signed in; a pupil's (find, join, /pupils/me) need no account.
  // The fixed paths sit above /classes/:id on purpose.
  if (m === "GET" && pathname === "/classes") return classes.list(request, env, ctx);
  if (m === "POST" && pathname === "/classes") return classes.create(request, env, ctx);
  if (m === "POST" && pathname === "/classes/find") return classes.find(request, env);
  if (m === "POST" && pathname === "/classes/join") return classes.join(request, env);
  if (m === "PUT" && pathname === "/pupils/me") return classes.putMe(request, env);
  if (m === "DELETE" && pathname === "/pupils/me") return classes.leave(request, env);
  const oneClass = match(pathname, "/classes/:id");
  if (oneClass && m === "GET") return classes.get(request, env, ctx, oneClass.id!);
  if (oneClass && m === "DELETE") return classes.close(request, env, ctx, oneClass.id!);
  const className = match(pathname, "/classes/:id/name");
  if (className && m === "POST") return classes.rename(request, env, ctx, className.id!);
  const classWork = match(pathname, "/classes/:id/work");
  if (classWork && m === "PUT") return classes.setWork(request, env, ctx, classWork.id!);
  if (classWork && m === "DELETE") return classes.clearWork(request, env, ctx, classWork.id!);
  const classPupil = match(pathname, "/classes/:id/pupils/:pupil");
  if (classPupil && m === "DELETE") return classes.removePupil(request, env, ctx, classPupil.id!, classPupil.pupil!);

  // The one code box: a class's code or a family's. See
  // src/social/join.ts.
  if (m === "POST" && pathname === "/join/find") return joining.find(request, env);

  // Family groups (release 70), on a class's rules. See
  // src/social/families.ts. Join takes an account when there is one; a
  // child's routes (/family-members/me) need none. Fixed paths first.
  if (m === "GET" && pathname === "/families") return families.list(request, env, ctx);
  if (m === "POST" && pathname === "/families") return families.create(request, env, ctx);
  if (m === "POST" && pathname === "/families/find") return families.find(request, env);
  if (m === "POST" && pathname === "/families/join") return families.join(request, env, ctx);
  if (m === "PUT" && pathname === "/family-members/me") return families.putKeyed(request, env);
  if (m === "DELETE" && pathname === "/family-members/me") return families.leaveKeyed(request, env);
  const oneFamily = match(pathname, "/families/:id");
  if (oneFamily && m === "GET") return families.get(request, env, ctx, oneFamily.id!);
  if (oneFamily && m === "DELETE") return families.close(request, env, ctx, oneFamily.id!);
  const familyCode = match(pathname, "/families/:id/code");
  if (familyCode && m === "POST") return families.code(request, env, ctx, familyCode.id!);
  const familyGoal = match(pathname, "/families/:id/goal");
  if (familyGoal && m === "PUT") return families.setGoal(request, env, ctx, familyGoal.id!);
  const familyWork = match(pathname, "/families/:id/work");
  if (familyWork && m === "PUT") return families.setWork(request, env, ctx, familyWork.id!);
  if (familyWork && m === "DELETE") return families.clearWork(request, env, ctx, familyWork.id!);
  const familyMe = match(pathname, "/families/:id/me");
  if (familyMe && m === "PUT") return families.putMine(request, env, ctx, familyMe.id!);
  if (familyMe && m === "DELETE") return families.leaveMine(request, env, ctx, familyMe.id!);
  const familyMember = match(pathname, "/families/:id/members/:member");
  if (familyMember && m === "DELETE") return families.removeMember(request, env, ctx, familyMember.id!, familyMember.member!);

  // A private progress link (release 73), no account. See
  // src/progress/routes.ts.
  if (m === "GET" && pathname === "/progress") return progress.about(request, env);
  if (m === "POST" && pathname === "/progress") return progress.make(request, env);
  const progressLink = match(pathname, "/progress/:code");
  if (progressLink && m === "GET") return progress.read(request, env, progressLink.code!);
  if (progressLink && m === "PUT") return progress.update(request, env, progressLink.code!);
  if (progressLink && m === "DELETE") return progress.withdraw(request, env, progressLink.code!);

  // Notifications on people's devices (release 78). See src/push/.
  if (pathname === "/push/subscription") {
    if (m === "GET") return push.get(request, env, ctx);
    if (m === "PUT") return push.put(request, env, ctx);
    if (m === "DELETE") return push.remove(request, env, ctx);
  }

  // Messages kept on the site (release 46). See src/messages/routes.ts.
  // The fixed paths sit above /messages/:id on purpose.
  if (m === "POST" && pathname === "/messages") return messages.send(request, env, ctx);
  if (m === "GET" && pathname === "/messages") return messages.mine(request, env, ctx);
  if (m === "POST" && pathname === "/messages/read") return messages.read(request, env, ctx);
  if (m === "POST" && pathname === "/messages/claim") return messages.claim(request, env, ctx);
  const msg = match(pathname, "/messages/:id");
  if (msg && m === "DELETE") return messages.remove(request, env, ctx, msg.id!);
  const msgOpen = match(pathname, "/messages/:id/open");
  if (msgOpen && m === "POST") return messages.open(request, env, ctx, msgOpen.id!);
  const msgReply = match(pathname, "/messages/:id/reply");
  if (msgReply && m === "POST") return messages.reply(request, env, ctx, msgReply.id!);
  if (m === "GET" && pathname === "/published") return messages.published(request, env);
  // The owner's desk: 404 to everyone but OWNER_ACCOUNT.
  if (m === "GET" && pathname === "/desk/messages") return messages.deskList(request, env, ctx);
  // Release 77: the count of new threads, and Archive and Unarchive.
  if (m === "GET" && pathname === "/desk/count") return messages.deskCount(request, env, ctx);
  // The desk's Stats (release 109): counts, and the newest handles.
  if (m === "GET" && pathname === "/desk/insights") return deskInsights(request, env, ctx);
  // The desk's Planner (release 126): a draft post a day, for the owner.
  if (m === "GET" && pathname === "/desk/planner") return deskPlanner(request, env, ctx);
  const deskPlanDay = match(pathname, "/desk/planner/:day");
  if (deskPlanDay && m === "PUT") return deskPlannerSave(request, env, ctx, deskPlanDay.day!);
  const deskPlanPosted = match(pathname, "/desk/planner/:day/posted");
  if (deskPlanPosted && (m === "POST" || m === "DELETE")) return deskPlannerPosted(request, env, ctx, deskPlanPosted.day!, m === "POST");
  const deskArchive = match(pathname, "/desk/messages/:id/archive");
  if (deskArchive && (m === "POST" || m === "DELETE")) return messages.deskArchive(request, env, ctx, deskArchive.id!, m === "POST");
  const desk = match(pathname, "/desk/messages/:id");
  if (desk && m === "GET") return messages.deskGet(request, env, ctx, desk.id!);
  if (desk && m === "DELETE") return messages.deskDelete(request, env, ctx, desk.id!);
  const deskReply = match(pathname, "/desk/messages/:id/reply");
  if (deskReply && m === "POST") return messages.deskReply(request, env, ctx, deskReply.id!);
  const deskClose = match(pathname, "/desk/messages/:id/close");
  if (deskClose && m === "POST") return messages.deskClose(request, env, ctx, deskClose.id!);
  const deskPublish = match(pathname, "/desk/messages/:id/publish");
  if (deskPublish && m === "POST") return messages.deskPublish(request, env, ctx, deskPublish.id!);
  if (deskPublish && m === "DELETE") return messages.deskUnpublish(request, env, ctx, deskPublish.id!);
  const deskSecurity = match(pathname, "/desk/messages/:id/security");
  if (deskSecurity && m === "POST") return messages.deskSecurity(request, env, ctx, deskSecurity.id!);
  // Runs to review (release 246; lb/review.ts): very fast runs wait here.
  if (m === "GET" && pathname === "/desk/review") return lbReview.list(request, env, ctx);
  // Reported runs (P3 of the rating plan; lb/reported.ts): board entries people reported.
  if (m === "GET" && pathname === "/desk/reports") return lbReported.list(request, env, ctx);
  if (m === "POST" && pathname === "/desk/reports") return lbReported.decide(request, env, ctx);
  const deskReviewProof = match(pathname, "/desk/review/:id/proof");
  if (deskReviewProof && m === "GET") return lbReview.proof(request, env, ctx, deskReviewProof.id!);
  const deskReview = match(pathname, "/desk/review/:id");
  if (deskReview && m === "POST") return lbReview.decide(request, env, ctx, deskReview.id!);

  // The board (release 47). See src/board/routes.ts. Public: the posts;
  // the desk: 404 to everyone but OWNER_ACCOUNT, as above.
  if (m === "GET" && pathname === "/board") return boardRoutes.list(request, env);
  const post = match(pathname, "/board/:n");
  if (post && m === "GET") return boardRoutes.get(request, env, post.n!);
  if (m === "GET" && pathname === "/desk/board") return boardRoutes.deskList(request, env, ctx);
  if (m === "POST" && pathname === "/desk/board") return boardRoutes.deskCreate(request, env, ctx);
  const deskPost = match(pathname, "/desk/board/:n");
  if (deskPost && m === "GET") return boardRoutes.deskGet(request, env, ctx, deskPost.n!);
  if (deskPost && m === "PUT") return boardRoutes.deskEdit(request, env, ctx, deskPost.n!);
  if (deskPost && m === "DELETE") return boardRoutes.deskDelete(request, env, ctx, deskPost.n!);
  const deskPostUpdate = match(pathname, "/desk/board/:n/updates");
  if (deskPostUpdate && m === "POST") return boardRoutes.deskUpdate(request, env, ctx, deskPostUpdate.n!);
  // The owner's priorities (release 50): size, private notes, estimate.
  const deskPostArchive = match(pathname, "/desk/board/:n/archive");
  if (deskPostArchive && (m === "POST" || m === "DELETE")) return boardRoutes.deskArchive(request, env, ctx, deskPostArchive.n!, m === "POST");
  const deskPostPlan = match(pathname, "/desk/board/:n/plan");
  if (deskPostPlan && m === "PUT") return boardRoutes.deskPlan(request, env, ctx, deskPostPlan.n!);

  // Votes, following and merging (release 48). See src/board/votes.ts.
  const postMe = match(pathname, "/board/:n/me");
  if (postMe && m === "GET") return boardVotes.mine(request, env, ctx, postMe.n!);
  const postVote = match(pathname, "/board/:n/vote");
  if (postVote && (m === "POST" || m === "DELETE")) return boardVotes.vote(request, env, ctx, postVote.n!, m === "POST");
  const postFollow = match(pathname, "/board/:n/follow");
  if (postFollow && m === "PUT") return boardVotes.follow(request, env, ctx, postFollow.n!);
  const deskAsks = match(pathname, "/desk/board/:n/asks");
  if (deskAsks && m === "POST") return boardVotes.deskAsk(request, env, ctx, deskAsks.n!);
  const deskAsk = match(pathname, "/desk/board/:n/asks/:id");
  if (deskAsk && m === "DELETE") return boardVotes.deskUnask(request, env, ctx, deskAsk.n!, deskAsk.id!);
  const deskMerge = match(pathname, "/desk/board/:n/merge");
  if (deskMerge && m === "POST") return boardVotes.deskMerge(request, env, ctx, deskMerge.n!);

  // Ask the guide (plans/live-help.md, L1). See src/help/guide.ts.
  if (m === "POST" && pathname === "/help/ask") return guide.ask(request, env, ctx);
  if (m === "GET" && pathname === "/help/presence") return guide.presence(request, env);
  // Ask the coach (plans/coach.md, section 5). See src/coach/ask.ts.
  if (m === "POST" && pathname === "/coach/ask") return coach.ask(request, env, ctx);
  // Talk with the founder (plans/live-help.md, L2). See src/chat/routes.ts.
  if (m === "POST" && pathname === "/help/chat/start") return chat.start(request, env, ctx);
  if (m === "GET" && pathname === "/help/chat") return chat.socket(request, env, ctx);
  if (m === "POST" && pathname === "/help/chat/delete") return chat.remove(request, env, ctx);
  // The desk's chat: 404 to everyone but OWNER_ACCOUNT, as above.
  if (m === "GET" && pathname === "/desk/chat") return chat.deskList(request, env, ctx);
  if (m === "GET" && pathname === "/desk/chat/socket") return chat.deskSocket(request, env, ctx);
  if (m === "POST" && pathname === "/desk/chat/say") return chat.deskSay(request, env, ctx);
  if (m === "POST" && pathname === "/desk/chat/end") return chat.deskEnd(request, env, ctx);
  if (m === "POST" && pathname === "/desk/chat/block") return chat.deskBlock(request, env, ctx);
  if (m === "POST" && pathname === "/desk/chat/unblock") return chat.deskUnblock(request, env, ctx);
  if (m === "POST" && pathname === "/desk/chat/seen") return chat.deskSeen(request, env, ctx);
  if (m === "PUT" && pathname === "/desk/chat/handle") return chat.deskHandle(request, env, ctx);

  // Live races (plans/duels-and-live-races.md, B13). See src/live/routes.ts.
  // While LIVE_ON is not "1" this answers null and the 404 below stands.
  // Games played together (plans/games.md, section 7). See src/play/routes.ts.
  if (pathname.startsWith("/play/")) {
    const playResponse = await play.route(request, env, ctx, pathname);
    if (playResponse) return playResponse;
  }
  if (pathname.startsWith("/live/")) {
    const liveResponse = await live.route(request, env, ctx, pathname);
    if (liveResponse) return liveResponse;
  }
  // A competition, made in one press. See src/comp/competitions.ts.
  if (m === "POST" && pathname === "/comp") return competitions.make(request, env, ctx);
  // Guests in a competition, and one made with no account. See src/comp/guests.ts.
  if (m === "POST" && pathname === "/comp/guest-make") return compGuests.guestMake(request, env);
  const compTicket = match(pathname, "/comp/:code/guest-ticket");
  if (m === "POST" && compTicket) return compGuests.guestTicket(request, env, compTicket.code!);
  const compRun = match(pathname, "/comp/:code/guest-run");
  if (m === "POST" && compRun) return compGuests.guestRun(request, env, compRun.code!);
  const compLeave = match(pathname, "/comp/:code/leave");
  if (m === "POST" && compLeave) return competitions.leave(request, env, ctx, compLeave.code!);
  // A golf match by a link. See src/play/golf.ts.
  if (m === "GET" && pathname === "/golf") return golf.mine(request, env, ctx);
  if (m === "POST" && pathname === "/golf") return golf.make(request, env, ctx);
  const golfAsk = match(pathname, "/golf/:code/ask");
  if (m === "POST" && golfAsk) return golf.ask(request, env, ctx, golfAsk.code!);
  const golfStart = match(pathname, "/golf/:code/start");
  if (m === "POST" && golfStart) return golf.start(request, env, ctx, golfStart.code!);
  const golfCard = match(pathname, "/golf/:code/card");
  if (m === "POST" && golfCard) return golf.card(request, env, ctx, golfCard.code!);
  const golfSee = match(pathname, "/golf/:code/see");
  if (m === "POST" && golfSee) return golf.see(request, env, golfSee.code!);
  const golfLeave = match(pathname, "/golf/:code/leave");
  if (m === "POST" && golfLeave) return golf.leave(request, env, ctx, golfLeave.code!);
  // What a code is, for the page behind /d/<code>. See src/live/codes.ts.
  if (pathname.startsWith("/codes/")) {
    const codesResponse = await codes.route(request, env, ctx, pathname);
    if (codesResponse) return codesResponse;
  }

  // Votes with fixed answers (release 71). See src/votes/routes.ts.
  // Public: the vote now, with its result once closed; signed in: this
  // account's mark, and a vote. The fixed path sits above /votes/:id.
  if (m === "GET" && pathname === "/votes") return fixedVotes.get(request, env);
  if (m === "GET" && pathname === "/votes/me") return fixedVotes.mine(request, env, ctx);
  const castVote = match(pathname, "/votes/:id");
  if (castVote && m === "POST") return fixedVotes.cast(request, env, ctx, castVote.id!);

  throw new HttpError(404, "not_found", "No such endpoint.");
}

const NAMES_NOBODY = /^\/(totals|ribbons)(\/|$)/;

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    try {
      // Before anything else, preflights included: a Worker configured
      // for local use must not serve a real hostname at all (http.ts).
      assertDevIsLocal(request, env);
      if (request.method === "OPTIONS") return preflight(request, env);
      const response = await route(request, env, ctx);
      /* Every person this service names carries their rank beside the
         codename (src/social/ranks.ts). The totals name nobody, and the
         first day of a span is not a codename. */
      const { pathname } = new URL(request.url);
      return NAMES_NOBODY.test(pathname) || (request.method !== "GET" && request.method !== "POST") ? response : await withRanks(response, env, provenPlace(pathname));
    } catch (error) {
      // Single funnel: no handler ever builds an error response or has to
      // remember to attach CORS headers.
      return errorResponse(error, request, env);
    }
  },

  /* Hourly (wrangler.jsonc, "triggers"). Deletes what has outlived its
     purpose; see src/sweep.ts for what and when. Then tells IndexNow which
     of the site's addresses changed (src/indexnow.ts); a failure there is
     logged and touches nothing else. */
  async scheduled(_controller: ScheduledController, env: Env, ctx: ExecutionContext): Promise<void> {
    ctx.waitUntil(runSweep(env));
    ctx.waitUntil(runIndexNow(env).catch((error) => console.error("indexnow", error)));
  },
} satisfies ExportedHandler<Env>;

/* The chat's Durable Objects (plans/live-help.md, L2; wrangler.jsonc). */
export { ChatRoom } from "./chat/room.js";
export { FounderHub } from "./chat/hub.js";
/* The live races' Durable Object (plans/duels-and-live-races.md, B13). */
export { RaceRoom } from "./live/room.js";
/* The games' (plans/games.md, section 7). */
export { GameRoom } from "./play/room.js";
