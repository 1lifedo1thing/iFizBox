# B519: upstream errors on the website carry a status

## What was wrong
On the website, BackendError.status was undefined for upstream failures other than 403. The Worker's error body is
only `{error, code}` (worker/src/index.js fetchErr), but web/app/backend-http.js call() read `body.status`.

## What changed
- web/app/backend-http.js: for code "upstream" the status is now the HTTP status of the proxy's answer. That is the
  repo's status, or 502 when the repo's was not 4xx/5xx. Other codes carry no status.
- web/app/backend-http.test.js: fixtures use the Worker's answer shape (no `status` field). New cases cover 404, 429
  and 503, plus a test that code "network" has no status.

## Tests
- `node --test web/app/backend-http.test.js`: 7/7 pass.

## Not verified
- Not checked against the deployed website's real Worker.
- Not checked in a browser.
- Only a fake fetch shaped like the Worker's code was used.
