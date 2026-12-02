# F488 Browse: Lists, categories and All Packages on the main page

The task changed while it ran (first an All Packages row beside All Categories, then the whole page moved onto Browse).

Done:
- Removed the All Categories row, its `categories` route and `renderCategories` (home.js).
- `browseGroups` (home.js) now gives every row a section icon with `browse-icon-row`, like Collections, and ends the Lists with
  All Packages (route `sources` / `*` / `section:*`, as Featured's). `renderBrowseHome` (browse.js) draws those groups under the Collections;
  the categories fill in once the catalog answers.
- Cause of the stutter: Popular's link was `browse/popular`, a sibling of `browse/categories`. The stack (nav/stack.js sync) dropped
  the All Categories page and replaced it, but the browser history kept it, so a swipe back landed on All Categories.
  Rows on Browse itself are children of Browse, so each is a plain push and Back is Browse. Test: home-browse.test.js
  ("Browse rows push one page above Browse").
- Checked in headless Chromium (tools/smoke/open.mjs): Browse shot shows the icon rows; tap Popular, edge-back gives `#/home/browse`,
  second edge-back gives `#/home`.

All Packages uses the route the task names (Featured's, on the Sources tab), so it is a tab switch, not a push on Home;
Back from it is not tested. Next: give All Packages a route under Home > Browse so it pushes and Back returns to Browse.
Spec review found this, plus that a failed `catalog.categories()` shows the "Add a source" hint instead of the error.

**Not verified**: the category rows and the All Packages row in Chromium (the fake bridge has no sources, so no categories);
tapping All Packages; edge-back from a category (covered by the stack test only).
