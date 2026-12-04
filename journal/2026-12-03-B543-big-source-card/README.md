# B543: shared link to a big source gets the generic card

Symptom: a Shared app link with `source=https://fastsign.dev/repo.json` showed the generic card, not the app.

Causes:
- `/api/fetch` got HTTP 403 from fastsign.dev. Cloudflare refuses the APT user agent. It answers 200 to the
  user agent `iFizBox link preview` with `Accept: application/json`.
- The repo.json is 28.5 MB, over the 8 MB cap in `worker/src/appmeta.js`.

Done:
- `worker/src/appmeta.js`: `scanSource` stream-scans the source and keeps only the source name and the one app with
  the bundle ID. No size cap; 15 s timeout.
- `worker/src/index.js`: `upstream()` retries a 403 once with the named JSON client headers. Range requests are not retried.

Check:
- `worker/src/appmeta.test.js`: a source over 9 MB in odd chunks, with the name after the apps.
- `worker/test-fetch-403.mjs`.
- Real fastsign.dev source from node: `appMeta` returned the title "YouTube · Alan's Gigantic Repo" with the icon in 242 ms.

**Not verified**
- The live site (ifizbox.com) with the exact link, via `curl -A facebookexternalhit` and Chromium. This needs the release to deploy first.
- That the Cloudflare Worker itself, not this desktop, is not refused by fastsign.dev even with the new headers.
- Worker CPU time on a 28 MB scan.

Next: after the release, curl the exact link and open it in Chromium. If the Worker's IP is still refused, no code fix in the Worker is possible.
