# B526: Refresh fails with WebKit's "Attempt to delete range ..." text

- cache.js idbRunner (shared by the index cache, source store, app store and AltStore list) and changes.js's seen-store
  runner now treat an `UnknownError` abort or error like an abort with no error: the connection ended, so reopen once
  and retry; a second failure gives the store's plain sentence, never WebKit's text.
- Test in core/idb.test.js: an UnknownError abort is retried once on a fresh connection, then fails with the plain sentence.
- Did not trace which store's delete the refresh runs: all stores go through the same runner, so all are covered.

**Not verified**: on a real phone (the WebKit abort can't be provoked on demand); the seen-store path has no new test of
its own (same one-line change as the runner's, covered by the existing changes tests still passing).
