# F490: Browse shows one Categories group

Built concept K16's approved option. The concept branch concept/browse-categories held no commits, so this was built from the brief.

Done:
- Browse's page is one Categories group, from `browseGroups` (home.js): Tweaks, Lock Screen, Home Screen and Keyboard, then
  Themes and Make It Yours first when jailbroken, then the other categories, and All Packages last.
- Each row has a subtitle from `CATEGORY_SUBTITLES` (core/catalog.js) and a count. The sub-row counts come from
  `catalog.collection` in `drawFeatured` (browse.js).
- Dropped the Collections group (Themes, Play, Create, Connect and Tools repeat categories; their routes still work)
  and the lists group (New, Recently Updated, Popular, Featured, Free *; the list routes stay).
- Tests: home-browse.test.js updated. It passes with browse-f154.test.js.

Not verified: the full tools/check.sh gate (it runs in done), and no visual check in a browser or on a phone.

Next: none.
