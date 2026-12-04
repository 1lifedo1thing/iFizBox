# B551: concept sample sources never finish loading in the Artifact viewer

## What differed

Could not fetch the viewer's own wrapper (frame.claudeusercontent.com answers 404 without the viewer's session), so
the cause is inferred, not read from the viewer. Tried headless, on main's code, with the non-standalone page:

- no `<!doctype>` (quirks mode) or a doctype wrapper: both load fine (Changes lists 19 upgrades).
- a sandboxed srcdoc wrapper: could not drive the nested frame from CDP; not pursued.
- **setTimeout held to 1 s in every frame** (what a browser does to a frame it treats as background/offscreen):
  Changes shows only `All / Installed` after 9 s, the report's blank gap. It does finish after ~10 s+, with the
  list still growing (611 px of rows vs 1254).

The cause: shell.js answered everything through `setTimeout(f, 0)`: every bridge call (`ifizboxNative.call`), every
IndexedDB request of the in-memory stand-in, every stylesheet load event. Loading the sources is thousands of
such turns, so a held timer makes each cost ~1 s. The pull never starts because the load still counts as a refresh.
Headless Chromium never holds timers, so check.mjs could not see it.

## What I did

- shell.js: `tick()`, a MessageChannel turn of the event loop in order (no timer, nothing to hold), used by the
  bridge, the in-memory IndexedDB (`later`) and the stylesheet load event. `thrownLater` stays a timer.
- check.mjs: a last pass, "viewer": the non-standalone page wrapped in a document (what the viewer does), served
  fresh (IndexedDB cleared: cached indexes would answer without any work), with setTimeout held to 1 s in every
  frame. The app must come up, Changes must list its upgrades within 5 s of the page opening, and the pull must
  show "Pull down to refresh...".

Before (main's shell.js, same check): `FAIL viewer: Changes lists its upgrades (All Installed)`, 5135 ms, 45 px of rows.
After: listed after 536 ms, all clean (`concept check: all clean`, idb.test.mjs ok).

## Not verified

- That the real viewer holds timers. The hold is inferred from the symptom and reproduced by emulation; the
  republished page has to be looked at on claude.ai.
- The republish: the Artifact tool is not available in this unattended session. The rebuilt page
  (`build.py --before v1.4.1 --start '#/changes'`, non-standalone, from this branch) is not published.

Next: publish the page to artifact J3SVaJrz4zviJJzsihJe9F (icon "phone") and open it on claude.ai; if Changes still
shows a gap, wrap in a sandboxed frame with real IndexedDB refusing asynchronously (error event, not a throw).
