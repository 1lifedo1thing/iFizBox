# T92: F498 on the iPhone 15 Pro (iOS 27.0.1)

result: fixed (the check passed)

## What I did

- Served `web/app` from this branch (main plus F498) with a small static server that answers `/app` with `index.html`,
  behind `tailscale serve --https=8795` (ifizbox.com does not have F497/F498 yet).
- On the 15 Pro (through `tools/ui-15.sh`): made a new note in Notes holding
  `https://omarchy-desktop.beetal-ling.ts.net:8795/app?id=com.xitrix.iTorrent2&source=https://xitrix.github.io/iTorrent/AltStore.json`,
  tapped Done, tapped the link.

## Result

- Notes opened the link in Safari. When the page loaded, Safari did **not** block the load-time `ifizbox://app`
  navigation: it showed the alert **Open this page in "iFizBox"?** (Cancel / Open). No tap on the page was needed.
- Tapping **Open** switched to iFizBox, on the Home tab, with the **Details** page of iTorrent (XITRIX, Version 2.3.0 (1),
  Install button), back button "Home", and a "◀ Safari" return link in the status bar.
- So a visible Open in iFizBox button is not needed for this case. What the person sees is one extra Safari
  confirmation alert before the app opens; that alert is Safari's and can't be removed.
- Before the alert was answered, the page behind it was iFizBox's own web page (loaded in Safari) showing
  "Package not found" for the id, because Safari's copy has no sources (expected for the website).

Screenshots (ignored by git, in `ref/15/screens/`): `f498-notes2.png`, `f498-after-tap.png`, `f498-after-load.png`
(the alert), `f498-opened.png` (details page in the app).

## Put back

Phone lock given back with `ui-15.sh unlock T92`; `tailscale serve --https=8795` off; the static server stopped.
The phone keeps one new note in Notes holding the test link (leftover, harmless).

## Not verified

- The case where iFizBox is not installed (Safari's "cannot open the page" alert): not tried, needs removing the app
  from the phone, which would break other tests.
- The Cancel branch of the alert was not tried.
- Real `ifizbox.com` (does not serve F497/F498 yet), and the `source` of an app whose source is not yet added in the
  app (the app opened on the details page here because the source was already known or fetched on open).

Next: queue nothing for a visible Open in iFizBox button; re-check on ifizbox.com once F497/F498 are deployed.
