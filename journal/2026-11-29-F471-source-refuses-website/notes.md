# F471: a source that refuses the website says so

## What was wrong
When a source's files answered HTTP 403 to the website's proxy, the website showed "upstream answered HTTP 403".
Add Source also treated that 403 as "file missing", probed further, and ended with "Nothing was found".

## What changed
- web/app/backend-http.js: a proxy answer with code "upstream" and status 403 now throws SITE_REFUSED ("This source
  doesn't allow the website. You can add it in the iFizBox app instead.") with `siteRefused = true`.
- The Worker's error body has no `status` field (only the HTTP status carries it), so BackendError.status was
  undefined on the real site, even though the existing test's fixture had it. Only the 403 case takes it from the
  response status here; the other upstream statuses are B519.
- web/app/core/sources/add.js: when the typed address was refused and nothing else was found, Add Source rethrows
  the refusal. A repo whose root answers 403 but whose files read is still added.
- The app's native backend never sets siteRefused.
- api.github.com rate limits already come back as rate_limited, not 403, so they are unaffected.

## Tests
- web/app/backend-http.test.js: new cases for the refusal and its status. The backend and sources tests pass (43/43).

## Checked
Chromium, against a local server serving web/app with a fake /api/fetch that answers 403: Sources > Add >
https://fastsign.dev/repo.json > Add Source > (Unknown Source alert). It showed a "Verification Error" alert with the
full message. Source rows show the message truncated.

## Not verified
- ifizbox.com against fastsign.dev: needs a deploy. The Worker's 403 answer was simulated.
- A source whose files genuinely answer 403 for another reason (e.g. a mistyped address on a host that answers 403
  for missing files) shows the same message. This can't be told apart from here.
