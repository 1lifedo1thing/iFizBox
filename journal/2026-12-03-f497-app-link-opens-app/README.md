# F497: a shared app link tries the app

The website's /app?id=…&source=… page tries ifizbox://app?id=…&source=… once on load, through a hidden iframe
(no "Safari cannot open the page" alert if the app is missing). Fires only in iPhone Safari on the website, with an
id and a source; never in the app's web view, the Home Screen web app, other iOS browsers or on desktop.
Code: `shouldTryAppLink` / `tryAppLink` in web/app/websign-gate.js, called from app.js; unit tests in websign-gate.test.js.

**Not verified**: the 15 Pro tap-through from Notes (hidden iframe launching the app, and no alert when the app is
absent). Not done in this unattended run; a hidden iframe is the choice to avoid the alert. If iOS ignores an
iframe-launched scheme without a user tap, fall back to a visible Open in iFizBox banner.

Next: check on the 15 Pro with the link from the task.
