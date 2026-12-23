/* A camp's fire (plans/camps.md, "A week: the fire"; the owner's yes of
   December 23, 2026): what the week's typing makes of it, shared by the
   account service (workers/api/src/social/camp-fire.ts, which counts)
   and the site (pages/groups-page.js, social/camp-scene.js, which show
   it). Pure: no DOM.

   Three logs. Any 20 minutes, from everyone together, light the first,
   and that makes the week lit. The third is the goal: a tenth more than
   the camp's average over its last four weeks with a fire, and never
   over 20 minutes for each person who typed this week or last. The
   second stands halfway between them. At most 40 minutes count from
   anyone, so nobody can carry the rest, and nobody is named. A week with
   no log leaves embers and takes nothing away: weeks lit only rise. */

export const CAP_SECS = 40 * 60;
export const FIRST_MINS = 20;
export const EACH_MINS = 20;

/* The minutes that count, from each member's seconds. */
export const fireMins = (secs) => Math.floor(secs.reduce((n, s) => n + Math.min(CAP_SECS, Math.max(0, Number(s) || 0)), 0) / 60);

/* `past`: the camp's minutes in its last weeks with a fire, up to four;
   `active`: how many of its members typed this week or last. */
export function fireGoal(past, active) {
  const weeks = (past || []).filter((n) => Number(n) > 0).slice(0, 4);
  const most = Math.max(FIRST_MINS, EACH_MINS * Math.max(0, Math.floor(active || 0)));
  if (!weeks.length) return most;
  const more = Math.ceil((weeks.reduce((a, b) => a + b, 0) * 11) / (10 * weeks.length));
  return Math.max(FIRST_MINS, Math.min(most, more));
}

/* The three logs' minutes: the first, halfway, the goal. */
export const logsAt = (goal) => [FIRST_MINS, Math.round((FIRST_MINS + goal) / 2), goal];

/* How many logs burn, and how much of each is reached, 0 to 1. */
export function fireOf(mins, goal) {
  const at = logsAt(goal);
  const parts = at.map((to, i) => {
    const from = i ? at[i - 1] : 0;
    return mins >= to ? 1 : to === from ? 0 : Math.max(0, (mins - from) / (to - from));
  });
  return { logs: at.filter((to) => mins >= to).length, parts };
}

/* What a camp has grown, by its weeks lit. None is bought or taken
   away. The first camp has a tent, a flag and its fire. */
export const GROWN = [
  { at: 2, id: "kettle", name: "a kettle" },
  { at: 4, id: "bench", name: "log benches" },
  { at: 8, id: "lamp", name: "a lantern" },
  { at: 13, id: "tower", name: "a watchtower" },
  { at: 20, id: "tent2", name: "a second tent" },
  { at: 26, id: "lights", name: "a string of lights" },
  { at: 52, id: "cabin", name: "a cabin" },
];
export const grownBy = (lit) => GROWN.filter((g) => lit >= g.at);
export const nextGrown = (lit) => GROWN.find((g) => lit < g.at) || null;

export const litText = (n) => (n === 1 ? "1 week lit" : `${n.toLocaleString("en-US")} weeks lit`);
export const minsText = (mins, goal) => `${mins.toLocaleString("en-US")} of ${goal.toLocaleString("en-US")} minutes this week`;

const list = (a) => (a.length < 3 ? a.join(" and ") : `${a.slice(0, -1).join(", ")}, and ${a[a.length - 1]}`);
/* The picture in words, from the camp's state and not from the drawing:
   what stands, how the fire is, then who is by it. */
export function campWords({ name, color, logs, lit, handles = [], me = false }) {
  const fire = ["The fire is down to embers.", "The fire burns on one log of three.", "The fire burns on two logs of three.", "The fire burns on all three logs."][logs];
  const stands = list([...["a tent", ...grownBy(lit).map((g) => g.name)], `a ${color.toLowerCase()} flag`]);
  const by = [...handles, ...(me ? ["you"] : [])];
  return `${name}. ${fire} ${stands[0].toUpperCase()}${stands.slice(1)}.${by.length ? ` By the fire: ${list(by)}.` : ""}`;
}
