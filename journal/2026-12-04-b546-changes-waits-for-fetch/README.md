# B546 Changes waits for the fetched sources

Done: changes.js `listAfterFetch`: while a source refresh runs (ifizboxRefreshing), Changes shows its loading rows
and lists updates only after it ends, reading the one fetched catalog copy the app page reads too.
Repro: changes-b546.test.js failed on main (no such wait: `listAfterFetch` undefined). Passes now.
Could not pin a rendering that shows the old page version in node; the cause was inferred from code
(catalog worker loaded before the refresh landed; Changes/page read it at different times).

**Not verified**: Chromium smoke shot of Changes loading then listed (not run: no time-boxed harness for a mid-refresh state); app page on a real phone.
Next: smoke shot with a fake slow refresh.
