# B586 LiveContainer install: "The server answered 403"

**Reproduced: no.** From the desktop, GET, HEAD and a ranged GET of the 3.8.0 IPA all answer 200/206 (also with an
iOS-like User-Agent). The native `Download.start` (SignBridge.swift) always starts from the URL it is given, with no
kept redirect, so a stale signed URL would have to come from the web side; I found none in the install path.
The phone check (15 Pro, wait over an hour, Retry) was not run.

## Done
- Before: `web/app/core/downloaddenied.test.js` failed on main (message was "Network: the server answered 403").
- `core/downloaddenied.js`: 401/403/429 download refusals get a sentence saying what to do (wait, tap Retry,
  refresh the source), used by `deviceError` (signing.js) and `ipaError` (ipainstall.js). Title "Download Refused".
- After: the test and all `web/app/core` tests pass.

## Not verified
- The cause of the 403 on the phone and that the install now works there: no phone run (the fault did not show
  from the desktop, and a person's screenshot is the only sighting).
