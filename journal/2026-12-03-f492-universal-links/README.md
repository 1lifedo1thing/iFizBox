# F492: universal links for shared app links

Done: `https://ifizbox.com/app?id=…&source=…` and `https://ifizbox.com/add?url=…` claim universal links.
- Entitlements: `native/entitlements.plist` and `native/entitlements-sideload.plist` carry
  `com.apple.developer.associated-domains` = `applinks:ifizbox.com`. Info.plist files need no change.
- `worker/src/aasa.js` (test: `worker/src/aasa.test.js`) serves `/.well-known/apple-app-site-association` and
  `/apple-app-site-association` with the components `/app` and `/add`. App IDs come from the Worker variable
  `AASA_APP_IDS` (comma-separated `TEAMID.com.ryha.ifizbox`), because the team ID depends on the signer. With none
  set, the file claims nothing. `worker/wrangler.ifizbox.toml` lists both paths in `run_worker_first`.
- `native/sign/Handoff.swift`: `IncomingLink.universal(_:)` turns `https://…/app?…` and `/add?…` into
  `ifizbox://app?…` and `ifizbox://add?…`. `native/Sources/App.swift` `openWebpage` calls it for
  `options.userActivities` at launch and in `scene(_:continue:)`.
- `web/app/incoming.js` handles `ifizbox://app`: with no source it opens Search's `package:<id>` page; with a
  source it calls `globalThis.ifizboxOpenAppLink` (`openSharedApp` in `web/app/app.js`, F469). `ifizbox://add`
  already existed.
- `web/app/core/freeroute.js` `freeEntitlements` drops `associated-domains`, because free profiles cannot carry it.

From Apple's rules and docs (not checked on a phone): a Personal Team cannot enable Associated Domains, so its profile
lacks it, and installd rejects entitlements the profile does not grant. A free-ID build must leave the entitlement out.
With a paid team, the capability must be on the App ID and in the profile, and the team ID goes into `AASA_APP_IDS`.
iOS fetches the AASA through Apple's CDN (app-site-association.cdn-apple.com), so it works only after deploy to
ifizbox.com, and the result is cached. Developer-signed builds can use `?mode=developer` only with Developer Mode on.
Universal links do not fire when the URL is typed in Safari's address bar or tapped on the same domain's page; they
fire from other apps such as Messages. Jailbreak `.deb` builds (ad hoc ldid, no profile) get the entitlement signed in,
but there is no team ID for ad hoc code, so the appID in the AASA may not match. Unverified.

Fallback for free-ID installs: the website's `/app` page and its existing Install in iFizBox / `ifizbox://package?id=…`
button (F96).

Check: `node --test worker/src/aasa.test.js` and `web/app/incoming-app-link.test.js`, and the Swift build gate.

**Not verified**: nothing on a phone. The 15 Pro and iPhone 7 checks were not run: swcd fetches the AASA from Apple's
CDN and the file is not deployed until this merges and `AASA_APP_IDS` is set. Also not verified: the Swift build output
beyond the gate, and the real team ID values. This slot has no Swift toolchain or iPhone SDK (the gate's native build
says "missing IOS_SDK"), so `IncomingLink.universal` and `openWebpage` were never compiled. The website's fallback
button (F96, `ifizbox://package?id=…`) exists but drops `source=`: filed as F493.

Next: after deploy, set `AASA_APP_IDS`. Then on the 15 Pro (paid-signed build), tap an `ifizbox.com/app?id=…` link in
Messages. On the 7, try the `.deb`.
