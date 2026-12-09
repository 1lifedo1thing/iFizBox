# F507: Re-sign in the nav bar of an app with a due signature

Sideload build: a signed app whose signature has expired or is inside the re-sign window (and no update out, not queued)
shows a blue Re-sign in the nav bar, with F504's gear to its left opening the Modify sheet. An update out wins:
Upgrade stays the blue one (it signs again too).

- `altstore.js`: `resignDueJob`, `appResignJob`/`setAppResign` (per page body), nav relabel for source app pages.
- `browse.js`: `decorateUpgrade` draws Re-sign; `installHold` queues the re-sign quietly (undo bar); gear on record pages via `navHooks.gear`.
- `installed.js`: record pages (no source) decorate the same way; Re-sign tap queues through `queueApp`.
- Test: `app-resign-nav.test.js`; `node --test` all pass. Shot: `resign.png` (smoke open.mjs, sideload, record page, expired).

**Not verified**: the source app page's Re-sign (only the record page was shot; the source page shares the same decorate code, unit-tested only for the job); a real tap's queueing on a phone.
