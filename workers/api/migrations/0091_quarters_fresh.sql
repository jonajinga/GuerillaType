-- Your quarters start fresh (plans/back-to-2d.md, section 4; the owner,
-- December 11, 2026: "remove entirely whatever quarters people had").
--
-- The quarters went back to a flat picture. A public page's summary
-- (public_profiles.summary, JSON the Worker has validated, src/profile/
-- routes.ts cleanQuarters) may still carry the two things the old room
-- made: where each thing stood ($.quarters.layout) and what stood in each
-- place ($.quarters.places). For every row that has a quarters part:
--
--   $.quarters.layout   removed (the Worker no longer reads or keeps one)
--   $.quarters.places   set to an empty object
--   $.quarters.pet      removed with its bed: a pet's looks are kept only
--                       while a pet stands in the Pet's bed place, so with
--                       the places cleared there is none to show
--
-- The step, the kind, the style and the dates stay, and so does every
-- other part of the summary, and updated_at is not moved. What a person
-- owns is not here at all (it is in their own profile and the ledger), and
-- the browser clears the same places in the person's own profile, once
-- (src/assets/js/storage.js, schema 10), after which it publishes again.
--
-- Safe on live data and safe to run twice: a row with no quarters part is
-- not touched, and a row already cleared is cleared again to the same
-- value. No table or column changes. The migration deploys with the push,
-- and a Worker deployed a few minutes before or after it answers as it
-- should either way: the old site sends a layout that is dropped, and the
-- new site sends none.

UPDATE public_profiles
   SET summary = json_set(json_remove(summary, '$.quarters.layout', '$.quarters.pet'), '$.quarters.places', json('{}'))
 WHERE json_valid(summary)
   AND json_type(summary, '$.quarters') = 'object';
