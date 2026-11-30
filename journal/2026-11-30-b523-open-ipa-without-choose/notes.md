# B523: opening an .ipa from Files without the "Choose the IPA" alert

Result: no way found. The "Choose" alert stays (OpenRescue.pickLink, B334).

## What I tried (iPhone 15 Pro, test build signed by the rig: kept bundle ID, explicit profile)

Setup: an .ipa copy in PartyBoard's Documents (shows in Files > On My iPhone > PartyBoard: another app's folder, the same
"no access without the bookmark" case as Downloads). Tapping it reproduced the alert.

1. **Security-scoped access and a coordinated read of the open action's URL.** Added to OpenRescue before the pick
   link: `startAccessingSecurityScopedResource()` returned `false`; `isReadableFile` was `false`;
   `NSFileCoordinator.coordinate(readingItemAt:)` + copy into Documents failed with Cocoa 257 / POSIX 1
   "Operation not permitted" (trail: `copyIn scoped=false readable=false`, then the coordinated copy error). The action's
   URL is a plain path inside the other app's container, with no sandbox extension: only the refused bookmark carried it.
   Reverted.
2. **Copy-on-open (`LSSupportsOpeningDocumentsInPlace` false in Info-sideload.plist, as the jailbreak build).** Needs
   mkipa.py's check relaxed (it requires in place). Built, installed: Files then shows a Quick Look preview on tap
   instead of opening iFizBox, so the person must use Share > iFizBox: worse than the alert, and the tap-an-.ipa
   hand-off the plist exists for (F77, B163) is lost. Reverted.

Not tried: fileproviderd services (`NSFileProviderManager`, needs an entitlement the free/ad hoc profiles don't carry).

The phone keeps the experiment build of 1.0.8 (no in-place opening); reinstall a normal build before other checks.
PartyBoard's probe file was removed again.

## Not verified

- Share > iFizBox with copy-on-open (option 2): not needed after the tap behaviour already ruled it out.
- A build signed with the user's own profile: only the rig's profile, which has the same App ID mismatch.
