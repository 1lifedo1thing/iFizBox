# B516: fastsign.dev 403 on the website

The website can't add the IPAVault source `https://fastsign.dev/repo.json`. It answers 403 to a plain fetch and to
`/api/fetch`, but works with an AltStore User-Agent. The task was to decide how `/api/fetch` should fetch source JSON
that wants one.

## Outcome
No product change. The premise was wrong: a User-Agent is not what blocks the website. fastsign.dev's Cloudflare
firewall blocks every request that comes from a Cloudflare Worker, whatever the headers. We do not try to get around
the site owner's block (no relay or proxy hop).

## Facts measured 2026-11-29
- From the desktop (curl GET):
  - no User-Agent: 403.
  - AltStore UA, the APT UA `/api/fetch` sends (Telesphoreo, with X-Machine and X-Firmware), `iFizBox/1.0`, and a
    Safari UA: 200 application/json (about 28 MB uncompressed, about 2 MB compressed).
  - So the "plain fetch 403" is only the missing User-Agent.
  - A HEAD with User-Agent `Mozilla/5.0` also got 403.
- `ifizbox.com/api/fetch` for it: 403.
- Tried: a retry as AltStore on 403 in `apiFetch`, with a fake-FETCH Worker test (passed locally), deployed to a
  throwaway Worker (`ifizbox-b516-test` on workers.dev, deleted afterwards). Still 403. Reverted; the branch holds the
  commit and its revert.
- From that throwaway Worker, direct fetch with no headers, APT headers, AltStore UA, AltStore UA with Accept headers,
  SideStore UA, Feather UA, and iPhone Safari UA: all 403, with the Cloudflare "Attention Required! Sorry, you have
  been blocked" page.
- The 200 answer to a GET with `Origin: https://ifizbox.com` had no `Access-Control-Allow-Origin`, so the website's
  page can't read it directly either.
- Consequence: the source can't be added on the website. The apps fetch from the phone and send their own
  User-Agent, which got 200 from the desktop.

## Not verified
- Adding the source in the jailbreak app or the sideload app on a phone. Only curl with a similar UA was run, from the
  desktop. No app code was changed.
- The preview "add the source" check could not pass, since the Worker is blocked.
- A self-hosted Node server (`node.mjs`) was not run against it. Its egress is not a Worker, and the same UA got 200
  from the desktop.
