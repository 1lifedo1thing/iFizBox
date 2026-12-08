# B566 More Sources icons found late load through the icon cache

Cause: `load(key, [])` in `web/app/core/iconcache.js` marked the key as tried for the session. A later
`load(key, [url])` (More Sources preview icons, whose URL is known only after the row is drawn) then never fetched.
`source-icon.js` loaded https straight from the web, and an http icon stayed a letter until relaunch.

Also: an empty list bumped a stored icon's timestamp without asking anything.

Now `load()` returns the stored record without refreshing when the URL list is empty, and does not use up the
session's try.

Reproduced first: the new test in `web/app/core/iconcache.test.js` ("a row drawn before its icon URL is known doesn't
use up the session's try") failed on main's code (fetch was called with `[]` instead of `[url]`).

After the change: `node --test web/app/core/iconcache.test.js` passes, 15/15.

**Not verified**:
- Run in the app on a phone: not done. This is pure JS logic in `core/`, covered by the node test; the project rule
  asks for a phone only when local checks cannot.
