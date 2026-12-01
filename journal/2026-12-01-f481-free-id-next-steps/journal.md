Next: F483 (option B, the key travels with the app), then a Chromium screenshot pass of the Ready page and the 2FA code row.

# F481 Free Apple ID next steps (K15 option A)

F481 builds option A of K15, the Free Apple ID walkthrough: one Next Step list on Ready, and the 2FA code on the Sign In page.

Done:

- `web/app/screens/free-next.js` (new): pure `nextSteps` and `nextStepsGroups`. `free-next.test.js` covers them.
- `web/app/screens/free-apple-id.js`: Ready is now a Next Step list. "Signed in" and "Certificate and profile" tick. The one open step, "Install on a computer", shows the computer-install block. "Turn on Developer Mode" and "Trust the developer" wait, and open the existing Developer Mode and Trust page. A Details row reveals Team, Certificate, App ID and Profile rows, App IDs, Refresh Profile and Forget. In the app the open step is Developer Mode. All steps tick once `freeInstalled` is set.
- The 2FA code now shows on the same page as Sign In. The Apple ID and password rows lock, and the code row slides in. The animation uses transform and opacity only, and lives in `web/app/freeid.css`.

Not verified:

- No live walk with the Apple relay or a 2FA code.
- No real-phone or Chromium visual check of the new Ready page or the slide-in.
- Developer Mode and Trust are not auto-detected. They tick through "An App Installed Fine" or an install on this route.

Not in this entry:

- Option B (the key travels with the app) is F483.
- A duplicate B task, F484, was filed by mistake and dropped.

Review fixes: the app's failed-import "Use for Signing" stays on the page while Developer Mode is the open step; an expired profile's Refresh/Sign In Again shows on the page in the app; Details slide in (opacity/transform); done rows get a style. Refresh Profile also lives under Details, a small step past the brief's list. Trust opens the whole Developer Mode and Trust page (one page for both steps).
