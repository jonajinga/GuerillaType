/* The limiters named *_LIMIT in wrangler.jsonc count by the minute of the
   real clock, and in these tests they run in a worker of their own, where
   Date cannot be set. A test that counts requests up to one of them fails
   when a minute turns over in the middle of it. So such a test starts here:
   with less than ROOM_MS of the minute left, it waits for the next one. */
const MINUTE_MS = 60_000;
const ROOM_MS = 15_000;

export async function roomInMinute(): Promise<void> {
  const left = MINUTE_MS - (Date.now() % MINUTE_MS);
  if (left < ROOM_MS) await new Promise((r) => setTimeout(r, left + 50));
}
