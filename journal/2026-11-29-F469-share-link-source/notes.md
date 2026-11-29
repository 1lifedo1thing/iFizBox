# F469: shared app link names its source

## What was wrong
A link to /app?id=<id> showed nothing on a device that didn't have the app's source. The link carried only the
app's ID, so the page had no way to find the source.

## What changed
- The link is now /app?id=<id>&source=<source url>. web/app/core/handoff.js: `appLink` adds `source` (via
  `shareSourceOf`, which returns null for APT sources and for sources not on the web, so those links get no
  `source=`); `parseAppLink` reads it back. web/app/screens/handoff.js passes the app's source into `appLink` for
  the Share iFizBox link.
- Old links without `source` behave as before: on a device without the source they show "Package not found".
- Opening a link: web/app/app-link.js `openSharedApp` (new), called from web/app/app.js.
  - A source already listed (any spelling of its URL) goes straight to the app's page.
  - Otherwise Add Source's alerts (warnings included) are offered first, the source is loaded, then the page opens.
  - Cancel stays on Search, unless another listed source already has the app, in which case it opens that page.

## History
Started from an earlier uncommitted attempt on wip/F469. That attempt had a bug: it passed a hash string to
`ctx.go`, which takes a route object, so the URL became #/undefined and the app ended on Home. It also had no
tests. This run fixed the bug and added tests: web/app/app-link.test.js and web/app/core/applink.test.js.

## Checked
Chromium, through worker/node.mjs serving the site: headless Chromium with a fresh profile, 390x844, an iPhone
user agent, and a stand-in https source answered through CDP Fetch interception (the site's proxy rightly
refuses localhost sources).
- First open: Add Source, then Unknown Source, then the app's page.
- Second open: straight to the page.
- Cancel: stays on Search.
- Old link without `source`: "Package not found".
The throwaway driver was kept out of the repo.

What failed on the way: a stand-in that answered every /api/fetch turned all built-in sources into the test
source, which gave a false "Already Added". It was narrowed to answer for the test source only.

## Not verified
- Not checked on a real iPhone, nor in the jailbreak or sideload app builds. It is a web change, checked in Chromium.
- Not checked against a real third-party source over the network.
- A GitHub-releases source's shared link was only unit-tested, not opened in the browser.
