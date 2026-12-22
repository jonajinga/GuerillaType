# Long facts: the read before a batch is built

One file a batch, `<batch>.md`: the verdict on each of the 20 facts that
`npm run long-facts -- --sample=<batch>` prints, who gave it, then these two
lines, which the import script reads (scripts/import-long-facts.mjs):

    Signed off: <date as 2027-01-05>
    Faults in the sample of 20: <n>

The first six batches were approved by the owner. On December 22, 2026 the
owner gave a standing answer ("Yes, you no longer need to ask me for facts
approvals"), and from the seventh batch on the coordinating session reads
the sample and signs. Its note says so, in words such as "Read and signed by
the coordinating session, under the owner's standing answer of December 22,
2026", and never says that the owner read it.

No batch is built without the two lines, and none with more than one fault.
See scripts/lib/long-facts/README.md.
