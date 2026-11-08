# Security

## Reporting a problem

Please report a security problem privately, through GitHub's private vulnerability reporting: open the repository's **Security** tab and choose **Report a vulnerability** (https://github.com/jonajinga/GuerillaType/security/advisories/new). Only the maintainers can read the report.

Do not open a public issue or pull request for it, and do not post it anywhere else until a fix is live.

A good report says:

- what the problem is, and where (a page's address, a file, or an endpoint);
- how to reproduce it, step by step;
- what someone could do with it;
- whether you tested it with accounts on (`GT_ACCOUNTS=1`) or off.

## What is in scope

- The site at guerillatype.com and the code that builds it.
- The optional account service (`workers/api/`) and the Pages functions (`functions/`), even while accounts are switched off on the live site.
- Anything that would let one person read, change or delete another person's data, or make something public that its owner did not choose to make public.

Test only against your own data: your own browser, or a local build (`npm run dev`, or `cd workers/api && npm run dev` for the account service). Do not test against other people's accounts, and do not run load or denial-of-service tests against the live site.

## What happens next

The maintainers confirm they received the report, keep you told of the fix, and credit you when it ships, if you would like to be credited.
