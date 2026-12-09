# B569 Opened IPA shows Install unless this IPA is installed

An IPA opened from Files showed Modify instead of Install. Rule (user, 2026-12-08): the installed state shows only when
this exact IPA and version is installed, or it is queued.

## Trace

- Every Files route (MyIPAs.swift to `ifizbox://myipas`, and share.js sign-ipa / pick) ends on the My IPAs IPA page
  (`web/app/screens/myipas.js` renderIpa), not the source app page.
- On main, that page's bar never said "Modify": it said Open or Install.
- Before proof, on main: `tools/smoke/open.mjs --mode sideload` with the file at version 2.0 and signing.installed
  answering version 1.0 of the same bundle ID. The bar read "Open".
- A test run against main's code also failed: pageInstall given a signature of version 1.0 from library:Other.ipa,
  with the page listing 2.0, counted the signature as installed.
- The source app page (`core/installed.js` pageInstall) also read Modify from a signature with no source and no
  record (the B358 fallback), whatever its version or origin. The new tests show this.
- The literal "Modify" on an opened IPA's page was not seen on main: only the Open form (there) and the source-page form were.

## Fix

- New `web/app/core/exactipa.js` ipaIsInstalled: the signed record's url and version, else the installed record's
  `library:` key. An installed record counts for a file only when its key is that file's library: key.
- On the opened-IPA page, after the fix: "Install" for another version, "Open" for the same file and version.
- While that file is queued, the bar reads Modify, and its sheet offers Clear / Install.
- On the jailbreak app and the website, a copy saved by a source or link install reads Install, not Open: their
  installed records carry no proof it is the same download. Only the sideload app's signed record URL can show it is
  the same download, so only there does it read Open.
- `core/installed.js` signedFromApp: a signature with no credit and no record counts only if its url is one of the
  app's IPAs at that version.

## Decisions

- An app tracked from this same source (a record, or a signature credited to it) still reads Modify at an older
  version. Upgrade and Downgrade live in Modify's sheet, and it is the same app followed for updates.
- An unknown version, or a signed record with no url, counts as a match. The shell always sends both, so this only
  matters for callers that do not.
- The My IPAs list sections (Installed / Not Installed) still go by bundle ID: only the opened page's button was asked
  about.
- Copies saved before this change, and copies from source or link installs on the jailbreak app and website, read
  Install. Reinstalling is harmless.

## Check

- `node --test web/app/screens/ipa-modify-label.test.js` (7 pass).

## Not verified

- On a real phone: the page logic is web code, checked with node --test and headless Chromium with the fake bridge
  (AGENTS.md: phone only when Chromium/local can't check).
- Which exact screen the user was on when they saw "Modify".
