# B554: details page freezes while scrolling mid-refresh (iPhone 15 Pro, Lite)

result: not possible (could not reproduce; no code changed)
reproduced: no

## What I did
- iPhone 15 Pro under its lock, Lite build already installed. Attached Web Inspector (pymobiledevice3 webinspector cdp) and
  injected a requestAnimationFrame probe that logs any frame gap over 40 ms, plus catalog onChange/onLoaded logging.
- Opened an AltStore details page (`#/changes/package:com.ryha.ifizbox`), pressed Refresh on Sources, went back to the details page
  and dragged up and down (WDA swipes, 0.25-0.3 s each, 3 rounds): no frame gap over 40 ms. The refresh took about 0.5 s here.
- Looped `retrySource` over both sources (~490 refetches) while dragging 4 rounds on the details page: no gap over 40 ms either.
- The catalog on this phone is tiny (`catalog("versions")` returns 19 rows in 2 ms), and parsing is in the Web Worker,
  so the main-thread suspects (recordSeen, catalog parse) cost nothing here. Code read: the pull's touch/scroll handlers do no layout
  per frame (layout read once per touch in `ensure`), `refreshPage` only redraws on a pull.

## Not verified
- The user's own phone likely has many more sources and a long refresh; a big catalog (recordSeen's `versions` list copied to
  the main thread and written to IndexedDB, and each landing source firing Changes/Installed reloads) is the remaining suspect,
  but I could not show it here, so I changed nothing.

Next: with the user's source list on the 15 Pro (or a large local test source), repeat the frame-gap probe during a real
Refresh; if it shows a gap, time catalog.js recordSeen and the onChange listeners (changes.js, installed.js).
