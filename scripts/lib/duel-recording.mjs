/* How the Worker records a duel's run, for the gates that pin what a
   counted run adds (check-teams, check-shared-boss, check-time-skill-boards).

   Since release 419 (the run just typed is the duel, D5) both ways a duel
   gets a run go through one function in workers/api/src/social/duels.ts,
   recordRun(env, id, userId, col, board, c), where `c` is what the replay,
   checkedRun, gave: POST /duels/:id/run passes the replay of the log it was
   sent, and a duel made from a run just typed passes the replay kept when it
   was made. So a gate reads recordRun's body for what is counted, and checks
   that every caller hands it a replay and nothing else.

   duelRecording(source) -> { body, replayed, problems }
     body       recordRun's own text, from its signature to the next function
     replayed   true when recordRun takes its numbers from `c` alone, records
                after the 409 that refuses a second run, and every call passes
                either the replay made in run() or a kept run's replay
     problems   what failed, for the gate's message */
export function duelRecording(source) {
  const problems = [];
  const start = source.indexOf("async function recordRun(");
  const end = start < 0 ? -1 : source.indexOf("\n}\n", start);
  const body = start < 0 || end < 0 ? "" : source.slice(start, end + 2);
  if (!body) problems.push("recordRun is not in duels.ts");
  /* Since the rating's P5, recordRun also takes the duel's seed and text,
     so a run on a rated text is rated; its numbers still come from `c`. */
  if (body && !/^async function recordRun\(env: Env, id: string, userId: string, col: "a" \| "b", board: string, c: Checked, rate: \{ seed: number; text: string \| null \}\)/.test(body)) problems.push("recordRun's signature changed");
  if (!/type Checked = ReturnType<typeof checkedRun>;/.test(source)) problems.push("Checked is not the replay's own type");
  if (body && !/const \{ wpm, acc, ms, correctChars, entries \} = c;/.test(body)) problems.push("recordRun does not take its numbers from the replay");
  const refused = body.indexOf('throw new HttpError(409, "typed"');
  if (body && refused < 0) problems.push("recordRun does not refuse a second run");

  /* run(): the replay first, then recordRun with it. */
  const runAt = source.indexOf("export async function run(");
  const run = runAt < 0 ? "" : source.slice(runAt);
  const replay = run.indexOf("const checked = checkedRun(");
  const call = run.indexOf('await recordRun(env, id, user.id, a ? "a" : "b", d.board, checked, { seed: d.seed, text: duelText(d) });');
  if (replay < 0 || call < 0 || call < replay) problems.push("run() does not record the Worker's replay");

  /* A duel made from a run just typed: the kept run is a replay too. */
  if (!/run: checkedRun\(/.test(source)) problems.push("a kept run is not a replay");
  const calls = source.match(/await recordRun\([^;]*\);/g) || [];
  const allowed = [
    'await recordRun(env, id, user.id, a ? "a" : "b", d.board, checked, { seed: d.seed, text: duelText(d) });',
    'await recordRun(env, id, me, "a", board, kept.run, { seed, text: kept.text });',
  ];
  for (const c of calls) if (!allowed.includes(c)) problems.push(`an unexpected call: ${c}`);
  if (!calls.length) problems.push("nothing calls recordRun");

  return { body, refused, replayed: problems.length === 0, problems };
}

/* `line` comes in recordRun after the 409 that refuses a second run. */
export const recordsAfterRefusal = (rec, line) => rec.replayed && rec.body.indexOf(line) > rec.refused;
