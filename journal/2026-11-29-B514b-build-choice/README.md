# B514b: choose a build

Ported wip/B514b onto the C77 split (installRows -> altstore-install.js, Downgrade/Change Installed Version -> altstore-marks/actions). core/appbuilds.js: sameBuilds, buildLabels, pickBuild, uniqueVersions. New screens/build-choice.test.js. node --test passes.

**Not verified**: Chromium shot of Install with a real multi-build source; no device check (headless session).
