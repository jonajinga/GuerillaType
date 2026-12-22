-- Release flags (24 November 2026): a country flag beside a codename
-- (plans/guerrilla-theme.md, "Country flags"; plans/boards.md, "Country
-- flags"; src/social/codename-flag.ts).
--
-- Additive only, so the Worker that is running keeps working between
-- this migration and the deploy of the Worker that reads it; until it
-- runs, PUT /me/flag answers that it is not ready and no answer carries
-- a flag.
--
-- flag: the ISO 3166-1 alpha-2 code ("fr") of the country flag the
-- person wears in the Supply Depot's flag slot, sent by the browser
-- while its switch, Show my flag beside my codename, is on (it starts
-- on). NULL or "" for none: nothing worn, the switch off, or never
-- sent. Every answer that names the person carries it beside the
-- codename, as the rank is (src/social/ranks.ts), but only while the
-- account still holds that flag when the Trading Post keeps its gear.
-- It says nothing about where a person lives: anyone may fly any flag.
-- It goes with the account's row when the account is deleted.

ALTER TABLE users ADD COLUMN flag TEXT;
