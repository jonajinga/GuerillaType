# Long facts: the owner's read

One file a batch, `<batch>.md`: the owner's verdict on each of the 20 facts
that `npm run long-facts -- --sample=<batch>` prints, then these two lines,
which the import script reads (scripts/import-long-facts.mjs):

    Signed off: <date as 2027-01-05>
    Faults in the sample of 20: <n>

No batch is built without them, and none with more than one fault. See
scripts/lib/long-facts/README.md.
