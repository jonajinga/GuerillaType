# Coins for testing (an owner's desk tool)

## Decision

Written December 7, 2026, before the code, after reading `ledgerOf`, the Trading Post, migration 0065 and how the profile syncs.

What I found:

- The account service never reads the synced profile: sync stores bytes (`workers/api/src/sync`). So the service cannot hand a grant to `ledgerOf` inside the profile, and anything typed into a profile on a device syncs back up. The grant must not live in the profile at all.
- Once an account has opened the Trading Post, every page shows the purse (`trade_purses.coins`) and not `ledgerOf` (`keptPurse()` in `social/trade-sync.js`; the Depot, the Cache, quarters and the picture menu). Before that, the pages show `ledgerOf(profile).balance`, and spending is local.
- The import (`importPlan`, `start`) reads the device's earned ids, drops, and purchases, never its balance. A grant kept out of `ledgerOf`'s `earned` and `drops` is therefore never imported, and cannot be counted twice by the import. The import allowance (`importAllowance`) applies only to `plan.coins`.

Decision:

1. **The service keeps the grant** in a new table, `test_grants` (migration 0082): `user_id`, `coins` (the total granted), `applied` (how much of it has reached the purse), `granted_at`, `granted_by`. It cascades with the account.
2. **The purse gets it by `applied`, not by `trade_arrivals`.** A grant must also be taken away, and an arrival can only add. `settle()` (run first by every `/trade` route) calls `applyGrant`: one D1 batch that moves `coins - applied` into the purse (never below zero) and sets `applied = coins`. A grant made to an account that has a purse is applied at once; to one that has none, it waits and is applied when the Trading Post starts. It does not pass through the import allowance, and it is not in `trade_import_owed`, so the allowance never cuts it.
3. **At the one import**, coins spent on the device before the import may have been the granted coins (the device balance included them). So `start` adds `max(0, grant - max(0, spent - earned))` to the purse and marks the grant applied, so nothing is spent twice.
4. **The device's balance before the Trading Post is started** comes from `ledgerOf`, which adds a `granted` figure to `balance`. The figure is never in the profile: the service sends it as `testCoins` on the account's own `/auth/me` answer (only when it is more than zero), the browser keeps it in its session cache (`tt:session.v1`, never synced, cleared at sign-out), and `ledgerOf` reads it from there. A person who edits their own storage changes only what their own page shows: the purse and every purchase after the import are the service's. Signed out, or with no grant, `ledgerOf` is byte for byte what it was.
5. **`earnedTotal` stays what was earned.** The grant is its own field, `granted`, added only to `balance`, so nothing that reads earned coins (missions, honors, achievements, service, `coinsEarned`) can count it. This departs from the brief's wording ("adds to `earnedTotal`") for that reason.
6. **Routes** in `workers/api/src/social/test-coins.ts`, owner only (404 to anyone else, `requireOwner`): `GET /desk/test-coins`, `POST /desk/test-coins` (a handle and a number), `POST /desk/test-coins/remove` (a handle). The account is chosen by its generated handle.
7. **The Depot** draws one line, "Coins for testing", only when the account has a grant.

Kept out of the build. The owner asked on December 7, 2026 for coins without limit on two accounts of their own, to test the Supply Depot, the quarters, the keyboards and the Trading Post end to end with two separate accounts.

## What it is

A form on the owner's desk: an account, chosen as the partner keyboards form chooses or by its handle, and a number of coins (default 1,000,000, at most 10,000,000). It grants that many GuerillaCoin to that account, once. A second grant to the same account adds to the first, and the desk can also take a grant away. The desk lists the accounts holding a grant, with the total each holds.

GuerillaCoin is never bought and is never money; a grant is the owner's own test tool and is never sold, offered or shown to anyone else. Nothing in the repository or the built site names the accounts: they are chosen at run time on the desk, and kept only in the account service.

## Where the coins must land

There are two balances, and a grant must reach both, or the two disagree:

1. **The Depot's balance**, computed on the device by `ledgerOf(profile)` in `src/assets/js/engine/depot.js` from the synced profile.
   - Find how the synced profile and the account service's summary reach the device. Add a granted total that comes from the account service only, so it can never be typed into a profile on the device, and that `ledgerOf` adds to `earnedTotal`.
   - The device must not be able to raise it. If the device's copy of the profile is the only place the ledger can read it, have the account service send it with the profile as a field the client never writes back, and say in a comment why.
   - Signed out, or on an account with no grant, nothing changes: same balance, same words, same pages.
2. **The Trading Post's purse**, in `trade_purses` (`workers/api/src/social/trading-post.ts`, migration 0065).
   - The grant must reach the purse in the same way coins arrive today (`trade_arrivals`, settled by `settle()`), or through a new `how` value.
   - A new `how` value needs a migration: SQLite cannot change a CHECK in place, so follow how earlier migrations rebuilt a table. Prefer `trade_arrivals` with `due` set to now, if that needs no migration.
   - Read `start` (the one-time import) and the import allowance (`importAllowance`) closely: the grant must not be cut by the allowance, and must not be counted twice if the account has not opened the Trading Post yet.

## The rest

- **Owner only.** Every route is owner-only, the same way the partner keyboards' routes are (`workers/api/src/social/partner-keyboards.ts`). An owner check that fails returns 404.
- **A migration**, numbered after the last one in `workers/api/migrations/`, for a `test_grants` table: user id, coins, when granted and by whom. It cascades when the account is deleted.
- **Not public.** A grant never counts toward a board, a rank, Service, honors, achievements, missions or anything on a public profile. Grep `workers/api` and `src/` for every place that sums coins or reads the purse, and confirm each. If a public count is computed from the balance, keep the grant out of it.
- **The words** on the desk follow `plans/copy.md`. The Depot shows the grant in the person's own ledger as one line, "Coins for testing", only on an account that has one.
- **No What's new and no CHANGELOG entry:** visitors never see it. The owner's desk has a "what changed on the desk" list; add a line there if one exists.
- **Tests.** In `workers/api` tests (vitest, see the existing `test/` folder):
  - owner only;
  - a grant reaches the purse once;
  - a second grant adds to the first;
  - taking it away removes it;
  - a grant does not change any board or public count.
- **On the site side**, a node check (extend `scripts/check-depot.mjs`, or the gate that covers `ledgerOf`):
  - `ledgerOf` with a granted total adds it;
  - with none, it is byte for byte what it was.
- **Gates:**
  ```
  cd workers/api && npm test
  ```
  Then, from the root:
  ```
  GT_CHROMIUM_PATH=/opt/pw-browsers/chromium npm run release-check -- --only=depot,trading-post,public-profile,sync,changelog,public-clean --ports=9400-9419 --jobs=3
  ```
  Use the gates that exist; `--list` shows them. Then `git checkout -q -- workers/api/seeds`.

## Rules

- No name of a person or a business, and nothing about another product.
- No email address in any file.
- Nothing about money.
- Comments in plain words.
- Commit on `task/test-coins` with the trailer below, and do not push. The account service deploys on push to main, and I push it.
  ```
  Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
  Claude-Session: https://claude.ai/code/session_019d7yQymjyGaWybormS3JcL
  ```
