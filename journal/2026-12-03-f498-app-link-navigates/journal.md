# F498: a shared app link navigates to ifizbox://app

F497 tried ifizbox://app through a hidden iframe; it was never checked on a phone, and iOS Safari does not honour a custom scheme set on an iframe without a tap. `tryAppLink` (web/app/websign-gate.js) now calls `location.assign(ifizbox://app?id=…&source=…)` on load. Same guards as before (iPhone Safari, website, id and source). If the app is missing, Safari shows its one "cannot open the page" alert and the page stays. Unit test updated.

**Not verified**: the 15 Pro tap-through from Notes (whether the app opens, and the alert when it is absent). Unattended run, no phone used.

Next: check on the 15 Pro with a shared link; if the load-time navigation is blocked, add a visible Open in iFizBox button.
