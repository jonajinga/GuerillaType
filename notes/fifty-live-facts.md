# Fifty of the live long facts, read at their sources

The owner said yes on December 26, 2026. This note is written before the draw.

**What is drawn from.** The 762 long facts that were live before release 1051: every signed batch but pages-2 to pages-7.

**How.** Each batch gives a share by its size: 50 times its facts over 762, rounded down, and the places left over go to the largest remainders, ties by the batch's name. Within a batch the facts are sorted by id, and drawn by Python's `random.Random(seed + ":" + batch).sample`. The seed is `fifty-live-2026-12-26`. The program is `scripts/facts/fifty.py`. The draw is made once and not made again.
