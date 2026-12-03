# B542: native share menu shows iFizBox's own icon

Done: `nav/sharesheet.js` `nativeIconsOf` reads an item's `icons/<name>.png` file into a data: URL (fetch + FileReader,
cached) before the action sheet opens; `nativeIconOf` stays sync and takes the data: URL. An unreadable file keeps the
letter tile. Test: `nav/sharesheet.test.js` (link item's native icon is a data: URL of `ownIconFile`; fallback).

**Not verified**
- The real UIMenu on a phone: fetch of `icons/...` inside the app's web view and the menu drawing it were not run (no device in this slot).

Next: look at the Share menu on the 15 Pro (Lite) once.
