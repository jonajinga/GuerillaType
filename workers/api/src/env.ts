export interface Env {
  DB: D1Database;
  SYNC: R2Bucket;
  AUTH_LIMIT?: RateLimit;
  /* Per-account limiter for /sync, keyed by user id (sync/routes.ts). */
  SYNC_LIMIT?: RateLimit;
  /* Limiter for public profiles, leaderboards, follows and blocks: keyed by
     account when signed in, by client address for the public reads. */
  SOCIAL_LIMIT?: RateLimit;
  /* Limiter for the site totals' anonymous records (totals/routes.ts),
     keyed by client address and kept only by the limiter itself. */
  TOTALS_LIMIT?: RateLimit;
  /* Limiter for the public reads whose answers are kept (kept.ts), by
     client address, for a read that finds nothing kept. */
  READ_LIMIT?: RateLimit;
  /* Limiter for leaderboard submits, keyed by account and board
     (release 246, lb/fairness.ts limitSubmit). */
  SUBMIT_LIMIT?: RateLimit;

  APP_ORIGIN: string;
  SESSION_TTL_DAYS?: string;
  /* Extra origins allowed to make credentialed requests, comma-separated.
     For a staging site. Empty in production. */
  EXTRA_ORIGINS?: string;

  /* Signs the OAuth `state` parameter (auth/state.ts). Any long random
     string; `wrangler secret put STATE_SECRET`. */
  STATE_SECRET: string;

  GOOGLE_CLIENT_ID: string;
  GOOGLE_CLIENT_SECRET: string;
  GITHUB_CLIENT_ID: string;
  GITHUB_CLIENT_SECRET: string;

  /* Email sign-in (auth/email.ts). Without a key, production answers 503
     and a local http:// origin logs the link instead of sending it. */
  RESEND_API_KEY?: string;
  EMAIL_FROM?: string;
  /** Where replies to sign-in mail go. A Worker secret; unset means no Reply-To. */
  REPLY_TO?: string;
  /* How many sign-in mails may go out in one UTC day, across everyone.
     Kept below the mail provider's own daily quota; see auth/email.ts. */
  MAIL_DAILY_LIMIT?: string;
  /* Sign-in links one client network may ask for in a UTC day. Unset: 15
     (auth/email.ts). */
  MAIL_NETWORK_DAILY?: string;
  /* "1" asks for the check that a person is asking before a sign-in link
     is mailed (auth/email.ts), where TURNSTILE_SECRET is set. Anything
     else, or unset: a link is mailed with or without it. */
  EMAIL_CHECK_ON?: string;

  /* "1" lets a LOCAL Worker hand an emailed sign-in link back to the page
     that asked for it. Only the local gates and .dev.vars set it. See
     devLinksAllowed() below for the other two conditions it needs. */
  DEV_LINKS?: string;

  /* Accounts created before this instant (ISO 8601) carry the Early
     adopter badge. Unset: nobody does. */
  EARLY_ADOPTER_BEFORE?: string;

  /* What sets off suspicion when a run or round is judged (judge.ts). Each
     is a number as text, set as a Worker secret or variable; unset, empty,
     not a number or out of range means the default in the code. */
  /** the speed over which a run or round is refused. */
  JUDGE_FLAG_WPM?: string;
  /** the shortest median gap between keys. */
  JUDGE_MEDIAN_GAP_MS?: string;
  /** a gap short enough to count toward a burst. */
  JUDGE_BURST_GAP_MS?: string;
  /** how many such gaps in a row make a burst. */
  JUDGE_BURST_RUN?: string;
  /** the least spread in the gaps. */
  JUDGE_EVEN_STDEV_MS?: string;
  /** the keys needed before spread and shape are judged. */
  JUDGE_EVEN_MIN_KEYS?: string;
  /** the highest tenth-over-ninetieth percentile ratio of the gaps. */
  JUDGE_SHAPE_RATIO?: string;
  /** the share of right characters a timed run must leave standing. */
  JUDGE_MIN_TIMED_SHARE?: string;
  /** how long past the bell a key may be logged. */
  JUDGE_OVERTIME_MS?: string;
  /** slack between a round's time and its ticket's age. */
  JUDGE_WALL_SLACK_MS?: string;
  /** slack between a card's time and the replay's. */
  JUDGE_SEQ_MS_SLACK?: string;
  /** slack between claimed numbers and the replay's. */
  JUDGE_CLAIM_TOLERANCE?: string;
  /** how early a timed run may end and count. */
  JUDGE_TIME_SHORT_MS?: string;
  /** slack between claimed and replayed time on a words run. */
  JUDGE_WORDS_MS_TOLERANCE?: string;
  /** the speed over which a run waits for the owner's review. */
  JUDGE_REVIEW_WPM?: string;
  /** the correlation over which a run is a copy. */
  JUDGE_NEAR_CORR?: string;

  /* Messages kept on the site (release 46, messages/routes.ts). */
  /* Limiter for sending and reading messages, keyed by client address
     and kept only by the limiter itself. */
  MESSAGE_LIMIT?: RateLimit;
  /* The owner's account id: the one account the desk opens for. A Worker
     secret, so no name or address is written in the repository. Unset:
     the desk opens for nobody. */
  OWNER_ACCOUNT?: string;
  /* Where the alert of each new message goes. A Worker secret. Unset:
     no alert is sent. */
  OWNER_ALERT_TO?: string;
  /* Alert mails per UTC day, apart from MAIL_DAILY_LIMIT; the two
     together stay under the mail provider's daily quota. */
  ALERT_DAILY_LIMIT?: string;
  /* The secret half of the spam challenge (Cloudflare Turnstile; the
     site key is the build's TURNSTILE_SITE_KEY). A Worker secret. Unset:
     production refuses every new message with 503, so the form falls
     back to the old form service; a local Worker accepts them. */
  TURNSTILE_SECRET?: string;

  /* Notifications on people's devices (release 78, src/push/). The key
     pair the service signs with (VAPID, RFC 8292), each base64url: the
     public key's 65 bytes and the private key's 32 (scripts/push-keys.mjs
     makes a pair), and the subject, an https address of the site, never
     an email address. Worker secrets. With any of the three unset, every
     push route answers that notifications are not ready, nothing is sent,
     and the site offers nothing. */
  VAPID_PUBLIC_KEY?: string;
  VAPID_PRIVATE_KEY?: string;
  VAPID_SUBJECT?: string;

  /* Ask the guide (plans/live-help.md, L1; src/help/). */
  /* The model key, a Worker secret, never in this repository, a log or a
     test. Unset: the guide answers that it is not ready, and
     GET /help/presence says guide: false, so the button hides itself. */
  MODEL_KEY?: string;
  /* The model's name, so it changes without a release. Unset:
     DEFAULT_MODEL in src/help/guide.ts. */
  GUIDE_MODEL?: string;
  /* "0" stops every model call at once, as if the key were unset; any
     other value, or unset, lets the guide answer when the key is set. */
  GUIDE_ON?: string;
  /* Bursts of questions per client address (src/help/limits.ts). Unset:
     no burst limit (the daily caps still hold). */
  GUIDE_LIMIT?: RateLimit;
  /* Questions a day for each account, each browser signed out, and in
     all across everyone. Unset: the defaults in src/help/limits.ts
     (40, 15 and 2,000). Past the total, the guide answers with links to
     the pages alone, and calls no model. */
  GUIDE_DAILY_SIGNED_IN?: string;
  GUIDE_DAILY_SIGNED_OUT?: string;
  GUIDE_DAILY_TOTAL?: string;
  /* The Coach's questions (plans/coach.md, section 5; src/coach/). "0"
     stops every Coach model call at once. Questions a day for each
     account, each browser signed out, and in all. Unset: the defaults in
     src/coach/limits.ts (20, 8 and 1,000). It shares MODEL_KEY,
     GUIDE_MODEL and GUIDE_LIMIT with the guide. */
  COACH_ON?: string;
  /* Your room, for the tests alone: "1" shown, "0" put away. Unset (as
     deployed), it is the site's own switch, ROOM_SHOWN in
     src/assets/js/util/quarters-switch.js. */
  GT_QUARTERS?: string;
  COACH_DAILY_SIGNED_IN?: string;
  COACH_DAILY_SIGNED_OUT?: string;
  COACH_DAILY_TOTAL?: string;

  /* Talk with the founder (plans/live-help.md, L2; src/chat/). One
     ChatRoom for each conversation and one FounderHub (wrangler.jsonc,
     durable_objects). Unset: the founder is never shown as here, and
     the chat routes answer so; the guide works as before. */
  CHAT_ROOM?: DurableObjectNamespace<import("./chat/room.js").ChatRoom>;
  FOUNDER_HUB?: DurableObjectNamespace<import("./chat/hub.js").FounderHub>;
  /* Chat messages a day for each account and each browser signed out.
     Unset: the defaults in src/chat/limits.ts (100 and 40). */
  CHAT_DAILY_SIGNED_IN?: string;
  CHAT_DAILY_SIGNED_OUT?: string;

  /* Games played together (plans/games.md, section 7; src/play/). One
     GameRoom for each room, named by its code. PLAY_ON "1" opens them;
     "0" or unset answers every /play/ route as an unknown route. */
  GAME_ROOM?: DurableObjectNamespace<import("./play/room.js").GameRoom>;
  PLAY_ON?: string;
  /* Rooms opened and rounds started in a day, across the site
     (play/limits.ts). */
  PLAY_ROOMS_DAILY?: string;
  PLAY_ROUNDS_DAILY?: string;
  /* Live races (plans/duels-and-live-races.md, B13 and B17; src/live/).
     One RaceRoom for each race, named by the duel's code. LIVE_ON "1"
     opens every room; "0" or unset answers every /live/ route as an
     unknown route (404). The three daily counts are vars, moved without
     a release: rooms an account may open, races it may type, and rooms a
     signed-out browser may join. Unset: the defaults in src/live/limits.ts
     (30, 100 and 10). */
  /* A phone as a pad for the computer beside it (src/pad/): off until the owner
     has seen it. PAD_DAILY is the site's openings a day (100 unset). */
  PAD_ROOM?: DurableObjectNamespace<import("./pad/room.js").PadRoom>;
  PAD_ON?: string;
  PAD_DAILY?: string;
  RACE_ROOM?: DurableObjectNamespace<import("./live/room.js").RaceRoom>;
  LIVE_ON?: string;
  LIVE_ROOMS_DAILY?: string;
  LIVE_RACES_DAILY?: string;
  LIVE_GUEST_DAILY?: string;
  /* Races a visitor may start in a day across the site before each is asked
     to pass the challenge first (live/guest-race.ts). */
  GUEST_RACE_DAILY?: string;
  /* Asks to race someone who is not a friend, a day (release 539). */
  CHALLENGE_DAILY?: string;
  /* Race now presses a day (release 540). */
  RACE_NOW_DAILY?: string;
  /* IndexNow (src/indexnow.ts): "1" tells IndexNow each hour which of the
     site's addresses changed; anything else sends nothing. INDEXNOW_DAILY
     is the most addresses sent in one UTC day (10,000 unless set). */
  INDEXNOW_ON?: string;
  INDEXNOW_DAILY?: string;
}

export const sessionTtlDays = (env: Env) => Number(env.SESSION_TTL_DAYS || "30");

/* One switch drives the `Secure` cookie attribute, the __Host- prefix and
   the localhost CORS origins, so localhost sign-in is actually testable
   without a second code path that could drift from production. It is true
   only when the app itself is served over plain http, which production
   never is.

   On its own that was one config value away from disaster: a staging copy
   deployed with an http APP_ORIGIN would have dropped Secure, trusted
   localhost for credentialed CORS, and (see devLinksAllowed) handed out
   sign-in links for any address. So the switch is only honoured by a
   Worker that is actually being reached on a loopback address; index.ts
   refuses every request otherwise (assertDevIsLocal). */
export const isDev = (env: Env) => env.APP_ORIGIN.startsWith("http://");

const LOOPBACK_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

/* Was this request addressed to the machine it is running on? A deployed
   Worker is reached on its own hostname (api.guerillatype.com or a
   workers.dev name); only `wrangler dev` and the test pool see these. */
export const isLoopbackRequest = (request: Request) => LOOPBACK_HOSTS.has(new URL(request.url).hostname);

/* Returning a sign-in link to whoever asked for it is the single most
   dangerous thing this Worker can do: it lets anyone sign in as anyone.
   So it takes three independent things, any one of which is false in
   production: an http:// app origin, the explicit DEV_LINKS=1 variable
   that only the local gates and .dev.vars set, and a request that
   actually arrived on a loopback address. */
export const devLinksAllowed = (env: Env, request: Request) =>
  isDev(env) && env.DEV_LINKS === "1" && isLoopbackRequest(request);
