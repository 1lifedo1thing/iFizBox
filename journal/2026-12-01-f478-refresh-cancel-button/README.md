# F478 Refresh/Reload turn into Cancel

Done: new `web/app/nav/cancelbutton.js`. `startRun` (sources.js) announces the run's cancel; Home's Reload,
Sources' and Changes' Refresh follow it (bound in their nav `ref`), swap label to Cancel with the blue `.done`
bar button, and a tap calls the run's cancel (same as the reload bar's Cancel). Works for runs started elsewhere.
Home's spinner (`.is-reloading` CSS in all eras) is gone; `withReloadSpinner` is now only a guard. The website's
file Reload cannot be stopped, so it stays Reload (disabled while it runs). app.js `button()` now calls `ref`
before `onClick` so the Cancel listener runs first. module-graph limit 121 -> 122 for the new module.

Tests: homereload.test.js updated plus a Cancel test; `node --test web/app` passes.

**Not verified**: Chromium shots of each page mid-refresh and a real tap on Cancel (only the unit test with fakes);
the blue look on each era's theme.

Next: Chromium shot pass per era.
