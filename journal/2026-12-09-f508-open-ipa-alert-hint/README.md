# F508: how to avoid the "Choose the IPA" alert

Done:
- `web/app/share.js`: the pick-ipa message now adds that an IPA opens straight when iFizBox is installed with a
  signature whose App ID matches its bundle ID (AltStore or SideStore, or Keep Bundle IDs off).
- `web/app/core/keepid.js`: `selfOpenNote`, added to `sheetNotes`: when iFizBox re-signs itself with an explicit
  (non-wildcard) profile under Keep Bundle IDs, the Custom Install sheet says an IPA opened from Files will ask to be
  chosen again. A wildcard is narrowed to the bundle ID, so it gets no note.
- `native/Sources/OpenRescue.swift`: header line "Equal IDs: no alert" (R113).
- Test: `web/app/share-pick.test.js` covers the alert text and the note.

**Not verified**
- Screenshot of the alert in Chromium: not taken; the alert text is covered by the node test only.
- The note's look in the signing sheet on a phone: not checked (text-only note in the existing notes list).
