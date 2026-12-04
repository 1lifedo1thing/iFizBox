# T93: F498 with a source the app does not have (iPhone 15 Pro, iOS 27.0.1)

result: fixed (the check passed)

## What I did

- Looked at the app's Sources tab first: only the iFizBox source and YTMusicUltimate. The iTorrent source
  (`https://xitrix.github.io/iTorrent/AltStore.json`, app `com.xitrix.iTorrent2`) was not there, so it counts as new.
- Served `web/app` from this branch with a small static server (answers `/app` with `index.html`) behind
  `tailscale serve --https=8795`, the port the existing test note's link already uses. So the note was not edited:
  its link already read `…:8795/app?id=com.xitrix.iTorrent2&source=https://xitrix.github.io/iTorrent/AltStore.json`.
- Notes > that note > tapped the link. Safari showed iFizBox's page behind the alert **Open this page in "iFizBox"?**
  (Package not found there: Safari's copy has no sources, expected). Tapped **Open**.

## Result

- iFizBox opened on the **Details** page of iTorrent (XITRIX, Version 2.3.0 (1), Install button), Sources tab,
  back button "Sources", "◀ Safari" return link. It did **not** ask to add the source first.
- Back on the Sources tab the list was unchanged (iFizBox, YTMusicUltimate): the app read the app's entry from the
  link's source without adding it. So there was no test source to remove.

Screenshots (git-ignored, `ref/15/screens/`): `t93-sources.png` (before), `t93-after-tap.png` (alert),
`t93-opened.png` (details page), `t93-sources2.png` (after).

## Put back

`ui-15.sh unlock T93`; `tailscale serve --https=8795 off`; static server stopped. The test note is kept, unchanged.

## Not verified

- Tapping Add/installing from that details page: out of scope (only whether the page opens).
- Real `ifizbox.com` (does not serve this page yet); the website here was my local copy of `web/app`.
- A source whose file is slow or unreachable (the app's behaviour when the fetch fails).

Next: none.
