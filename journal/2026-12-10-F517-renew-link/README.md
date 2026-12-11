# F517 ifizbox://renew

Added `web/app/renewlink.js` (renewHost) and the `renew` route in `web/app/incoming.js`. It checks pairing and the
This iPhone route (idevice.status), finds the host (bundle ID `com.kdt.livecontainer*`) in signing.installed, hands
free profiles in, starts signing.resign with route idevice (never awaited: installd ends the host), then re-reads the
app list every 3 s up to 3 min until the host's `expires` is newer. Missing pairing/route/host: a HUD notice, no alert.
Unit tests: `web/app/renewlink.test.js`. Guest detection is not done: the link acts if a LiveContainer record exists.

**Not verified**: the automation on the iPhone 15 Pro (renewing LiveContainer for real; device run needs a free-profile
LiveContainer host and a Shortcuts automation, not done in this unattended run). Whether the guest's signature record
updates before installd ends the guest is unknown.
