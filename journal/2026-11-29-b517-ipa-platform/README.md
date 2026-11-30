# B517 IPA platform picks the build

- core/appbuilds.js: withKnownPlatforms applies the kept IPA platform (localStorage) before sameBuilds/pickBuild; a tvOS candidate with no iOS build of its version falls back to the newest offered build.
- core/ipainfo.js: kept answers carry pv:1; ones without it are asked again.
- worker/src/index.js: ipainfo cache key gets v=2, so 30-day-old answers without platform are not served.
- core/altparse.js untouched: it still reads the source field only; the IPA overrides later.

**Not verified**: Worker cache behaviour live (no deploy); on-device Install.
