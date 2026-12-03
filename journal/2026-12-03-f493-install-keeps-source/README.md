# F493 Install in iFizBox keeps the shared source

websign-gate.js keeps the source of a shared /app?id=&source= link (app.js sets it before the URL is rewritten); siteGateRows sends ifizbox://app?id=&source= then, ifizbox://package?id= otherwise. Test in websign-gate.test.js.

**Not verified**: the app opening ifizbox://app from the site button on a phone (F492 route; only unit-tested). Reason: no device run.

Next: none
