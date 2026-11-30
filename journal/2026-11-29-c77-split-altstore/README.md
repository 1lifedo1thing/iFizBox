# C77: split screens/altstore.js

Moved, unchanged, out of `web/app/screens/altstore.js` (1629 -> ~960 lines):

- `altstore-install.js` (lowest layer): `installRows`, `siteTooBigApp`, `appBundleId`, `signedRecordOf`, the Install group footers, `installSections`, `infoSections`, `siteCertificateAlert`.
- `altstore-marks.js`: Change Installed Version, the held forgets, Mark as (Not) Installed toggle.
- `altstore-actions.js`: queue toggle, `appPageAction`, `appPageJob`, Modify (`jailbreakModify`), `appPageCustom` (B514b's area).

`altstore.js` imports them and re-exports all (`export *`), so no importer or test changed. First try had actions import back from altstore.js: `import-cycles.test.js` refused it, hence the three layers.

Open tasks: B514b now names `altstore-actions.js` (plus altstore.js for its call sites). F473, B518b and F470 change `renderApp` (header, reviews tab), which stays in `altstore.js`; their files are unchanged.

Tests were not moved: they import through the re-exports, and no open task needs them apart.

**Not verified**: `tools/check.sh` is run by `done`; the native builds were not touched. `renderApp` and the gallery were not split.
