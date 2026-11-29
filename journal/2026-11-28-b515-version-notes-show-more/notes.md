# B515: Version notes Show More

The Version page: Show More under Stremio's (com.stremio.pal, https://fastsign.dev/repo.json,
fetched with an AltStore user agent) notes did not open them.

## What was wrong

The repo's `versions[].localizedDescription` is a one-line, 142-char string with no newlines, already cut off with
"…" by the aggregator. `estimateLines` guesses 4 lines (more than 3), so the row was added. At 402pt the real layout
is exactly 3 lines (clientHeight 54 = scrollHeight 54), so the tap changed only the label. `growOpen` was fine.

## What was done

- `web/app/screens/browse.js`: `foldNotes` checks the real layout with a ResizeObserver, on the first size the notes
  get (however late the page is shown), and drops the row (and the fold) when nothing is cut off. Without
  ResizeObserver (iOS below 13.4) the row stays as before.
- `web/app/screens/versionpage.test.js`: test for that.

The text after "…" is NOT in the version's notes, so the app cannot open it there. The fuller text is only the app's
own localizedDescription (app page). Left as is.

## Checked

- `node --test`.
- Headless Chromium with a fake bridge, using `capture.mjs` from `journal/2026-11-23-f382-source-filters`, and a
  local copy of just the Stremio entries served on 127.0.0.1.
- Pictures beside the notes: `old-402.png` (before the fix, row present), `old-402-after.png` (before the fix, after
  the tap at 402pt: the label reads Show Less and nothing opens; the second row is the one tapped), `fixed-402.png`
  (row gone), `narrow-before.png` and `narrow-after.png` (320pt wide: notes are 4 lines, tap opens them).
  `old-402.png` and `old-402-after.png` are the before/after-tap pair for the reported case.
- The Chromium runs were repeated with the final code (ResizeObserver), with the same results.

## Not verified

- No real iPhone. iOS WebKit wraps text slightly differently; the check measures the real layout there too.
  Chromium was enough per the phone rule.
- A width change after the page is drawn (rotation) is not re-measured. A row already dropped stays dropped, and the
  notes show whole.
