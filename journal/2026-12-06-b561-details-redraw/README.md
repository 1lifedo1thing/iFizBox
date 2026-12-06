# B561: details page redraws when the catalog changes

Reproduced: two tests in `web/app/screens/pagerefresh.test.js` (package page, app page: a newer version in the catalog
must redraw the page) failed on main's code, pass now.

Fix: `refreshPackagePages` (browse.js, run on every catalog change) looks the page's row up again; another version
means the page is drawn again through the same draw the pull to refresh uses (`redraws` per page body). Pages now
remember the route's source key (app pages did not, which made the lookup fall to All Sources: caught by b305 test).

Full web test run: 4059 pass, 0 fail.

**Not verified**: on a phone (a push opening a page before the refresh lands); only node tests.
