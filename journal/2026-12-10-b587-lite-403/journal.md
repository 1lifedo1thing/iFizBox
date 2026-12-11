# B587 Lite install of LiveContainer: "The server answered 403"

Reproduced: no.

- iPhone 15 Pro, released Lite v1.4.8 installed, `ifizbox://install?url=<LiveContainer 3.8.0 IPA>` then Install: the IPA
  downloaded and signed (5.1 MB signed); a second try straight after also went through. No 403. The install stopped later
  at "Pair Again" only because the fresh app had no pairing (unrelated). The source's apps.json lists the same URL.
- Desktop: the link answers 302 to a signed release-assets.githubusercontent.com URL (valid about 1 h), then 200/206, with or
  without a CFNetwork-like User-Agent. The 302 says `cache-control: no-cache`.
- Not found anywhere in native/ or web/: a stored resolved URL or resume data. The kept IPA check (WaitingIPA) HEADs the
  source's own URL.

Changed (hardening, cause not proven): `Download.start` uses an ephemeral session with no URL cache and
reloadIgnoringLocalAndRemoteCacheData, so an old redirect to an expired signed link can't be replayed; a refused download
logs the refusing host (never the signed query) and the error text names it: "the server answered 403 (host)". The page's
wording for 401/403/429 (B586) still matches. Test: downloaddenied.test.js.

**Not verified**
- That the user's 403 is gone: it never showed here, so the waiting-over-an-hour Retry case was not run (needs an hour and
  the user's network/IP; GitHub may have rate-limited or blocked their address).
- The Swift change was not run on the phone after the edit (no build made here beyond the gate).
