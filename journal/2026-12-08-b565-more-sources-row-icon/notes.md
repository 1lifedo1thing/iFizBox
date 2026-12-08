# B565 More Sources rows show the first app's icon

Cause: `decorate()` in `web/app/screens/moresources.js` passed only the preview's `iconURL` to `sourceIcons` and
ignored its `appIconURL` (the first app's icon, from F501). So More Sources and App Sources rows for sources not
added yet kept a letter when the source had no icon of its own.

Now `decorate()` also passes `appIconURL`, so such a row shows its first app's icon.

Reproduced: yes. The new node test in `web/app/screens/moresources.test.js` failed on the unchanged code (img
undefined) and passes after the change (10/10).

Chromium check: `tools/smoke/open.mjs '#/sources/more/apps' --mode sideload`, with `net.fetch` stubbed so every
source is one app with a reachable icon URL. Rows without a GitHub avatar show that icon. A first try used an
unreachable icon host and left letters; that came from the stub, not the code.

Found while checking: `web/app/core/iconcache.js` `load()` with an empty URL list still marks the key as tried for
the session. So in the app the preview's icon skips the on-device icon cache and loads straight from the web (https
only; a plain http icon stays a letter until relaunch). Filed as a follow-up.

**Not verified**:
- A real phone: not checked, and not needed. This is a web-only change, not a touch gesture.
- Real sources' live feeds: not checked; the Chromium run used stubbed answers.
